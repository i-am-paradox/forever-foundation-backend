import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ApplyMissionDto } from './dto/apply-mission.dto';
import { MissionFilterDto } from './dto/mission-filter.dto';

@Injectable()
export class VolunteersService {
    constructor(private prisma: PrismaService) { }

    async getMissions(filter: MissionFilterDto) {
        const where: any = {
            status: { in: ['UPCOMING', 'ACTIVE'] },
        };

        if (filter.category) {
            where.category = filter.category;
        }

        if (filter.type) {
            where.type = filter.type;
        }

        if (filter.search) {
            where.OR = [
                { title: { contains: filter.search, mode: 'insensitive' } },
                { organization: { contains: filter.search, mode: 'insensitive' } },
            ];
        }

        return this.prisma.mission.findMany({
            where,
            orderBy: [
                { isUrgent: 'desc' },
                { startDate: 'asc' },
            ],
            take: filter.limit || 20,
            skip: filter.offset || 0,
        });
    }

    async getFeaturedMissions() {
        const urgent = await this.prisma.mission.findMany({
            where: { isUrgent: true, status: 'ACTIVE' },
            take: 3,
        });

        const remote = await this.prisma.mission.findMany({
            where: { type: 'REMOTE', status: { in: ['UPCOMING', 'ACTIVE'] } },
            take: 3,
        });

        return { urgent, remote };
    }

    async getMission(id: string) {
        const mission = await this.prisma.mission.findUnique({
            where: { id },
            include: {
                applications: {
                    where: { status: 'ACCEPTED' },
                    select: {
                        user: { select: { name: true, avatar: true } },
                    },
                    take: 5,
                },
            },
        });

        if (!mission) {
            throw new NotFoundException('Mission not found');
        }

        return {
            ...mission,
            spotsRemaining: mission.spotsAvailable - mission.spotsFilled,
            volunteers: mission.applications.map((a) => ({
                name: a.user.name,
                avatar: a.user.avatar,
            })),
        };
    }

    async applyForMission(auth0Id: string, data: ApplyMissionDto) {
        const user = await this.prisma.user.findUnique({
            where: { auth0Id },
        });

        if (!user) {
            throw new BadRequestException('User not found');
        }

        const mission = await this.prisma.mission.findUnique({
            where: { id: data.missionId },
        });

        if (!mission) {
            throw new NotFoundException('Mission not found');
        }

        if (mission.spotsFilled >= mission.spotsAvailable) {
            throw new BadRequestException('No spots available');
        }

        // Check for existing application
        const existing = await this.prisma.volunteerApplication.findUnique({
            where: {
                userId_missionId: {
                    userId: user.id,
                    missionId: data.missionId,
                },
            },
        });

        if (existing) {
            throw new BadRequestException('Already applied for this mission');
        }

        return this.prisma.volunteerApplication.create({
            data: {
                userId: user.id,
                missionId: data.missionId,
                message: data.message,
                skills: data.skills || [],
                status: 'APPLIED',
            },
            include: {
                mission: { select: { title: true, organization: true } },
            },
        });
    }

    async getUserApplications(auth0Id: string) {
        const user = await this.prisma.user.findUnique({
            where: { auth0Id },
        });

        if (!user) return [];

        return this.prisma.volunteerApplication.findMany({
            where: { userId: user.id },
            include: {
                mission: {
                    select: {
                        title: true,
                        organization: true,
                        type: true,
                        startDate: true,
                        imageUrl: true,
                    },
                },
            },
            orderBy: { appliedAt: 'desc' },
        });
    }

    async withdrawApplication(auth0Id: string, applicationId: string) {
        const user = await this.prisma.user.findUnique({
            where: { auth0Id },
        });

        if (!user) {
            throw new BadRequestException('User not found');
        }

        const application = await this.prisma.volunteerApplication.findFirst({
            where: { id: applicationId, userId: user.id },
        });

        if (!application) {
            throw new NotFoundException('Application not found');
        }

        if (!['APPLIED', 'SCREENING'].includes(application.status)) {
            throw new BadRequestException('Cannot withdraw at this stage');
        }

        return this.prisma.volunteerApplication.update({
            where: { id: applicationId },
            data: { status: 'WITHDRAWN' },
        });
    }
}
