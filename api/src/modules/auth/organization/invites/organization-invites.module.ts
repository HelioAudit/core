import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OrganizationInviteEntity } from "../../entities/organization-invite.entity";
import { OrganizationInvitesService } from "./organization-invites.service";

@Module({
  imports: [TypeOrmModule.forFeature([OrganizationInviteEntity])],
  providers: [OrganizationInvitesService],
  exports: [OrganizationInvitesService],
})
export class OrganizationInvitesModule {}