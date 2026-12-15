import { IsOptional, IsString, IsUrl, MinLength } from "class-validator";

export class ScanRepoDto {
    @IsOptional()
    @IsString()
    @MinLength(1)
    @IsUrl({ require_protocol: true }, { message: "repoUrl must be a valid URL." })
    repoUrl?: string;
}
