import { join } from "path";
import type { DataSourceOptions } from "typeorm";

const migrationsGlob = join(
    __dirname,
    "..",
    "modules",
    "**",
    "migrations",
    "*.{ts,js}"
);

/**
 * 
 * @returns 
 */
export function buildTypeOrmOptions(): DataSourceOptions {
    const shared = {
        type: "postgres" as const,
        synchronize: false,
        migrationsRun: false,
        migrations: [migrationsGlob],
        autoLoadEntities: true,
        logging: process.env.DATABASE_LOGGING === "true",
    };

    const databaseUrl = process.env.DATABASE_URL?.trim();
    if (databaseUrl) {
        return { ...shared, url: databaseUrl };
    }

    return {
        ...shared,
        host: process.env.DATABASE_HOST ?? "localhost",
        port: Number(process.env.DATABASE_PORT ?? 5432),
        username: process.env.DATABASE_USER ?? "postgres",
        password: process.env.DATABASE_PASSWORD ?? "postgres",
        database: process.env.DATABASE_NAME ?? "helioaudit",
    };
}