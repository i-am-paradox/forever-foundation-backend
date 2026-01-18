import { Controller, Get, Post, Body, Param, Query, UseGuards, Put } from '@nestjs/common';
import { VolunteersService } from './volunteers.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { ApplyMissionDto } from './dto/apply-mission.dto';
import { MissionFilterDto } from './dto/mission-filter.dto';

@Controller('volunteers')
export class VolunteersController {
    constructor(private readonly volunteersService: VolunteersService) { }

    @Public()
    @Get('missions')
    async getMissions(@Query() filter: MissionFilterDto) {
        return this.volunteersService.getMissions(filter);
    }

    @Public()
    @Get('missions/featured')
    async getFeaturedMissions() {
        return this.volunteersService.getFeaturedMissions();
    }

    @Public()
    @Get('missions/:id')
    async getMission(@Param('id') id: string) {
        return this.volunteersService.getMission(id);
    }

    @UseGuards(JwtAuthGuard)
    @Post('apply')
    async applyForMission(
        @CurrentUser() user: any,
        @Body() applyDto: ApplyMissionDto,
    ) {
        return this.volunteersService.applyForMission(user.auth0Id, applyDto);
    }

    @UseGuards(JwtAuthGuard)
    @Get('applications')
    async getMyApplications(@CurrentUser() user: any) {
        return this.volunteersService.getUserApplications(user.auth0Id);
    }

    @UseGuards(JwtAuthGuard)
    @Put('applications/:id/withdraw')
    async withdrawApplication(
        @CurrentUser() user: any,
        @Param('id') id: string,
    ) {
        return this.volunteersService.withdrawApplication(user.auth0Id, id);
    }
}
