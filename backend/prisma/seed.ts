import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/*
|--------------------------------------------------------------------------
| DEMO DATA
|--------------------------------------------------------------------------
*/

const doctorData = [
  {
    fullName: 'Dr Sarah Johnson',
    email: 'sarah@gmail.com',
    phone: '0901000001',
    specialty: 'Cardiology',
    hospital: 'Central Hospital',
    experience: 10,
    description:
      'Bác sĩ chuyên khoa Tim mạch với nhiều năm kinh nghiệm khám và tư vấn sức khỏe tim mạch.',
  },
  {
    fullName: 'Dr Michael Brown',
    email: 'michael@gmail.com',
    phone: '0901000002',
    specialty: 'Dental',
    hospital: 'Smile Clinic',
    experience: 8,
    description:
      'Bác sĩ chuyên khoa Răng Hàm Mặt, tư vấn và chăm sóc sức khỏe răng miệng.',
  },
  {
    fullName: 'Dr Emily Davis',
    email: 'emily@gmail.com',
    phone: '0901000003',
    specialty: 'Pediatrics',
    hospital: 'Children Hospital',
    experience: 12,
    description:
      'Bác sĩ chuyên khoa Nhi, có kinh nghiệm chăm sóc sức khỏe trẻ em.',
  },
  {
    fullName: 'Dr David Wilson',
    email: 'david@gmail.com',
    phone: '0901000004',
    specialty: 'Ophthalmology',
    hospital: 'Vision Eye Center',
    experience: 9,
    description:
      'Bác sĩ chuyên khoa Mắt, tư vấn và điều trị các bệnh lý thường gặp về mắt.',
  },
  {
    fullName: 'Dr Sophia Martinez',
    email: 'sophia@gmail.com',
    phone: '0901000005',
    specialty: 'Dermatology',
    hospital: 'Skin Care Hospital',
    experience: 11,
    description:
      'Bác sĩ chuyên khoa Da liễu với kinh nghiệm điều trị và chăm sóc da.',
  },
  {
    fullName: 'Dr James Anderson',
    email: 'james@gmail.com',
    phone: '0901000006',
    specialty: 'Orthopedics',
    hospital: 'City Orthopedic Center',
    experience: 15,
    description:
      'Bác sĩ chuyên khoa Cơ Xương Khớp, hỗ trợ điều trị chấn thương và đau khớp.',
  },
  {
    fullName: 'Dr Olivia Taylor',
    email: 'olivia@gmail.com',
    phone: '0901000007',
    specialty: 'ENT',
    hospital: 'International Medical Center',
    experience: 7,
    description:
      'Bác sĩ chuyên khoa Tai Mũi Họng, khám và tư vấn các bệnh lý thường gặp.',
  },
  {
    fullName: 'Dr Daniel Thomas',
    email: 'daniel@gmail.com',
    phone: '0901000008',
    specialty: 'Neurology',
    hospital: 'Central Hospital',
    experience: 13,
    description:
      'Bác sĩ chuyên khoa Thần kinh với kinh nghiệm khám và theo dõi bệnh nhân.',
  },
  {
    fullName: 'Dr Emma Garcia',
    email: 'emma@gmail.com',
    phone: '0901000009',
    specialty: 'Gastroenterology',
    hospital: 'Family Hospital',
    experience: 9,
    description:
      'Bác sĩ chuyên khoa Tiêu hóa, tư vấn các vấn đề về hệ tiêu hóa.',
  },
  {
    fullName: 'Dr William Lee',
    email: 'william@gmail.com',
    phone: '0901000010',
    specialty: 'General Medicine',
    hospital: 'Community Medical Center',
    experience: 6,
    description:
      'Bác sĩ Nội tổng quát, khám sức khỏe và tư vấn các bệnh lý phổ biến.',
  },
];

