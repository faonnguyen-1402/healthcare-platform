# Healthcare Appointment Platform

A full-stack healthcare appointment booking platform built for a university software project.

The system provides two main user experiences:

- **Patient Portal**: register, sign in, find doctors, book appointments, view medical history, prescriptions, notifications, profile, and review doctors.
- **Doctor Portal**: sign in, manage appointments, confirm or reject requests, manage working schedules, create medical records, prescriptions, and complete visits.

The backend is built with **NestJS + Prisma + MySQL** and exposes REST APIs used by both portals.

---

## 1. Project Architecture

```text
healthcare-platform/
│
├── backend/             # NestJS + Prisma + MySQL REST API
│
├── mobile/              # React Native Expo Patient Portal
│
└── doctor-portal/       # Next.js Doctor Portal
```

Local development:

```text
Patient Portal   http://localhost:8081
Doctor Portal    http://localhost:3001
Backend API      http://localhost:3000
MySQL            local database
```

---

## 2. Tech Stack

### Backend
- Node.js
- NestJS
- TypeScript
- Prisma ORM
- MySQL
- JWT Authentication
- bcrypt

### Patient Portal
- React Native
- Expo
- Expo Web
- TypeScript
- Axios
- React Navigation
- Expo Linear Gradient
- Ionicons

### Doctor Portal
- Next.js
- React
- TypeScript
- Axios
- Lucide React

---

## 3. Main Features

### Patient
- Register account
- Login / Logout
- View doctor list
- Search doctors
- View doctor details
- View doctor working schedules
- Book an available appointment
- Request a custom appointment time
- View appointment status
- View notifications
- Mark notifications as read
- View medical history
- View diagnosis
- View medical notes
- View prescriptions
- Review doctors with 1–5 stars
- Edit profile information

### Doctor
- Login
- Dashboard overview
- View patient appointments
- Confirm appointment requests
- Reject appointment requests
- Manage working schedules
- Create medical records
- Add prescriptions
- Complete appointments
- View doctor profile

### Backend
- Authentication
- User management
- Doctor management
- Schedule management
- Appointment management
- Medical records
- Prescriptions
- Reviews
- Notifications
- Profile management
- Prisma ORM
- MySQL persistence
- Seed data for demonstration

---

## 4. Main Workflow

```text
Patient Register / Login
          ↓
Find Doctor
          ↓
View Doctor Detail
          ↓
Book Appointment
          ↓
Doctor Login
          ↓
Confirm Appointment
          ↓
Doctor Creates Medical Record
          ↓
Doctor Adds Prescription
          ↓
Appointment Completed
          ↓
Patient Views Medical History
          ↓
Patient Reviews Doctor
```

---

## 5. Database Models

The project currently uses these main models:

- User
- Doctor
- Schedule
- Appointment
- MedicalRecord
- Prescription
- Review
- Notification

The Prisma schema is located at:

```text
backend/prisma/schema.prisma
```

---

## 6. Project Structure

### Backend

```text
backend/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
└── src/
    ├── auth/
    ├── users/
    ├── doctors/
    ├── schedules/
    ├── appointments/
    ├── medical-records/
    ├── reviews/
    ├── notifications/
    ├── profile/
    ├── prisma/
    ├── app.module.ts
    └── main.ts
```

### Patient Portal

```text
mobile/
└── src/
    ├── components/
    │   └── PatientLayout.tsx
    │
    ├── navigation/
    │   └── AppNavigator.tsx
    │
    ├── screens/
    │   ├── LoginScreen.tsx
    │   ├── RegisterScreen.tsx
    │   ├── HomeScreen.tsx
    │   ├── DoctorListScreen.tsx
    │   ├── DoctorDetailScreen.tsx
    │   ├── BookingScreen.tsx
    │   ├── MyAppointmentsScreen.tsx
    │   ├── MedicalHistoryScreen.tsx
    │   ├── NotificationsScreen.tsx
    │   └── ProfileScreen.tsx
    │
    ├── services/
    │   └── api.ts
    │
    └── storage/
        └── authStorage.ts
```

### Doctor Portal

```text
doctor-portal/
└── src/
    ├── app/
    │   ├── page.tsx
    │   ├── dashboard/
    │   │   └── page.tsx
    │   └── globals.css
    │
    ├── components/
    │   └── MedicalRecordModal.tsx
    │
    └── lib/
        ├── api.ts
        └── auth.ts
```

---

## 7. Requirements

Install these before running the project:

- Node.js
- npm
- MySQL 8+
- Git

Recommended:

- VS Code
- MySQL Workbench
- Postman

---

## 8. Backend Setup

