import { DynamicModule, Module, type FactoryProvider } from "@nestjs/common";
import type { AuthModuleOptions } from "./auth-module.options";

export const AUTH_MODULE_OPTIONS = "AUTH_MODULE_OPTIONS";

@Module({})
export class AuthOptionsModule {
    static forRootAsync(options: {
        useFactory: FactoryProvider<AuthModuleOptions>["useFactory"];
        inject?: FactoryProvider["inject"];
    }): DynamicModule {
        return {
            module: AuthOptionsModule,
            providers: [
                {
                    provide: AUTH_MODULE_OPTIONS,
                    useFactory: options.useFactory,
                    inject: options.inject ?? [],
                },
            ],
            exports: [AUTH_MODULE_OPTIONS],
        };
    }
}