"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DonationsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../prisma/prisma.service");
const axios_1 = __importDefault(require("axios"));
const crypto = __importStar(require("crypto"));
let DonationsService = class DonationsService {
    prisma;
    configService;
    phonePeBaseUrl;
    merchantId;
    saltKey;
    saltIndex;
    constructor(prisma, configService) {
        this.prisma = prisma;
        this.configService = configService;
        this.phonePeBaseUrl = this.configService.get('PHONEPE_BASE_URL') || 'https://api-preprod.phonepe.com/apis/pg-sandbox';
        this.merchantId = this.configService.get('PHONEPE_MERCHANT_ID') || '';
        this.saltKey = this.configService.get('PHONEPE_SALT_KEY') || '';
        this.saltIndex = this.configService.get('PHONEPE_SALT_INDEX') || '1';
    }
    async initiateDonation(auth0Id, data) {
        const user = await this.prisma.user.findUnique({
            where: { auth0Id },
        });
        if (!user) {
            throw new common_1.BadRequestException('User not found');
        }
        const campaign = await this.prisma.campaign.findUnique({
            where: { id: data.campaignId },
        });
        if (!campaign || campaign.status !== 'ACTIVE') {
            throw new common_1.BadRequestException('Campaign not found or inactive');
        }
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
        const transactionId = donation.id.replace(/-/g, '').substring(0, 35);
        const amount = Math.round(data.amount * 100);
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
            const response = await axios_1.default.post(`${this.phonePeBaseUrl}/pg/v1/pay`, { request: base64Payload }, {
                headers: {
                    'Content-Type': 'application/json',
                    'X-VERIFY': checksum,
                },
            });
            if (response.data.success) {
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
            }
            else {
                throw new common_1.BadRequestException('Payment initiation failed');
            }
        }
        catch (error) {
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
    async handlePhonePeCallback(payload) {
        const decodedResponse = JSON.parse(Buffer.from(payload.response, 'base64').toString('utf-8'));
        const { merchantTransactionId, code, transactionId } = decodedResponse;
        const donation = await this.prisma.donation.findFirst({
            where: { phonepeTxnId: merchantTransactionId },
        });
        if (!donation) {
            throw new common_1.NotFoundException('Donation not found');
        }
        if (code === 'PAYMENT_SUCCESS') {
            await this.prisma.$transaction([
                this.prisma.donation.update({
                    where: { id: donation.id },
                    data: {
                        status: 'SUCCESS',
                        receipt80G: this.generateReceiptNumber(),
                    },
                }),
                this.prisma.campaign.update({
                    where: { id: donation.campaignId },
                    data: {
                        raisedAmount: { increment: donation.amount },
                        donorCount: { increment: 1 },
                    },
                }),
                this.prisma.user.update({
                    where: { id: donation.userId },
                    data: {
                        totalDonated: { increment: donation.amount },
                    },
                }),
            ]);
        }
        else {
            await this.prisma.donation.update({
                where: { id: donation.id },
                data: { status: 'FAILED' },
            });
        }
    }
    async verifyPayment(transactionId) {
        const donation = await this.prisma.donation.findFirst({
            where: { phonepeTxnId: transactionId },
            include: {
                campaign: { select: { title: true, category: true } },
            },
        });
        if (!donation) {
            throw new common_1.NotFoundException('Donation not found');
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
    async getUserDonations(auth0Id, limit) {
        const user = await this.prisma.user.findUnique({
            where: { auth0Id },
        });
        if (!user)
            return [];
        return this.prisma.donation.findMany({
            where: { userId: user.id, status: 'SUCCESS' },
            include: {
                campaign: { select: { title: true, category: true, imageUrl: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
    async generateReceipt(donationId) {
        const donation = await this.prisma.donation.findUnique({
            where: { id: donationId },
            include: {
                user: true,
                campaign: true,
            },
        });
        if (!donation || donation.status !== 'SUCCESS') {
            throw new common_1.NotFoundException('Donation not found or not successful');
        }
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
    generateChecksum(payload, endpoint) {
        const string = payload + endpoint + this.saltKey;
        const sha256 = crypto.createHash('sha256').update(string).digest('hex');
        return sha256 + '###' + this.saltIndex;
    }
    generateReceiptNumber() {
        const year = new Date().getFullYear();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        return `FF-${year}-${random}`;
    }
    numberToWords(num) {
        const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
        const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
        const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
        if (num === 0)
            return 'Zero Rupees';
        const crore = Math.floor(num / 10000000);
        const lakh = Math.floor((num % 10000000) / 100000);
        const thousand = Math.floor((num % 100000) / 1000);
        const hundred = Math.floor((num % 1000) / 100);
        const remainder = num % 100;
        let words = '';
        if (crore)
            words += this.twoDigitWords(crore, ones, teens, tens) + ' Crore ';
        if (lakh)
            words += this.twoDigitWords(lakh, ones, teens, tens) + ' Lakh ';
        if (thousand)
            words += this.twoDigitWords(thousand, ones, teens, tens) + ' Thousand ';
        if (hundred)
            words += ones[hundred] + ' Hundred ';
        if (remainder)
            words += this.twoDigitWords(remainder, ones, teens, tens);
        return words.trim() + ' Rupees Only';
    }
    twoDigitWords(n, ones, teens, tens) {
        if (n < 10)
            return ones[n];
        if (n < 20)
            return teens[n - 10];
        return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    }
};
exports.DonationsService = DonationsService;
exports.DonationsService = DonationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService])
], DonationsService);
//# sourceMappingURL=donations.service.js.map