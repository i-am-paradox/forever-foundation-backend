export declare class InitiateDonationDto {
    campaignId: string;
    amount: number;
    paymentMethod?: 'UPI' | 'CARD' | 'NETBANKING' | 'WALLET';
    isAnonymous?: boolean;
    isRecurring?: boolean;
    recurringDay?: number;
    message?: string;
}
