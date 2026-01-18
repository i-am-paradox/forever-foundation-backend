import { IsOptional, IsString, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class MissionFilterDto {
    @IsOptional()
    @IsString()
    category?: string;

    @IsOptional()
    @IsString()
    type?: 'ON_SITE' | 'REMOTE' | 'HYBRID';

    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    limit?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    offset?: number;
}
