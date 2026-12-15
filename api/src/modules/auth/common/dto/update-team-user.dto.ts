import { IsIn, IsOptional, IsString, MinLength } from "class-validator";
import { SYSTEM_ROLES } from "../constants/auth.constants";

export class UpdateTeamUserDto {
    @IsOptional()
    @IsString()
    @MinLength(1)
    name?: string;

    @IsOptional()
    @IsString()
    @IsIn([SYSTEM_ROLES.ADMIN, SYSTEM_ROLES.MEMBER])
    role?: typeof SYSTEM_ROLES.ADMIN | typeof SYSTEM_ROLES.MEMBER;
}