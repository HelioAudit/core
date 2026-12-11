import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { BaseEntity } from "../common/entities/base.entity";
import { OrganizationEntity } from "./organization.entity";
import { RoleEntity } from "./role.entity";
import { UserEntity } from "./user.entity";

@Entity("userRoles")
export class UserRoleEntity extends BaseEntity {
    @Column({ type: "uuid" })
    userId!: string;

    @Column({ type: "uuid" })
    roleId!: string;

    @Column({ type: "uuid" })
    organizationId!: string;

    @Column({ type: "uuid", nullable: true })
    assignedBy!: string | null;

    @ManyToOne(() => UserEntity)
    @JoinColumn({ name: "userId" })
    user!: UserEntity;

    @ManyToOne(() => RoleEntity)
    @JoinColumn({ name: "roleId" })
    role!: RoleEntity;

    @ManyToOne(() => OrganizationEntity)
    @JoinColumn({ name: "organizationId" })
    organization!: OrganizationEntity;
}