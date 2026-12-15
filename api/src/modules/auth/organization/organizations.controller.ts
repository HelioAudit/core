import {
    Body,
    Controller,
    Delete,
    Get,
    Logger,
    Param,
    ParseUUIDPipe,
    Post,
} from "@nestjs/common";
import { AuthService } from "../auth.service";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { LOG_MESSAGES } from "../common/constants/messages";
import { CreateInviteDto } from "../common/dto/create-invite.dto";
import { TransferOwnershipDto } from "../common/dto/transfer-ownership.dto";
import type { AuthenticatedUser } from "../common/types/auth-request.type";

@Controller("organizations")
export class OrganizationsController {
    private readonly logger = new Logger(OrganizationsController.name);

    constructor(private readonly authService: AuthService) { }

    /**
     * Create an organization invite.
     * @param user - The authenticated user.
     * @param organizationId - The organization ID.
     * @param body - The invite data.
     * @returns The invite.
     * @throws InternalServerErrorException if the invite creation fails.
     */
    @Post(":id/invites")
    async createInvite(
        @CurrentUser() user: AuthenticatedUser,
        @Param("id", ParseUUIDPipe) organizationId: string,
        @Body() body: CreateInviteDto
    ) {
        try {
            const createInviteResponse = await this.authService.createInvite(user, organizationId, body);
            return createInviteResponse;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.ORGANIZATIONS_CREATE_INVITE_FAILED,
                error
            );
            throw error;
        }
    }

    /**
     * List organization invites.
     * @param user - The authenticated user.
     * @param organizationId - The organization ID.
     * @returns The invites.
     * @throws InternalServerErrorException if the invites listing fails.
     */
    @Get(":id/invites")
    async listInvites(
        @CurrentUser() user: AuthenticatedUser,
        @Param("id", ParseUUIDPipe) organizationId: string
    ) {
        try {
            const invites = await this.authService.listInvites(user, organizationId);
            return invites;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.ORGANIZATIONS_LIST_INVITES_FAILED,
                error
            );
            throw error;
        }
    }

    /**
     * Revoke an organization invite.
     * @param user - The authenticated user.
     * @param organizationId - The organization ID.
     * @param inviteId - The invite ID.
     * @returns The revoke invite response.
     * @throws InternalServerErrorException if the invite revocation fails.
     */
    @Delete(":id/invites/:inviteId")
    async revokeInvite(
        @CurrentUser() user: AuthenticatedUser,
        @Param("id", ParseUUIDPipe) organizationId: string,
        @Param("inviteId", ParseUUIDPipe) inviteId: string
    ) {
        try {
            const revokeInviteResponse = await this.authService.revokeInvite(
                user,
                organizationId,
                inviteId
            );
            return revokeInviteResponse;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.ORGANIZATIONS_REVOKE_INVITE_FAILED,
                error
            );
            throw error;
        }
    }

    /**
     * Transfer ownership of an organization.
     * @param user - The authenticated user.
     * @param organizationId - The organization ID.
     * @param body - The transfer ownership data.
     * @returns The transfer ownership response.
     * @throws InternalServerErrorException if the ownership transfer fails.
     */
    @Post(":id/transfer-ownership")
    async transferOwnership(
        @CurrentUser() user: AuthenticatedUser,
        @Param("id", ParseUUIDPipe) organizationId: string,
        @Body() body: TransferOwnershipDto
    ) {
        try {
            const transferOwnershipResponse = await this.authService.transferOwnership(
                user,
                organizationId,
                body.newOwnerUserId
            );
            return transferOwnershipResponse;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.ORGANIZATIONS_TRANSFER_OWNERSHIP_FAILED,
                error
            );
            throw error;
        }
    }
}