export interface DoctorUser {
  id?: number;
  fullName?: string;
  email?: string;
  role?: string;

  [key: string]: unknown;
}

const TOKEN_KEY = 'doctor_access_token';

const USER_KEY = 'doctor_user';

export function saveDoctorAuth(token: string, user?: DoctorUser) {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem(TOKEN_KEY, token);

  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function getDoctorToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  return localStorage.getItem(TOKEN_KEY);
}

export function getDoctorUser(): DoctorUser | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const user = localStorage.getItem(USER_KEY);

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user) as DoctorUser;
  } catch {
    return null;
  }
}

export function clearDoctorAuth() {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.removeItem(TOKEN_KEY);

  localStorage.removeItem(USER_KEY);
}
