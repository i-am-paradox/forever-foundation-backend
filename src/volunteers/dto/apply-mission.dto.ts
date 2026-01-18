import { IsString, IsOptional, IsArray } from 'class-validator';

export class ApplyMissionDto {
    @IsString()
    missionId: string;

    @IsOptional()
    @IsString()
    message?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    skills?: string[];
}
