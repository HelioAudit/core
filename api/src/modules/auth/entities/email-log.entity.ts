import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { bigintTimestampTransformer } from "../../../common/utils/timestamp.util";
import { BaseEntity } from "../common/entities/base.entity";
import { OrganizationEntity } from "./organization.entity";
import { UserEntity } from "./user.entity";

@Entity("emailLogs")
export class EmailLogEntity extends BaseEntity {
    @Column({ type: "uuid", nullable: true })
    userId!: string | null;

    @Column({ type: "uuid", nullable: true })
    organizationId!: string | null;

    @Column({ type: "varchar", length: 255 })
    email!: string;

    @Column({ type: "varchar", length: 500 })
    subject!: string;

    @Column({ type: "varchar", length: 255, nullable: true })
    providerMessageId!: string | null;

    @Column({
        type: "bigint",
        nullable: true,
        transformer: bigintTimestampTransformer,
    })
    sentAt!: number | null;

    @ManyToOne(() => UserEntity, { nullable: true })
    @JoinColumn({ name: "userId" })
    user?: UserEntity | null;

    @ManyToOne(() => OrganizationEntity, { nullable: true })
    @JoinColumn({ name: "organizationId" })
    organization?: OrganizationEntity | null;
}