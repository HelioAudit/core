import {
    Body,
    Controller,
    Get,
    Logger,
    Patch,
    Post,
    Req,
} from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "./auth.service";
import { CurrentUser } from "./common/decorators/current-user.decorator";
import { Public } from "./common/decorators/public.decorator";
import { LOG_MESSAGES } from "./common/constants/messages";
import { ChangePasswordDto } from "./common/dto/change-password.dto";
import { ForgotPasswordDto } from "./common/dto/forgot-password.dto";
import { RefreshTokenDto } from "./common/dto/refresh-token.dto";
import { ResendVerificationDto } from "./common/dto/resend-verification.dto";
import { ResetPasswordDto } from "./common/dto/reset-password.dto";
import { SigninDto } from "./common/dto/signin.dto";
import { SignupDto } from "./common/dto/signup.dto";
import { SwitchOrganizationDto } from "./common/dto/switch-organization.dto";
import { UpdateProfileDto } from "./common/dto/update-profile.dto";
import { VerifyCodeDto } from "./common/dto/verify-code.dto";
import type { AuthenticatedUser } from "./common/types/auth-request.type";

@Controller("auth")
export class AuthController {
    private readonly logger = new Logger(AuthController.name);

    constructor(private readonly authService: AuthService) { }

    /**
     * Sign up a new user.
     * @param body - The sign up data.
     * @returns The sign up response.
     * @throws InternalServerErrorException if the sign up fails.
     */
    @Public()
    @Post("signup")
    async signup(@Body() body: SignupDto) {
        try {
            const signupResponse = await this.authService.signup(body);
            return signupResponse;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.AUTH_SIGNUP_FAILED, error);
            throw error;
        }
    }

    /**
     * Sign in a user.
     * @param body - The sign in data.
     * @param req - The request.
     * @returns The sign in response.
     * @throws InternalServerErrorException if the sign in fails.
     */
    @Public()
    @Post("signin")
    async signin(@Body() body: SigninDto, @Req() req: Request) {
        try {
            const signinResponse = await this.authService.signin(body, req.ip);
            return signinResponse;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.AUTH_SIGNIN_FAILED, error);
            throw error;
        }
    }

    /**
     * Refresh a token.
     * @param body - The refresh token data.
     * @param req - The request.
     * @returns The refresh token response.
     * @throws InternalServerErrorException if the refresh token fails.
     */
    @Public()
    @Post("refresh")
    async refresh(@Body() body: RefreshTokenDto, @Req() req: Request) {
        try {
            const refreshResponse = await this.authService.refresh(body, req.ip);
            return refreshResponse;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.AUTH_REFRESH_FAILED, error);
            throw error;
        }
    }

    /**
     * Log out a user.
     * @param user - The authenticated user.
     * @returns The logout response.
     * @throws InternalServerErrorException if the logout fails.
     */
    @Post("logout")
    async logout(@CurrentUser() user: AuthenticatedUser) {
        try {
            const logoutResponse = await this.authService.logout(user);
            return logoutResponse;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.AUTH_LOGOUT_FAILED, error);
            throw error;
        }
    }

    /**
     * Get a user's profile.
     * @param user - The authenticated user.
     * @returns The profile.
     * @throws InternalServerErrorException if the profile retrieval fails.
     */
    @Get("profile")
    async getProfile(@CurrentUser() user: AuthenticatedUser) {
        try {
            const profile = await this.authService.getProfile(user);
            return profile;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.AUTH_GET_PROFILE_FAILED, error);
            throw error;
        }
    }

    /**
     * Update a user's profile.
     * @param user - The authenticated user.
     * @param body - The profile data.
     * @returns The profile.
     * @throws InternalServerErrorException if the profile update fails.
     */
    @Patch("profile")
    async updateProfile(
        @CurrentUser() user: AuthenticatedUser,
        @Body() body: UpdateProfileDto
    ) {
        try {
            const profile = await this.authService.updateProfile(user, body);
            return profile;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.AUTH_UPDATE_PROFILE_FAILED,
                error
            );
            throw error;
        }
    }

    /**
     * Change a user's password.
     * @param user - The authenticated user.
     * @param body - The password data.
     * @returns The password change response.
     * @throws InternalServerErrorException if the password change fails.
     */
    @Post("change-password")
    async changePassword(
        @CurrentUser() user: AuthenticatedUser,
        @Body() body: ChangePasswordDto
    ) {
        try {
            const passwordChangeResponse = await this.authService.changePassword(user, body);
            return passwordChangeResponse;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.AUTH_CHANGE_PASSWORD_FAILED,
                error
            );
            throw error;
        }
    }

    /**
     * Forgot a user's password.
     * @param body - The forgot password data.
     * @returns The forgot password response.
     * @throws InternalServerErrorException if the forgot password fails.
     */
    @Public()
    @Post("forgot-password")
    async forgotPassword(@Body() body: ForgotPasswordDto) {
        try {
            const forgotPasswordResponse = await this.authService.forgotPassword(body);
            return forgotPasswordResponse;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.AUTH_FORGOT_PASSWORD_FAILED,
                error
            );
            throw error;
        }
    }

    /**
     * Resend a verification code.
     * @param body - The resend verification data.
     * @returns The resend verification response.
     * @throws InternalServerErrorException if the resend verification fails.
     */
    @Public()
    @Post("resend-verification")
    async resendVerification(@Body() body: ResendVerificationDto) {
        try {
            const resendVerificationResponse = await this.authService.resendVerification(body);
            return resendVerificationResponse;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.AUTH_RESEND_VERIFICATION_FAILED,
                error
            );
            throw error;
        }
    }

    /**
     * Verify a code.
     * @param body - The verify code data.
     * @returns The verify code response.
     * @throws InternalServerErrorException if the verify code fails.
     */
    @Public()
    @Post("verify-code")
    async verifyCode(@Body() body: VerifyCodeDto) {
        try {
            const verifyCodeResponse = await this.authService.verifyCode(body);
            return verifyCodeResponse;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.AUTH_VERIFY_CODE_FAILED, error);
            throw error;
        }
    }

    /**
     * Reset a user's password.
     * @param body - The reset password data.
     * @returns The reset password response.
     * @throws InternalServerErrorException if the reset password fails.
     */
    @Public()
    @Post("reset-password")
    async resetPassword(@Body() body: ResetPasswordDto) {
        try {
            const resetPasswordResponse = await this.authService.resetPassword(body);
            return resetPasswordResponse;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.AUTH_RESET_PASSWORD_FAILED,
                error
            );
            throw error;
        }
    }

    /**
     * List a user's organizations.
     * @param user - The authenticated user.
     * @returns The organizations.
     * @throws InternalServerErrorException if the organizations listing fails.
     */
    @Get("organizations")
    async listOrganizations(@CurrentUser() user: AuthenticatedUser) {
        try {
            const organizations = await this.authService.listOrganizations(user);
            return organizations;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.AUTH_LIST_ORGANIZATIONS_FAILED,
                error
            );
            throw error;
        }
    }

    /**
     * Switch a user's organization.
     * @param user - The authenticated user.
     * @param body - The switch organization data.
     * @param req - The request.
     * @returns The switch organization response.
     * @throws InternalServerErrorException if the switch organization fails.
     */
    @Post("switch-organization")
    async switchOrganization(
        @CurrentUser() user: AuthenticatedUser,
        @Body() body: SwitchOrganizationDto,
        @Req() req: Request
    ) {
        try {
            const switchOrganization = await this.authService.switchOrganization(
                user,
                body.organizationId,
                req.ip
            );
            return switchOrganization;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.AUTH_SWITCH_ORGANIZATION_FAILED,
                error
            );
            throw error;
        }
    }
}