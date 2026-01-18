"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VolunteersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let VolunteersService = class VolunteersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getMissions(filter) {
        const where = {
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
    async getMission(id) {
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
            throw new common_1.NotFoundException('Mission not found');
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
    async applyForMission(auth0Id, data) {
        const user = await this.prisma.user.findUnique({
            where: { auth0Id },
        });
        if (!user) {
            throw new common_1.BadRequestException('User not found');
        }
        const mission = await this.prisma.mission.findUnique({
            where: { id: data.missionId },
        });
        if (!mission) {
            throw new common_1.NotFoundException('Mission not found');
        }
        if (mission.spotsFilled >= mission.spotsAvailable) {
            throw new common_1.BadRequestException('No spots available');
        }
        const existing = await this.prisma.volunteerApplication.findUnique({
            where: {
                userId_missionId: {
                    userId: user.id,
                    missionId: data.missionId,
                },
            },
        });
        if (existing) {
            throw new common_1.BadRequestException('Already applied for this mission');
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
    async getUserApplications(auth0Id) {
        const user = await this.prisma.user.findUnique({
            where: { auth0Id },
        });
        if (!user)
            return [];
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
    async withdrawApplication(auth0Id, applicationId) {
        const user = await this.prisma.user.findUnique({
            where: { auth0Id },
        });
        if (!user) {
            throw new common_1.BadRequestException('User not found');
        }
        const application = await this.prisma.volunteerApplication.findFirst({
            where: { id: applicationId, userId: user.id },
        });
        if (!application) {
            throw new common_1.NotFoundException('Application not found');
        }
        if (!['APPLIED', 'SCREENING'].includes(application.status)) {
            throw new common_1.BadRequestException('Cannot withdraw at this stage');
        }
        return this.prisma.volunteerApplication.update({
            where: { id: applicationId },
            data: { status: 'WITHDRAWN' },
        });
    }
};
exports.VolunteersService = VolunteersService;
exports.VolunteersService = VolunteersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], VolunteersService);
//# sourceMappingURL=volunteers.service.js.map