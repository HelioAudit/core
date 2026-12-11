import "dotenv/config";
import { DataSource } from "typeorm";
import { buildTypeOrmOptions } from "./database-options";

/**
 * TypeORM CLI entry (migration:run | revert | show).
 */
export default new DataSource(buildTypeOrmOptions());