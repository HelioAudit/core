import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OrganizationEntity } from "../entities/organization.entity";
import { OrganizationInvitesModule } from "./invites/organization-invites.module";
import { OrganizationService } from "./organization.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([OrganizationEntity]),
    OrganizationInvitesModule,
  ],
  providers: [OrganizationService],
  exports: [OrganizationService, OrganizationInvitesModule],
})
export class OrganizationModule {}