import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { activeOnly } from "../common/utils/query.util";
import { nowTimestamp } from "../../../common/utils/timestamp.util";
import { UserRoleEntity } from "../entities/user-role.entity";

@Injectable()
export class UserRolesService {
    constructor(
        @InjectRepository(UserRoleEntity)
        private readonly userRolesRepository: Repository<UserRoleEntity>
    ) { }

    /**
     * Find a user membership.
     * @param userId - The user ID.
     * @param organizationId - The organization ID.
     * @returns The user membership.
     * @throws NotFoundException if the user membership is not found.
     */
    findMembership(
        userId: string,
        organizationId: string
    ): Promise<UserRoleEntity | null> {
        return this.userRolesRepository.findOne({
            where: activeOnly<UserRoleEntity>({ userId, organizationId }),
            relations: { role: true },
        });
    }

    /**
     * Find a user membership or fail.
     * @param userId - The user ID.
     * @param organizationId - The organization ID.
     * @returns The user membership.
     * @throws NotFoundException if the user membership is not found.
     */
    async findMembershipOrFail(
        userId: string,
        organizationId: string
    ): Promise<UserRoleEntity> {
        const membership = await this.findMembership(userId, organizationId);
        if (!membership) {
            throw new NotFoundException("Organization membership not found.");
        }
        return membership;
    }

    /**
     * List user memberships by organization.
     * @param organizationId - The organization ID.
     * @returns The user memberships.
     * @throws InternalServerErrorException if the user memberships listing fails.
     */
    listByOrganization(organizationId: string): Promise<UserRoleEntity[]> {
        return this.userRolesRepository.find({
            where: activeOnly<UserRoleEntity>({ organizationId }),
            relations: { user: true, role: true },
            order: { createdAt: "ASC" },
        });
    }

    /**
     * List organizations for a user.
     * @param userId - The user ID.
     * @returns The organizations.
     * @throws InternalServerErrorException if the organizations listing fails.
     */
    listOrganizationsForUser(userId: string): Promise<UserRoleEntity[]> {
        return this.userRolesRepository.find({
            where: activeOnly<UserRoleEntity>({ userId }),
            relations: { organization: true, role: true },
            order: { createdAt: "ASC" },
        });
    }

    /**
     * Assign a role to a user.
     * @param data - The role assignment data.
     * @returns The role assignment.
     * @throws InternalServerErrorException if the role assignment fails.
     */
    async assign(data: {
        userId: string;
        roleId: string;
        organizationId: string;
        assignedBy?: string | null;
    }): Promise<UserRoleEntity> {
        const now = nowTimestamp();
        const row = this.userRolesRepository.create({
            ...data,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            metadata: {},
            status: "ACTIVE",
        });
        return this.userRolesRepository.save(row);
    }

    /**
     * Save a user membership.
     * @param membership - The user membership.
     * @returns The user membership.
     * @throws InternalServerErrorException if the user membership saving fails.
     */
    async save(membership: UserRoleEntity): Promise<UserRoleEntity> {
        membership.updatedAt = nowTimestamp();
        return this.userRolesRepository.save(membership);
    }
}