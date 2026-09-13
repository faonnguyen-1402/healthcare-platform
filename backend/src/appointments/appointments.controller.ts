import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';

import { AppointmentsService } from './appointments.service';

@Controller('appointments')
export class AppointmentsController {
  constructor(private service: AppointmentsService) {}

  @Post()
  create(@Body() data: any) {
    return this.service.create(data);
  }

  @Get('patient')
  patient(
    @Query('id')
    id: string,
  ) {
    return this.service.findPatient(Number(id));
  }

  @Get('doctor')
  doctor(
    @Query('id')
    id: string,
  ) {
    return this.service.findDoctor(Number(id));
  }

  @Put(':id/status')
  updateStatus(
    @Param('id')
    id: string,

    @Body()
    body: {
      status: string;
    },
  ) {
    return this.service.updateStatus(
      Number(id),

      body.status,
    );
  }
}
