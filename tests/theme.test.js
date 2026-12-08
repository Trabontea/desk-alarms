import { it, expect, beforeEach, vi } from 'vitest';
import { initThemeToggle } from '../js/theme.js';

const root = document.documentElement;
let button;

beforeEach(() => {
  localStorage.clear();
  delete root.dataset.theme;
  button = document.createElement('button');
  initThemeToggle(button);
});

it('is dark by default and toggles to light and back, remembering the choice', () => {
  expect(root.dataset.theme).toBeUndefined();

  button.click();
  expect(root.dataset.theme).toBe('light');
  expect(localStorage.getItem('theme')).toBe('light');
  expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');

  button.click();
  expect(root.dataset.theme).toBeUndefined();
  expect(localStorage.getItem('theme')).toBe('dark');
});

it('still toggles when storage is blocked', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error(); });
  button.click();
  expect(root.dataset.theme).toBe('light');
});
