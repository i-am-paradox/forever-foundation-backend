import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { CampaignFilterDto } from './dto/campaign-filter.dto';
import { CampaignCategory } from '@prisma/client';

@Injectable()
export class CampaignsService {
    constructor(private prisma: PrismaService) { }

    // Category labels in Hindi and English
    private categoryLabels = {
        EDUCATION: { en: 'Education', hi: 'शिक्षा' },
        HEALTHCARE: { en: 'Healthcare', hi: 'स्वास्थ्य' },
        WOMEN_EMPOWERMENT: { en: 'Women Empowerment', hi: 'महिला सशक्तिकरण' },
        ENVIRONMENT: { en: 'Environment', hi: 'पर्यावरण' },
        RURAL_DEVELOPMENT: { en: 'Rural Development', hi: 'ग्रामीण विकास' },
        YOUTH_SPORTS: { en: 'Youth & Sports', hi: 'खेल' },
        DISASTER_RELIEF: { en: 'Disaster Relief', hi: 'आपदा राहत' },
        SENIOR_CARE: { en: 'Senior Care', hi: 'वृद्ध कल्याण' },
    };

    async findAll(filter: CampaignFilterDto) {
        const where: any = {
            status: 'ACTIVE',
        };

        if (filter.category) {
            where.category = filter.category;
        }

        if (filter.search) {
            where.OR = [
                { title: { contains: filter.search, mode: 'insensitive' } },
                { description: { contains: filter.search, mode: 'insensitive' } },
            ];
        }

        const campaigns = await this.prisma.campaign.findMany({
            where,
            orderBy: [
                { isUrgent: 'desc' },
                { isFeatured: 'desc' },
                { createdAt: 'desc' },
            ],
            take: filter.limit || 20,
            skip: filter.offset || 0,
        });

        return campaigns.map((c) => ({
            ...c,
            progress: Number(c.raisedAmount) / Number(c.goalAmount),
            categoryLabel: this.categoryLabels[c.category],
        }));
    }

    async getFeatured() {
        const campaigns = await this.prisma.campaign.findMany({
            where: {
                status: 'ACTIVE',
                isFeatured: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 5,
        });

        return campaigns.map((c) => ({
            ...c,
            progress: Number(c.raisedAmount) / Number(c.goalAmount),
            categoryLabel: this.categoryLabels[c.category],
        }));
    }

    async getUrgent() {
        const campaigns = await this.prisma.campaign.findMany({
            where: {
                status: 'ACTIVE',
                isUrgent: true,
            },
            orderBy: { endDate: 'asc' },
            take: 10,
        });

        return campaigns.map((c) => ({
            ...c,
            progress: Number(c.raisedAmount) / Number(c.goalAmount),
            categoryLabel: this.categoryLabels[c.category],
            daysLeft: Math.ceil(
                (new Date(c.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
            ),
        }));
    }

    async findOne(id: string) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id },
            include: {
                donations: {
                    where: { status: 'SUCCESS', isAnonymous: false },
                    select: {
                        amount: true,
                        createdAt: true,
                        user: { select: { name: true, avatar: true } },
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                },
            },
        });

        if (!campaign) {
            throw new NotFoundException('Campaign not found');
        }

        return {
            ...campaign,
            progress: Number(campaign.raisedAmount) / Number(campaign.goalAmount),
            categoryLabel: this.categoryLabels[campaign.category],
            daysLeft: Math.ceil(
                (new Date(campaign.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
            ),
            recentDonors: campaign.donations.map((d) => ({
                name: d.user.name || 'Anonymous',
                amount: Number(d.amount),
                avatar: d.user.avatar,
                date: d.createdAt,
            })),
        };
    }

    async create(data: CreateCampaignDto) {
        return this.prisma.campaign.create({
            data: {
                title: data.title,
                titleHindi: data.titleHindi,
                description: data.description,
                descriptionHindi: data.descriptionHindi,
                category: data.category as CampaignCategory,
                goalAmount: data.goalAmount,
                endDate: new Date(data.endDate),
                imageUrl: data.imageUrl,
                isUrgent: data.isUrgent || false,
                isFeatured: data.isFeatured || false,
                matchingRatio: data.matchingRatio,
            },
        });
    }

    getCategories() {
        return Object.entries(this.categoryLabels).map(([key, labels]) => ({
            id: key,
            ...labels,
        }));
    }
}
