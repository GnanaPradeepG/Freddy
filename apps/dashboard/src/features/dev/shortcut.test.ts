import { describe, expect, it } from 'vitest';

/**
 * Pure helper mirroring the Dev Console shortcut matcher.
 * Kept free of DOM so Node vitest can assert the chord contract.
 */
function matchesDevConsoleShortcut(event: {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
}): boolean {
  const isModifier = event.metaKey || event.ctrlKey;
  return isModifier && event.shiftKey && event.key.toLowerCase() === 'j';
}

describe('Developer Console shortcut', () => {
  it('matches ⌘⇧J on macOS', () => {
    expect(
      matchesDevConsoleShortcut({
        key: 'j',
        metaKey: true,
        ctrlKey: false,
        shiftKey: true,
      }),
    ).toBe(true);
  });

  it('matches Ctrl⇧J on Windows/Linux', () => {
    expect(
      matchesDevConsoleShortcut({
        key: 'J',
        metaKey: false,
        ctrlKey: true,
        shiftKey: true,
      }),
    ).toBe(true);
  });

  it('ignores chords without shift or modifier', () => {
    expect(
      matchesDevConsoleShortcut({
        key: 'j',
        metaKey: true,
        ctrlKey: false,
        shiftKey: false,
      }),
    ).toBe(false);

    expect(
      matchesDevConsoleShortcut({
        key: 'j',
        metaKey: false,
        ctrlKey: false,
        shiftKey: true,
      }),
    ).toBe(false);
  });
});
