import { MigrationInterface, QueryRunner } from "typeorm";
import { SYSTEM_ROLES } from "../common/constants/auth.constants";
import { ROLE_DESCRIPTIONS } from "../common/constants/messages";
import { nowTimestamp } from "../../../common/utils/timestamp.util";

export class SeedSystemRoles1753870800000 implements MigrationInterface {
    name = "SeedSystemRoles1753870800000";

    public async up(queryRunner: QueryRunner): Promise<void> {
        const currentTimestamp = nowTimestamp();
        const base = {
            isSystem: true,
            organizationId: null,
            status: "ACTIVE",
            metadata: {},
            createdAt: currentTimestamp,
            updatedAt: currentTimestamp,
        };

        const roles = [
            { name: SYSTEM_ROLES.OWNER, description: ROLE_DESCRIPTIONS.OWNER },
            { name: SYSTEM_ROLES.ADMIN, description: ROLE_DESCRIPTIONS.ADMIN },
            { name: SYSTEM_ROLES.MEMBER, description: ROLE_DESCRIPTIONS.MEMBER },
        ];

        for (const role of roles) {
            await queryRunner.manager
                .createQueryBuilder()
                .insert()
                .into("roles")
                .values({ ...base, ...role })
                .orIgnore()
                .execute();
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.manager
            .createQueryBuilder()
            .delete()
            .from("roles")
            .where("organizationId IS NULL")
            .andWhere("isSystem = :isSystem", { isSystem: true })
            .andWhere("name IN (:...names)", {
                names: [SYSTEM_ROLES.OWNER, SYSTEM_ROLES.ADMIN, SYSTEM_ROLES.MEMBER],
            })
            .execute();
    }
}