import { BadRequestException, Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SchedulesService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    const doctorId = Number(data.doctorId);

    const date = String(data.date).trim();

    const time = String(data.time).trim();

    if (!doctorId || !date || !time) {
      throw new BadRequestException('Doctor, date and time are required.');
    }

    const existing = await this.prisma.schedule.findFirst({
      where: {
        doctorId,
        date,
        time,
      },
    });

    if (existing) {
      throw new BadRequestException('Khung giờ này đã tồn tại.');
    }

    return this.prisma.schedule.create({
      data: {
        doctorId,
        date,
        time,
        status: 'AVAILABLE',
      },
    });
  }

  async findByDoctor(doctorId: number) {
    return this.prisma.schedule.findMany({
      where: {
        doctorId,
      },

      orderBy: [
        {
          date: 'asc',
        },

        {
          time: 'asc',
        },
      ],
    });
  }

  async findAvailable() {
    return this.prisma.schedule.findMany({
      where: {
        status: 'AVAILABLE',
      },

      orderBy: [
        {
          date: 'asc',
        },

        {
          time: 'asc',
        },
      ],
    });
  }
}
