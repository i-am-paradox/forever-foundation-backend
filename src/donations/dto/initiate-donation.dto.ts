import { IsNumber, IsString, IsOptional, IsBoolean, IsEnum, Min } from 'class-validator';

export class InitiateDonationDto {
    @IsString()
    campaignId: string;

    @IsNumber()
    @Min(1)
    amount: number;

    @IsOptional()
    @IsString()
    paymentMethod?: 'UPI' | 'CARD' | 'NETBANKING' | 'WALLET';

    @IsOptional()
    @IsBoolean()
    isAnonymous?: boolean;

    @IsOptional()
    @IsBoolean()
    isRecurring?: boolean;

    @IsOptional()
    @IsNumber()
    recurringDay?: number;

    @IsOptional()
    @IsString()
    message?: string;
}
