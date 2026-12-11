import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { FindOptionsSelect } from "typeorm";
import { Repository } from "typeorm";
import { applySoftDelete } from "../common/repositories/base.repository";
import { activeOnly } from "../common/utils/query.util";
import { nowMs } from "../common/utils/date.util";
import { UserEntity } from "../entities/user.entity";

/** Default columns for reads that must include `password` (`select: false` on entity). */
const USER_SELECT_WITH_PASSWORD: FindOptionsSelect<UserEntity> = {
    id: true,
    organizationId: true,
    lastActiveOrganizationId: true,
    name: true,
    email: true,
    password: true,
    emailVerified: true,
    lastLoginAt: true,
    createdBy: true,
    updatedBy: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    metadata: true,
    status: true,
};

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly usersRepository: Repository<UserEntity>
    ) { }

    /**
     * Find a user by ID.
     * @param id - The user ID.
     * @param withPassword - Whether to include the password.
     * @returns The user.
     * @throws NotFoundException if the user is not found.
     */
    findById(id: string, withPassword = false): Promise<UserEntity | null> {
        return this.usersRepository.findOne({
            where: activeOnly<UserEntity>({ id }),
            ...(withPassword ? { select: USER_SELECT_WITH_PASSWORD } : {}),
        });
    }

    /**
     * Find a user by ID or fail.
     * @param id - The user ID.
     * @param withPassword - Whether to include the password.
     * @returns The user.
     * @throws NotFoundException if the user is not found.
     */
    async findByIdOrFail(id: string, withPassword = false): Promise<UserEntity> {
        const user = await this.findById(id, withPassword);
        if (!user) {
            throw new NotFoundException("User not found.");
        }
        return user;
    }

    /**
     * Find a user by email.
     * @param email - The email.
     * @param withPassword - Whether to include the password.
     * @returns The user.
     * @throws NotFoundException if the user is not found.
     */
    findByEmail(email: string, withPassword = false): Promise<UserEntity | null> {
        const normalized = email.trim().toLowerCase();
        return this.usersRepository.findOne({
            where: activeOnly<UserEntity>({ email: normalized }),
            ...(withPassword ? { select: USER_SELECT_WITH_PASSWORD } : {}),
        });
    }

    /**
     * Create a user.
     * @param data - The user data.
     * @returns The user.
     * @throws InternalServerErrorException if the user creation fails.
     */
    async create(data: Partial<UserEntity>): Promise<UserEntity> {
        const now = nowMs();
        const user = this.usersRepository.create({
            ...data,
            email: data.email?.trim().toLowerCase(),
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            metadata: data.metadata ?? {},
            status: data.status ?? "ACTIVE",
        });
        return this.usersRepository.save(user);
    }

    /**
     * Save a user.
     * @param user - The user.
     * @returns The user.
     * @throws InternalServerErrorException if the user saving fails.
     */
    async save(user: UserEntity): Promise<UserEntity> {
        user.updatedAt = nowMs();
        return this.usersRepository.save(user);
    }

    /**
     * Soft delete a user.
     * @param user - The user.
     * @returns The user.
     * @throws InternalServerErrorException if the user soft deletion fails.
     */
    async softDelete(user: UserEntity): Promise<UserEntity> {
        applySoftDelete(user);
        user.updatedAt = nowMs();
        return this.usersRepository.save(user);
    }

    /**
     * List users by organization.
     * @param organizationId - The organization ID.
     * @returns The users.
     * @throws InternalServerErrorException if the users listing fails.
     */
    listByOrganization(organizationId: string): Promise<UserEntity[]> {
        return this.usersRepository.find({
            where: activeOnly<UserEntity>({ organizationId }),
            order: { createdAt: "DESC" },
        });
    }
}