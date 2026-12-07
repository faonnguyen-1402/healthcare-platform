'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';
const STORAGE_KEY = 'healthcare-doctor-theme';
const THEME_EVENT = 'healthcare-doctor-theme-change';

function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function getServerTheme(): Theme {
  return 'light';
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event(THEME_EVENT));
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      if (event.newValue === 'dark' || event.newValue === 'light') {
        applyTheme(event.newValue);
      } else {
        applyTheme(
          window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light',
        );
      }
    }
  };
  window.addEventListener(THEME_EVENT, notify);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, notify);
    window.removeEventListener('storage', onStorage);
  };
}

export default function ThemeToggle({
  variant = 'icon',
}: {
  variant?: 'icon' | 'sidebar';
}) {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
  const dark = theme === 'dark';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';

  function toggle() {
    const next: Theme = getTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* Theme still works without storage. */
    }
    applyTheme(next);
  }

  if (variant === 'sidebar') {
    return (
      <button
        type='button'
        className='doctor-appearance'
        role='switch'
        aria-label='Dark mode'
        aria-checked={dark}
        title={label}
        onClick={toggle}
      >
        <span className='appearance-icon'>
          {dark ? <Moon size={19} /> : <Sun size={19} />}
        </span>
        <span className='appearance-copy'>
          <strong>Appearance</strong>
          <small>{dark ? 'Dark mode' : 'Light mode'}</small>
        </span>
        <span className='appearance-switch' aria-hidden='true'>
          <span />
        </span>
      </button>
    );
  }

  return (
    <button
      type='button'
      className='top-icon-button doctor-theme-toggle'
      aria-label={label}
      aria-pressed={dark}
      title={label}
      onClick={toggle}
    >
      {dark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
