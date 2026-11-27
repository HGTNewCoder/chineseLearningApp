import { getTheme, getThemeChoice, setThemeChoice, toggleTheme } from '../lib/theme';

afterEach(() => setThemeChoice('system'));

describe('theme', () => {
  it('follows the device until the user picks a theme', () => {
    setThemeChoice('system');
    expect(getThemeChoice()).toBe('system');
    expect(localStorage.getItem('hanzi-trainer:theme')).toBeNull();
    expect(document.documentElement.dataset.theme).toBe(getTheme());
  });

  it('flips and remembers the choice on this device', () => {
    setThemeChoice('light');
    toggleTheme();
    expect(getTheme()).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('hanzi-trainer:theme')).toBe('dark');
    toggleTheme();
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
