import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class AuthService {
    private prisma;
    constructor(prisma: PrismaService);
    getOrCreateUser(authUser: {
        auth0Id: string;
        email: string;
        name?: string;
    }): Promise<{
        name: string | null;
        phone: string | null;
        avatar: string | null;
        id: string;
        auth0Id: string;
        email: string;
        totalDonated: import("@prisma/client-runtime-utils").Decimal;
        totalHours: number;
        memberSince: Date;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateProfile(auth0Id: string, data: UpdateProfileDto): Promise<{
        name: string | null;
        phone: string | null;
        avatar: string | null;
        id: string;
        auth0Id: string;
        email: string;
        totalDonated: import("@prisma/client-runtime-utils").Decimal;
        totalHours: number;
        memberSince: Date;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getUserImpact(auth0Id: string): Promise<{
        totalDonated: number;
        totalDonations: number;
        totalHours: number;
        missionsCompleted: number;
        memberSince: Date;
        categoryBreakdown: Record<string, number>;
        recentDonations: {
            amount: number;
            campaign: string;
            date: Date;
        }[];
    } | null>;
}
