import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository } from "typeorm";
import { nowMs } from "../common/utils/date.util";
import { UserSessionEntity } from "../entities/user-session.entity";

@Injectable()
export class UserSessionsService {
    constructor(
        @InjectRepository(UserSessionEntity)
        private readonly sessionsRepository: Repository<UserSessionEntity>
    ) { }

    /**
     * Find a session by access token hash.
     * @param accessTokenHash - The access token hash.
     * @returns The session.
     * @throws NotFoundException if the session is not found.
     */
    findByAccessTokenHash(
        accessTokenHash: string
    ): Promise<UserSessionEntity | null> {
        return this.sessionsRepository.findOne({
            where: {
                accessTokenHash,
                deletedAt: IsNull(),
                revokedAt: IsNull(),
            },
            relations: { user: true },
        });
    }

    /**
     * Find a session by refresh token hash.
     * @param refreshTokenHash - The refresh token hash.
     * @returns The session.
     * @throws NotFoundException if the session is not found.
     */
    findByRefreshTokenHash(
        refreshTokenHash: string
    ): Promise<UserSessionEntity | null> {
        return this.sessionsRepository.findOne({
            where: {
                refreshTokenHash,
                deletedAt: IsNull(),
                revokedAt: IsNull(),
            },
            relations: { user: true },
        });
    }

    /**
     * Find a session by ID or fail.
     * @param id - The session ID.
     * @returns The session.
     * @throws NotFoundException if the session is not found.
     */
    async findByIdOrFail(id: string): Promise<UserSessionEntity> {
        const session = await this.sessionsRepository.findOne({
            where: { id, deletedAt: IsNull() },
            relations: { user: true },
        });
        if (!session) {
            throw new NotFoundException("Session not found.");
        }
        return session;
    }

    /**
     * Create a session.
     * @param data - The session data.
     * @returns The session.
     * @throws InternalServerErrorException if the session creation fails.
     */
    async create(
        data: Pick<
            UserSessionEntity,
            | "userId"
            | "refreshTokenHash"
            | "accessTokenHash"
            | "accessTokenExpiresAt"
            | "refreshTokenExpiresAt"
            | "ipAddress"
        >
    ): Promise<UserSessionEntity> {
        const now = nowMs();
        const session = this.sessionsRepository.create({
            ...data,
            lastActivityAt: now,
            revokedAt: null,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            metadata: {},
            status: "ACTIVE",
        });
        return this.sessionsRepository.save(session);
    }

    /**
     * Save a session.
     * @param session - The session.
     * @returns The session.
     * @throws InternalServerErrorException if the session saving fails.
     */
    async save(session: UserSessionEntity): Promise<UserSessionEntity> {
        session.updatedAt = nowMs();
        return this.sessionsRepository.save(session);
    }

    /**
     * Revoke a session.
     * @param session - The session.
     * @returns The session.
     * @throws InternalServerErrorException if the session revocation fails.
     */
    async revoke(session: UserSessionEntity): Promise<UserSessionEntity> {
        session.revokedAt = nowMs();
        session.updatedAt = session.revokedAt;
        return this.sessionsRepository.save(session);
    }

    /**
     * Revoke all sessions for a user.
     * @param userId - The user ID.
     * @returns The void.
     * @throws InternalServerErrorException if the sessions revocation fails.
     */
    async revokeAllForUser(userId: string): Promise<void> {
        const now = nowMs();
        await this.sessionsRepository
            .createQueryBuilder()
            .update(UserSessionEntity)
            .set({ revokedAt: now, updatedAt: now })
            .where("userId = :userId", { userId })
            .andWhere("revokedAt IS NULL")
            .andWhere("deletedAt IS NULL")
            .execute();
    }
}