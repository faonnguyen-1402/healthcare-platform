import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { ReviewsService } from './reviews.service';

@Controller('reviews')
export class ReviewsController {
  constructor(private service: ReviewsService) {}

  @Post()
  create(
    @Body()
    data: any,
  ) {
    return this.service.create(data);
  }

  @Get('appointment/:appointmentId')
  findByAppointment(
    @Param('appointmentId')
    appointmentId: string,
  ) {
    return this.service.findByAppointment(Number(appointmentId));
  }

  @Get('doctor/:doctorId')
  findByDoctor(
    @Param('doctorId')
    doctorId: string,
  ) {
    return this.service.findByDoctor(Number(doctorId));
  }
}
