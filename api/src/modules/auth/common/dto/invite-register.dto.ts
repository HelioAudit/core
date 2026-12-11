import { IsString, MinLength } from "class-validator";

export class InviteRegisterDto {
    @IsString()
    @MinLength(1)
    name!: string;

    @IsString()
    @MinLength(8)
    password!: string;
}