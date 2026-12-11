import {
    MigrationInterface,
    QueryRunner,
    Table,
    TableForeignKey,
    TableIndex,
} from "typeorm";
import { BASE_ENTITY_COLUMNS } from "./helpers/migration-columns";

export class CreateUsersTable1753870300000 implements MigrationInterface {
    name = "CreateUsersTable1753870300000";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "users",
                columns: [
                    ...BASE_ENTITY_COLUMNS,
                    {
                        name: "organizationId",
                        type: "uuid",
                    },
                    {
                        name: "lastActiveOrganizationId",
                        type: "uuid",
                        isNullable: true,
                    },
                    {
                        name: "name",
                        type: "varchar",
                        length: "255",
                    },
                    {
                        name: "email",
                        type: "varchar",
                        length: "255",
                    },
                    {
                        name: "password",
                        type: "varchar",
                        length: "255",
                    },
                    {
                        name: "emailVerified",
                        type: "boolean",
                        default: false,
                    },
                    {
                        name: "lastLoginAt",
                        type: "bigint",
                        isNullable: true,
                    },
                    {
                        name: "createdBy",
                        type: "uuid",
                        isNullable: true,
                    },
                    {
                        name: "updatedBy",
                        type: "uuid",
                        isNullable: true,
                    },
                ],
            }),
            true
        );

        await queryRunner.createForeignKey(
            "users",
            new TableForeignKey({
                columnNames: ["organizationId"],
                referencedTableName: "organizations",
                referencedColumnNames: ["id"],
                onDelete: "RESTRICT",
            })
        );

        await queryRunner.createForeignKey(
            "users",
            new TableForeignKey({
                columnNames: ["lastActiveOrganizationId"],
                referencedTableName: "organizations",
                referencedColumnNames: ["id"],
                onDelete: "SET NULL",
            })
        );

        await queryRunner.createForeignKey(
            "organizations",
            new TableForeignKey({
                columnNames: ["ownerId"],
                referencedTableName: "users",
                referencedColumnNames: ["id"],
                onDelete: "SET NULL",
            })
        );

        await queryRunner.createIndex(
            "users",
            new TableIndex({
                name: "IDX_users_email_unique",
                columnNames: ["email"],
                isUnique: true,
                where: `"deletedAt" IS NULL`,
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        const orgTable = await queryRunner.getTable("organizations");
        const ownerFk = orgTable?.foreignKeys.find((k) =>
            k.columnNames.includes("ownerId")
        );
        if (ownerFk) {
            await queryRunner.dropForeignKey("organizations", ownerFk);
        }
        await queryRunner.dropTable("users", true);
    }
}