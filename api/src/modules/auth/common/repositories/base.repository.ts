import { nowTimestamp } from "../../../../common/utils/timestamp.util";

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