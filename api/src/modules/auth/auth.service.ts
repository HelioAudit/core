import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    HttpException,
    Inject,
    Injectable,
    InternalServerErrorException,
    Logger,
    NotFoundException,
    UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import type { AuthModuleOptions } from "./auth-module.options";
import { AUTH_MODULE_OPTIONS } from "./auth-options.module";
import {
    ACCESS_TOKEN_EXPIRES_IN,
    BCRYPT_SALT_ROUNDS,
    CODE_EXPIRES_MINUTES,
    INVITE_EXPIRES_DAYS,
    MAX_CODE_ATTEMPTS,
    REFRESH_TOKEN_EXPIRES_IN,
    SYSTEM_ROLES,
    USER_CODE_TYPES,
} from "./common/constants/auth.constants";
import { AUTH_MESSAGES, LOG_MESSAGES } from "./common/constants/messages";
import type { AuthenticatedUser } from "./common/types/auth-request.type";
import {
    assertCanAssignTeamRole,
    assertCanManageTeam,
} from "./common/utils/org-access.util";
import { generateSecureToken, sha256Hex } from "./common/utils/crypto.util";
import { parseExpiresInToMs } from "./common/utils/expires.util";
import { nowTimestamp } from "../../common/utils/timestamp.util";
import {
    addDays,
    addMinutes,
    isBeforeNow,
} from "./common/utils/date.util";
import { EmailsService } from "./emails/emails.service";
import { organizationInviteEmail } from "./emails/templates/invite.template";
import { passwordResetEmail } from "./emails/templates/password-reset.template";
import { isEmailVerificationRequired } from "./common/utils/auth-config.util";
import {
    buildInviteUrl,
    buildResetPasswordUrl,
    buildVerifyEmailUrl,
} from "./emails/utils/build-frontend-auth-url";
import { verificationEmail } from "./emails/templates/verification.template";
import { OrganizationInvitesService } from "./organization/invites/organization-invites.service";
import { OrganizationService } from "./organization/organization.service";
import { RolesService } from "./roles/roles.service";
import { UserCodesService } from "./user-codes/user-codes.service";
import { UserSessionsService } from "./user-sessions/user-sessions.service";
import { UserRolesService } from "./users/user-roles.service";
import { UsersService } from "./users/users.service";
import { UserCodeEntity } from "./entities/user-code.entity";
import { UserEntity } from "./entities/user.entity";

