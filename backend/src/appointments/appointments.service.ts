import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AppointmentsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    const patientId = Number(data.patientId);

    const doctorId = Number(data.doctorId);

    const doctor = await this.prisma.doctor.findUnique({
      where: {
        id: doctorId,
      },
    });

    if (!doctor) {
      throw new NotFoundException('Không tìm thấy bác sĩ.');
    }

    /*
     * BOOK THEO KHUNG GIỜ CÓ SẴN
     */

    if (data.scheduleId) {
      const schedule = await this.prisma.schedule.findUnique({
        where: {
          id: Number(data.scheduleId),
        },
      });

      if (!schedule) {
        throw new NotFoundException('Không tìm thấy khung giờ.');
      }

      if (schedule.doctorId !== doctorId) {
        throw new BadRequestException('Khung giờ không thuộc bác sĩ này.');
      }

      if (schedule.status !== 'AVAILABLE') {
        throw new BadRequestException('Khung giờ này đã có người đặt.');
      }

      return this.prisma.$transaction(async (tx) => {
        const appointment = await tx.appointment.create({
          data: {
            patientId,

            doctorId,

            scheduleId: schedule.id,

            appointmentDate: schedule.date,

            appointmentTime: schedule.time,

            reason: data.reason,

            status: 'PENDING',

            isCustomTime: false,
          },
        });

        await tx.schedule.update({
          where: {
            id: schedule.id,
          },

          data: {
            status: 'BOOKED',
          },
        });

        await tx.notification.create({
          data: {
            userId: patientId,

            message: `Bạn đã gửi yêu cầu khám ngày ${schedule.date} lúc ${schedule.time}. Vui lòng chờ bác sĩ xác nhận.`,

            isRead: false,
          },
        });

        return appointment;
      });
    }

    /*
     * BỆNH NHÂN TỰ YÊU CẦU GIỜ
     */

    if (!data.appointmentDate || !data.appointmentTime) {
      throw new BadRequestException('Vui lòng nhập ngày và giờ mong muốn.');
    }

    const appointment = await this.prisma.appointment.create({
      data: {
        patientId,

        doctorId,

        scheduleId: null,

        appointmentDate: data.appointmentDate,

        appointmentTime: data.appointmentTime,

        reason: data.reason,

        status: 'PENDING',

        isCustomTime: true,
      },
    });

    await this.prisma.notification.create({
      data: {
        userId: patientId,

        message: `Bạn đã yêu cầu khám ngày ${data.appointmentDate} lúc ${data.appointmentTime}. Đang chờ bác sĩ xác nhận.`,

        isRead: false,
      },
    });

    return appointment;
  }

  /*
   * LỊCH CỦA BỆNH NHÂN
   */

  async findPatient(patientId: number) {
    const appointments = await this.prisma.appointment.findMany({
      where: {
        patientId,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });

    return Promise.all(
      appointments.map(async (appointment) => {
        const doctor = await this.prisma.doctor.findUnique({
          where: {
            id: appointment.doctorId,
          },
        });

        const doctorUser = doctor
          ? await this.prisma.user.findUnique({
              where: {
                id: doctor.userId,
              },

              select: {
                id: true,

                fullName: true,

                email: true,

                phone: true,
              },
            })
          : null;

        const schedule = appointment.scheduleId
          ? await this.prisma.schedule.findUnique({
              where: {
                id: appointment.scheduleId,
              },
            })
          : null;

        return {
          ...appointment,

          doctor: doctor
            ? {
                ...doctor,

                user: doctorUser,
              }
            : null,

          schedule,
        };
      }),
    );
  }

  /*
   * LỊCH CỦA BÁC SĨ
   */

  async findDoctor(doctorId: number) {
    const appointments = await this.prisma.appointment.findMany({
      where: {
        doctorId,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });

    return Promise.all(
      appointments.map(async (appointment) => {
        const patient = await this.prisma.user.findUnique({
          where: {
            id: appointment.patientId,
          },

          select: {
            id: true,

            fullName: true,

            email: true,

            phone: true,
          },
        });

        const schedule = appointment.scheduleId
          ? await this.prisma.schedule.findUnique({
              where: {
                id: appointment.scheduleId,
              },
            })
          : null;

        return {
          ...appointment,

          patient,

          schedule,
        };
      }),
    );
  }

  /*
   * CẬP NHẬT TRẠNG THÁI
   */

  async updateStatus(id: number, status: string) {
    const allowedStatuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

    if (!allowedStatuses.includes(status)) {
      throw new BadRequestException('Appointment status is invalid.');
    }

    const appointment = await this.prisma.appointment.findUnique({
      where: {
        id,
      },
    });

    if (!appointment) {
      throw new NotFoundException('Không tìm thấy lịch khám.');
    }

    /*
     * Custom time:
     * kiểm tra bác sĩ có lịch CONFIRMED trùng không
     */

    if (status === 'CONFIRMED' && appointment.isCustomTime) {
      const conflict = await this.prisma.appointment.findFirst({
        where: {
          doctorId: appointment.doctorId,

          appointmentDate: appointment.appointmentDate,

          appointmentTime: appointment.appointmentTime,

          status: 'CONFIRMED',

          NOT: {
            id: appointment.id,
          },
        },
      });

      if (conflict) {
        throw new BadRequestException(
          'Bác sĩ đã có lịch được xác nhận vào thời gian này.',
        );
      }
    }

    const updated = await this.prisma.appointment.update({
      where: {
        id,
      },

      data: {
        status,
      },
    });

    /*
     * Nếu hủy slot thường
     * thì mở lại cho bệnh nhân khác
     */

    if (status === 'CANCELLED' && appointment.scheduleId) {
      await this.prisma.schedule.update({
        where: {
          id: appointment.scheduleId,
        },

        data: {
          status: 'AVAILABLE',
        },
      });
    }

    let message = 'Trạng thái lịch khám đã được cập nhật.';

    if (status === 'CONFIRMED') {
      message = `Bác sĩ đã xác nhận lịch khám ngày ${appointment.appointmentDate} lúc ${appointment.appointmentTime}.`;
    }

    if (status === 'CANCELLED') {
      message = 'Lịch khám của bạn đã bị từ chối hoặc hủy.';
    }

    if (status === 'COMPLETED') {
      message = 'Buổi khám của bạn đã hoàn thành.';
    }

    await this.prisma.notification.create({
      data: {
        userId: appointment.patientId,

        message,

        isRead: false,
      },
    });

    return updated;
  }
}
