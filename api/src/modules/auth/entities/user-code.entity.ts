import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { bigintTimestampTransformer } from "../../../common/utils/timestamp.util";
import { BaseEntity } from "../common/entities/base.entity";
import { UserEntity } from "./user.entity";

@Entity("userCodes")
export class UserCodeEntity extends BaseEntity {
    @Column({ type: "uuid" })
    userId!: string;

    @Column({ type: "varchar", length: 255 })
    code!: string;

    @Column({ type: "varchar", length: 50 })
    type!: string;

    @Column({ type: "bigint", transformer: bigintTimestampTransformer })
    expiresAt!: number;

    @Column({
        type: "bigint",
        nullable: true,
        transformer: bigintTimestampTransformer,
    })
    verifiedAt!: number | null;

    @Column({ type: "int", default: 0 })
    attempts!: number;

    @ManyToOne(() => UserEntity)
    @JoinColumn({ name: "userId" })
    user!: UserEntity;
}