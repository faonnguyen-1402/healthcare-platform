'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCcw,
  Search,
  Stethoscope,
  UserRound,
  UsersRound,
  X,
  XCircle,
} from 'lucide-react';
import API from '@/lib/api';
import MedicalRecordModal from '@/components/MedicalRecordModal';
import ThemeToggle from '@/components/ThemeToggle';
import {
  clearDoctorAuth,
  DoctorUser,
  getDoctorToken,
  getDoctorUser,
} from '@/lib/auth';
type Section = 'overview' | 'appointments' | 'schedule' | 'profile';
interface Doctor {
  id: number;
  userId: number;
  specialty: string;
  hospital: string;
  experience: number;
  description?: string;
  rating: number;
  user?: {
    id: number;
    fullName: string;
    email?: string;
    phone?: string;
  };
}
interface Appointment {
  id: number;
  patientId: number;
  doctorId: number;
  scheduleId: number | null;
  appointmentDate: string | null;
  appointmentTime: string | null;
  reason?: string;
  status: string;
  isCustomTime: boolean;
  createdAt: string;
  patient?: {
    id: number;
    fullName: string;
    email?: string;
    phone?: string;
  };
  schedule?: {
    id: number;
    date: string;
    time: string;
    status: string;
  } | null;
}
interface Schedule {
  id: number;
  doctorId: number;
  date: string;
  time: string;
  status: string;
}
export default function DoctorDashboardPage() {
  const router = useRouter();
  const [section, setSection] = useState<Section>('overview');
  const [user, setUser] = useState<DoctorUser | null>(null);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [medicalAppointment, setMedicalAppointment] =
    useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchText, setSearchText] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [creatingSchedule, setCreatingSchedule] = useState(false);
  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const token = getDoctorToken();
      const currentUser = getDoctorUser();
      if (!token || !currentUser) {
        router.replace('/');
        return;
      }
      if (currentUser.role !== 'DOCTOR') {
        clearDoctorAuth();
        router.replace('/');
        return;
      }
      setUser(currentUser);
      const doctorsResponse = await API.get('/doctors');
      const doctorProfile = doctorsResponse.data.find(
        (item: Doctor) => item.userId === currentUser.id,
      );
      if (!doctorProfile) {
        setError('Doctor profile not found.');
        return;
      }
      setDoctor(doctorProfile);
      const [appointmentResponse, scheduleResponse] = await Promise.all([
        API.get(`/appointments/doctor?id=${doctorProfile.id}`),
        API.get(`/schedules?doctorId=${doctorProfile.id}`),
      ]);
      setAppointments(appointmentResponse.data);
      setSchedules(scheduleResponse.data);
    } catch (error: any) {
      console.log(error);
      setError(
        error?.response?.data?.message || 'Unable to load doctor portal.',
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadDashboard();
  }, []);
  const pendingCount = appointments.filter(
    (item) => item.status === 'PENDING',
  ).length;
  const confirmedCount = appointments.filter(
    (item) => item.status === 'CONFIRMED',
  ).length;
  const completedCount = appointments.filter(
    (item) => item.status === 'COMPLETED',
  ).length;
  const uniquePatients = new Set(appointments.map((item) => item.patientId))
    .size;
  const filteredAppointments = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    if (!keyword) {
      return appointments;
    }
    return appointments.filter(
      (item) =>
        item.patient?.fullName.toLowerCase().includes(keyword) ||
        item.reason?.toLowerCase().includes(keyword) ||
        item.status.toLowerCase().includes(keyword),
    );
  }, [appointments, searchText]);
  const updateStatus = async (appointmentId: number, status: string) => {
    try {
      await API.put(`/appointments/${appointmentId}/status`, {
        status,
      });
      await loadDashboard();
      setSection('appointments');
    } catch (error: any) {
      alert(error?.response?.data?.message || 'Unable to update appointment.');
    }
  };
  const createSchedule = async () => {
    if (!doctor || !scheduleDate || !scheduleTime) {
      alert('Please enter date and time.');
      return;
    }
    try {
      setCreatingSchedule(true);
      await API.post('/schedules', {
        doctorId: doctor.id,
        date: scheduleDate,
        time: scheduleTime,
      });
      setScheduleDate('');
      setScheduleTime('');
      await loadDashboard();
      setSection('schedule');
    } catch (error: any) {
      alert(error?.response?.data?.message || 'Unable to create schedule.');
    } finally {
      setCreatingSchedule(false);
    }
  };
  const logout = () => {
    clearDoctorAuth();
    router.replace('/');
  };
  const handleBack = () => {
    if (section !== 'overview') {
      setSection('overview');
      return;
    }
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/dashboard');
    }
  };
  if (loading) {
    return (
      <main className='portal-loading'>
        <div className='loader-ring' />
        <p>Loading doctor workspace...</p>
      </main>
    );
  }
  if (error || !doctor) {
    return (
      <main className='portal-loading'>
        <XCircle size={46} />
        <h2>Portal unavailable</h2>
        <p>{error || 'Doctor profile not found.'}</p>
        <button className='small-primary-button' onClick={loadDashboard}>
          Retry
        </button>
      </main>
    );
  }
  const navigationItems = [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
    },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: CalendarDays,
    },
    {
      id: 'schedule',
      label: 'Working Schedule',
      icon: Clock3,
    },
    {
      id: 'profile',
      label: 'Doctor Profile',
      icon: UserRound,
    },
  ];
  return (
    <main className='doctor-portal'>
      <aside className='doctor-sidebar'>
        <div className='doctor-brand'>
          <div className='doctor-brand-icon'>
            <Stethoscope size={24} />
          </div>
          <div>
            <strong>HealthCare</strong>
            <span>Doctor Portal</span>
          </div>
        </div>
        <nav className='doctor-navigation' aria-label='Doctor workspace'>
          <div className='workspace-label'>WORKSPACE</div>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                title={item.label}
                aria-label={item.label}
                aria-current={section === item.id ? 'page' : undefined}
                className={
                  section === item.id
                    ? 'doctor-nav-item active'
                    : 'doctor-nav-item'
                }
                onClick={() => setSection(item.id as Section)}
              >
                <span className='doctor-nav-icon'>
                  <Icon size={19} />
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className='doctor-sidebar-profile'>
          <div className='doctor-mini-avatar'>
            {user?.fullName?.charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{user?.fullName}</strong>
            <span>{doctor.specialty}</span>
          </div>
        </div>
        <ThemeToggle variant='sidebar' />
        <button className='doctor-logout' title='Sign out' onClick={logout}>
          <LogOut size={18} />
          Sign out
        </button>
      </aside>
      <section className='doctor-main'>
        <header className='doctor-topbar'>
          <div className='doctor-page-title'>
            <button className='portal-back' onClick={handleBack}>
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1>
                {section === 'overview'
                  ? 'Doctor Overview'
                  : section === 'appointments'
                    ? 'Appointments'
                    : section === 'schedule'
                      ? 'Working Schedule'
                      : 'Doctor Profile'}
              </h1>
              <p>
                {section === 'overview'
                  ? 'A clear view of your daily clinical workflow.'
                  : section === 'appointments'
                    ? 'Review and manage patient appointment requests.'
                    : section === 'schedule'
                      ? 'Create and review your available working times.'
                      : 'Your professional healthcare profile.'}
              </p>
            </div>
          </div>
          <div className='doctor-top-actions'>
            <ThemeToggle />
            <button className='top-icon-button'>
              <Bell size={19} />
            </button>
            <div className='top-doctor-avatar'>
              {user?.fullName?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        <div className='doctor-content' key={section}>
          {section === 'overview' && (
            <>
              <section className='doctor-welcome-banner'>
                <div>
                  <span className='welcome-eyebrow'>CLINICAL WORKSPACE</span>
                  <h2>Good day, {user?.fullName}</h2>
                  <p>
                    You have <strong>{pendingCount}</strong> appointment
                    requests waiting for review.
                  </p>
                  <button onClick={() => setSection('appointments')}>
                    Review appointments
                  </button>
                </div>
                <div className='welcome-medical-icon'>
                  <Stethoscope size={78} />
                </div>
              </section>
              <section className='doctor-stats'>
                <div className='doctor-stat-card'>
                  <div className='stat-symbol pending-symbol'>
                    <Clock3 size={23} />
                  </div>
                  <div>
                    <strong>{pendingCount}</strong>
                    <span>Pending requests</span>
                  </div>
                </div>
                <div className='doctor-stat-card'>
                  <div className='stat-symbol confirmed-symbol'>
                    <Check size={23} />
                  </div>
                  <div>
                    <strong>{confirmedCount}</strong>
                    <span>Confirmed</span>
                  </div>
                </div>
                <div className='doctor-stat-card'>
                  <div className='stat-symbol completed-symbol'>
                    <CheckCircle2 size={23} />
                  </div>
                  <div>
                    <strong>{completedCount}</strong>
                    <span>Completed</span>
                  </div>
                </div>
                <div className='doctor-stat-card'>
                  <div className='stat-symbol patient-symbol'>
                    <UsersRound size={23} />
                  </div>
                  <div>
                    <strong>{uniquePatients}</strong>
                    <span>Patients</span>
                  </div>
                </div>
              </section>
              <section className='doctor-panel'>
                <div className='panel-heading'>
                  <div>
                    <h3>Recent Appointments</h3>
                    <p>Latest patient booking activity</p>
                  </div>
                  <button
                    className='text-button'
                    onClick={() => setSection('appointments')}
                  >
                    View all
                  </button>
                </div>
                <AppointmentTable
                  appointments={appointments.slice(0, 5)}
                  updateStatus={updateStatus}
                  createMedicalRecord={setMedicalAppointment}
                />
              </section>
            </>
          )}
          {section === 'appointments' && (
            <section className='doctor-panel'>
              <div className='panel-heading'>
                <div>
                  <h3>Patient Appointments</h3>
                  <p>Confirm, reject or complete patient visits</p>
                </div>
                <button className='refresh-button' onClick={loadDashboard}>
                  <RefreshCcw size={16} />
                  Refresh
                </button>
              </div>
              <div className='appointment-search'>
                <Search size={18} />
                <input
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder='Search patient, reason or status...'
                />
              </div>
              <AppointmentTable
                appointments={filteredAppointments}
                updateStatus={updateStatus}
                createMedicalRecord={setMedicalAppointment}
              />
            </section>
          )}
          {section === 'schedule' && (
            <>
              <section className='doctor-panel'>
                <div className='panel-heading'>
                  <div>
                    <h3>Add Working Time</h3>
                    <p>Create a new appointment slot for patients</p>
                  </div>
                </div>
                <div className='schedule-form'>
                  <div className='doctor-field'>
                    <label>Date</label>
                    <input
                      type='date'
                      value={scheduleDate}
                      onChange={(event) => setScheduleDate(event.target.value)}
                    />
                  </div>
                  <div className='doctor-field'>
                    <label>Time</label>
                    <input
                      type='time'
                      value={scheduleTime}
                      onChange={(event) => setScheduleTime(event.target.value)}
                    />
                  </div>
                  <button
                    className='create-schedule-button'
                    onClick={createSchedule}
                    disabled={creatingSchedule}
                  >
                    <Plus size={18} />
                    {creatingSchedule ? 'Creating...' : 'Add time slot'}
                  </button>
                </div>
              </section>
              <section className='doctor-panel'>
                <div className='panel-heading'>
                  <div>
                    <h3>My Working Schedule</h3>
                    <p>Available and booked time slots</p>
                  </div>
                  <span className='schedule-total'>
                    {schedules.length} slots
                  </span>
                </div>
                <div className='doctor-slot-grid'>
                  {schedules.map((slot) => (
                    <div
                      key={slot.id}
                      className={
                        slot.status === 'BOOKED'
                          ? 'doctor-slot booked'
                          : 'doctor-slot'
                      }
                    >
                      <div className='doctor-slot-icon'>
                        {slot.status === 'BOOKED' ? (
                          <X size={17} />
                        ) : (
                          <Clock3 size={17} />
                        )}
                      </div>
                      <strong>{slot.time}</strong>
                      <span>{slot.date}</span>
                      <em>{slot.status}</em>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
          {section === 'profile' && (
            <section className='doctor-profile-layout'>
              <div className='doctor-profile-hero'>
                <div className='profile-big-avatar'>
                  {user?.fullName?.charAt(0).toUpperCase()}
                </div>
                <h2>{user?.fullName}</h2>
                <span>{doctor.specialty}</span>
                <div className='doctor-rating-pill'>★ {doctor.rating}</div>
              </div>
              <div className='doctor-panel'>
                <div className='profile-information'>
                  <ProfileRow label='Email' value={user?.email || '-'} />
                  <ProfileRow
                    label='Phone'
                    value={user?.phone || 'Not provided'}
                  />
                  <ProfileRow label='Hospital' value={doctor.hospital} />
                  <ProfileRow
                    label='Experience'
                    value={`${doctor.experience} years`}
                  />
                  <ProfileRow label='Specialty' value={doctor.specialty} />
                  <ProfileRow
                    label='Description'
                    value={doctor.description || 'No description'}
                  />
                </div>
              </div>
            </section>
          )}
        </div>
      </section>
      {medicalAppointment && (
        <MedicalRecordModal
          appointment={medicalAppointment}
          onClose={() => setMedicalAppointment(null)}
          onSaved={async () => {
            await loadDashboard();
            setSection('appointments');
          }}
        />
      )}
    </main>
  );
}
function AppointmentTable({
  appointments,
  updateStatus,
  createMedicalRecord,
}: {
  appointments: Appointment[];
  updateStatus: (id: number, status: string) => void;
  createMedicalRecord: (appointment: Appointment) => void;
}) {
  if (appointments.length === 0) {
    return (
      <div className='doctor-empty'>
        <CalendarDays size={40} />
        <h3>No appointments</h3>
        <p>Patient requests will appear here.</p>
      </div>
    );
  }
  return (
    <div className='appointment-list'>
      {appointments.map((item) => (
        <article className='doctor-appointment-card' key={item.id}>
          <div className='patient-avatar'>
            {item.patient?.fullName?.charAt(0).toUpperCase() || 'P'}
          </div>
          <div className='appointment-patient'>
            <strong>{item.patient?.fullName || 'Patient'}</strong>
            <span>
              {item.patient?.phone || item.patient?.email || 'No contact'}
            </span>
          </div>
          <div className='appointment-info'>
            <span>Date</span>
            <strong>
              {item.appointmentDate || item.schedule?.date || '-'}
            </strong>
          </div>
          <div className='appointment-info'>
            <span>Time</span>
            <strong>
              {item.appointmentTime || item.schedule?.time || '-'}
            </strong>
          </div>
          <div className='appointment-reason'>
            <span>Reason</span>
            <strong>{item.reason || 'No reason'}</strong>
            {item.isCustomTime && <em>Custom time request</em>}
          </div>
          <span
            className={`appointment-status status-${item.status.toLowerCase()}`}
          >
            {item.status}
          </span>
          <div className='appointment-actions'>
            {item.status === 'PENDING' && (
              <>
                <button
                  className='confirm-action'
                  onClick={() => updateStatus(item.id, 'CONFIRMED')}
                >
                  <Check size={15} />
                  Confirm
                </button>
                <button
                  className='reject-action'
                  onClick={() => updateStatus(item.id, 'CANCELLED')}
                >
                  <X size={15} />
                  Reject
                </button>
              </>
            )}
            {item.status === 'CONFIRMED' && (
              <button
                className='complete-action'
                onClick={() => createMedicalRecord(item)}
              >
                <FileText size={15} />
                Medical Record
              </button>
            )}
            {item.status === 'COMPLETED' && (
              <span
                style={{
                  color: 'var(--info)',
                  fontWeight: 800,
                  fontSize: 14,
                }}
              >
                Visit completed
              </span>
            )}
            {item.status === 'CANCELLED' && (
              <span
                style={{
                  color: 'var(--danger)',
                  fontWeight: 800,
                  fontSize: 14,
                }}
              >
                Cancelled
              </span>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className='profile-row'>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
