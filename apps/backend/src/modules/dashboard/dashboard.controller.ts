import { Controller, Get, Post, Put, Delete, Param, UseGuards, Query, Body, Req, UseInterceptors, UploadedFile } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('api/v1/dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  async getStats() {
    return this.dashboardService.getStats();
  }

  @Get('renewals')
  @UseGuards(JwtAuthGuard)
  async getRenewals(@Query('months') months?: string) {
    const monthsCount = months ? parseInt(months, 10) : 6;
    return this.dashboardService.getRenewalStats(isNaN(monthsCount) ? 6 : monthsCount);
  }

  @Get('renewals/list')
  @UseGuards(JwtAuthGuard)
  async getRenewalsList(
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('status') status?: string
  ) {
    return this.dashboardService.getRenewalsList(search, type, status);
  }

  @Get('activities')
  @UseGuards(JwtAuthGuard)
  async getActivities() {
    return this.dashboardService.getRecentActivities();
  }

  @Get('vehicles')
  @UseGuards(JwtAuthGuard)
  async getVehicles(
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('city') city?: string,
    @Query('status') status?: string,
    @Query('class') vehicleClass?: string,
    @Query('make') make?: string,
    @Query('taxType') taxType?: string
  ) {
    return this.dashboardService.getVehicles(search, type, city, status, vehicleClass, make, taxType);
  }

  @Post('vehicles')
  @UseGuards(JwtAuthGuard)
  async addVehicle(@Body() body: any, @Req() req: any) {
    return this.dashboardService.addVehicle(body, req.user);
  }

  @Get('vehicles/:id')
  @UseGuards(JwtAuthGuard)
  async getVehicleDetails(@Param('id') id: string) {
    return this.dashboardService.getVehicleDetails(id);
  }

  @Put('vehicles/:id')
  @UseGuards(JwtAuthGuard)
  async updateVehicle(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    return this.dashboardService.updateVehicle(id, body, req.user);
  }

  @Delete('vehicles/:id')
  @UseGuards(JwtAuthGuard)
  async deleteVehicle(@Param('id') id: string, @Req() req: any) {
    return this.dashboardService.deleteVehicle(id, req.user);
  }

  @Post('vehicles/:id/renew')
  @UseGuards(JwtAuthGuard)
  async renewVehicle(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    return this.dashboardService.renewVehicle(id, body, req.user);
  }

  @Post('vehicles/:id/attachments')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadAttachment(
    @Param('id') id: string,
    @UploadedFile() file: any,
    @Req() req: any
  ) {
    return this.dashboardService.addAttachment(id, file, req.user);
  }

  @Post('insurance')
  @UseGuards(JwtAuthGuard)
  async addInsurance(@Body() body: any, @Req() req: any) {
    return this.dashboardService.addInsurance(body, req.user);
  }

  @Post('users')
  @UseGuards(JwtAuthGuard)
  async createUser(@Body() body: any, @Req() req: any) {
    return this.dashboardService.createUser(body, req.user);
  }

  @Post('reports')
  @UseGuards(JwtAuthGuard)
  async generateReport(@Body() body: any, @Req() req: any) {
    return this.dashboardService.generateReport(body, req.user);
  }

  @Get('notifications')
  @UseGuards(JwtAuthGuard)
  async getNotifications() {
    return this.dashboardService.getNotifications();
  }

  @Put('notifications/:id/read')
  @UseGuards(JwtAuthGuard)
  async markNotificationAsRead(@Param('id') id: string) {
    return this.dashboardService.markNotificationAsRead(id);
  }
}

