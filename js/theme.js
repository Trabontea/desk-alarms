// ===== Light / dark theme switcher (dark is the default) =====
// A small inline script in index.html applies the saved theme before the page
// is drawn, so there is no flash. This module handles the toggle button.

const STORAGE_KEY = 'theme';
const root = document.documentElement;

function currentTheme() {
  return root.dataset.theme === 'light' ? 'light' : 'dark';
}

function applyTheme(theme, button) {
  if (theme === 'light') root.dataset.theme = 'light';
  else delete root.dataset.theme;
  button.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
}

function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage blocked (e.g. private mode): the theme just isn't remembered
  }
}

export function initThemeToggle(button) {
  applyTheme(currentTheme(), button);
  button.addEventListener('click', () => {
    const next = currentTheme() === 'light' ? 'dark' : 'light';
    applyTheme(next, button);
    saveTheme(next);
  });
}
