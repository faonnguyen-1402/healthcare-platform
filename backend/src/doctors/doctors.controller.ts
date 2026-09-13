import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';

import { DoctorsService } from './doctors.service';

import { CreateDoctorDto } from './dto/create-doctor.dto';
import { JwtGuard } from 'src/auth/guards/jwt.guard';

@Controller('doctors')
export class DoctorsController {
  constructor(private doctorsService: DoctorsService) {}

  @Post()
  create(@Body() data: CreateDoctorDto) {
    return this.doctorsService.create(data);
  }
  // @UseGuards(JwtGuard)
  @Get()
  findAll() {
    return this.doctorsService.findAll();
  }

  @Get('search')
  search(@Query('keyword') keyword: string) {
    return this.doctorsService.search(keyword);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.doctorsService.findOne(Number(id));
  }
}
