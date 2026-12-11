import { NotFoundException } from "@nestjs/common";
import { IsNull, type FindOptionsWhere, type Repository } from "typeorm";
import { nowTimestamp } from "../../../../common/utils/timestamp.util";
import type { BaseEntity } from "../entities/base.entity";

export function applySoftDelete<T extends { deletedAt: number | null }>(
    entity: T
): T {
    entity.deletedAt = nowTimestamp();
    return entity;
}

export function isSoftDeleted(entity: {
    deletedAt: number | null;
}): boolean {
    return entity.deletedAt != null;
}

export class BaseRepository {
    static async createAndSave<T extends BaseEntity>(
        repository: Repository<T>,
        data: Partial<T>
    ): Promise<T> {
        const now = nowTimestamp();
        const entity = repository.create({
            ...data,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            status: data.status ?? "ACTIVE",
            metadata: data.metadata ?? {},
        } as T);
        return repository.save(entity);
    }

    static async findOneOrFail<T extends BaseEntity>(
        repository: Repository<T>,
        where: FindOptionsWhere<T>,
        message: string
    ): Promise<T> {
        const row = await repository.findOne({
            where: { ...where, deletedAt: IsNull() } as FindOptionsWhere<T>,
        });
        if (!row) {
            throw new NotFoundException(message);
        }
        return row;
    }

    static async softDeleteEntity<T extends BaseEntity>(
        repository: Repository<T>,
        entity: T
    ): Promise<T> {
        entity.deletedAt = nowTimestamp();
        entity.updatedAt = entity.deletedAt;
        return repository.save(entity);
    }
}