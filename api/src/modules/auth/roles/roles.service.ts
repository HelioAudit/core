import {
    ConflictException,
    ForbiddenException,
    HttpException,
    Injectable,
    InternalServerErrorException,
    Logger,
    NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository } from "typeorm";
import type { SystemRoleName } from "../common/constants/auth.constants";
import {
    AUTH_MESSAGES,
    ERROR_MESSAGES,
    LOG_MESSAGES,
} from "../common/constants/messages";
import { BaseRepository } from "../common/repositories/base.repository";
import type { AuthenticatedUser } from "../common/types/auth-request.type";
import { assertCanManageTeam } from "../common/utils/org-access.util";
import { activeOnly } from "../common/utils/query.util";
import { RoleEntity } from "../entities/role.entity";
import { nowTimestamp } from "../../../common/utils/timestamp.util";
import { UserRolesService } from "../users/user-roles.service";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";

@Injectable()
export class RolesService {
    private readonly logger = new Logger(RolesService.name);

    constructor(
        @InjectRepository(RoleEntity)
        private readonly rolesRepository: Repository<RoleEntity>,
        private readonly userRolesService: UserRolesService
    ) { }

    /**
     * Create a new role.
     * @param dto - The role data.
     * @param actor - The authenticated user.
     * @returns The created role.
     * @throws ForbiddenException if the role is not allowed to be created.
     * @throws ConflictException if the role already exists.
     * @throws InternalServerErrorException if the role creation fails.
     */
    async create(
        dto: CreateRoleDto,
        actor: AuthenticatedUser
    ): Promise<RoleEntity> {
        try {
            if (dto.isSystem) {
                throw new ForbiddenException(ERROR_MESSAGES.ROLE.SYSTEM_IMMUTABLE);
            }

            const organizationId = dto.organizationId ?? actor.organizationId;
            await this.assertCanManageOrgRoles(actor, organizationId);

            const existing = await this.rolesRepository.findOne({
                where: activeOnly<RoleEntity>({
                    name: dto.name,
                    organizationId,
                }),
            });
            if (existing) {
                throw new ConflictException(ERROR_MESSAGES.ROLE.ALREADY_EXISTS);
            }

            return BaseRepository.createAndSave(this.rolesRepository, {
                organizationId,
                name: dto.name,
                description: dto.description ?? null,
                isSystem: false,
                metadata: dto.metadata ?? {},
            });
        } catch (error) {
            this.logger.error(LOG_MESSAGES.ROLE.CREATE_FAILED(dto.name), error);
            this.rethrow(error, "Failed to create role.");
        }
    }

    /**
     * Find all roles.
     * @param organizationId - The organization ID.
     * @param actor - The authenticated user.
     * @returns The roles.
     * @throws ForbiddenException if the user is not authorized to list roles.
     * @throws InternalServerErrorException if the role listing fails.
     */
    async findAll(
        organizationId: string | undefined,
        actor: AuthenticatedUser
    ): Promise<RoleEntity[]> {
        try {
            const orgId = organizationId ?? actor.organizationId;
            if (organizationId && organizationId !== actor.organizationId) {
                throw new ForbiddenException(AUTH_MESSAGES.FORBIDDEN);
            }

            return this.rolesRepository.find({
                where: [
                    activeOnly<RoleEntity>({
                        isSystem: true,
                        organizationId: IsNull(),
                    }),
                    activeOnly<RoleEntity>({ organizationId: orgId }),
                ],
                order: { createdAt: "DESC" },
            });
        } catch (error) {
            this.logger.error(LOG_MESSAGES.ROLE.LIST_FAILED, error);
            this.rethrow(error, "Failed to list roles.");
        }
    }

    /**
     * Find a role by its ID.
     * @param id - The ID of the role.
     * @param actor - The authenticated user.
     * @returns The role.
     * @throws NotFoundException if the role is not found.
     * @throws InternalServerErrorException if the role retrieval fails.
     */
    async findOne(id: string, actor: AuthenticatedUser): Promise<RoleEntity> {
        try {
            const role = await BaseRepository.findOneOrFail(
                this.rolesRepository,
                { id },
                ERROR_MESSAGES.ROLE.NOT_FOUND
            );
            this.assertCanReadRole(role, actor);
            return role;
        } catch (error) {
            this.logger.error(LOG_MESSAGES.ROLE.FIND_FAILED(id), error);
            this.rethrow(error, "Failed to load role.");
        }
    }

    /**
     * Find a role by its ID.
     * @param id - The ID of the role.
     * @returns The role or null if not found.
     * @throws InternalServerErrorException if the role retrieval fails.
     */
    async findById(id: string): Promise<RoleEntity | null> {
        try {
            return await this.rolesRepository.findOne({
                where: activeOnly<RoleEntity>({ id }),
            });
        } catch (error) {
            this.rethrow(error, "Failed to load role.");
        }
    }

    /**
     * Find a role by its ID or fail.
     * @param id - The ID of the role.
     * @returns The role.
     * @throws NotFoundException if the role is not found.
     */
    async findByIdOrFail(id: string): Promise<RoleEntity> {
        const role = await this.findById(id);
        if (!role) {
            throw new NotFoundException(ERROR_MESSAGES.ROLE.NOT_FOUND);
        }
        return role;
    }

