import { describe, it, expect } from 'vitest';
import { buildThemeScript, THEME_CHOICE_KEY } from '@/lib/theme-script';

function run(stored: Record<string, string>, allowToggle = true, version = 1, blocked = false) {
  const store = { ...stored };
  let theme = '';
  const localStorage = {
    getItem: (k: string) => {
      if (blocked) throw new Error('blocked');
      return store[k] ?? null;
    },
    setItem: (k: string, v: string) => void (store[k] = v),
    removeItem: (k: string) => void delete store[k],
  };
  const document = { documentElement: { setAttribute: (_: string, v: string) => void (theme = v) } };
  new Function('localStorage', 'document', buildThemeScript(allowToggle, version))(localStorage, document);
  return { theme, store };
}

describe('theme script', () => {
  it('starts new visitors in light mode', () => {
    expect(run({}).theme).toBe('light');
  });
  it('keeps a theme the visitor chose', () => {
    expect(run({ [THEME_CHOICE_KEY]: 'dark', theme_version: '1' }).theme).toBe('dark');
    expect(run({ [THEME_CHOICE_KEY]: 'light', theme_version: '1' }).theme).toBe('light');
  });
  it('ignores a dark theme saved by default in earlier releases', () => {
    expect(run({ theme: 'dark', theme_version: '1' }).theme).toBe('light');
  });
  it('forgets the choice after an admin reset, then remembers a new one', () => {
    const { theme, store } = run({ [THEME_CHOICE_KEY]: 'dark', theme_version: '1' }, true, 2);
    expect(theme).toBe('light');
    expect(store[THEME_CHOICE_KEY]).toBeUndefined();
    expect(run({ ...store, [THEME_CHOICE_KEY]: 'dark' }, true, 2).theme).toBe('dark');
  });
  it('uses light when the toggle is locked, the value is invalid or storage is blocked', () => {
    expect(run({ [THEME_CHOICE_KEY]: 'dark', theme_version: '1' }, false).theme).toBe('light');
    expect(run({ [THEME_CHOICE_KEY]: 'pink', theme_version: '1' }).theme).toBe('light');
    expect(run({}, true, 1, true).theme).toBe('light');
  });
});
