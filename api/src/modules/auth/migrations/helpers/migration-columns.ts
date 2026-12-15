import { TableColumn } from "typeorm";

/** Shared columns for every auth-domain table (bigint Unix ms timestamps). */
export const BASE_ENTITY_COLUMNS: TableColumn[] = [
  new TableColumn({
    name: "id",
    type: "uuid",
    isPrimary: true,
    default: "gen_random_uuid()",
  }),
  new TableColumn({
    name: "createdAt",
    type: "bigint",
  }),
  new TableColumn({
    name: "updatedAt",
    type: "bigint",
  }),
  new TableColumn({
    name: "deletedAt",
    type: "bigint",
    isNullable: true,
  }),
  new TableColumn({
    name: "metadata",
    type: "jsonb",
    default: "'{}'",
  }),
  new TableColumn({
    name: "status",
    type: "varchar",
    length: "50",
    default: "'ACTIVE'",
  }),
];