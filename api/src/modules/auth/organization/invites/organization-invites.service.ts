import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository } from "typeorm";
import { activeOnly } from "../../common/utils/query.util";
import { nowTimestamp } from "../../../../common/utils/timestamp.util";
import { OrganizationInviteEntity } from "../../entities/organization-invite.entity";

@Injectable()
export class OrganizationInvitesService {
    constructor(
        @InjectRepository(OrganizationInviteEntity)
        private readonly invitesRepository: Repository<OrganizationInviteEntity>
    ) { }
    
    /**
     * Find an organization invite by ID.
     * @param id - The invite ID.
     * @returns The invite.
     * @throws NotFoundException if the invite is not found.
     */
    findById(id: string): Promise<OrganizationInviteEntity | null> {
        return this.invitesRepository.findOne({
            where: activeOnly<OrganizationInviteEntity>({ id }),
            relations: { role: true, organization: true },
        });
    }

    /**
     * Find an organization invite by token hash.
     * @param tokenHash - The token hash.
     * @returns The invite.
     * @throws NotFoundException if the invite is not found.
     */
    findByTokenHash(tokenHash: string): Promise<OrganizationInviteEntity | null> {
        return this.invitesRepository.findOne({
            where: activeOnly<OrganizationInviteEntity>({ tokenHash }),
            relations: { role: true, organization: true },
        });
    }

    /**
     * Find an organization invite by token hash or fail.
     * @param tokenHash - The token hash.
     * @returns The invite.
     * @throws NotFoundException if the invite is not found.
     */
    async findByTokenHashOrFail(
        tokenHash: string
    ): Promise<OrganizationInviteEntity> {
        const invite = await this.findByTokenHash(tokenHash);
        if (!invite) {
            throw new NotFoundException("Invite not found.");
        }
        return invite;
    }

    /**
     * List pending organization invites by organization.
     * @param organizationId - The organization ID.
     * @returns The invites.
     * @throws InternalServerErrorException if the invites listing fails.
     */
    listPendingByOrganization(
        organizationId: string
    ): Promise<OrganizationInviteEntity[]> {
        return this.invitesRepository.find({
            where: {
                ...activeOnly<OrganizationInviteEntity>({ organizationId }),
                acceptedAt: IsNull(),
                revokedAt: IsNull(),
            },
            relations: { role: true },
            order: { createdAt: "DESC" },
        });
    }

    /**
     * Create an organization invite.
     * @param data - The invite data.
     * @returns The invite.
     * @throws InternalServerErrorException if the invite creation fails.
     */
    async create(data: {
        organizationId: string;
        roleId: string;
        email: string;
        tokenHash: string;
        expiresAt: number;
        invitedBy?: string | null;
        acceptedAt?: number | null;
        revokedAt?: number | null;
    }): Promise<OrganizationInviteEntity> {
        const now = nowTimestamp();
        const invite = this.invitesRepository.create({
            ...data,
            acceptedAt: data.acceptedAt ?? null,
            revokedAt: data.revokedAt ?? null,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            metadata: {},
            status: "ACTIVE",
        });
        return this.invitesRepository.save(invite);
    }

    /**
     * Save an organization invite.
     * @param invite - The invite.
     * @returns The invite.
     * @throws InternalServerErrorException if the invite saving fails.
     */
    async save(
        invite: OrganizationInviteEntity
    ): Promise<OrganizationInviteEntity> {
        invite.updatedAt = nowTimestamp();
        return this.invitesRepository.save(invite);
    }
}