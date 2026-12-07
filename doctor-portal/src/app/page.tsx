'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import API from '@/lib/api';
import ThemeToggle from '@/components/ThemeToggle';
import { getDoctorToken, saveDoctorAuth } from '@/lib/auth';
export default function DoctorLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('michael@gmail.com');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const token = getDoctorToken();
    if (token) {
      router.replace('/dashboard');
    }
  }, [router]);
  const login = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter email and password.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      const response = await API.post('/auth/login', {
        email: email.trim(),
        password,
      });
      const { access_token, user } = response.data;
      if (user.role !== 'DOCTOR') {
        setError('This account is not a doctor account.');
        return;
      }
      saveDoctorAuth(access_token, user);
      router.replace('/dashboard');
    } catch (error: any) {
      setError(error?.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className='login-page'>
      <div className='login-theme-toggle'>
        <ThemeToggle />
      </div>
      <div className='login-orb login-orb-one' />
      <div className='login-orb login-orb-two' />
      <section className='doctor-login-card'>
        <div className='login-brand'>
          <div className='login-brand-icon'>
            <Stethoscope size={28} />
          </div>
          <div>
            <h2>HealthCare</h2>
            <p>Doctor Portal</p>
          </div>
        </div>
        <div className='login-heading'>
          <span className='login-badge'>
            <ShieldCheck size={15} />
            Secure portal
          </span>
          <h1>Welcome, Doctor.</h1>
          <p>
            Manage appointments, schedules and patient requests from one
            professional workspace.
          </p>
        </div>
        <div className='login-visual'>
          <div className='login-visual-icon'>
            <Activity size={48} />
          </div>
          <div>
            <strong>Clinical workflow</strong>
            <span>Fast. Clear. Organized.</span>
          </div>
        </div>
        {error && <div className='form-error'>{error}</div>}
        <label className='form-label'>Email address</label>
        <div className='input-control'>
          <Mail size={19} />
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder='doctor@example.com'
          />
        </div>
        <label className='form-label'>Password</label>
        <div className='input-control'>
          <LockKeyhole size={19} />
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type={showPassword ? 'text' : 'password'}
            placeholder='Enter password'
          />
          <button
            type='button'
            className='password-toggle'
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <button
          className='primary-login-button'
          onClick={login}
          disabled={loading}
        >
          <span>{loading ? 'Signing in...' : 'Sign in'}</span>
          {!loading && <ArrowRight size={18} />}
        </button>
        <div className='login-footer'>
          Demo Doctor: michael@gmail.com / 123456
        </div>
      </section>
    </main>
  );
}