export interface TokenPairResponse {
    accessToken: string;
    refreshToken: string;
    accessTokenExpiresIn: string;
    refreshTokenExpiresIn: string;
}

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private readonly usersService: UsersService,
        private readonly userRolesService: UserRolesService,
        private readonly organizationService: OrganizationService,
        private readonly rolesService: RolesService,
        private readonly userSessionsService: UserSessionsService,
        private readonly userCodesService: UserCodesService,
        private readonly organizationInvitesService: OrganizationInvitesService,
        private readonly emailsService: EmailsService,
        private readonly jwtService: JwtService,
        @Inject(AUTH_MODULE_OPTIONS)
        private readonly authOptions: AuthModuleOptions
    ) { }

    /**
     * Sign up a new user.
     * @param dto - The sign up data.
     * @returns The sign up response.
     * @throws ConflictException if the email already exists.
     * @throws InternalServerErrorException if the sign up fails.
     */
    async signup(dto: {
        name: string;
        email: string;
        password: string;
        organizationName: string;
    }) {
        try {
            const existing = await this.usersService.findByEmail(dto.email);
            if (existing) {
                throw new ConflictException("An account with this email already exists.");
            }

            const ownerRole = await this.rolesService.findSystemRoleByNameOrFail(
                SYSTEM_ROLES.OWNER
            );
            const org = await this.organizationService.create(dto.organizationName);
            const passwordHash = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);

            const verificationRequired = isEmailVerificationRequired();
            const user = await this.usersService.create({
                name: dto.name,
                email: dto.email,
                password: passwordHash,
                organizationId: org.id,
                lastActiveOrganizationId: org.id,
                emailVerified: !verificationRequired,
            });

            await this.userRolesService.assign({
                userId: user.id,
                roleId: ownerRole.id,
                organizationId: org.id,
            });

            org.ownerId = user.id;
            await this.organizationService.save(org);

            if (verificationRequired) {
                await this.issueAndSendVerificationEmail(user);
            }

            return {
                message: verificationRequired
                    ? "Account created. Check your email for a verification link."
                    : "Account created. You can sign in now.",
                userId: user.id,
                organizationId: org.id,
                requiresEmailVerification: verificationRequired,
            };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.SIGNUP_FAILED, error);
            this.rethrow(error, "Failed to complete signup.");
        }
    }

    /**
     * Sign in a user.
     * @param dto - The sign in data.
     * @param ipAddress - The IP address.
     * @returns The sign in response.
     * @throws UnauthorizedException if the email or password is incorrect.
     * @throws InternalServerErrorException if the sign in fails.
     */
    async signin(dto: { email: string; password: string }, ipAddress?: string) {
        try {
            const user = await this.usersService.findByEmail(dto.email, true);
            if (!user?.password) {
                throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
            }

            const valid = await bcrypt.compare(dto.password, user.password);
            if (!valid) {
                throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
            }
            if (
                isEmailVerificationRequired() &&
                !user.emailVerified
            ) {
                throw new UnauthorizedException(AUTH_MESSAGES.EMAIL_NOT_VERIFIED);
            }

            const organizationId =
                user.lastActiveOrganizationId ?? user.organizationId;
            await this.userRolesService.findMembershipOrFail(user.id, organizationId);

            user.lastLoginAt = nowTimestamp();
            await this.usersService.save(user);

            return this.issueTokenPair(user, organizationId, ipAddress);
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.SIGNIN_FAILED, error);
            this.rethrow(error, "Failed to sign in.");
        }
    }

    /**
     * Refresh a token.
     * @param dto - The refresh token data.
     * @param ipAddress - The IP address.
     * @returns The refresh token response.
     * @throws UnauthorizedException if the refresh token is invalid.
     * @throws InternalServerErrorException if the refresh token fails.
     */
    async refresh(dto: { refreshToken: string }, ipAddress?: string) {
        try {
            const session = await this.userSessionsService.findByRefreshTokenHash(
                sha256Hex(dto.refreshToken)
            );
            if (
                !session ||
                isBeforeNow(session.refreshTokenExpiresAt) ||
                session.revokedAt != null
            ) {
                throw new UnauthorizedException(AUTH_MESSAGES.SESSION_INVALID);
            }

            const user = await this.usersService.findByIdOrFail(session.userId);
            const organizationId =
                user.lastActiveOrganizationId ?? user.organizationId;
            await this.userSessionsService.revoke(session);

            return this.issueTokenPair(user, organizationId, ipAddress);
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.REFRESH_FAILED, error);
            this.rethrow(error, "Failed to refresh session.");
        }
    }

    /**
     * Log out a user.
     * @param auth - The authenticated user.
     * @returns The logout response.
     * @throws InternalServerErrorException if the logout fails.
     */
    async logout(auth: AuthenticatedUser) {
        try {
            const session = await this.userSessionsService.findByIdOrFail(
                auth.sessionId
            );
            await this.userSessionsService.revoke(session);
            return { message: "Signed out." };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.LOGOUT_FAILED, error);
            this.rethrow(error, "Failed to sign out.");
        }
    }

    /**
     * Get a user's profile.
     * @param auth - The authenticated user.
     * @returns The profile.
     * @throws InternalServerErrorException if the profile retrieval fails.
     */
    async getProfile(auth: AuthenticatedUser) {
        try {
            const user = await this.usersService.findByIdOrFail(auth.userId);
            const membership = await this.userRolesService.findMembershipOrFail(
                auth.userId,
                auth.organizationId
            );
            return this.mapProfile(user, membership.role.name);
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.GET_PROFILE_FAILED, error);
            this.rethrow(error, "Failed to load profile.");
        }
    }

    /**
     * Update a user's profile.
     * @param auth - The authenticated user.
     * @param dto - The profile data.
     * @returns The profile.
     * @throws InternalServerErrorException if the profile update fails.
     */
    async updateProfile(auth: AuthenticatedUser, dto: { name?: string }) {
        try {
            const user = await this.usersService.findByIdOrFail(auth.userId);
            if (dto.name) {
                user.name = dto.name;
            }
            await this.usersService.save(user);
            return this.getProfile(auth);
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.UPDATE_PROFILE_FAILED, error);
            this.rethrow(error, "Failed to update profile.");
        }
    }

    /**
     * Change a user's password.
     * @param auth - The authenticated user.
     * @param dto - The password data.
     * @returns The password change response.
     * @throws UnauthorizedException if the current password is incorrect.
     * @throws InternalServerErrorException if the password change fails.
     */
    async changePassword(
        auth: AuthenticatedUser,
        dto: { currentPassword: string; newPassword: string }
    ) {
        try {
            const user = await this.usersService.findByIdOrFail(auth.userId, true);
            if (!user.password) {
                throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
            }
            const valid = await bcrypt.compare(dto.currentPassword, user.password);
            if (!valid) {
                throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
            }
            user.password = await bcrypt.hash(dto.newPassword, BCRYPT_SALT_ROUNDS);
            await this.usersService.save(user);
            await this.userSessionsService.revokeAllForUser(user.id);
            return { message: "Password updated. Sign in again on other devices." };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.CHANGE_PASSWORD_FAILED, error);
            this.rethrow(error, "Failed to change password.");
        }
    }

    /**
     * Forgot a user's password.
     * @param dto - The forgot password data.
     * @returns The forgot password response.
     * @throws InternalServerErrorException if the forgot password fails.
     */
    async forgotPassword(dto: { email: string }) {
        try {
            const user = await this.usersService.findByEmail(dto.email);
            if (user) {
                const code = this.generateSixDigitCode();
                const expiresAt = addMinutes(undefined, CODE_EXPIRES_MINUTES);
                await this.userCodesService.softDeleteActiveForUser(
                    user.id,
                    USER_CODE_TYPES.PASSWORD_RESET,
                );
                const codeHash = sha256Hex(code);
                await this.userCodesService.create({
                    userId: user.id,
                    code: codeHash,
                    type: USER_CODE_TYPES.PASSWORD_RESET,
                    expiresAt,
                });
                const resetUrl = buildResetPasswordUrl(user.email, code);
                const resetMail = passwordResetEmail({
                    recipientName: user.name,
                    actionUrl: resetUrl,
                });
                await this.emailsService.sendTransactional({
                    to: user.email,
                    subject: "Reset your HelioAudit password",
                    htmlContent: resetMail.html,
                    textContent: resetMail.text,
                    userId: user.id,
                });
            }
            return { message: AUTH_MESSAGES.GENERIC_RESET_SENT };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.FORGOT_PASSWORD_FAILED, error);
            this.rethrow(error, "Failed to process password reset request.");
        }
    }

    /**
     * Resend a verification code.
     * @param dto - The resend verification data.
     * @returns The resend verification response.
     * @throws InternalServerErrorException if the resend verification fails.
     */
    async resendVerification(dto: { email: string }) {
        try {
            const user = await this.usersService.findByEmail(dto.email);
            if (user && !user.emailVerified) {
                await this.issueAndSendVerificationEmail(user);
            }
            return {
                message:
                    "If the account exists and is unverified, a new verification link has been sent.",
            };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.RESEND_VERIFICATION_FAILED, error);
            this.rethrow(error, "Failed to resend verification email.");
        }
    }

    /**
     * Verify a code.
     * @param dto - The verify code data.
     * @returns The verify code response.
     * @throws BadRequestException if the code is invalid or expired.
     * @throws InternalServerErrorException if the code verification fails.
     */
    async verifyCode(dto: {
        email: string;
        code: string;
        type?: typeof USER_CODE_TYPES.EMAIL_VERIFICATION;
    }) {
        try {
            const codeType =
                dto.type ?? USER_CODE_TYPES.EMAIL_VERIFICATION;
            if (codeType !== USER_CODE_TYPES.EMAIL_VERIFICATION) {
                throw new BadRequestException(AUTH_MESSAGES.INVALID_OR_EXPIRED_CODE);
            }
            const user = await this.usersService.findByEmail(dto.email);
            if (!user) {
                throw new BadRequestException(AUTH_MESSAGES.INVALID_OR_EXPIRED_CODE);
            }
            const row = await this.userCodesService.findLatestActive(
                user.id,
                codeType
            );
            if (!row || !(await this.consumeCode(row, dto.code))) {
                throw new BadRequestException(AUTH_MESSAGES.INVALID_OR_EXPIRED_CODE);
            }
            user.emailVerified = true;
            await this.usersService.save(user);
            return { message: "Email verified." };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.VERIFY_CODE_FAILED, error);
            this.rethrow(error, "Failed to verify code.");
        }
    }

    /**
     * Reset a user's password.
     * @param dto - The reset password data.
     * @returns The reset password response.
     * @throws BadRequestException if the code is invalid or expired.
     * @throws InternalServerErrorException if the password reset fails.
     */
    async resetPassword(dto: {
        email: string;
        code: string;
        newPassword: string;
    }) {
        try {
            const user = await this.usersService.findByEmail(dto.email, true);
            if (!user) {
                throw new BadRequestException(AUTH_MESSAGES.INVALID_OR_EXPIRED_CODE);
            }
            const row = await this.userCodesService.findLatestActive(
                user.id,
                USER_CODE_TYPES.PASSWORD_RESET
            );
            if (!row || !(await this.consumeCode(row, dto.code))) {
                throw new BadRequestException(AUTH_MESSAGES.INVALID_OR_EXPIRED_CODE);
            }
            user.password = await bcrypt.hash(dto.newPassword, BCRYPT_SALT_ROUNDS);
            await this.usersService.save(user);
            await this.userSessionsService.revokeAllForUser(user.id);
            return { message: "Password reset. You can sign in now." };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.RESET_PASSWORD_FAILED, error);
            this.rethrow(error, "Failed to reset password.");
        }
    }

    /**
     * List a user's organizations.
     * @param auth - The authenticated user.
     * @returns The organizations.
     * @throws InternalServerErrorException if the organizations listing fails.
     */
    async listOrganizations(auth: AuthenticatedUser) {
        try {
            const memberships = await this.userRolesService.listOrganizationsForUser(
                auth.userId
            );
            return memberships.map((m) => ({
                organizationId: m.organizationId,
                organizationName: m.organization?.name,
                role: m.role?.name,
                isActive: m.organizationId === auth.organizationId,
            }));
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.LIST_ORGANIZATIONS_FAILED, error);
            this.rethrow(error, "Failed to list organizations.");
        }
    }

    /**
     * Switch a user's organization.
     * @param auth - The authenticated user.
     * @param organizationId - The organization ID.
     * @param ipAddress - The IP address.
     * @returns The switch organization response.
     * @throws InternalServerErrorException if the switch organization fails.
     */
    async switchOrganization(
        auth: AuthenticatedUser,
        organizationId: string,
        ipAddress?: string
    ) {
        try {
            await this.userRolesService.findMembershipOrFail(
                auth.userId,
                organizationId
            );
            const user = await this.usersService.findByIdOrFail(auth.userId);
            user.lastActiveOrganizationId = organizationId;
            await this.usersService.save(user);
            await this.userSessionsService.revoke(
                await this.userSessionsService.findByIdOrFail(auth.sessionId)
            );
            return this.issueTokenPair(user, organizationId, ipAddress);
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.SWITCH_ORGANIZATION_FAILED, error);
            this.rethrow(error, "Failed to switch organization.");
        }
    }

    /**
     * Create an organization invite.
     * @param auth - The authenticated user.
     * @param organizationId - The organization ID.
     * @param dto - The invite data.
     * @returns The invite.
     * @throws InternalServerErrorException if the invite creation fails.
     */
    async createInvite(
        auth: AuthenticatedUser,
        organizationId: string,
        dto: { email: string; role: string }
    ) {
        try {
            this.assertOrgScope(auth, organizationId);
            const membership = await this.userRolesService.findMembershipOrFail(
                auth.userId,
                organizationId
            );
            assertCanManageTeam(membership.role.name);
            assertCanAssignTeamRole(membership.role.name, dto.role);

            const role = await this.rolesService.findSystemRoleByNameOrFail(
                dto.role as typeof SYSTEM_ROLES.ADMIN
            );
            const rawToken = generateSecureToken(32);
            const expiresAt = addDays(undefined, INVITE_EXPIRES_DAYS);
            const invite = await this.organizationInvitesService.create({
                organizationId,
                roleId: role.id,
                email: dto.email.trim().toLowerCase(),
                tokenHash: sha256Hex(rawToken),
                expiresAt,
                invitedBy: auth.userId,
            });

            const org = await this.organizationService.findByIdOrFail(organizationId);
            const inviter = await this.usersService.findByIdOrFail(auth.userId);
            const inviteUrl = buildInviteUrl(rawToken);
            const inviteMail = organizationInviteEmail({
                organizationName: org.name,
                inviteUrl,
                roleName: dto.role,
                inviterName: inviter.name,
            });
            await this.emailsService.sendTransactional({
                to: invite.email,
                subject: `Invitation to ${org.name} on HelioAudit`,
                htmlContent: inviteMail.html,
                textContent: inviteMail.text,
                organizationId,
                userId: auth.userId,
            });

            return {
                id: invite.id,
                email: invite.email,
                role: dto.role,
                expiresAt: invite.expiresAt,
                inviteUrl,
            };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.CREATE_INVITE_FAILED, error);
            this.rethrow(error, "Failed to create invite.");
        }
    }

    /**
     * List organization invites.
     * @param auth - The authenticated user.
     * @param organizationId - The organization ID.
     * @returns The invites.
     * @throws InternalServerErrorException if the invites listing fails.
     */
    async listInvites(auth: AuthenticatedUser, organizationId: string) {
        try {
            return await this.listInvitesInternal(auth, organizationId);
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.LIST_INVITES_FAILED, error);
            this.rethrow(error, "Failed to list invites.");
        }
    }

    /**
     * Revoke an organization invite.
     * @param auth - The authenticated user.
     * @param organizationId - The organization ID.
     * @param inviteId - The invite ID.
     * @returns The revoke invite response.
     * @throws InternalServerErrorException if the invite revocation fails.
     */
    async revokeInvite(
        auth: AuthenticatedUser,
        organizationId: string,
        inviteId: string
    ) {
        try {
            this.assertOrgScope(auth, organizationId);
            const membership = await this.userRolesService.findMembershipOrFail(
                auth.userId,
                organizationId
            );
            assertCanManageTeam(membership.role.name);

            const invite = await this.organizationInvitesService.findById(inviteId);
            if (!invite || invite.organizationId !== organizationId) {
                throw new NotFoundException("Invite not found.");
            }
            invite.revokedAt = nowTimestamp();
            await this.organizationInvitesService.save(invite);
            return { message: "Invite revoked." };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.REVOKE_INVITE_FAILED, error);
            this.rethrow(error, "Failed to revoke invite.");
        }
    }

    /**
     * Transfer ownership of an organization.
     * @param auth - The authenticated user.
     * @param organizationId - The organization ID.
     * @param newOwnerUserId - The new owner user ID.
     * @returns The transfer ownership response.
     * @throws InternalServerErrorException if the ownership transfer fails.
     */
    async transferOwnership(
        auth: AuthenticatedUser,
        organizationId: string,
        newOwnerUserId: string
    ) {
        try {
            this.assertOrgScope(auth, organizationId);
            const actorMembership = await this.userRolesService.findMembershipOrFail(
                auth.userId,
                organizationId
            );
            if (actorMembership.role.name !== SYSTEM_ROLES.OWNER) {
                throw new ForbiddenException(AUTH_MESSAGES.FORBIDDEN);
            }

            const targetMembership = await this.userRolesService.findMembershipOrFail(
                newOwnerUserId,
                organizationId
            );
            const ownerRole = await this.rolesService.findSystemRoleByNameOrFail(
                SYSTEM_ROLES.OWNER
            );
            const adminRole = await this.rolesService.findSystemRoleByNameOrFail(
                SYSTEM_ROLES.ADMIN
            );

            targetMembership.roleId = ownerRole.id;
            await this.userRolesService.save(targetMembership);

            actorMembership.roleId = adminRole.id;
            await this.userRolesService.save(actorMembership);

            const org = await this.organizationService.findByIdOrFail(organizationId);
            org.ownerId = newOwnerUserId;
            await this.organizationService.save(org);

            return { message: "Ownership transferred." };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.TRANSFER_OWNERSHIP_FAILED, error);
            this.rethrow(error, "Failed to transfer ownership.");
        }
    }

    /**
     * List team members.
     * @param auth - The authenticated user.
     * @returns The team members.
     * @throws InternalServerErrorException if the team members listing fails.
     */
    async listTeam(auth: AuthenticatedUser) {
        try {
            await this.userRolesService.findMembershipOrFail(
                auth.userId,
                auth.organizationId
            );
            const rows = await this.userRolesService.listByOrganization(
                auth.organizationId
            );
            return rows.map((r) => ({
                userId: r.userId,
                name: r.user?.name,
                email: r.user?.email,
                role: r.role?.name,
                membershipId: r.id,
            }));
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.LIST_TEAM_FAILED, error);
            this.rethrow(error, "Failed to list team members.");
        }
    }

    /**
     * Create a team user.
     * @param auth - The authenticated user.
     * @param dto - The team user data.
     * @returns The team user.
     * @throws InternalServerErrorException if the team user creation fails.
     */
    async createTeamUser(
        auth: AuthenticatedUser,
        dto: {
            name: string;
            email: string;
            password: string;
            role?: string;
        }
    ) {
        try {
            const membership = await this.userRolesService.findMembershipOrFail(
                auth.userId,
                auth.organizationId
            );
            assertCanManageTeam(membership.role.name);
            const roleName = dto.role ?? SYSTEM_ROLES.MEMBER;
            assertCanAssignTeamRole(membership.role.name, roleName);

            const existing = await this.usersService.findByEmail(dto.email);
            if (existing) {
                throw new ConflictException("Email is already registered.");
            }

            const role = await this.rolesService.findSystemRoleByNameOrFail(
                roleName as typeof SYSTEM_ROLES.MEMBER
            );
            const passwordHash = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);
            const user = await this.usersService.create({
                name: dto.name,
                email: dto.email,
                password: passwordHash,
                organizationId: auth.organizationId,
                lastActiveOrganizationId: auth.organizationId,
                emailVerified: true,
                createdBy: auth.userId,
            });

            await this.userRolesService.assign({
                userId: user.id,
                roleId: role.id,
                organizationId: auth.organizationId,
                assignedBy: auth.userId,
            });

            return {
                userId: user.id,
                email: user.email,
                name: user.name,
                role: roleName,
            };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.CREATE_TEAM_USER_FAILED, error);
            this.rethrow(error, "Failed to create team user.");
        }
    }

    /**
     * Update a team user.
     * @param auth - The authenticated user.
     * @param userId - The user ID.
     * @param dto - The team user data.
     * @returns The team user.
     * @throws InternalServerErrorException if the team user update fails.
     */
    async updateTeamUser(
        auth: AuthenticatedUser,
        userId: string,
        dto: { name?: string; role?: string }
    ) {
        try {
            const actorMembership = await this.userRolesService.findMembershipOrFail(
                auth.userId,
                auth.organizationId
            );
            assertCanManageTeam(actorMembership.role.name);

            const targetMembership = await this.userRolesService.findMembership(
                userId,
                auth.organizationId
            );
            if (!targetMembership) {
                throw new NotFoundException("Team member not found.");
            }

            if (dto.role) {
                assertCanAssignTeamRole(actorMembership.role.name, dto.role);
                if (
                    targetMembership.role.name === SYSTEM_ROLES.OWNER &&
                    dto.role !== SYSTEM_ROLES.OWNER
                ) {
                    throw new ForbiddenException("Transfer ownership instead of demoting the Owner.");
                }
                const role = await this.rolesService.findSystemRoleByNameOrFail(
                    dto.role as typeof SYSTEM_ROLES.MEMBER
                );
                targetMembership.roleId = role.id;
                await this.userRolesService.save(targetMembership);
            }

            if (dto.name) {
                const user = await this.usersService.findByIdOrFail(userId);
                user.name = dto.name;
                user.updatedBy = auth.userId;
                await this.usersService.save(user);
            }

            return { message: "Team member updated." };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.UPDATE_TEAM_USER_FAILED, error);
            this.rethrow(error, "Failed to update team user.");
        }
    }

    /**
     * Remove a team user.
     * @param auth - The authenticated user.
     * @param userId - The user ID.
     * @returns The remove team user response.
     * @throws InternalServerErrorException if the team user removal fails.
     */
    async removeTeamUser(auth: AuthenticatedUser, userId: string) {
        try {
            const actorMembership = await this.userRolesService.findMembershipOrFail(
                auth.userId,
                auth.organizationId
            );
            assertCanManageTeam(actorMembership.role.name);

            const targetMembership = await this.userRolesService.findMembership(
                userId,
                auth.organizationId
            );
            if (!targetMembership) {
                throw new NotFoundException("Team member not found.");
            }
            if (targetMembership.role.name === SYSTEM_ROLES.OWNER) {
                throw new ForbiddenException("Transfer ownership before removing the Owner.");
            }

            targetMembership.deletedAt = nowTimestamp();
            targetMembership.updatedAt = nowTimestamp();
            await this.userRolesService.save(targetMembership);
            return { message: "Team member removed from organization." };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.REMOVE_TEAM_USER_FAILED, error);
            this.rethrow(error, "Failed to remove team user.");
        }
    }

    /**
     * Preview an organization invite.
     * @param rawToken - The raw token.
     * @returns The invite preview.
     * @throws InternalServerErrorException if the invite preview fails.
     */
    async invitePreview(rawToken: string) {
        try {
            const invite = await this.findValidInvite(rawToken);
            const org = await this.organizationService.findByIdOrFail(
                invite.organizationId
            );
            return {
                email: invite.email,
                organizationName: org.name,
                role: invite.role?.name,
                expiresAt: invite.expiresAt,
            };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.INVITE_PREVIEW_FAILED, error);
            this.rethrow(error, "Failed to load invite preview.");
        }
    }

    /**
     * Register via an organization invite.
     * @param rawToken - The raw token.
     * @param dto - The register data.
     * @param ipAddress - The IP address.
     * @returns The register response.
     * @throws InternalServerErrorException if the register fails.
     */
    async inviteRegister(
        rawToken: string,
        dto: { name: string; password: string },
        ipAddress?: string
    ) {
        try {
            const invite = await this.findValidInvite(rawToken);
            const existing = await this.usersService.findByEmail(invite.email);
            if (existing) {
                throw new ConflictException(
                    "An account exists for this email. Sign in and accept the invite."
                );
            }

            const passwordHash = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);
            const user = await this.usersService.create({
                name: dto.name,
                email: invite.email,
                password: passwordHash,
                organizationId: invite.organizationId,
                lastActiveOrganizationId: invite.organizationId,
                emailVerified: true,
            });

            await this.userRolesService.assign({
                userId: user.id,
                roleId: invite.roleId,
                organizationId: invite.organizationId,
                assignedBy: invite.invitedBy,
            });

            await this.completeInvite(invite);
            return this.issueTokenPair(user, invite.organizationId, ipAddress);
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.INVITE_REGISTER_FAILED, error);
            this.rethrow(error, "Failed to register via invite.");
        }
    }

    /**
     * Accept an organization invite.
     * @param auth - The authenticated user.
     * @param rawToken - The raw token.
     * @returns The accept invite response.
     * @throws InternalServerErrorException if the invite acceptance fails.
     */
    async inviteAccept(auth: AuthenticatedUser, rawToken: string) {
        try {
            const invite = await this.findValidInvite(rawToken);
            const user = await this.usersService.findByIdOrFail(auth.userId);
            if (user.email.toLowerCase() !== invite.email.toLowerCase()) {
                throw new ForbiddenException("Invite email does not match your account.");
            }

            const existing = await this.userRolesService.findMembership(
                user.id,
                invite.organizationId
            );
            if (!existing) {
                await this.userRolesService.assign({
                    userId: user.id,
                    roleId: invite.roleId,
                    organizationId: invite.organizationId,
                    assignedBy: invite.invitedBy,
                });
            }

            await this.completeInvite(invite);
            return this.switchOrganization(auth, invite.organizationId);
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.INVITE_ACCEPT_FAILED, error);
            this.rethrow(error, "Failed to accept invite.");
        }
    }

    /**
     * List organization invites.
     * @param auth - The authenticated user.
     * @param organizationId - The organization ID.
     * @returns The invites.
     * @throws InternalServerErrorException if the invites listing fails.
     */
    private async listInvitesInternal(
        auth: AuthenticatedUser,
        organizationId: string
    ) {
        try {
            this.assertOrgScope(auth, organizationId);
            const membership = await this.userRolesService.findMembershipOrFail(
                auth.userId,
                organizationId
            );
            assertCanManageTeam(membership.role.name);
            const invites =
                await this.organizationInvitesService.listPendingByOrganization(
                    organizationId
                );
            return invites.map((i) => ({
                id: i.id,
                email: i.email,
                role: i.role?.name,
                expiresAt: i.expiresAt,
                createdAt: i.createdAt,
            }));
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.LIST_INVITES_INTERNAL_FAILED, error);
            this.rethrow(error, "Failed to list invites.");
        }
    }

    /**
     * Assert that the user has the organization scope.
     * @param auth - The authenticated user.
     * @param organizationId - The organization ID.
     * @returns The void.
     * @throws ForbiddenException if the user does not have the organization scope.
     */
    private assertOrgScope(auth: AuthenticatedUser, organizationId: string) {
        if (auth.organizationId !== organizationId) {
            throw new ForbiddenException(AUTH_MESSAGES.FORBIDDEN);
        }
    }

    /**
     * Find a valid invite.
     * @param rawToken - The raw token.
     * @returns The invite.
     * @throws NotFoundException if the invite is not found or no longer valid.
     * @throws InternalServerErrorException if the invite retrieval fails.
     */
    private async findValidInvite(rawToken: string) {
        try {
            const invite = await this.organizationInvitesService.findByTokenHash(
                sha256Hex(rawToken)
            );
            if (
                !invite ||
                invite.acceptedAt != null ||
                invite.revokedAt != null ||
                isBeforeNow(invite.expiresAt)
            ) {
                throw new NotFoundException("Invite not found or no longer valid.");
            }
            return invite;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.FIND_VALID_INVITE_FAILED, error);
            this.rethrow(error, "Failed to resolve invite.");
        }
    }

    /**
     * Complete an organization invite.
     * @param invite - The invite.
     * @returns The void.
     * @throws InternalServerErrorException if the invite completion fails.
     */
    private async completeInvite(
        invite: Awaited<
            ReturnType<OrganizationInvitesService["findByTokenHash"]>
        > & { acceptedAt: number | null }
    ) {
        try {
            if (!invite) {
                return;
            }
            invite.acceptedAt = nowTimestamp();
            invite.updatedAt = invite.acceptedAt;
            await this.organizationInvitesService.save(invite);
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.COMPLETE_INVITE_FAILED, error);
            this.rethrow(error, "Failed to complete invite.");
        }
    }

    /**
     * Send a verification code.
     * @param user - The user.
     * @returns The void.
     * @throws InternalServerErrorException if the verification code sending fails.
     */
    private async issueAndSendVerificationEmail(user: UserEntity): Promise<void> {
        try {
            const code = this.generateSixDigitCode();
            const expiresAt = addMinutes(undefined, CODE_EXPIRES_MINUTES);
            await this.userCodesService.softDeleteActiveForUser(
                user.id,
                USER_CODE_TYPES.EMAIL_VERIFICATION,
            );
            await this.userCodesService.create({
                userId: user.id,
                code: sha256Hex(code),
                type: USER_CODE_TYPES.EMAIL_VERIFICATION,
                expiresAt,
            });
            const verifyUrl = buildVerifyEmailUrl(user.email, code);
            const verifyMail = verificationEmail({
                recipientName: user.name,
                actionUrl: verifyUrl,
            });
            await this.emailsService.sendTransactional({
                to: user.email,
                subject: "Verify your HelioAudit email",
                htmlContent: verifyMail.html,
                textContent: verifyMail.text,
                userId: user.id,
            });
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.SEND_VERIFICATION_CODE_FAILED, error);
            this.rethrow(error, "Failed to send verification email.");
        }
    }

    /**
     * Generate a six digit code.
     * @returns The six digit code.
     */
    private generateSixDigitCode(): string {
        return String(Math.floor(100_000 + Math.random() * 900_000));
    }

    /**
     * Consume a code.
     * @param row - The code row.
     * @param code - The code.
     * @returns The boolean.
     * @throws InternalServerErrorException if the code consumption fails.
     */
    private async consumeCode(
        row: UserCodeEntity,
        code: string
    ): Promise<boolean> {
        try {
            if (row.verifiedAt != null || isBeforeNow(row.expiresAt)) {
                return false;
            }
            if (row.attempts >= MAX_CODE_ATTEMPTS) {
                return false;
            }
            const codeHash = sha256Hex(code);
            const matches =
                row.code === codeHash ||
                row.code === code;
            if (!matches) {
                row.attempts += 1;
                await this.userCodesService.save(row);
                return false;
            }
            row.verifiedAt = nowTimestamp();
            await this.userCodesService.save(row);
            return true;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.CONSUME_CODE_FAILED, error);
            this.rethrow(error, "Failed to verify code.");
        }
    }

    /**
     * Issue a token pair.
     * @param user - The user.
     * @param organizationId - The organization ID.
     * @param ipAddress - The IP address.
     * @returns The token pair response.
     * @throws InternalServerErrorException if the token pair issuance fails.
     */
    private async issueTokenPair(
        user: UserEntity,
        organizationId: string,
        ipAddress?: string
    ): Promise<TokenPairResponse> {
        try {
            const accessMs = parseExpiresInToMs(ACCESS_TOKEN_EXPIRES_IN);
            const refreshMs = parseExpiresInToMs(REFRESH_TOKEN_EXPIRES_IN);
            const refreshToken = generateSecureToken(32);
            const now = nowTimestamp();

            const session = await this.userSessionsService.create({
                userId: user.id,
                refreshTokenHash: sha256Hex(refreshToken),
                accessTokenHash: "",
                accessTokenExpiresAt: now + accessMs,
                refreshTokenExpiresAt: now + refreshMs,
                ipAddress: ipAddress ?? null,
            });

            const accessToken = await this.jwtService.signAsync(
                {
                    sub: user.id,
                    email: user.email,
                    organizationId,
                    sessionId: session.id,
                },
                {
                    secret: this.authOptions.jwtSecret,
                    expiresIn: Math.floor(accessMs / 1000),
                }
            );

            session.accessTokenHash = sha256Hex(accessToken);
            await this.userSessionsService.save(session);

            return {
                accessToken,
                refreshToken,
                accessTokenExpiresIn: ACCESS_TOKEN_EXPIRES_IN,
                refreshTokenExpiresIn: REFRESH_TOKEN_EXPIRES_IN,
            };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.AUTH.ISSUE_TOKEN_PAIR_FAILED, error);
            this.rethrow(error, "Failed to issue tokens.");
        }
    }

    /**
     * Map a user to a profile.
     * @param user - The user.
     * @param roleName - The role name.
     * @returns The profile.
     */
    private mapProfile(user: UserEntity, roleName: string) {
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            emailVerified: user.emailVerified,
            organizationId: user.organizationId,
            lastActiveOrganizationId: user.lastActiveOrganizationId,
            role: roleName,
        };
    }

    /**
     * Rethrow an error.
     * @param error - The error.
     * @param message - The message.
     * @returns The never.
     */
    private rethrow(error: unknown, message: string): never {
        if (error instanceof HttpException) {
            throw error;
        }
        throw new InternalServerErrorException(message);
    }
}