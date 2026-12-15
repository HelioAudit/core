import {
    Body,
    Controller,
    Get,
    Logger,
    Param,
    Post,
    Req,
} from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "../../auth.service";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Public } from "../../common/decorators/public.decorator";
import { LOG_MESSAGES } from "../../common/constants/messages";
import { InviteRegisterDto } from "../../common/dto/invite-register.dto";
import type { AuthenticatedUser } from "../../common/types/auth-request.type";

@Controller("invites")
export class InvitesController {
    private readonly logger = new Logger(InvitesController.name);

    constructor(private readonly authService: AuthService) { }
    /**
     * Preview an organization invite.
     * @param token - The invite token.
     * @returns The invite preview.
     * @throws InternalServerErrorException if the invite preview fails.
     */
    @Public()
    @Get(":token")
    async preview(@Param("token") token: string) {
        try {
            const invitePreview = await this.authService.invitePreview(token);
            return invitePreview;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.INVITES_PREVIEW_FAILED, error);
            throw error;
        }
    }

    /**
     * Register via an organization invite.
     * @param token - The invite token.
     * @param body - The register data.
     * @param req - The request.
     * @returns The register response.
     * @throws InternalServerErrorException if the register fails.
     */
    @Public()
    @Post(":token/register")
    async register(
        @Param("token") token: string,
        @Body() body: InviteRegisterDto,
        @Req() req: Request
    ) {
        try {
            const registerResponse = await this.authService.inviteRegister(token, body, req.ip);
            return registerResponse;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.INVITES_REGISTER_FAILED, error);
            throw error;
        }
    }

    /**
     * Accept an organization invite.
     * @param token - The invite token.
     * @param user - The authenticated user.
     * @returns The accept response.
     * @throws InternalServerErrorException if the invite acceptance fails.
     */
    @Post(":token/accept")
    async accept(
        @Param("token") token: string,
        @CurrentUser() user: AuthenticatedUser
    ) {
        try {
            const acceptResponse = await this.authService.inviteAccept(user, token);
            return acceptResponse;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.INVITES_ACCEPT_FAILED, error);
            throw error;
        }
    }
}