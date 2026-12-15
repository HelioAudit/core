import {
    MigrationInterface,
    QueryRunner,
    Table,
    TableForeignKey,
    TableIndex,
} from "typeorm";
import { BASE_ENTITY_COLUMNS } from "./helpers/migration-columns";

export class CreateOrganizationInvitesTable1753871200000 implements MigrationInterface {
    name = "CreateOrganizationInvitesTable1753871200000";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "organizationInvites",
                columns: [
                    ...BASE_ENTITY_COLUMNS,
                    {
                        name: "organizationId",
                        type: "uuid",
                    },
                    {
                        name: "roleId",
                        type: "uuid",
                    },
                    {
                        name: "email",
                        type: "varchar",
                        length: "255",
                    },
                    {
                        name: "tokenHash",
                        type: "varchar",
                        length: "255",
                    },
                    {
                        name: "expiresAt",
                        type: "bigint",
                    },
                    {
                        name: "invitedBy",
                        type: "uuid",
                        isNullable: true,
                    },
                    {
                        name: "acceptedAt",
                        type: "bigint",
                        isNullable: true,
                    },
                    {
                        name: "revokedAt",
                        type: "bigint",
                        isNullable: true,
                    },
                ],
            }),
            true
        );

        await queryRunner.createForeignKeys("organizationInvites", [
            new TableForeignKey({
                columnNames: ["organizationId"],
                referencedTableName: "organizations",
                referencedColumnNames: ["id"]
            }),
            new TableForeignKey({
                columnNames: ["roleId"],
                referencedTableName: "roles",
                referencedColumnNames: ["id"],
                onDelete: "RESTRICT",
            }),
            new TableForeignKey({
                columnNames: ["invitedBy"],
                referencedTableName: "users",
                referencedColumnNames: ["id"],
                onDelete: "SET NULL",
            }),
        ]);

        await queryRunner.createIndex(
            "organizationInvites",
            new TableIndex({
                name: "IDX_organizationInvites_tokenHash_unique",
                columnNames: ["tokenHash"],
                isUnique: true,
                where: `"deletedAt" IS NULL`,
            })
        );

        await queryRunner.createIndex(
            "organizationInvites",
            new TableIndex({
                name: "IDX_organizationInvites_pending_org_email",
                columnNames: ["organizationId", "email"],
                where: `"acceptedAt" IS NULL AND "revokedAt" IS NULL AND "deletedAt" IS NULL`,
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("organizationInvites", true);
    }
}