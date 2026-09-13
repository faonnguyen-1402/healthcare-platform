import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';

import { MedicalRecordsService } from './medical-records.service';

@Controller('medical-records')
export class MedicalRecordsController {
  constructor(private service: MedicalRecordsService) {}

  @Post()
  create(
    @Body()
    data: any,
  ) {
    return this.service.create(data);
  }

  @Get('patient')
  findPatientRecords(
    @Query('patientId')
    patientId: string,
  ) {
    return this.service.findByPatient(Number(patientId));
  }

  @Get('doctor')
  findDoctorRecords(
    @Query('doctorId')
    doctorId: string,
  ) {
    return this.service.findByDoctor(Number(doctorId));
  }

  @Get('appointment/:appointmentId')
  findAppointmentRecord(
    @Param('appointmentId')
    appointmentId: string,
  ) {
    return this.service.findByAppointment(Number(appointmentId));
  }
}
