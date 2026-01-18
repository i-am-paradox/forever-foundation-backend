import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class AuthService {
    constructor(private prisma: PrismaService) { }

    async getOrCreateUser(authUser: { auth0Id: string; email: string; name?: string }) {
        let user = await this.prisma.user.findUnique({
            where: { auth0Id: authUser.auth0Id },
        });

        if (!user) {
            user = await this.prisma.user.create({
                data: {
                    auth0Id: authUser.auth0Id,
                    email: authUser.email,
                    name: authUser.name,
                },
            });
        }

        return user;
    }

    async updateProfile(auth0Id: string, data: UpdateProfileDto) {
        return this.prisma.user.update({
            where: { auth0Id },
            data: {
                name: data.name,
                phone: data.phone,
                avatar: data.avatar,
            },
        });
    }

    async getUserImpact(auth0Id: string) {
        const user = await this.prisma.user.findUnique({
            where: { auth0Id },
            include: {
                donations: {
                    where: { status: 'SUCCESS' },
                    include: { campaign: { select: { category: true, title: true } } },
                },
                volunteerApplications: {
                    where: { status: 'ACCEPTED' },
                    include: { mission: { select: { title: true, category: true } } },
                },
            },
        });

        if (!user) return null;

        // Calculate impact stats
        const totalDonated = user.donations.reduce(
            (sum, d) => sum + Number(d.amount),
            0,
        );

        const categoryBreakdown = user.donations.reduce((acc, d) => {
            const cat = d.campaign.category;
            acc[cat] = (acc[cat] || 0) + Number(d.amount);
            return acc;
        }, {} as Record<string, number>);

        return {
            totalDonated,
            totalDonations: user.donations.length,
            totalHours: user.totalHours,
            missionsCompleted: user.volunteerApplications.length,
            memberSince: user.memberSince,
            categoryBreakdown,
            recentDonations: user.donations.slice(-5).map((d) => ({
                amount: Number(d.amount),
                campaign: d.campaign.title,
                date: d.createdAt,
            })),
        };
    }
}
