import { IsNull, type FindOptionsWhere } from "typeorm";

export function activeOnly<T extends { deletedAt: number | null }>(
  where: FindOptionsWhere<T> = {} as FindOptionsWhere<T>
): FindOptionsWhere<T> {
  return { ...where, deletedAt: IsNull() } as FindOptionsWhere<T>;
}