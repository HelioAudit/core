import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserSessionEntity } from "../entities/user-session.entity";
import { UserSessionsService } from "./user-sessions.service";

@Module({
  imports: [TypeOrmModule.forFeature([UserSessionEntity])],
  providers: [UserSessionsService],
  exports: [UserSessionsService],
})
export class UserSessionsModule {}