import { VolunteersService } from './volunteers.service';
import { ApplyMissionDto } from './dto/apply-mission.dto';
import { MissionFilterDto } from './dto/mission-filter.dto';
export declare class VolunteersController {
    private readonly volunteersService;
    constructor(volunteersService: VolunteersService);
    getMissions(filter: MissionFilterDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.MissionStatus;
        title: string;
        titleHindi: string | null;
        description: string;
        category: import("@prisma/client").$Enums.CampaignCategory;
        imageUrl: string | null;
        isUrgent: boolean;
        startDate: Date;
        endDate: Date | null;
        organization: string;
        type: import("@prisma/client").$Enums.MissionType;
        location: string | null;
        hoursPerWeek: number | null;
        schedule: string | null;
        spotsAvailable: number;
        spotsFilled: number;
        requirements: string[];
    }[]>;
    getFeaturedMissions(): Promise<{
        urgent: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.MissionStatus;
            title: string;
            titleHindi: string | null;
            description: string;
            category: import("@prisma/client").$Enums.CampaignCategory;
            imageUrl: string | null;
            isUrgent: boolean;
            startDate: Date;
            endDate: Date | null;
            organization: string;
            type: import("@prisma/client").$Enums.MissionType;
            location: string | null;
            hoursPerWeek: number | null;
            schedule: string | null;
            spotsAvailable: number;
            spotsFilled: number;
            requirements: string[];
        }[];
        remote: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.MissionStatus;
            title: string;
            titleHindi: string | null;
            description: string;
            category: import("@prisma/client").$Enums.CampaignCategory;
            imageUrl: string | null;
            isUrgent: boolean;
            startDate: Date;
            endDate: Date | null;
            organization: string;
            type: import("@prisma/client").$Enums.MissionType;
            location: string | null;
            hoursPerWeek: number | null;
            schedule: string | null;
            spotsAvailable: number;
            spotsFilled: number;
            requirements: string[];
        }[];
    }>;
    getMission(id: string): Promise<{
        spotsRemaining: number;
        volunteers: {
            name: string | null;
            avatar: string | null;
        }[];
        applications: {
            user: {
                name: string | null;
                avatar: string | null;
            };
        }[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.MissionStatus;
        title: string;
        titleHindi: string | null;
        description: string;
        category: import("@prisma/client").$Enums.CampaignCategory;
        imageUrl: string | null;
        isUrgent: boolean;
        startDate: Date;
        endDate: Date | null;
        organization: string;
        type: import("@prisma/client").$Enums.MissionType;
        location: string | null;
        hoursPerWeek: number | null;
        schedule: string | null;
        spotsAvailable: number;
        spotsFilled: number;
        requirements: string[];
    }>;
    applyForMission(user: any, applyDto: ApplyMissionDto): Promise<{
        mission: {
            title: string;
            organization: string;
        };
    } & {
        id: string;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.ApplicationStatus;
        userId: string;
        message: string | null;
        missionId: string;
        skills: string[];
        appliedAt: Date;
    }>;
    getMyApplications(user: any): Promise<({
        mission: {
            title: string;
            imageUrl: string | null;
            startDate: Date;
            organization: string;
            type: import("@prisma/client").$Enums.MissionType;
        };
    } & {
        id: string;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.ApplicationStatus;
        userId: string;
        message: string | null;
        missionId: string;
        skills: string[];
        appliedAt: Date;
    })[]>;
    withdrawApplication(user: any, id: string): Promise<{
        id: string;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.ApplicationStatus;
        userId: string;
        message: string | null;
        missionId: string;
        skills: string[];
        appliedAt: Date;
    }>;
}
