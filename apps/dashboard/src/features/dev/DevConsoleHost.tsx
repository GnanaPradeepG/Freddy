import { useCallback, useState } from 'react';

import { DevConsole } from './DevConsole.js';
import { useDevConsoleShortcut } from './useDevConsoleShortcut.js';

/**
 * DEV-only host: keyboard shortcut + slide-over console.
 * Never import this from production code paths without an `import.meta.env.DEV` guard.
 */
export function DevConsoleHost() {
  const [open, setOpen] = useState(false);

  const toggle = useCallback(() => {
    setOpen((value) => !value);
  }, []);

  useDevConsoleShortcut(toggle);

  return <DevConsole open={open} onClose={() => setOpen(false)} />;
}
