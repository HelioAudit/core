import {
    Body,
    Controller,
    Delete,
    Get,
    Logger,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
} from "@nestjs/common";
import { AuthService } from "../auth.service";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { LOG_MESSAGES } from "../common/constants/messages";
import { CreateTeamUserDto } from "../common/dto/create-team-user.dto";
import { UpdateTeamUserDto } from "../common/dto/update-team-user.dto";
import type { AuthenticatedUser } from "../common/types/auth-request.type";

@Controller("users")
export class UsersController {
    private readonly logger = new Logger(UsersController.name);

    constructor(private readonly authService: AuthService) { }

    /**
     * List all team users.
     * @param user - The authenticated user.
     * @returns The team users.
     * @throws InternalServerErrorException if the team users listing fails.
     */
    @Get()
    async listTeam(@CurrentUser() user: AuthenticatedUser) {
        try {
            const teamUsers = await this.authService.listTeam(user);
            return teamUsers;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.USERS_LIST_FAILED, error);
            throw error;
        }
    }

    /**
     * Create a team user.
     * @param user - The authenticated user.
     * @param body - The team user data.
     * @returns The team user.
     * @throws InternalServerErrorException if the team user creation fails.
     */
    @Post()
    async createTeamUser(
        @CurrentUser() user: AuthenticatedUser,
        @Body() body: CreateTeamUserDto
    ) {
        try {
            const teamUser = await this.authService.createTeamUser(user, body);
            return teamUser;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.USERS_CREATE_FAILED, error);
            throw error;
        }
    }

    /**
     * Update a team user.
     * @param user - The authenticated user.
     * @param userId - The ID of the team user.
     * @param body - The team user data.
     * @returns The team user.
     * @throws InternalServerErrorException if the team user update fails.
     */
    @Patch(":userId")
    async updateTeamUser(
        @CurrentUser() user: AuthenticatedUser,
        @Param("userId", ParseUUIDPipe) userId: string,
        @Body() body: UpdateTeamUserDto
    ) {
        try {
            const teamUser = await this.authService.updateTeamUser(user, userId, body);
            return teamUser;
        } catch (error) {
            this.logger.error(
                LOG_MESSAGES.CONTROLLER.USERS_PATCH_FAILED(userId),
                error
            );
            throw error;
        }
    }

    /**
     * Delete a team user.
     * @param user - The authenticated user.
     * @param userId - The ID of the team user.
     * @returns The team user.
     * @throws InternalServerErrorException if the team user deletion fails.
     */
    @Delete(":userId")
    async removeTeamUser(
        @CurrentUser() user: AuthenticatedUser,
        @Param("userId", ParseUUIDPipe) userId: string
    ) {
        try {
            const teamUser = await this.authService.removeTeamUser(user, userId);
            return { message: "Team user deleted successfully" };
        } catch (error) {
        this.logger.error(LOG_MESSAGES.CONTROLLER.USERS_DELETE_FAILED(userId), error);
        throw error;
    }
  }
}