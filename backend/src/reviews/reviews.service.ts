import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    const appointmentId = Number(data.appointmentId);

    const rating = Number(data.rating);

    const comment = data.comment?.trim() || null;

    if (!appointmentId) {
      throw new BadRequestException('Appointment ID is required.');
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new BadRequestException('Rating must be an integer from 1 to 5.');
    }

    const appointment = await this.prisma.appointment.findUnique({
      where: {
        id: appointmentId,
      },
    });

    if (!appointment) {
      throw new NotFoundException('Không tìm thấy lịch khám.');
    }

    if (appointment.status !== 'COMPLETED') {
      throw new BadRequestException(
        'Chỉ có thể đánh giá sau khi buổi khám hoàn thành.',
      );
    }

    const existingReview = await this.prisma.review.findUnique({
      where: {
        appointmentId,
      },
    });

    if (existingReview) {
      throw new BadRequestException('Lịch khám này đã được đánh giá.');
    }

    const review = await this.prisma.review.create({
      data: {
        appointmentId,
        rating,
        comment,
      },
    });

    /*
     * Tính lại rating trung bình
     * của bác sĩ.
     */

    const doctorAppointments = await this.prisma.appointment.findMany({
      where: {
        doctorId: appointment.doctorId,
      },

      select: {
        id: true,
      },
    });

    const appointmentIds = doctorAppointments.map((item) => item.id);

    const doctorReviews = await this.prisma.review.findMany({
      where: {
        appointmentId: {
          in: appointmentIds,
        },
      },
    });

    const totalRating = doctorReviews.reduce(
      (sum, item) => sum + item.rating,
      0,
    );

    const averageRating =
      doctorReviews.length > 0 ? totalRating / doctorReviews.length : 0;

    const roundedRating = Math.round(averageRating * 10) / 10;

    await this.prisma.doctor.update({
      where: {
        id: appointment.doctorId,
      },

      data: {
        rating: roundedRating,
      },
    });

    return {
      message: 'Review submitted successfully.',

      review,

      doctorRating: roundedRating,
    };
  }

  async findByAppointment(appointmentId: number) {
    const review = await this.prisma.review.findUnique({
      where: {
        appointmentId,
      },
    });

    return review;
  }

  async findByDoctor(doctorId: number) {
    const doctor = await this.prisma.doctor.findUnique({
      where: {
        id: doctorId,
      },
    });

    if (!doctor) {
      throw new NotFoundException('Không tìm thấy bác sĩ.');
    }

    const appointments = await this.prisma.appointment.findMany({
      where: {
        doctorId,
      },

      select: {
        id: true,
        patientId: true,
        appointmentDate: true,
      },
    });

    const result: any[] = [];

    for (const appointment of appointments) {
      const review = await this.prisma.review.findUnique({
        where: {
          appointmentId: appointment.id,
        },
      });

      if (!review) {
        continue;
      }

      const patient = await this.prisma.user.findUnique({
        where: {
          id: appointment.patientId,
        },

        select: {
          id: true,
          fullName: true,
        },
      });

      result.push({
        ...review,

        patient,

        appointmentDate: appointment.appointmentDate,
      });
    }

    return {
      doctorId,

      rating: doctor.rating,

      totalReviews: result.length,

      reviews: result,
    };
  }
}