const patientData = [
  {
    fullName: 'Nguyen Van A',
    email: 'patient@gmail.com',
    phone: '0909000001',
  },
  {
    fullName: 'Tran Thi B',
    email: 'patient2@gmail.com',
    phone: '0909000002',
  },
  {
    fullName: 'Le Minh Khang',
    email: 'khang@gmail.com',
    phone: '0909000003',
  },
  {
    fullName: 'Pham Thu Ha',
    email: 'thuha@gmail.com',
    phone: '0909000004',
  },
  {
    fullName: 'Hoang Gia Bao',
    email: 'giabao@gmail.com',
    phone: '0909000005',
  },
  {
    fullName: 'Nguyen Ngoc Anh',
    email: 'ngocanh@gmail.com',
    phone: '0909000006',
  },
  {
    fullName: 'Tran Minh Duc',
    email: 'minhduc@gmail.com',
    phone: '0909000007',
  },
  {
    fullName: 'Le Thanh Mai',
    email: 'thanhmai@gmail.com',
    phone: '0909000008',
  },
  {
    fullName: 'Pham Quoc Huy',
    email: 'quochuy@gmail.com',
    phone: '0909000009',
  },
  {
    fullName: 'Vo Thuy Linh',
    email: 'thuylinh@gmail.com',
    phone: '0909000010',
  },
  {
    fullName: 'Do Anh Tuan',
    email: 'anhtuan@gmail.com',
    phone: '0909000011',
  },
  {
    fullName: 'Bui Thanh Truc',
    email: 'thanhtruc@gmail.com',
    phone: '0909000012',
  },
];

const scheduleDates = [
  '2026-09-20',
  '2026-09-21',
  '2026-09-22',
  '2026-09-23',
  '2026-09-24',
  '2026-09-25',
  '2026-09-26',
];

const scheduleTimes = [
  '08:00',
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
];

const reasons = [
  'Đau đầu kéo dài',
  'Khám sức khỏe định kỳ',
  'Đau răng và ê buốt',
  'Đau họng và ho',
  'Đau bụng sau khi ăn',
  'Kiểm tra thị lực',
  'Đau khớp gối',
  'Dị ứng da',
  'Trẻ bị sốt và ho',
  'Chóng mặt thường xuyên',
];

const symptomsData = [
  {
    symptoms: 'Đau đầu nhẹ, cảm giác mệt mỏi và khó tập trung.',
    diagnosis: 'Theo dõi tình trạng đau đầu và nghỉ ngơi hợp lý.',
    note: 'Theo dõi triệu chứng và tái khám nếu tình trạng kéo dài.',
  },
  {
    symptoms: 'Đau răng, ê buốt khi dùng thức ăn nóng hoặc lạnh.',
    diagnosis: 'Tình trạng răng miệng cần được theo dõi và chăm sóc.',
    note: 'Vệ sinh răng miệng thường xuyên và tái khám theo hướng dẫn.',
  },
  {
    symptoms: 'Ho nhẹ, đau họng và cảm giác khó chịu khi nuốt.',
    diagnosis: 'Theo dõi tình trạng đường hô hấp trên.',
    note: 'Nghỉ ngơi và tái khám nếu triệu chứng tăng.',
  },
  {
    symptoms: 'Mỏi mắt khi sử dụng máy tính trong thời gian dài.',
    diagnosis: 'Mỏi mắt do làm việc với màn hình kéo dài.',
    note: 'Hạn chế nhìn màn hình liên tục và tái khám khi cần.',
  },
  {
    symptoms: 'Đau nhẹ vùng khớp khi vận động.',
    diagnosis: 'Theo dõi tình trạng cơ xương khớp.',
    note: 'Hạn chế vận động quá sức trong thời gian ngắn.',
  },
];

/*
|--------------------------------------------------------------------------
| HELPER FUNCTIONS
|--------------------------------------------------------------------------
*/

async function createDoctorSchedules(doctorId: number) {
  const data: {
    doctorId: number;
    date: string;
    time: string;
    status: string;
  }[] = [];

  for (const date of scheduleDates) {
    for (const time of scheduleTimes) {
      data.push({
        doctorId,
        date,
        time,
        status: 'AVAILABLE',
      });
    }
  }

  await prisma.schedule.createMany({
    data,
  });
}

async function getSchedule(doctorId: number, date: string, time: string) {
  return prisma.schedule.findFirst({
    where: {
      doctorId,
      date,
      time,
    },
  });
}

async function createScheduledAppointment(params: {
  doctorId: number;
  patientId: number;
  date: string;
  time: string;
  reason: string;
  status: string;
}) {
  const schedule = await getSchedule(params.doctorId, params.date, params.time);

  if (!schedule) {
    throw new Error(
      `Schedule not found: doctor=${params.doctorId} ${params.date} ${params.time}`,
    );
  }

  if (params.status !== 'CANCELLED') {
    await prisma.schedule.update({
      where: {
        id: schedule.id,
      },
      data: {
        status: 'BOOKED',
      },
    });
  }

  return prisma.appointment.create({
    data: {
      patientId: params.patientId,
      doctorId: params.doctorId,
      scheduleId: schedule.id,
      appointmentDate: params.date,
      appointmentTime: params.time,
      reason: params.reason,
      status: params.status,
      isCustomTime: false,
    },
  });
}

