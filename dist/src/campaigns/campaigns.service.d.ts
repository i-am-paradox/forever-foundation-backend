import { PrismaService } from '../prisma/prisma.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { CampaignFilterDto } from './dto/campaign-filter.dto';
export declare class CampaignsService {
    private prisma;
    constructor(prisma: PrismaService);
    private categoryLabels;
    findAll(filter: CampaignFilterDto): Promise<{
        progress: number;
        categoryLabel: {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.CampaignStatus;
        title: string;
        titleHindi: string | null;
        description: string;
        descriptionHindi: string | null;
        category: import("@prisma/client").$Enums.CampaignCategory;
        imageUrl: string | null;
        goalAmount: import("@prisma/client-runtime-utils").Decimal;
        raisedAmount: import("@prisma/client-runtime-utils").Decimal;
        donorCount: number;
        isUrgent: boolean;
        isFeatured: boolean;
        matchingRatio: number | null;
        startDate: Date;
        endDate: Date;
    }[]>;
    getFeatured(): Promise<{
        progress: number;
        categoryLabel: {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.CampaignStatus;
        title: string;
        titleHindi: string | null;
        description: string;
        descriptionHindi: string | null;
        category: import("@prisma/client").$Enums.CampaignCategory;
        imageUrl: string | null;
        goalAmount: import("@prisma/client-runtime-utils").Decimal;
        raisedAmount: import("@prisma/client-runtime-utils").Decimal;
        donorCount: number;
        isUrgent: boolean;
        isFeatured: boolean;
        matchingRatio: number | null;
        startDate: Date;
        endDate: Date;
    }[]>;
    getUrgent(): Promise<{
        progress: number;
        categoryLabel: {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        };
        daysLeft: number;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.CampaignStatus;
        title: string;
        titleHindi: string | null;
        description: string;
        descriptionHindi: string | null;
        category: import("@prisma/client").$Enums.CampaignCategory;
        imageUrl: string | null;
        goalAmount: import("@prisma/client-runtime-utils").Decimal;
        raisedAmount: import("@prisma/client-runtime-utils").Decimal;
        donorCount: number;
        isUrgent: boolean;
        isFeatured: boolean;
        matchingRatio: number | null;
        startDate: Date;
        endDate: Date;
    }[]>;
    findOne(id: string): Promise<{
        progress: number;
        categoryLabel: {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        } | {
            en: string;
            hi: string;
        };
        daysLeft: number;
        recentDonors: {
            name: string;
            amount: number;
            avatar: string | null;
            date: Date;
        }[];
        donations: {
            user: {
                name: string | null;
                avatar: string | null;
            };
            createdAt: Date;
            amount: import("@prisma/client-runtime-utils").Decimal;
        }[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.CampaignStatus;
        title: string;
        titleHindi: string | null;
        description: string;
        descriptionHindi: string | null;
        category: import("@prisma/client").$Enums.CampaignCategory;
        imageUrl: string | null;
        goalAmount: import("@prisma/client-runtime-utils").Decimal;
        raisedAmount: import("@prisma/client-runtime-utils").Decimal;
        donorCount: number;
        isUrgent: boolean;
        isFeatured: boolean;
        matchingRatio: number | null;
        startDate: Date;
        endDate: Date;
    }>;
    create(data: CreateCampaignDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.CampaignStatus;
        title: string;
        titleHindi: string | null;
        description: string;
        descriptionHindi: string | null;
        category: import("@prisma/client").$Enums.CampaignCategory;
        imageUrl: string | null;
        goalAmount: import("@prisma/client-runtime-utils").Decimal;
        raisedAmount: import("@prisma/client-runtime-utils").Decimal;
        donorCount: number;
        isUrgent: boolean;
        isFeatured: boolean;
        matchingRatio: number | null;
        startDate: Date;
        endDate: Date;
    }>;
    getCategories(): ({
        en: string;
        hi: string;
        id: string;
    } | {
        en: string;
        hi: string;
        id: string;
    } | {
        en: string;
        hi: string;
        id: string;
    } | {
        en: string;
        hi: string;
        id: string;
    } | {
        en: string;
        hi: string;
        id: string;
    } | {
        en: string;
        hi: string;
        id: string;
    } | {
        en: string;
        hi: string;
        id: string;
    } | {
        en: string;
        hi: string;
        id: string;
    })[];
}
