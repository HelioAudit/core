import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserCodeEntity } from "../entities/user-code.entity";
import { UserCodesService } from "./user-codes.service";

@Module({
  imports: [TypeOrmModule.forFeature([UserCodeEntity])],
  providers: [UserCodesService],
  exports: [UserCodesService],
})
export class UserCodesModule {}