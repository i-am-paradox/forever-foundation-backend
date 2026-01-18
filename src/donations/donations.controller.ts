import { Controller, Get, Post, Body, Param, UseGuards, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { DonationsService } from './donations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { InitiateDonationDto } from './dto/initiate-donation.dto';

@Controller('donations')
export class DonationsController {
    constructor(private readonly donationsService: DonationsService) { }

    @UseGuards(JwtAuthGuard)
    @Post('initiate')
    async initiateDonation(
        @CurrentUser() user: any,
        @Body() initiateDto: InitiateDonationDto,
    ) {
        return this.donationsService.initiateDonation(user.auth0Id, initiateDto);
    }

    @Public()
    @Post('webhook/phonepe')
    async handlePhonePeWebhook(@Body() payload: any, @Res() res: Response) {
        await this.donationsService.handlePhonePeCallback(payload);
        return res.status(200).send('OK');
    }

    @UseGuards(JwtAuthGuard)
    @Get('verify/:transactionId')
    async verifyPayment(@Param('transactionId') transactionId: string) {
        return this.donationsService.verifyPayment(transactionId);
    }

    @UseGuards(JwtAuthGuard)
    @Get('history')
    async getHistory(
        @CurrentUser() user: any,
        @Query('limit') limit?: number,
    ) {
        return this.donationsService.getUserDonations(user.auth0Id, limit || 20);
    }

    @UseGuards(JwtAuthGuard)
    @Get('receipt/:donationId')
    async getReceipt(@Param('donationId') donationId: string) {
        return this.donationsService.generateReceipt(donationId);
    }
}
