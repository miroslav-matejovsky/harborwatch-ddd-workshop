/** Reading / projector theme (plan step 07), remembered in localStorage. */

export type Theme = 'reading' | 'projector';
export const THEME_KEY = 'hw-theme';

export function storedTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'projector' ? 'projector' : 'reading';
  } catch {
    return 'reading';
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset['theme'] = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* private mode: the theme just isn't remembered */
  }
  window.dispatchEvent(new CustomEvent('hw:theme', { detail: theme }));
}

export const toggleTheme = (): Theme => {
  const next: Theme = document.documentElement.dataset['theme'] === 'projector' ? 'reading' : 'projector';
  applyTheme(next);
  return next;
};
