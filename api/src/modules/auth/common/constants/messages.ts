/**
 * Constants for the role descriptions.
 */
export const ROLE_DESCRIPTIONS = {
    OWNER: "Organization owner",
    ADMIN: "Manage team, invites, and organization settings",
    MEMBER: "Use HelioAudit features for the workspace",
} as const;

/**
 * Constants for the auth messages.
 */
export const ERROR_MESSAGES = {
    ROLE: {
        NOT_FOUND: "Role not found.",
        ALREADY_EXISTS: "A role with this name already exists in this scope.",
        SYSTEM_IMMUTABLE: "System roles cannot be created or modified via the API.",
    },
} as const;

export const LOG_MESSAGES = {
    CONTROLLER: {
        ROLES_CREATE_FAILED: "RolesController.create failed",
        ROLES_LIST_FAILED: "RolesController.findAll failed",
        ROLES_GET_FAILED: (id: string) => `RolesController.findOne failed: ${id}`,
        ROLES_PATCH_FAILED: (id: string) => `RolesController.update failed: ${id}`,
        ROLES_DELETE_FAILED: (id: string) => `RolesController.remove failed: ${id}`,
        USERS_LIST_FAILED: "UsersController.listTeam failed",
        USERS_CREATE_FAILED: "UsersController.createTeamUser failed",
        USERS_PATCH_FAILED: (userId: string) =>
            `UsersController.updateTeamUser failed: ${userId}`,
        USERS_DELETE_FAILED: (userId: string) =>
            `UsersController.removeTeamUser failed: ${userId}`,
        AUTH_SIGNUP_FAILED: "AuthController.signup failed",
        AUTH_SIGNIN_FAILED: "AuthController.signin failed",
        AUTH_REFRESH_FAILED: "AuthController.refresh failed",
        AUTH_LOGOUT_FAILED: "AuthController.logout failed",
        AUTH_GET_PROFILE_FAILED: "AuthController.getProfile failed",
        AUTH_UPDATE_PROFILE_FAILED: "AuthController.updateProfile failed",
        AUTH_CHANGE_PASSWORD_FAILED: "AuthController.changePassword failed",
        AUTH_FORGOT_PASSWORD_FAILED: "AuthController.forgotPassword failed",
        AUTH_RESEND_VERIFICATION_FAILED: "AuthController.resendVerification failed",
        AUTH_VERIFY_CODE_FAILED: "AuthController.verifyCode failed",
        AUTH_RESET_PASSWORD_FAILED: "AuthController.resetPassword failed",
        AUTH_LIST_ORGANIZATIONS_FAILED: "AuthController.listOrganizations failed",
        AUTH_SWITCH_ORGANIZATION_FAILED: "AuthController.switchOrganization failed",
        INVITES_PREVIEW_FAILED: "InvitesController.preview failed",
        INVITES_REGISTER_FAILED: "InvitesController.register failed",
        INVITES_ACCEPT_FAILED: "InvitesController.accept failed",
        ORGANIZATIONS_CREATE_INVITE_FAILED:
            "OrganizationsController.createInvite failed",
        ORGANIZATIONS_LIST_INVITES_FAILED:
            "OrganizationsController.listInvites failed",
        ORGANIZATIONS_REVOKE_INVITE_FAILED:
            "OrganizationsController.revokeInvite failed",
        ORGANIZATIONS_TRANSFER_OWNERSHIP_FAILED:
            "OrganizationsController.transferOwnership failed",
    },
    ROLE: {
        CREATE_FAILED: (name: string) => `RolesService.create failed: ${name}`,
        LIST_FAILED: "RolesService.findAll failed",
        FIND_FAILED: (id: string) => `RolesService.findOne failed: ${id}`,
        FIND_BY_NAME_FAILED: (name: string) =>
            `RolesService.findByName failed: ${name}`,
        UPDATE_FAILED: (id: string) => `RolesService.update failed: ${id}`,
        REMOVE_FAILED: (id: string) => `RolesService.remove failed: ${id}`,
    },
    AUTH: {
        SIGNUP_FAILED: "AuthService.signup failed",
        SIGNIN_FAILED: "AuthService.signin failed",
        REFRESH_FAILED: "AuthService.refresh failed",
        LOGOUT_FAILED: "AuthService.logout failed",
        GET_PROFILE_FAILED: "AuthService.getProfile failed",
        UPDATE_PROFILE_FAILED: "AuthService.updateProfile failed",
        CHANGE_PASSWORD_FAILED: "AuthService.changePassword failed",
        FORGOT_PASSWORD_FAILED: "AuthService.forgotPassword failed",
        RESEND_VERIFICATION_FAILED: "AuthService.resendVerification failed",
        VERIFY_CODE_FAILED: "AuthService.verifyCode failed",
        RESET_PASSWORD_FAILED: "AuthService.resetPassword failed",
        LIST_ORGANIZATIONS_FAILED: "AuthService.listOrganizations failed",
        SWITCH_ORGANIZATION_FAILED: "AuthService.switchOrganization failed",
        CREATE_INVITE_FAILED: "AuthService.createInvite failed",
        LIST_INVITES_FAILED: "AuthService.listInvites failed",
        REVOKE_INVITE_FAILED: "AuthService.revokeInvite failed",
        TRANSFER_OWNERSHIP_FAILED: "AuthService.transferOwnership failed",
        LIST_TEAM_FAILED: "AuthService.listTeam failed",
        CREATE_TEAM_USER_FAILED: "AuthService.createTeamUser failed",
        UPDATE_TEAM_USER_FAILED: "AuthService.updateTeamUser failed",
        REMOVE_TEAM_USER_FAILED: "AuthService.removeTeamUser failed",
        INVITE_PREVIEW_FAILED: "AuthService.invitePreview failed",
        INVITE_REGISTER_FAILED: "AuthService.inviteRegister failed",
        INVITE_ACCEPT_FAILED: "AuthService.inviteAccept failed",
        LIST_INVITES_INTERNAL_FAILED: "AuthService.listInvitesInternal failed",
        FIND_VALID_INVITE_FAILED: "AuthService.findValidInvite failed",
        COMPLETE_INVITE_FAILED: "AuthService.completeInvite failed",
        SEND_VERIFICATION_CODE_FAILED: "AuthService.sendVerificationCode failed",
        CONSUME_CODE_FAILED: "AuthService.consumeCode failed",
        ISSUE_TOKEN_PAIR_FAILED: "AuthService.issueTokenPair failed",
    },
} as const;

export const AUTH_MESSAGES = {
    INVALID_CREDENTIALS: "Invalid email or password.",
    EMAIL_NOT_VERIFIED: "Verify your email before signing in.",
    GENERIC_RESET_SENT:
        "If an account exists for that email, you will receive a message shortly.",
    INVALID_OR_EXPIRED_CODE: "Invalid or expired verification code.",
    SESSION_INVALID: "Session is invalid or expired.",
    FORBIDDEN: "You do not have permission to perform this action.",
} as const;