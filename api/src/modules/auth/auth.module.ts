import {
    DynamicModule,
    Module,
    type FactoryProvider,
} from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import type { AuthModuleOptions } from "./auth-module.options";
import {
    AUTH_MODULE_OPTIONS,
    AuthOptionsModule,
} from "./auth-options.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard";
import { JwtStrategy } from "./common/strategies/jwt.strategy";
import { ACCESS_TOKEN_EXPIRES_IN } from "./common/constants/auth.constants";
import { parseExpiresInToMs } from "./common/utils/expires.util";
import { EmailsModule } from "./emails/emails.module";
import { InvitesController } from "./organization/invites/invites.controller";
import { OrganizationModule } from "./organization/organization.module";
import { OrganizationsController } from "./organization/organizations.controller";
import { RolesModule } from "./roles/roles.module";
import { UserCodesModule } from "./user-codes/user-codes.module";
import { UserSessionsModule } from "./user-sessions/user-sessions.module";
import { UsersController } from "./users/users.controller";
import { UsersModule } from "./users/users.module";

@Module({})
export class AuthModule {
    static forRootAsync(options: {
        useFactory: FactoryProvider<AuthModuleOptions>["useFactory"];
        inject?: FactoryProvider["inject"];
    }): DynamicModule {
        const authOptionsModule = AuthOptionsModule.forRootAsync(options);

        return {
            module: AuthModule,
            imports: [
                authOptionsModule,
                PassportModule.register({ defaultStrategy: "jwt" }),
                JwtModule.registerAsync({
                    imports: [authOptionsModule],
                    inject: [AUTH_MODULE_OPTIONS],
                    useFactory: (authOptions: AuthModuleOptions) => ({
                        secret: authOptions.jwtSecret,
                        signOptions: {
                            expiresIn: Math.floor(
                                parseExpiresInToMs(ACCESS_TOKEN_EXPIRES_IN) / 1000
                            ),
                        },
                    }),
                }),
                RolesModule,
                UsersModule,
                OrganizationModule,
                UserSessionsModule,
                UserCodesModule,
                EmailsModule,
            ],
            controllers: [
                AuthController,
                OrganizationsController,
                UsersController,
                InvitesController,
            ],
            providers: [
                AuthService,
                JwtStrategy,
                {
                    provide: APP_GUARD,
                    useClass: JwtAuthGuard,
                },
            ],
            exports: [
                AuthService,
                RolesModule,
                UsersModule,
                OrganizationModule,
                UserSessionsModule,
                UserCodesModule,
                EmailsModule,
            ],
        };
    }
}