import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { bigintTimestampTransformer } from "../../../common/utils/timestamp.util";
import { BaseEntity } from "../common/entities/base.entity";
import { UserEntity } from "./user.entity";

@Entity("userSessions")
export class UserSessionEntity extends BaseEntity {
    @Column({ type: "uuid" })
    userId!: string;

    @Column({ type: "varchar", length: 255 })
    refreshTokenHash!: string;

    @Column({ type: "varchar", length: 255 })
    accessTokenHash!: string;

    @Column({ type: "bigint", transformer: bigintTimestampTransformer })
    accessTokenExpiresAt!: number;

    @Column({ type: "bigint", transformer: bigintTimestampTransformer })
    refreshTokenExpiresAt!: number;

    @Column({ type: "varchar", length: 45, nullable: true })
    ipAddress!: string | null;

    @Column({
        type: "bigint",
        nullable: true,
        transformer: bigintTimestampTransformer,
    })
    lastActivityAt!: number | null;

    @Column({
        type: "bigint",
        nullable: true,
        transformer: bigintTimestampTransformer,
    })
    revokedAt!: number | null;

    @ManyToOne(() => UserEntity)
    @JoinColumn({ name: "userId" })
    user!: UserEntity;
}