async function createMedicalData(
  appointment: {
    id: number;
    patientId: number;
    doctorId: number;
  },
  index: number,
) {
  const medicalTemplate = symptomsData[index % symptomsData.length];

  const medicalRecord = await prisma.medicalRecord.create({
    data: {
      appointmentId: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      symptoms: medicalTemplate.symptoms,
      diagnosis: medicalTemplate.diagnosis,
      note: medicalTemplate.note,
    },
  });

  await prisma.prescription.createMany({
    data: [
      {
        medicalRecordId: medicalRecord.id,
        medicine: 'Thuốc mẫu A',
        dosage: 'Theo hướng dẫn của bác sĩ',
        instruction: 'Sử dụng đúng theo đơn được cung cấp.',
      },
      {
        medicalRecordId: medicalRecord.id,
        medicine: 'Sản phẩm hỗ trợ mẫu B',
        dosage: 'Theo hướng dẫn',
        instruction: 'Theo dõi phản ứng và tái khám khi cần.',
      },
    ],
  });

  return medicalRecord;
}

async function updateDoctorRating(doctorId: number) {
  const appointments = await prisma.appointment.findMany({
    where: {
      doctorId,
    },
    select: {
      id: true,
    },
  });

  const appointmentIds = appointments.map((item) => item.id);

  if (appointmentIds.length === 0) {
    return;
  }

  const reviews = await prisma.review.findMany({
    where: {
      appointmentId: {
        in: appointmentIds,
      },
    },
  });

  if (reviews.length === 0) {
    return;
  }

  const total = reviews.reduce((sum, item) => sum + item.rating, 0);

  const average = Math.round((total / reviews.length) * 10) / 10;

  await prisma.doctor.update({
    where: {
      id: doctorId,
    },
    data: {
      rating: average,
    },
  });
}

/*
|--------------------------------------------------------------------------
| MAIN SEED
|--------------------------------------------------------------------------
*/

