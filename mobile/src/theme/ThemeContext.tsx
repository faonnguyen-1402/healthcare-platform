import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  backgroundSecondary: string;

  surface: string;
  surfaceSecondary: string;
  surfaceHover: string;

  sidebar: string;
  header: string;

  primary: string;
  primaryDark: string;
  primarySoft: string;

  text: string;
  textSecondary: string;
  textMuted: string;

  border: string;

  success: string;
  successSoft: string;

  warning: string;
  warningSoft: string;

  danger: string;
  dangerSoft: string;

  gold: string;
  goldText: string;
  goldSoft: string;

  white: string;
  shadow: string;

  heroStart: string;
  heroMiddle: string;
  heroEnd: string;
}

export const lightColors: ThemeColors = {
  background: '#EDF4FA',
  backgroundSecondary: '#F8FAFC',

  surface: '#FFFFFF',
  surfaceSecondary: '#F1F6FC',
  surfaceHover: '#E8F2FF',

  sidebar: '#FFFFFF',
  header: '#FFFFFF',

  primary: '#0875D1',
  primaryDark: '#0756B8',
  primarySoft: '#E5F1FF',

  text: '#14243A',
  textSecondary: '#475569',
  textMuted: '#64748B',

  border: '#DCE6F0',

  success: '#087F5B',
  successSoft: '#E7F8F1',

  warning: '#996300',
  warningSoft: '#FFF3D6',

  danger: '#D63B46',
  dangerSoft: '#FFF0F1',

  gold: '#E5A000',
  goldText: '#805500',
  goldSoft: '#FFF6DB',

  white: '#FFFFFF',
  shadow: '#203C60',

  heroStart: '#102A56',
  heroMiddle: '#0759B5',
  heroEnd: '#0794DC',
};

export const darkColors: ThemeColors = {
  background: '#0B1324',
  backgroundSecondary: '#101B2E',

  surface: '#17253B',
  surfaceSecondary: '#1D2D46',
  surfaceHover: '#243B58',

  sidebar: '#111F35',
  header: '#111F35',

  primary: '#65B7FF',
  primaryDark: '#3B82F6',
  primarySoft: '#1B3858',

  text: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#A3B4C9',

  border: '#2B3D56',

  success: '#4ADEA1',
  successSoft: '#153B35',

  warning: '#F6C76A',
  warningSoft: '#42351D',

  danger: '#FB858B',
  dangerSoft: '#40232F',

  gold: '#FBBF24',
  goldText: '#FBD67A',
  goldSoft: '#44381F',

  white: '#FFFFFF',
  shadow: '#000000',

  heroStart: '#142A4B',
  heroMiddle: '#164E83',
  heroEnd: '#076F9C',
};

interface ThemeContextType {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const STORAGE_KEY = '@healthcare_theme_mode';

const ThemeContext = createContext<ThemeContextType>({
  mode: 'light',
  isDark: false,
  colors: lightColors,
  toggleTheme: () => {},
  setTheme: () => {},
});

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [mode, setMode] = useState<ThemeMode>('light');

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(STORAGE_KEY);

        if (mounted && (savedTheme === 'light' || savedTheme === 'dark')) {
          setMode(savedTheme);
        }
      } catch (error) {
        console.log('LOAD THEME ERROR:', error);
      } finally {
        if (mounted) {
          setLoaded(true);
        }
      }
    };

    loadTheme();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded) {
      return;
    }

    AsyncStorage.setItem(STORAGE_KEY, mode).catch((error) => {
      console.log('SAVE THEME ERROR:', error);
    });
  }, [mode, loaded]);

  const value = useMemo<ThemeContextType>(() => {
    return {
      mode,

      isDark: mode === 'dark',

      colors: mode === 'dark' ? darkColors : lightColors,

      toggleTheme: () => {
        if (!loaded) {
          return;
        }

        setMode((current) => (current === 'light' ? 'dark' : 'light'));
      },

      setTheme: (newMode: ThemeMode) => {
        if (loaded) {
          setMode(newMode);
        }
      },
    };
  }, [mode, loaded]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
