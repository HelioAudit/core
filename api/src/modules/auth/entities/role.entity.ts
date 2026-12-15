import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { BaseEntity } from "../common/entities/base.entity";
import { OrganizationEntity } from "./organization.entity";

@Entity("roles")
export class RoleEntity extends BaseEntity {
    @Column({ type: "uuid", nullable: true })
    organizationId!: string | null;

    @Column({ type: "varchar", length: 255 })
    name!: string;

    @Column({ type: "text", nullable: true })
    description!: string | null;

    @Column({ type: "boolean", default: false })
    isSystem!: boolean;

    @ManyToOne(() => OrganizationEntity, { nullable: true })
    @JoinColumn({ name: "organizationId" })
    organization?: OrganizationEntity | null;
}