# @jarvis/context

Unified Context Layer for Jarvis OS.

This package is the **only** place allowed to know where workspace data comes from. Widgets and UI consume `WorkspaceContext` — never providers directly.

## Structure

```
providers/
  mock/          # Swappable mock implementations (no external APIs)
ContextAggregator.ts
WorkspaceContextProvider.tsx
```

## Usage

```tsx
import { WorkspaceContextProvider, useWorkspaceContext, createMockProviders } from '@jarvis/context';

<WorkspaceContextProvider>
  <App />
</WorkspaceContextProvider>

const { currentTime, weather, upcomingEvents } = useWorkspaceContext();
```

Replace mock providers later by implementing the same provider interfaces and passing them to `ContextAggregator` / `WorkspaceContextProvider`.
