import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { buildTypeOrmOptions } from "./config/database-options";
import { AuthModule } from "./modules/auth/auth.module";
import { QuickScanModule } from "./modules/quick-scan/quick-scan.module";

@Module({
    imports: [
        TypeOrmModule.forRoot(buildTypeOrmOptions()),
        AuthModule.forRootAsync({
            useFactory: () => ({
                jwtSecret: process.env.JWT_SECRET ?? "",
            }),
        }),
        QuickScanModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule { }
