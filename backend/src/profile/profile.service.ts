import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async findProfile(userId: number) {
    if (!userId) {
      throw new BadRequestException('User ID is required.');
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },

      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng.');
    }

    return user;
  }

  async updateProfile(
    userId: number,
    data: {
      fullName?: string;
      phone?: string | null;
    },
  ) {
    if (!userId) {
      throw new BadRequestException('User ID is required.');
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng.');
    }

    const fullName = String(data.fullName || '').trim();

    if (!fullName) {
      throw new BadRequestException('Full name is required.');
    }

    const phone =
      data.phone === null || data.phone === undefined
        ? null
        : String(data.phone).trim() || null;

    return this.prisma.user.update({
      where: {
        id: userId,
      },

      data: {
        fullName,
        phone,
      },

      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });
  }
}
