import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EmailLogEntity } from "../entities/email-log.entity";
import { EmailsService } from "./emails.service";

@Module({
  imports: [TypeOrmModule.forFeature([EmailLogEntity])],
  providers: [EmailsService],
  exports: [EmailsService],
})
export class EmailsModule {}