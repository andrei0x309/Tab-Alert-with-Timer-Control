export type ThemePreference = 'light' | 'dark';

const THEME_STORAGE_KEY = 'tab-timer-theme';

export function readThemePreference(): ThemePreference | null {
  const preference = localStorage.getItem(THEME_STORAGE_KEY);
  return preference === 'light' || preference === 'dark' ? preference : null;
}

export function applyThemePreference(preference: ThemePreference | null): ThemePreference {
  if (preference === null) {
    document.documentElement.removeAttribute('data-theme');
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  document.documentElement.dataset.theme = preference;
  return preference;
}

export function saveThemePreference(preference: ThemePreference): void {
  localStorage.setItem(THEME_STORAGE_KEY, preference);
  applyThemePreference(preference);
}
