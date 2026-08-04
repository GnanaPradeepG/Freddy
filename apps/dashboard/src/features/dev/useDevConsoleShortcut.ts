import { useEffect } from 'react';

/**
 * ⌘⇧J (macOS) / Ctrl⇧J (Windows/Linux) toggles the Developer Console.
 */
export function useDevConsoleShortcut(onToggle: () => void): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isModifier = event.metaKey || event.ctrlKey;
      if (!isModifier || !event.shiftKey) {
        return;
      }

      if (event.key.toLowerCase() !== 'j') {
        return;
      }

      // Ignore when typing in editable fields unless explicitly intended as a global toggle.
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable) {
          return;
        }
      }

      event.preventDefault();
      onToggle();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onToggle]);
}