async function main() {
  console.log('Starting seed...');

  /*
  |--------------------------------------------------------------------------
  | CLEAR OLD DATA
  |--------------------------------------------------------------------------
  */

  await prisma.prescription.deleteMany();
  await prisma.medicalRecord.deleteMany();
  await prisma.review.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.user.deleteMany();

  console.log('Old demo data removed.');

  /*
  |--------------------------------------------------------------------------
  | DEFAULT PASSWORD
  |--------------------------------------------------------------------------
  */

  const password = await bcrypt.hash('123456', 10);

  /*
  |--------------------------------------------------------------------------
  | CREATE DOCTORS
  |--------------------------------------------------------------------------
  */

  const doctors: {
    id: number;
    userId: number;
    fullName: string;
  }[] = [];

  for (const item of doctorData) {
    const user = await prisma.user.create({
      data: {
        fullName: item.fullName,
        email: item.email,
        phone: item.phone,
        password,
        role: 'DOCTOR',
      },
    });

    const doctor = await prisma.doctor.create({
      data: {
        userId: user.id,
        specialty: item.specialty,
        hospital: item.hospital,
        experience: item.experience,
        description: item.description,
        rating: 0,
      },
    });

    doctors.push({
      id: doctor.id,
      userId: user.id,
      fullName: item.fullName,
    });

    await createDoctorSchedules(doctor.id);
  }

  console.log(`${doctors.length} doctors created.`);

  /*
  |--------------------------------------------------------------------------
  | CREATE PATIENTS
  |--------------------------------------------------------------------------
  */

  const patients: {
    id: number;
    fullName: string;
  }[] = [];

  for (const item of patientData) {
    const patient = await prisma.user.create({
      data: {
        fullName: item.fullName,
        email: item.email,
        phone: item.phone,
        password,
        role: 'PATIENT',
      },
    });

    patients.push({
      id: patient.id,
      fullName: patient.fullName,
    });

    await prisma.notification.create({
      data: {
        userId: patient.id,
        message: 'Chào mừng bạn đến Healthcare Appointment Platform.',
        isRead: false,
      },
    });
  }

  console.log(`${patients.length} patients created.`);

  /*
  |--------------------------------------------------------------------------
  | CREATE APPOINTMENTS
  |--------------------------------------------------------------------------
  */

  const completedAppointments: {
    id: number;
    patientId: number;
    doctorId: number;
  }[] = [];

  for (let doctorIndex = 0; doctorIndex < doctors.length; doctorIndex++) {
    const doctor = doctors[doctorIndex];

    /*
    |--------------------------------------------------------------------------
    | COMPLETED APPOINTMENT 1
    |--------------------------------------------------------------------------
    */

    const patient1 = patients[doctorIndex % patients.length];

    const completed1 = await createScheduledAppointment({
      doctorId: doctor.id,
      patientId: patient1.id,
      date: scheduleDates[doctorIndex % scheduleDates.length],
      time: scheduleTimes[doctorIndex % scheduleTimes.length],
      reason: reasons[doctorIndex % reasons.length],
      status: 'COMPLETED',
    });

    completedAppointments.push(completed1);

    await createMedicalData(completed1, doctorIndex);

    await prisma.notification.create({
      data: {
        userId: patient1.id,
        message: `Buổi khám với ${doctor.fullName} đã hoàn thành. Hồ sơ bệnh án đã được cập nhật.`,
        isRead: doctorIndex % 2 === 0,
      },
    });

    /*
    |--------------------------------------------------------------------------
    | COMPLETED APPOINTMENT 2
    |--------------------------------------------------------------------------
    */

    const patient2 = patients[(doctorIndex + 1) % patients.length];

    const completed2 = await createScheduledAppointment({
      doctorId: doctor.id,
      patientId: patient2.id,
      date: scheduleDates[(doctorIndex + 1) % scheduleDates.length],
      time: scheduleTimes[(doctorIndex + 3) % scheduleTimes.length],
      reason: reasons[(doctorIndex + 2) % reasons.length],
      status: 'COMPLETED',
    });

    completedAppointments.push(completed2);

    await createMedicalData(completed2, doctorIndex + 1);

    await prisma.notification.create({
      data: {
        userId: patient2.id,
        message: `Kết quả buổi khám với ${doctor.fullName} đã được cập nhật.`,
        isRead: false,
      },
    });

    /*
    |--------------------------------------------------------------------------
    | CONFIRMED APPOINTMENT
    |--------------------------------------------------------------------------
    */

    const confirmedPatient = patients[(doctorIndex + 3) % patients.length];

    const confirmed = await createScheduledAppointment({
      doctorId: doctor.id,
      patientId: confirmedPatient.id,
      date: scheduleDates[(doctorIndex + 2) % scheduleDates.length],
      time: scheduleTimes[(doctorIndex + 5) % scheduleTimes.length],
      reason: reasons[(doctorIndex + 4) % reasons.length],
      status: 'CONFIRMED',
    });

    await prisma.notification.create({
      data: {
        userId: confirmedPatient.id,
        message: `Lịch khám với ${doctor.fullName} ngày ${confirmed.appointmentDate} lúc ${confirmed.appointmentTime} đã được xác nhận.`,
        isRead: false,
      },
    });

    /*
    |--------------------------------------------------------------------------
    | PENDING APPOINTMENT
    |--------------------------------------------------------------------------
    */

    const pendingPatient = patients[(doctorIndex + 5) % patients.length];

    const pending = await createScheduledAppointment({
      doctorId: doctor.id,
      patientId: pendingPatient.id,
      date: scheduleDates[(doctorIndex + 3) % scheduleDates.length],
      time: scheduleTimes[(doctorIndex + 7) % scheduleTimes.length],
      reason: reasons[(doctorIndex + 6) % reasons.length],
      status: 'PENDING',
    });

    await prisma.notification.create({
      data: {
        userId: pendingPatient.id,
        message: `Yêu cầu đặt lịch với ${doctor.fullName} đang chờ bác sĩ xác nhận.`,
        isRead: false,
      },
    });

    /*
    |--------------------------------------------------------------------------
    | CUSTOM TIME / CANCELLED APPOINTMENT
    |--------------------------------------------------------------------------
    */

    const cancelledPatient = patients[(doctorIndex + 7) % patients.length];

    await prisma.appointment.create({
      data: {
        patientId: cancelledPatient.id,

        doctorId: doctor.id,

        scheduleId: null,

        appointmentDate:
          scheduleDates[(doctorIndex + 4) % scheduleDates.length],

        appointmentTime: doctorIndex % 2 === 0 ? '17:00' : '17:30',

        reason: reasons[(doctorIndex + 8) % reasons.length],

        status: 'CANCELLED',

        isCustomTime: true,
      },
    });

    await prisma.notification.create({
      data: {
        userId: cancelledPatient.id,

        message: `Yêu cầu đặt giờ riêng với ${doctor.fullName} đã bị hủy.`,

        isRead: true,
      },
    });
  }

  console.log('Appointments and medical records created.');

  /*
  |--------------------------------------------------------------------------
  | CREATE REVIEWS
  |--------------------------------------------------------------------------
  */

  const ratingPattern = [
    5, 4, 5, 5, 4, 5, 4, 5, 5, 4, 5, 5, 4, 5, 4, 5, 5, 4, 5, 5,
  ];

  const reviewComments = [
    'Bác sĩ tư vấn rõ ràng và rất thân thiện.',
    'Thời gian khám nhanh, hướng dẫn dễ hiểu.',
    'Bác sĩ nhiệt tình và giải thích chi tiết.',
    'Phòng khám sạch sẽ, trải nghiệm tốt.',
    'Bác sĩ chuyên nghiệp và hỗ trợ tận tình.',
    'Tôi hài lòng với buổi khám.',
    'Quy trình đặt lịch thuận tiện.',
    'Bác sĩ lắng nghe và tư vấn kỹ.',
  ];

  for (let i = 0; i < completedAppointments.length; i++) {
    /*
     * Một số appointment chưa review
     * để Patient Portal vẫn còn dữ liệu
     * cho chức năng Rate Doctor.
     */

    if (i === 3 || i === 8 || i === 13 || i === 18) {
      continue;
    }

    await prisma.review.create({
      data: {
        appointmentId: completedAppointments[i].id,

        rating: ratingPattern[i % ratingPattern.length],

        comment: reviewComments[i % reviewComments.length],
      },
    });
  }

  /*
  |--------------------------------------------------------------------------
  | RECALCULATE DOCTOR RATINGS
  |--------------------------------------------------------------------------
  */

  for (const doctor of doctors) {
    await updateDoctorRating(doctor.id);
  }

  console.log('Reviews and doctor ratings created.');

  /*
  |--------------------------------------------------------------------------
  | EXTRA NOTIFICATIONS
  |--------------------------------------------------------------------------
  */

  for (let i = 0; i < patients.length; i++) {
    await prisma.notification.create({
      data: {
        userId: patients[i].id,

        message:
          i % 2 === 0
            ? 'Bạn có thể xem lịch sử khám và đơn thuốc trong mục Medical History.'
            : 'Hãy kiểm tra các lịch khám sắp tới của bạn.',

        isRead: i % 3 === 0,
      },
    });
  }

  /*
  |--------------------------------------------------------------------------
  | FINAL COUNTS
  |--------------------------------------------------------------------------
  */

  const userCount = await prisma.user.count();

  const doctorCount = await prisma.doctor.count();

  const scheduleCount = await prisma.schedule.count();

  const appointmentCount = await prisma.appointment.count();

  const medicalRecordCount = await prisma.medicalRecord.count();

  const prescriptionCount = await prisma.prescription.count();

  const reviewCount = await prisma.review.count();

  const notificationCount = await prisma.notification.count();

  console.log('');
  console.log('==============================');
  console.log('SEED SUCCESS');
  console.log('==============================');
  console.log(`Users: ${userCount}`);
  console.log(`Doctors: ${doctorCount}`);
  console.log(`Schedules: ${scheduleCount}`);
  console.log(`Appointments: ${appointmentCount}`);
  console.log(`Medical Records: ${medicalRecordCount}`);
  console.log(`Prescriptions: ${prescriptionCount}`);
  console.log(`Reviews: ${reviewCount}`);
  console.log(`Notifications: ${notificationCount}`);
  console.log('==============================');
  console.log('');
  console.log('Demo password: 123456');
  console.log('');
  console.log('Patient: patient@gmail.com');
  console.log('Doctor: michael@gmail.com');
}

main()
  .catch((error) => {
    console.error('SEED ERROR:', error);

    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
