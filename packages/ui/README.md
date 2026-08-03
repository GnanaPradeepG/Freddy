# @jarvis/ui

Reusable UI components and design tokens for Jarvis OS. Built on **shadcn/ui** conventions.

## Usage

Import global styles in the dashboard app:

```tsx
import '@jarvis/ui/globals.css';
```

Import utilities:

```tsx
import { cn } from '@jarvis/ui';
```

## Adding shadcn components

Run from the repository root (when CLI is configured):

```bash
pnpm dlx shadcn@latest add button -c packages/ui
```

See [`docs/ui-philosophy.md`](../../docs/ui-philosophy.md) for visual design principles.
