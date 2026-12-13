import { MoonIcon, SunIcon } from './icons';

const STORAGE_KEY = 'capstan-theme';

function toggleTheme() {
  const root = document.documentElement;
  const next = (root.getAttribute('data-theme') || 'light') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {}
}

export function ThemeToggle() {
  return (
    <button type="button" className="theme-toggle" id="theme-toggle" aria-label="Toggle color theme" title="Toggle theme" onClick={toggleTheme}>
      <SunIcon />
      <MoonIcon />
    </button>
  );
}
