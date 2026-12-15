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
    Query,
} from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { LOG_MESSAGES } from "../common/constants/messages";
import type { AuthenticatedUser } from "../common/types/auth-request.type";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";
import { RolesService } from "./roles.service";

@Controller("roles")
export class RolesController {
    private readonly logger = new Logger(RolesController.name);

    constructor(private readonly rolesService: RolesService) { }

    /**
     * Create a new role.
     * @param dto - The role data.
     * @param user - The authenticated user.
     * @returns The created role.
     * @throws BadRequestException if the role name is already taken.
     * @throws ForbiddenException if the user is not authorized to create a role.
     * @throws InternalServerErrorException if the role creation fails.
     */
    @Post()
    async create(
        @Body() dto: CreateRoleDto,
        @CurrentUser() user: AuthenticatedUser
    ) {
        try {
            const role = await this.rolesService.create(dto, user);
            return role;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.ROLES_CREATE_FAILED, error);
            throw error;
        }
    }

    /**
     * Get all roles.
     * @param organizationId - The organization ID.
     * @param user - The authenticated user.
     * @returns The roles.
     * @throws ForbiddenException if the user is not authorized to list roles.
     * @throws InternalServerErrorException if the role listing fails.
     */
    @Get()
    async findAll(
        @Query("organizationId") organizationId: string | undefined,
        @CurrentUser() user: AuthenticatedUser
    ) {
        try {
            const roles = await this.rolesService.findAll(organizationId, user);
            return roles;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.ROLES_LIST_FAILED, error);
            throw error;
        }
    }

    /**
     * Get a role by its ID.
     * @param id - The ID of the role.
     * @param user - The authenticated user.
     * @returns The role.
     * @throws NotFoundException if the role is not found.
     * @throws InternalServerErrorException if the role retrieval fails.
     */
    @Get(":id")
    async findOne(
        @Param("id", ParseUUIDPipe) id: string,
        @CurrentUser() user: AuthenticatedUser
    ) {
        try {
            const role = await this.rolesService.findOne(id, user);
            return role;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.ROLES_GET_FAILED(id), error);
            throw error;
        }
    }

    /**
     * Update a role.
     * @param id - The ID of the role.
     * @param dto - The role data.
     * @param user - The authenticated user.
     * @returns The updated role.
     * @throws NotFoundException if the role is not found.
     * @throws InternalServerErrorException if the role update fails.
     */                                                                                                                                                                     
    @Patch(":id")
    async update(
        @Param("id", ParseUUIDPipe) id: string,
        @Body() dto: UpdateRoleDto,
        @CurrentUser() user: AuthenticatedUser
    ) {
        try {
            const role = await this.rolesService.update(id, dto, user);
            return role;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.ROLES_PATCH_FAILED(id), error);
            throw error;
        }
    }

    /**
     * Delete a role.
     * @param id - The ID of the role.
     * @param user - The authenticated user.
     * @returns The deleted role.
     * @throws NotFoundException if the role is not found.
     * @throws InternalServerErrorException if the role deletion fails.
     */
    @Delete(":id")
    async remove(
        @Param("id", ParseUUIDPipe) id: string,
        @CurrentUser() user: AuthenticatedUser
    ) {
        try {
            const role = await this.rolesService.remove(id, user);
            return { message: "Role deleted successfully" };
        } catch (error) {
            this.logger.error(LOG_MESSAGES.CONTROLLER.ROLES_DELETE_FAILED(id), error);
            throw error;
        }
    }
}