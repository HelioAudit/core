import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { BaseEntity } from "../common/entities/base.entity";
import { UserEntity } from "./user.entity";

@Entity("organizations")
export class OrganizationEntity extends BaseEntity {
    @Column({ type: "varchar", length: 255 })
    name!: string;

    @Column({ type: "uuid", nullable: true })
    ownerId!: string | null;

    @ManyToOne(() => UserEntity, { nullable: true })
    @JoinColumn({ name: "ownerId" })
    owner?: UserEntity | null;
}