import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { activeOnly } from "../common/utils/query.util";
import { nowTimestamp } from "../../../common/utils/timestamp.util";
import { OrganizationEntity } from "../entities/organization.entity";

@Injectable()
export class OrganizationService {
    constructor(
        @InjectRepository(OrganizationEntity)
        private readonly organizationsRepository: Repository<OrganizationEntity>
    ) { }

    /**
     * Find an organization by ID.
     * @param id - The organization ID.
     * @returns The organization.
     * @throws NotFoundException if the organization is not found.
     */
    findById(id: string): Promise<OrganizationEntity | null> {
        return this.organizationsRepository.findOne({
            where: activeOnly<OrganizationEntity>({ id }),
        });
    }

    /**
     * Find an organization by ID or fail.
     * @param id - The organization ID.
     * @returns The organization.
     * @throws NotFoundException if the organization is not found.
     */
    async findByIdOrFail(id: string): Promise<OrganizationEntity> {
        const org = await this.findById(id);
        if (!org) {
            throw new NotFoundException("Organization not found.");
        }
        return org;
    }

    /**
     * Create an organization.
     * @param name - The organization name.
     * @param ownerId - The owner user ID.
     * @returns The organization.
     * @throws InternalServerErrorException if the organization creation fails.
     */
    async create(name: string, ownerId?: string | null): Promise<OrganizationEntity> {
        const now = nowTimestamp();
        const org = this.organizationsRepository.create({
            name,
            ownerId: ownerId ?? null,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            metadata: {},
            status: "ACTIVE",
        });
        return this.organizationsRepository.save(org);
    }

    /**
     * Save an organization.
     * @param organization - The organization.
     * @returns The organization.
     * @throws InternalServerErrorException if the organization saving fails.
     */
    async save(organization: OrganizationEntity): Promise<OrganizationEntity> {
        organization.updatedAt = nowTimestamp();
        return this.organizationsRepository.save(organization);
    }
}