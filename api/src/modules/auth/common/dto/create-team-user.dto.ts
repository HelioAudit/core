import { IsEmail, IsIn, IsOptional, IsString, MinLength } from "class-validator";
import { SYSTEM_ROLES } from "../constants/auth.constants";

export class CreateTeamUserDto {
    @IsString()
    @MinLength(1)
    name!: string;

    @IsEmail()
    email!: string;

    @IsString()
    @MinLength(8)
    password!: string;

    @IsOptional()
    @IsString()
    @IsIn([SYSTEM_ROLES.ADMIN, SYSTEM_ROLES.MEMBER])
    role?: typeof SYSTEM_ROLES.ADMIN | typeof SYSTEM_ROLES.MEMBER;
}