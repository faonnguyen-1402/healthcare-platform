import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DoctorsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.doctor.create({
      data,
    });
  }

  async findAll() {
    const doctors = await this.prisma.doctor.findMany();

    return Promise.all(
      doctors.map(async (doctor) => {
        const user = await this.prisma.user.findUnique({
          where: {
            id: doctor.userId,
          },
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        });

        return {
          ...doctor,
          user,
        };
      }),
    );
  }

  async findOne(id: number) {
    const doctor = await this.prisma.doctor.findUnique({
      where: {
        id,
      },
    });

    if (!doctor) {
      throw new NotFoundException('Không tìm thấy bác sĩ');
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: doctor.userId,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
      },
    });

    return {
      ...doctor,
      user,
    };
  }

  async search(keyword: string) {
    const doctors = await this.prisma.doctor.findMany({
      where: {
        OR: [
          {
            specialty: {
              contains: keyword,
            },
          },
          {
            hospital: {
              contains: keyword,
            },
          },
        ],
      },
    });

    return Promise.all(
      doctors.map(async (doctor) => {
        const user = await this.prisma.user.findUnique({
          where: {
            id: doctor.userId,
          },
          select: {
            id: true,
            fullName: true,
          },
        });

        return {
          ...doctor,
          user,
        };
      }),
    );
  }
}
