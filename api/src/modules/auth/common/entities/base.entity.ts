import { Column, PrimaryGeneratedColumn } from "typeorm";
import { bigintColumnTransformer } from "./bigint.transformer";

export { bigintColumnTransformer } from "./bigint.transformer";

export abstract class BaseEntity {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "bigint", transformer: bigintColumnTransformer })
    createdAt!: number;

    @Column({ type: "bigint", transformer: bigintColumnTransformer })
    updatedAt!: number;

    @Column({
        type: "bigint",
        nullable: true,
        transformer: bigintColumnTransformer,
    })
    deletedAt!: number | null;

    @Column({ type: "jsonb", default: {} })
    metadata!: Record<string, unknown>;

    @Column({ type: "varchar", length: 50, default: "ACTIVE" })
    status!: string;
}