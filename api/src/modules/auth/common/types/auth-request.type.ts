import type { Request } from "express";

/**
 * Interface for the JWT payload.
 */
export interface JwtPayload {
  sub: string;
  email: string;
  organizationId: string;
  sessionId: string;
}

/**
 * Interface for the authenticated user.
 */
export interface AuthenticatedUser {
  userId: string;
  email: string;
  organizationId: string;
  sessionId: string;
}

export type AuthenticatedRequest = Request & { user: AuthenticatedUser };