Open a terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`.

Example:

```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/healthcare_platform"
```

Create the MySQL database first if needed:

```sql
CREATE DATABASE healthcare_platform;
```

Generate Prisma Client:

```bash
npx prisma generate
```

Run migrations:

```bash
npx prisma migrate dev
```

Seed demo data:

```bash
npx prisma db seed
```

Start the backend:

```bash
npm run start:dev
```

Backend runs at:

```text
http://localhost:3000
```

---

## 9. Patient Portal Setup

Open another terminal:

```bash
cd mobile
npm install
npx expo start --web
```

Patient Portal runs at:

```text
http://localhost:8081
```

---

## 10. Doctor Portal Setup

Open another terminal:

```bash
cd doctor-portal
npm install
npm run dev
```

Doctor Portal runs at:

```text
http://localhost:3001
```

---

## 11. Demo Accounts

All seeded demo accounts use:

```text
Password: 123456
```

### Patient

```text
Email: patient@gmail.com
Password: 123456
```

### Doctor

```text
Email: michael@gmail.com
Password: 123456
```

Additional seeded doctor accounts include:

```text
sarah@gmail.com
emily@gmail.com
david@gmail.com
sophia@gmail.com
james@gmail.com
olivia@gmail.com
daniel@gmail.com
emma@gmail.com
william@gmail.com
```

---

## 12. Important API Endpoints

### Authentication

```text
POST /auth/register
POST /auth/login
```

### Doctors

```text
GET  /doctors
GET  /doctors/search
GET  /doctors/:id
POST /doctors
```

### Schedules

```text
GET  /schedules
GET  /schedules/available
POST /schedules
```

### Appointments

```text
POST /appointments
GET  /appointments/patient
GET  /appointments/doctor
PUT  /appointments/:id/status
```

### Medical Records

```text
POST /medical-records
GET  /medical-records/patient
GET  /medical-records/doctor
GET  /medical-records/appointment/:appointmentId
```

### Reviews

```text
POST /reviews
GET  /reviews/appointment/:appointmentId
GET  /reviews/doctor/:doctorId
```

### Notifications

```text
GET /notifications/user/:userId
GET /notifications/unread-count/:userId
PUT /notifications/:id/read
PUT /notifications/user/:userId/read-all
```

### Profile

```text
GET /profile/:userId
PUT /profile/:userId
```

---

## 13. Demo Scenario

A recommended demonstration flow:

1. Open the Patient Portal.
2. Register or login as a patient.
3. Find a doctor.
4. Open the doctor's profile.
5. Select an available schedule.
6. Book an appointment.
7. Open the Doctor Portal.
8. Login as the selected doctor.
9. Confirm the appointment.
10. Create a medical record.
11. Add prescriptions.
12. Complete the visit.
13. Return to the Patient Portal.
14. Open Medical History.
15. View the diagnosis and prescription.
16. Submit a doctor review.
17. Check notifications.
18. Edit the patient profile.

---

## 14. Team Members

| Member | Main Responsibilities |
|---|---|
| Hào — Team Leader | Backend foundation, authentication, Prisma/MySQL, integration and project coordination |
| Huynh | Patient Portal UI, navigation, doctor browsing and profile |
| Đoài | Schedules, booking, appointments and notifications |
| Thắng | Doctor Portal, medical records, prescriptions, medical history and reviews |

---

## 15. Security Notes

- Passwords are hashed with bcrypt.
- Authentication uses JWT.
- `.env` files must not be committed to Git.
- Database passwords and production credentials must never be stored directly in the repository.
- Demo passwords are intended only for local project demonstration.

---

## 16. Git

Clone the project:

```bash
git clone https://github.com/YOUR_USERNAME/healthcare-platform.git
cd healthcare-platform
```

Install dependencies separately in:

```text
backend/
mobile/
doctor-portal/
```

---

## 17. Production Deployment

The planned production architecture is:

```text
Patient Portal
      ↓
Hosted Web Frontend

Doctor Portal
      ↓
Vercel

Backend API
      ↓
Railway / similar Node.js hosting

Database
      ↓
Managed MySQL
```

Production URLs can be added here after deployment:

```text
Patient Portal:
TBA

Doctor Portal:
TBA

Backend API:
TBA
```

---

## 18. Future Improvements

Possible future extensions:

- Email verification
- Password recovery
- Role-based route guards
- Real-time notifications
- Doctor availability calendar
- Appointment reminders
- File upload for medical documents
- Video consultation
- Payment integration
- More advanced analytics

---

## 19. Academic Purpose

This project was developed as a university software project to demonstrate:

- Full-stack application architecture
- REST API development
- Relational database integration
- Authentication
- Frontend and backend communication
- Appointment workflow design
- Medical record management
- Team-based software development

---

## License

This project is intended for educational and demonstration purposes.
