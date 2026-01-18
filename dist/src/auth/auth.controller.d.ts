import { AuthService } from './auth.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    health(): {
        status: string;
        timestamp: string;
    };
    getProfile(user: any): Promise<{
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
    updateProfile(user: any, updateProfileDto: UpdateProfileDto): Promise<{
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
    getImpact(user: any): Promise<{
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
