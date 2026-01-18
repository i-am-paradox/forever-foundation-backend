import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { InitiateDonationDto } from './dto/initiate-donation.dto';
import axios from 'axios';
import * as crypto from 'crypto';

@Injectable()
export class DonationsService {
    private phonePeBaseUrl: string;
    private merchantId: string;
    private saltKey: string;
    private saltIndex: string;

    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) {
        this.phonePeBaseUrl = this.configService.get('PHONEPE_BASE_URL') || 'https://api-preprod.phonepe.com/apis/pg-sandbox';
        this.merchantId = this.configService.get('PHONEPE_MERCHANT_ID') || '';
        this.saltKey = this.configService.get('PHONEPE_SALT_KEY') || '';
        this.saltIndex = this.configService.get('PHONEPE_SALT_INDEX') || '1';
    }

    async initiateDonation(auth0Id: string, data: InitiateDonationDto) {
        // Get user
        const user = await this.prisma.user.findUnique({
            where: { auth0Id },
        });

        if (!user) {
            throw new BadRequestException('User not found');
        }

        // Get campaign
        const campaign = await this.prisma.campaign.findUnique({
            where: { id: data.campaignId },
        });

        if (!campaign || campaign.status !== 'ACTIVE') {
            throw new BadRequestException('Campaign not found or inactive');
        }

        // Create donation record
        const donation = await this.prisma.donation.create({
            data: {
                userId: user.id,
                campaignId: data.campaignId,
                amount: data.amount,
                paymentMethod: data.paymentMethod || 'UPI',
                isAnonymous: data.isAnonymous || false,
                isRecurring: data.isRecurring || false,
                recurringDay: data.recurringDay,
                message: data.message,
                status: 'PENDING',
            },
        });

        // Prepare PhonePe payload
        const transactionId = donation.id.replace(/-/g, '').substring(0, 35);
        const amount = Math.round(data.amount * 100); // Convert to paise

        const payload = {
            merchantId: this.merchantId,
            merchantTransactionId: transactionId,
            merchantUserId: user.id.substring(0, 36),
            amount: amount,
            redirectUrl: `${this.configService.get('FRONTEND_URL')}/donation/callback?txnId=${transactionId}`,
            redirectMode: 'REDIRECT',
            callbackUrl: `${this.configService.get('BACKEND_URL')}/donations/webhook/phonepe`,
            paymentInstrument: {
                type: 'PAY_PAGE',
            },
        };

        const base64Payload = Buffer.from(JSON.stringify(payload)).toString('base64');
        const checksum = this.generateChecksum(base64Payload, '/pg/v1/pay');

        try {
            const response = await axios.post(
                `${this.phonePeBaseUrl}/pg/v1/pay`,
                { request: base64Payload },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'X-VERIFY': checksum,
                    },
                },
            );

            if (response.data.success) {
                // Update donation with transaction ID
                await this.prisma.donation.update({
                    where: { id: donation.id },
                    data: { phonepeTxnId: transactionId },
                });

                return {
                    success: true,
                    transactionId,
                    donationId: donation.id,
                    redirectUrl: response.data.data.instrumentResponse.redirectInfo.url,
                };
            } else {
                throw new BadRequestException('Payment initiation failed');
            }
        } catch (error) {
            // For development/testing, return mock response
            if (this.configService.get('NODE_ENV') === 'development') {
                await this.prisma.donation.update({
                    where: { id: donation.id },
                    data: { phonepeTxnId: transactionId },
                });

                return {
                    success: true,
                    transactionId,
                    donationId: donation.id,
                    redirectUrl: `${this.configService.get('FRONTEND_URL')}/donation/mock-payment?txnId=${transactionId}`,
                    isDevelopment: true,
                };
            }
            throw error;
        }
    }

    async handlePhonePeCallback(payload: any) {
        const decodedResponse = JSON.parse(
            Buffer.from(payload.response, 'base64').toString('utf-8'),
        );

        const { merchantTransactionId, code, transactionId } = decodedResponse;

        const donation = await this.prisma.donation.findFirst({
            where: { phonepeTxnId: merchantTransactionId },
        });

        if (!donation) {
            throw new NotFoundException('Donation not found');
        }

        if (code === 'PAYMENT_SUCCESS') {
            await this.prisma.$transaction([
                // Update donation status
                this.prisma.donation.update({
                    where: { id: donation.id },
                    data: {
                        status: 'SUCCESS',
                        receipt80G: this.generateReceiptNumber(),
                    },
                }),
                // Update campaign raised amount
                this.prisma.campaign.update({
                    where: { id: donation.campaignId },
                    data: {
                        raisedAmount: { increment: donation.amount },
                        donorCount: { increment: 1 },
                    },
                }),
                // Update user total donated
                this.prisma.user.update({
                    where: { id: donation.userId },
                    data: {
                        totalDonated: { increment: donation.amount },
                    },
                }),
            ]);
        } else {
            await this.prisma.donation.update({
                where: { id: donation.id },
                data: { status: 'FAILED' },
            });
        }
    }

    async verifyPayment(transactionId: string) {
        const donation = await this.prisma.donation.findFirst({
            where: { phonepeTxnId: transactionId },
            include: {
                campaign: { select: { title: true, category: true } },
            },
        });

        if (!donation) {
            throw new NotFoundException('Donation not found');
        }

        return {
            transactionId,
            donationId: donation.id,
            amount: Number(donation.amount),
            status: donation.status,
            campaign: donation.campaign.title,
            receipt80G: donation.receipt80G,
            createdAt: donation.createdAt,
        };
    }

    async getUserDonations(auth0Id: string, limit: number) {
        const user = await this.prisma.user.findUnique({
            where: { auth0Id },
        });

        if (!user) return [];

        return this.prisma.donation.findMany({
            where: { userId: user.id, status: 'SUCCESS' },
            include: {
                campaign: { select: { title: true, category: true, imageUrl: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    async generateReceipt(donationId: string) {
        const donation = await this.prisma.donation.findUnique({
            where: { id: donationId },
            include: {
                user: true,
                campaign: true,
            },
        });

        if (!donation || donation.status !== 'SUCCESS') {
            throw new NotFoundException('Donation not found or not successful');
        }

        // Get trust info
        const trustInfo = await this.prisma.trustInfo.findFirst();

        return {
            receiptNo: donation.receipt80G,
            date: donation.createdAt,
            donor: {
                name: donation.isAnonymous ? 'Anonymous' : donation.user.name,
                email: donation.user.email,
            },
            amount: Number(donation.amount),
            amountInWords: this.numberToWords(Number(donation.amount)),
            campaign: donation.campaign.title,
            trust: {
                name: trustInfo?.name || 'Forever Foundation Charitable Trust',
                registrationNo: trustInfo?.registrationNo || 'IN-UP61151593730842U',
                address: trustInfo?.address || 'Tahsilpur, Jaunpur, UP-222002',
                panNumber: trustInfo?.panNumber,
                certificate80G: trustInfo?.certificate80G,
            },
        };
    }

    private generateChecksum(payload: string, endpoint: string): string {
        const string = payload + endpoint + this.saltKey;
        const sha256 = crypto.createHash('sha256').update(string).digest('hex');
        return sha256 + '###' + this.saltIndex;
    }

    private generateReceiptNumber(): string {
        const year = new Date().getFullYear();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        return `FF-${year}-${random}`;
    }

    private numberToWords(num: number): string {
        const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
        const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
        const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

        if (num === 0) return 'Zero Rupees';

        const crore = Math.floor(num / 10000000);
        const lakh = Math.floor((num % 10000000) / 100000);
        const thousand = Math.floor((num % 100000) / 1000);
        const hundred = Math.floor((num % 1000) / 100);
        const remainder = num % 100;

        let words = '';

        if (crore) words += this.twoDigitWords(crore, ones, teens, tens) + ' Crore ';
        if (lakh) words += this.twoDigitWords(lakh, ones, teens, tens) + ' Lakh ';
        if (thousand) words += this.twoDigitWords(thousand, ones, teens, tens) + ' Thousand ';
        if (hundred) words += ones[hundred] + ' Hundred ';
        if (remainder) words += this.twoDigitWords(remainder, ones, teens, tens);

        return words.trim() + ' Rupees Only';
    }

    private twoDigitWords(n: number, ones: string[], teens: string[], tens: string[]): string {
        if (n < 10) return ones[n];
        if (n < 20) return teens[n - 10];
        return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    }
}
