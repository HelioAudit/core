import { IsEmail, IsString, Length, MinLength } from "class-validator";

export class VerifyCodeDto {
    @IsEmail()
    email!: string;

    @IsString()
    @Length(6, 6)
    code!: string;
}