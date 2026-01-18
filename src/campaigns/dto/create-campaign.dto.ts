import { IsString, IsNumber, IsOptional, IsBoolean, IsDateString, IsEnum } from 'class-validator';

export class CreateCampaignDto {
    @IsString()
    title: string;

    @IsOptional()
    @IsString()
    titleHindi?: string;

    @IsString()
    description: string;

    @IsOptional()
    @IsString()
    descriptionHindi?: string;

    @IsString()
    category: string;

    @IsNumber()
    goalAmount: number;

    @IsDateString()
    endDate: string;

    @IsOptional()
    @IsString()
    imageUrl?: string;

    @IsOptional()
    @IsBoolean()
    isUrgent?: boolean;

    @IsOptional()
    @IsBoolean()
    isFeatured?: boolean;

    @IsOptional()
    @IsNumber()
    matchingRatio?: number;
}
