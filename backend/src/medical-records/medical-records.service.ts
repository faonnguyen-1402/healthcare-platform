import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MedicalRecordsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    const appointmentId = Number(data.appointmentId);

    const appointment = await this.prisma.appointment.findUnique({
      where: {
        id: appointmentId,
      },
    });

    if (!appointment) {
      throw new NotFoundException('Không tìm thấy lịch khám.');
    }

    if (appointment.status !== 'CONFIRMED') {
      throw new BadRequestException(
        'Chỉ có thể tạo hồ sơ bệnh án cho lịch đã được xác nhận.',
      );
    }

    if (!data.diagnosis?.trim()) {
      throw new BadRequestException('Vui lòng nhập chẩn đoán.');
    }

    const existingRecord = await this.prisma.medicalRecord.findUnique({
      where: {
        appointmentId,
      },
    });

    if (existingRecord) {
      throw new BadRequestException('Lịch khám này đã có hồ sơ bệnh án.');
    }

    const prescriptions = Array.isArray(data.prescriptions)
      ? data.prescriptions
      : [];

    const result = await this.prisma.$transaction(async (tx) => {
      const medicalRecord = await tx.medicalRecord.create({
        data: {
          appointmentId,

          patientId: appointment.patientId,

          doctorId: appointment.doctorId,

          symptoms: data.symptoms?.trim() || null,

          diagnosis: data.diagnosis.trim(),

          note: data.note?.trim() || null,
        },
      });

      if (prescriptions.length > 0) {
        await tx.prescription.createMany({
          data: prescriptions.map((item: any) => ({
            medicalRecordId: medicalRecord.id,

            medicine: String(item.medicine || '').trim(),

            dosage: String(item.dosage || '').trim(),

            instruction: String(item.instruction || '').trim(),
          })),
        });
      }

      await tx.appointment.update({
        where: {
          id: appointmentId,
        },

        data: {
          status: 'COMPLETED',
        },
      });

      await tx.notification.create({
        data: {
          userId: appointment.patientId,

          message:
            'Buổi khám đã hoàn thành. Hồ sơ bệnh án và đơn thuốc của bạn đã được cập nhật.',

          isRead: false,
        },
      });

      return medicalRecord;
    });

    return this.findByAppointment(result.appointmentId);
  }

  async findByAppointment(appointmentId: number) {
    const record = await this.prisma.medicalRecord.findUnique({
      where: {
        appointmentId,
      },
    });

    if (!record) {
      throw new NotFoundException('Không tìm thấy hồ sơ bệnh án.');
    }

    const prescriptions = await this.prisma.prescription.findMany({
      where: {
        medicalRecordId: record.id,
      },

      orderBy: {
        id: 'asc',
      },
    });

    const appointment = await this.prisma.appointment.findUnique({
      where: {
        id: record.appointmentId,
      },
    });

    const doctor = await this.prisma.doctor.findUnique({
      where: {
        id: record.doctorId,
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

    return {
      ...record,

      appointment,

      doctor: doctor
        ? {
            ...doctor,
            user: doctorUser,
          }
        : null,

      prescriptions,
    };
  }

  async findByPatient(patientId: number) {
    const records = await this.prisma.medicalRecord.findMany({
      where: {
        patientId,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });

    return Promise.all(
      records.map(async (record) => {
        const prescriptions = await this.prisma.prescription.findMany({
          where: {
            medicalRecordId: record.id,
          },

          orderBy: {
            id: 'asc',
          },
        });

        const appointment = await this.prisma.appointment.findUnique({
          where: {
            id: record.appointmentId,
          },
        });

        const doctor = await this.prisma.doctor.findUnique({
          where: {
            id: record.doctorId,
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

        return {
          ...record,

          appointment,

          doctor: doctor
            ? {
                ...doctor,
                user: doctorUser,
              }
            : null,

          prescriptions,
        };
      }),
    );
  }

  async findByDoctor(doctorId: number) {
    const records = await this.prisma.medicalRecord.findMany({
      where: {
        doctorId,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });

    return Promise.all(
      records.map(async (record) => {
        const patient = await this.prisma.user.findUnique({
          where: {
            id: record.patientId,
          },

          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        });

        const prescriptions = await this.prisma.prescription.findMany({
          where: {
            medicalRecordId: record.id,
          },
        });

        return {
          ...record,
          patient,
          prescriptions,
        };
      }),
    );
  }
}
