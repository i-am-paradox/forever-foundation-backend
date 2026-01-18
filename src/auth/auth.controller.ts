import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Public()
    @Get('health')
    health() {
        return { status: 'ok', timestamp: new Date().toISOString() };
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    async getProfile(@CurrentUser() user: any) {
        return this.authService.getOrCreateUser(user);
    }

    @UseGuards(JwtAuthGuard)
    @Put('profile')
    async updateProfile(
        @CurrentUser() user: any,
        @Body() updateProfileDto: UpdateProfileDto,
    ) {
        return this.authService.updateProfile(user.auth0Id, updateProfileDto);
    }

    @UseGuards(JwtAuthGuard)
    @Get('impact')
    async getImpact(@CurrentUser() user: any) {
        return this.authService.getUserImpact(user.auth0Id);
    }
}
