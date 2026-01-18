import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Public } from '../common/decorators/public.decorator';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { CampaignFilterDto } from './dto/campaign-filter.dto';

@Controller('campaigns')
export class CampaignsController {
    constructor(private readonly campaignsService: CampaignsService) { }

    @Public()
    @Get()
    async findAll(@Query() filter: CampaignFilterDto) {
        return this.campaignsService.findAll(filter);
    }

    @Public()
    @Get('featured')
    async getFeatured() {
        return this.campaignsService.getFeatured();
    }

    @Public()
    @Get('urgent')
    async getUrgent() {
        return this.campaignsService.getUrgent();
    }

    @Public()
    @Get('categories')
    getCategories() {
        return this.campaignsService.getCategories();
    }

    @Public()
    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.campaignsService.findOne(id);
    }

    @UseGuards(JwtAuthGuard)
    @Post()
    async create(@Body() createCampaignDto: CreateCampaignDto) {
        return this.campaignsService.create(createCampaignDto);
    }
}
