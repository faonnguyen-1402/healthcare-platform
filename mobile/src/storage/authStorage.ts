const TOKEN_KEY = 'ACCESS_TOKEN';

const USER_KEY = 'CURRENT_USER';

export interface StoredUser {
  id: number;

  fullName: string;

  email: string;

  phone?: string | null;

  role: string;
}

export const saveToken = async (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
  }
};

export const getToken = async () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_KEY);
  }

  return null;
};

export const saveUser = async (user: StoredUser) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

export const getUser = async (): Promise<StoredUser | null> => {
  if (typeof window === 'undefined') {
    return null;
  }

  const value = localStorage.getItem(USER_KEY);

  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export const removeToken = async () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const removeUser = async () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(USER_KEY);
  }
};

export const clearAuth = async () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);

    localStorage.removeItem(USER_KEY);
  }
};
