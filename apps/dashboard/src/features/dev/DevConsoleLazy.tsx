import { lazy, Suspense } from 'react';

const DevConsoleHost = import.meta.env.DEV
  ? lazy(async () => {
      const module = await import('./DevConsoleHost.js');
      return { default: module.DevConsoleHost };
    })
  : null;

/**
 * Production-safe entry: resolves to nothing outside development.
 * The dynamic import is unreachable when `import.meta.env.DEV` is false.
 */
export function DevConsoleLazy() {
  if (!DevConsoleHost) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <DevConsoleHost />
    </Suspense>
  );
}