    /**
     * Find a system role by its name.
     * @param name - The name of the role.
     * @returns The role or null if not found.
     * @throws InternalServerErrorException if the role retrieval fails.
     */
    async findSystemRoleByName(
        name: SystemRoleName
    ): Promise<RoleEntity | null> {
        try {
            return await this.rolesRepository.findOne({
                where: activeOnly<RoleEntity>({
                    name,
                    isSystem: true,
                    organizationId: IsNull(),
                }),
            });
        } catch (error) {
            this.rethrow(error, "Failed to load system role.");
        }
    }

    /**
     * Find a system role by its name or fail.
     * @param name - The name of the role.
     * @returns The role.
     * @throws NotFoundException if the role is not found.
     * @throws InternalServerErrorException if the role retrieval fails.
     */
    async findSystemRoleByNameOrFail(
        name: SystemRoleName
    ): Promise<RoleEntity> {
        try {
            const role = await this.findSystemRoleByName(name);
            if (!role) {
                throw new NotFoundException(
                    `System role "${name}" is not configured.`
                );
            }
            return role;
        } catch (error) {
            this.rethrow(error, "Failed to load system role.");
        }
    }

    /**
     * Find a role by its name.
     * @param name - The name of the role.
     * @param organizationId - The organization ID.
     * @returns The role or null if not found.
     * @throws InternalServerErrorException if the role retrieval fails.
     */
    async findByName(
        name: string,
        organizationId?: string | null
    ): Promise<RoleEntity | null> {
        try {
            return await this.rolesRepository.findOne({
                where: activeOnly<RoleEntity>({
                    name,
                    organizationId:
                        organizationId === null || organizationId === undefined
                            ? IsNull()
                            : organizationId,
                }),
            });
        } catch (error) {
            this.logger.error(LOG_MESSAGES.ROLE.FIND_BY_NAME_FAILED(name), error);
            this.rethrow(error, "Failed to load role by name.");
        }
    }

    /**
     * Update a role.
     * @param id - The ID of the role.
     * @param dto - The role data.
     * @param actor - The authenticated user.
     * @returns The updated role.
     * @throws NotFoundException if the role is not found.
     * @throws ForbiddenException if the role is a system role.
     * @throws ConflictException if the role name already exists.
     * @throws InternalServerErrorException if the role update fails.
     */
    async update(
        id: string,
        dto: UpdateRoleDto,
        actor: AuthenticatedUser
    ): Promise<RoleEntity> {
        try {
            const role = await this.findOne(id, actor);
            if (role.isSystem) {
                throw new ForbiddenException(ERROR_MESSAGES.ROLE.SYSTEM_IMMUTABLE);
            }
            await this.assertCanManageOrgRoles(actor, role.organizationId!);

            if (dto.name && dto.name !== role.name) {
                const duplicate = await this.findByName(dto.name, role.organizationId);
                if (duplicate && duplicate.id !== id) {
                    throw new ConflictException(ERROR_MESSAGES.ROLE.ALREADY_EXISTS);
                }
            }

            Object.assign(role, dto);
            role.updatedAt = nowTimestamp();
            return this.rolesRepository.save(role);
        } catch (error) {
            this.logger.error(LOG_MESSAGES.ROLE.UPDATE_FAILED(id), error);
            this.rethrow(error, "Failed to update role.");
        }
    }

    /**
     * Delete a role.
     * @param id - The ID of the role.
     * @param actor - The authenticated user.
     * @returns The deleted role.
     * @throws NotFoundException if the role is not found.
     * @throws ForbiddenException if the role is a system role.
     * @throws InternalServerErrorException if the role deletion fails.
     */
    async remove(id: string, actor: AuthenticatedUser): Promise<void> {
        try {
            const role = await this.findOne(id, actor);
            if (role.isSystem) {
                throw new ForbiddenException(ERROR_MESSAGES.ROLE.SYSTEM_IMMUTABLE);
            }
            await this.assertCanManageOrgRoles(actor, role.organizationId!);
            await BaseRepository.softDeleteEntity(this.rolesRepository, role);
        } catch (error) {
            this.logger.error(LOG_MESSAGES.ROLE.REMOVE_FAILED(id), error);
            this.rethrow(error, "Failed to delete role.");
        }
    }

    /**
     * Assert that the user can manage the organization roles.
     * @param actor - The authenticated user.
     * @param organizationId - The organization ID.
     * @returns The void.
     * @throws ForbiddenException if the user is not authorized to manage the organization roles.
     */
    private async assertCanManageOrgRoles(
        actor: AuthenticatedUser,
        organizationId: string | null
    ): Promise<void> {
        if (!organizationId || organizationId !== actor.organizationId) {
            throw new ForbiddenException(AUTH_MESSAGES.FORBIDDEN);
        }
        const membership = await this.userRolesService.findMembershipOrFail(
            actor.userId,
            organizationId
        );
        assertCanManageTeam(membership.role.name);
    }

    /**
     * Assert that the user can read the role.
     * @param role - The role.
     * @param actor - The authenticated user.
     * @returns The void.
     * @throws ForbiddenException if the user is not authorized to read the role.
     */
    private assertCanReadRole(
        role: RoleEntity,
        actor: AuthenticatedUser
    ): void {
        if (role.isSystem && role.organizationId == null) {
            return;
        }
        if (role.organizationId !== actor.organizationId) {
            throw new ForbiddenException(AUTH_MESSAGES.FORBIDDEN);
        }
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