import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { bigintTimestampTransformer } from "../../../common/utils/timestamp.util";
import { BaseEntity } from "../common/entities/base.entity";
import { OrganizationEntity } from "./organization.entity";
import { RoleEntity } from "./role.entity";
import { UserEntity } from "./user.entity";

@Entity("organizationInvites")
export class OrganizationInviteEntity extends BaseEntity {
    @Column({ type: "uuid" })
    organizationId!: string;

    @Column({ type: "uuid" })
    roleId!: string;

    @Column({ type: "varchar", length: 255 })
    email!: string;

    @Column({ type: "varchar", length: 255 })
    tokenHash!: string;

    @Column({ type: "bigint", transformer: bigintTimestampTransformer })
    expiresAt!: number;

    @Column({ type: "uuid", nullable: true })
    invitedBy!: string | null;

    @Column({
        type: "bigint",
        nullable: true,
        transformer: bigintTimestampTransformer,
    })
    acceptedAt!: number | null;

    @Column({
        type: "bigint",
        nullable: true,
        transformer: bigintTimestampTransformer,
    })
    revokedAt!: number | null;

    @ManyToOne(() => OrganizationEntity)
    @JoinColumn({ name: "organizationId" })
    organization!: OrganizationEntity;

    @ManyToOne(() => RoleEntity)
    @JoinColumn({ name: "roleId" })
    role!: RoleEntity;

    @ManyToOne(() => UserEntity, { nullable: true })
    @JoinColumn({ name: "invitedBy" })
    invitedByUser?: UserEntity | null;
}