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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AuthService = class AuthService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOrCreateUser(authUser) {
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
    async updateProfile(auth0Id, data) {
        return this.prisma.user.update({
            where: { auth0Id },
            data: {
                name: data.name,
                phone: data.phone,
                avatar: data.avatar,
            },
        });
    }
    async getUserImpact(auth0Id) {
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
        if (!user)
            return null;
        const totalDonated = user.donations.reduce((sum, d) => sum + Number(d.amount), 0);
        const categoryBreakdown = user.donations.reduce((acc, d) => {
            const cat = d.campaign.category;
            acc[cat] = (acc[cat] || 0) + Number(d.amount);
            return acc;
        }, {});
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
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuthService);
//# sourceMappingURL=auth.service.js.map