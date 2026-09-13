import { Body, Controller, Get, Post, Query } from '@nestjs/common';

import { SchedulesService } from './schedules.service';

@Controller('schedules')
export class SchedulesController {
  constructor(private schedulesService: SchedulesService) {}

  @Post()
  create(@Body() data: any) {
    return this.schedulesService.create(data);
  }

  @Get()
  findDoctorSchedule(
    @Query('doctorId')
    doctorId: string,
  ) {
    return this.schedulesService.findByDoctor(Number(doctorId));
  }

  @Get('available')
  findAvailable() {
    return this.schedulesService.findAvailable();
  }
}
