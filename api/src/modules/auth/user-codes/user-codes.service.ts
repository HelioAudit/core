import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository } from "typeorm";
import { nowTimestamp } from "../../../common/utils/timestamp.util";
import { nowMs } from "../common/utils/date.util";
import { UserCodeEntity } from "../entities/user-code.entity";

@Injectable()
export class UserCodesService {
    constructor(
        @InjectRepository(UserCodeEntity)
        private readonly codesRepository: Repository<UserCodeEntity>
    ) { }

    /**
     * Find the latest active code for a user and type.
     * @param userId - The user ID.
     * @param type - The code type.
     * @returns The latest active code.
     * @throws InternalServerErrorException if the code retrieval fails.
     */
    findLatestActive(
        userId: string,
        type: string
    ): Promise<UserCodeEntity | null> {
        return this.codesRepository.findOne({
            where: {
                userId,
                type,
                deletedAt: IsNull(),
                verifiedAt: IsNull(),
            },
            order: { createdAt: "DESC" },
        });
    }

    /**
     * Create a user code.
     * @param data - The code data.
     * @returns The code.
     * @throws InternalServerErrorException if the code creation fails.
     */
    async create(data: {
        userId: string;
        code: string;
        type: string;
        expiresAt: number;
    }): Promise<UserCodeEntity> {
        const now = nowMs();
        const row = this.codesRepository.create({
            ...data,
            attempts: 0,
            verifiedAt: null,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            metadata: {},
            status: "ACTIVE",
        });
        return this.codesRepository.save(row);
    }

    /**
     * Save a user code.
     * @param code - The code.
     * @returns The code.
     * @throws InternalServerErrorException if the code saving fails.
     */
    async save(code: UserCodeEntity): Promise<UserCodeEntity> {
        code.updatedAt = nowMs();
        return this.codesRepository.save(code);
    }

    /**
     * Soft-delete active unverified codes for a user and type (before issuing a new code).
     */
    async softDeleteActiveForUser(userId: string, type: string): Promise<void> {
        const rows = await this.codesRepository.find({
            where: {
                userId,
                type,
                deletedAt: IsNull(),
                verifiedAt: IsNull(),
            },
        });
        const now = nowTimestamp();
        for (const row of rows) {
            row.deletedAt = now;
            row.updatedAt = now;
            await this.codesRepository.save(row);
        }
    }
}