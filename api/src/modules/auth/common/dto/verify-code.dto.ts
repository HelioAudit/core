import { IsEmail, IsIn, IsOptional, IsString, Length } from "class-validator";
import { USER_CODE_TYPES } from "../constants/auth.constants";

export class VerifyCodeDto {
    @IsEmail()
    email!: string;

    @IsString()
    @Length(6, 6)
    code!: string;

    @IsOptional()
    @IsIn([USER_CODE_TYPES.EMAIL_VERIFICATION])
    type?: typeof USER_CODE_TYPES.EMAIL_VERIFICATION;
}