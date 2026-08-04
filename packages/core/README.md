# @jarvis/core

Core Runtime for Jarvis OS.

Pure TypeScript — **no React, no JSX**. This package is the only place allowed to know where workspace data comes from. Widgets consume `WorkspaceContext` exclusively.

## Structure

```
src/
  context/       # ContextAggregator + provider contracts
  providers/     # Mock (and future real) provider adapters
  scheduler/     # Polling / tick helpers (push-ready)
  ambient/       # Period, theme, status message derivation
  time/          # Clock / date formatting
  utils/         # Display helpers for consumers
  index.ts
```

## Usage

```ts
import { ContextAggregator, createMockProviders } from '@jarvis/core';

const runtime = new ContextAggregator({ providers: createMockProviders() });
await runtime.start();

const unsubscribe = runtime.subscribe((context) => {
  // Feed UI — never call providers from widgets
});

// Later: swap a single mock for a real Google Calendar adapter
```

Replace mock providers by implementing `ContextProvider` and registering them with `ContextAggregator`.
