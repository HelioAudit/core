import { IsEmail, IsIn, IsString } from "class-validator";
import { SYSTEM_ROLES } from "../constants/auth.constants";

export class CreateInviteDto {
    @IsEmail()
    email!: string;

    @IsString()
    @IsIn([SYSTEM_ROLES.ADMIN, SYSTEM_ROLES.MEMBER])
    role!: typeof SYSTEM_ROLES.ADMIN | typeof SYSTEM_ROLES.MEMBER;
}