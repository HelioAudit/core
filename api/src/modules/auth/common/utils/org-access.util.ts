import { ForbiddenException } from "@nestjs/common";
import { SYSTEM_ROLES, type SystemRoleName } from "../constants/auth.constants";

export type OrgMembershipRole = SystemRoleName;

export function assertCanManageTeam(roleName: string): void {
  if (roleName !== SYSTEM_ROLES.OWNER && roleName !== SYSTEM_ROLES.ADMIN) {
    throw new ForbiddenException("You do not have permission to manage the team.");
  }
}

export function assertCanAssignTeamRole(
  actorRoleName: string,
  targetRoleName: string
): void {
  if (targetRoleName === SYSTEM_ROLES.OWNER) {
    throw new ForbiddenException("Assign the Owner role via ownership transfer.");
  }
  if (actorRoleName === SYSTEM_ROLES.MEMBER) {
    throw new ForbiddenException("You do not have permission to assign roles.");
  }
  if (
    targetRoleName === SYSTEM_ROLES.ADMIN &&
    actorRoleName !== SYSTEM_ROLES.OWNER
  ) {
    throw new ForbiddenException("Only the Owner can assign Admin.");
  }
}