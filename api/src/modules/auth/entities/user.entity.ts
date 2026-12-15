import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { bigintTimestampTransformer } from "../../../common/utils/timestamp.util";
import { BaseEntity } from "../common/entities/base.entity";
import { OrganizationEntity } from "./organization.entity";

@Entity("users")
export class UserEntity extends BaseEntity {
    @Column({ type: "uuid" })
    organizationId!: string;

    @Column({ type: "uuid", nullable: true })
    lastActiveOrganizationId!: string | null;

    @Column({ type: "varchar", length: 255 })
    name!: string;

    @Column({ type: "varchar", length: 255 })
    email!: string;

    @Column({ type: "varchar", length: 255, select: false })
    password!: string;

    @Column({ type: "boolean", default: false })
    emailVerified!: boolean;

    @Column({
        type: "bigint",
        nullable: true,
        transformer: bigintTimestampTransformer,
    })
    lastLoginAt!: number | null;

    @Column({ type: "uuid", nullable: true })
    createdBy!: string | null;

    @Column({ type: "uuid", nullable: true })
    updatedBy!: string | null;

    @ManyToOne(() => OrganizationEntity)
    @JoinColumn({ name: "organizationId" })
    organization!: OrganizationEntity;

    @ManyToOne(() => OrganizationEntity, { nullable: true })
    @JoinColumn({ name: "lastActiveOrganizationId" })
    lastActiveOrganization?: OrganizationEntity | null;
}