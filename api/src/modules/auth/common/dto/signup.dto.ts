import { IsEmail, IsString, Matches, MinLength } from "class-validator";
import {
    STRONG_PASSWORD_MESSAGE,
    STRONG_PASSWORD_PATTERN,
} from "../constants/password-policy.constants";

export class SignupDto {
    @IsString()
    @MinLength(1)
    name!: string;

    @IsEmail()
    email!: string;

    @IsString()
    @Matches(STRONG_PASSWORD_PATTERN, {
        message: STRONG_PASSWORD_MESSAGE,
    })
    password!: string;

    @IsString()
    @MinLength(1)
    organizationName!: string;
}