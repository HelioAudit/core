import { IsEmail, IsString, Length, Matches } from "class-validator";
import {
    STRONG_PASSWORD_MESSAGE,
    STRONG_PASSWORD_PATTERN,
} from "../constants/password-policy.constants";

export class ResetPasswordDto {
    @IsEmail()
    email!: string;

    @IsString()
    @Length(6, 6)
    code!: string;

    @IsString()
    @Matches(STRONG_PASSWORD_PATTERN, {
        message: STRONG_PASSWORD_MESSAGE,
    })
    newPassword!: string;
}