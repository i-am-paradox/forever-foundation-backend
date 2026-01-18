import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { InitiateDonationDto } from './dto/initiate-donation.dto';
export declare class DonationsService {
    private prisma;
    private configService;
    private phonePeBaseUrl;
    private merchantId;
    private saltKey;
    private saltIndex;
    constructor(prisma: PrismaService, configService: ConfigService);
    initiateDonation(auth0Id: string, data: InitiateDonationDto): Promise<{
        success: boolean;
        transactionId: string;
        donationId: string;
        redirectUrl: any;
        isDevelopment?: undefined;
    } | {
        success: boolean;
        transactionId: string;
        donationId: string;
        redirectUrl: string;
        isDevelopment: boolean;
    }>;
    handlePhonePeCallback(payload: any): Promise<void>;
    verifyPayment(transactionId: string): Promise<{
        transactionId: string;
        donationId: string;
        amount: number;
        status: import("@prisma/client").$Enums.DonationStatus;
        campaign: string;
        receipt80G: string | null;
        createdAt: Date;
    }>;
    getUserDonations(auth0Id: string, limit: number): Promise<({
        campaign: {
            title: string;
            category: import("@prisma/client").$Enums.CampaignCategory;
            imageUrl: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.DonationStatus;
        userId: string;
        campaignId: string;
        amount: import("@prisma/client-runtime-utils").Decimal;
        paymentMethod: import("@prisma/client").$Enums.PaymentMethod;
        phonepeTxnId: string | null;
        receipt80G: string | null;
        isAnonymous: boolean;
        isRecurring: boolean;
        recurringDay: number | null;
        message: string | null;
    })[]>;
    generateReceipt(donationId: string): Promise<{
        receiptNo: string | null;
        date: Date;
        donor: {
            name: string | null;
            email: string;
        };
        amount: number;
        amountInWords: string;
        campaign: string;
        trust: {
            name: string;
            registrationNo: string;
            address: string;
            panNumber: string | null | undefined;
            certificate80G: string | null | undefined;
        };
    }>;
    private generateChecksum;
    private generateReceiptNumber;
    private numberToWords;
    private twoDigitWords;
}
