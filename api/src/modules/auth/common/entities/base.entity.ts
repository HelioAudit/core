import { Column, PrimaryGeneratedColumn } from "typeorm";
import { bigintTimestampTransformer } from "../../../../common/utils/timestamp.util";

export { bigintTimestampTransformer } from "../../../../common/utils/timestamp.util";

export abstract class BaseEntity {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "bigint", transformer: bigintTimestampTransformer })
    createdAt!: number;

    @Column({ type: "bigint", transformer: bigintTimestampTransformer })
    updatedAt!: number;

    @Column({
        type: "bigint",
        nullable: true,
        transformer: bigintTimestampTransformer,
    })
    deletedAt!: number | null;

    @Column({ type: "jsonb", default: {} })
    metadata!: Record<string, unknown>;

    @Column({ type: "varchar", length: 50, default: "ACTIVE" })
    status!: string;
}