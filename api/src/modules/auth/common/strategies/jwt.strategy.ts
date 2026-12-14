import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import type { AuthModuleOptions } from "../../auth-module.options";
import { AUTH_MODULE_OPTIONS } from "../../auth-options.module";
import { UserSessionsService } from "../../user-sessions/user-sessions.service";
import { AUTH_MESSAGES } from "../constants/messages";
import type {
    AuthenticatedUser,
    JwtPayload,
} from "../types/auth-request.type";
import { sha256Hex } from "../utils/crypto.util";
import { isSameOrAfterNow } from "../utils/date.util";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        @Inject(AUTH_MODULE_OPTIONS)
        private readonly authOptions: AuthModuleOptions,
        private readonly userSessionsService: UserSessionsService
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: authOptions.jwtSecret,
            passReqToCallback: true,
        });
    }

    /**
     * Validate the JWT token.
     * @param req - The request object.
     * @param payload - The payload of the JWT token.
     * @returns {Promise<AuthenticatedUser>} - The authenticated user.
     */
    async validate(
        req: { headers?: { authorization?: string } },
        payload: JwtPayload
    ): Promise<AuthenticatedUser> {
        const header = req.headers?.authorization ?? "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";
        if (!token) {
            throw new UnauthorizedException(AUTH_MESSAGES.SESSION_INVALID);
        }

        const session = await this.userSessionsService.findByAccessTokenHash(
            sha256Hex(token)
        );
        if (
            !session ||
            session.id !== payload.sessionId ||
            session.userId !== payload.sub ||
            session.revokedAt != null ||
            !isSameOrAfterNow(session.accessTokenExpiresAt)
        ) {
            throw new UnauthorizedException(AUTH_MESSAGES.SESSION_INVALID);
        }

        if (session.user?.deletedAt != null || session.user?.status !== "ACTIVE") {
            throw new UnauthorizedException(AUTH_MESSAGES.SESSION_INVALID);
        }

        return {
            userId: payload.sub,
            email: payload.email,
            organizationId: payload.organizationId,
            sessionId: payload.sessionId,
        };
    }
}