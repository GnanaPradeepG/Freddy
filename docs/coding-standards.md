# Coding Standards

> Conventions for all Jarvis OS code. Consistency enables AI agents and human contributors to work interchangeably. **Follow these rules without exception.**

---

## Language & Tooling

| Rule                | Standard                                             |
| ------------------- | ---------------------------------------------------- |
| **Language**        | TypeScript (strict mode) — no plain JavaScript files |
| **Runtime**         | Node.js ≥ 20                                         |
| **Package manager** | pnpm (never npm or yarn)                             |
| **Monorepo**        | Turborepo task pipeline                              |
| **Formatting**      | Prettier (configured at repo root)                   |
| **Linting**         | ESLint flat config (configured at repo root)         |
| **Module system**   | ESM (`"type": "module"`)                             |

Run before every commit:

```bash
pnpm lint && pnpm typecheck && pnpm format
```

---

## Naming Conventions

### Files & Directories

| Item                 | Convention                           | Example                           |
| -------------------- | ------------------------------------ | --------------------------------- |
| **Directories**      | kebab-case                           | `widget-runtime/`, `ai-provider/` |
| **React components** | PascalCase file                      | `GlassPanel.tsx`                  |
| **Hooks**            | camelCase with `use` prefix          | `useVoiceInput.ts`                |
| **Utilities**        | camelCase file                       | `formatTime.ts`                   |
| **Types**            | PascalCase file                      | `DomainEvent.ts`                  |
| **Constants**        | camelCase file or `constants.ts`     | `constants.ts`                    |
| **Tests**            | same name + `.test.ts` or `.spec.ts` | `formatTime.test.ts`              |
| **Server routes**    | kebab-case file                      | `calendar-events.ts`              |
| **Plugin manifests** | kebab-case                           | `manifest.json` inside plugin dir |

### Code Identifiers

| Item                      | Convention                                    | Example                   |
| ------------------------- | --------------------------------------------- | ------------------------- |
| **Variables & functions** | camelCase                                     | `getUserLayout()`         |
| **React components**      | PascalCase                                    | `MissionControl`          |
| **Types & interfaces**    | PascalCase                                    | `WidgetConfig`            |
| **Enums**                 | PascalCase name, PascalCase members           | `VoiceState.Listening`    |
| **Constants**             | UPPER_SNAKE_CASE                              | `MAX_WIDGETS_PER_PAGE`    |
| **Environment variables** | UPPER_SNAKE_CASE                              | `OPENAI_API_KEY`          |
| **Event types**           | dot-separated lowercase                       | `calendar.event.created`  |
| **CSS classes**           | camelCase (CSS Modules) or Tailwind utilities | `styles.glassPanel`       |
| **Database tables**       | snake_case                                    | `assistant_config`        |
| **Database columns**      | snake_case                                    | `created_at`              |
| **API routes**            | kebab-case, plural nouns                      | `/api/v1/calendar-events` |
| **WebSocket events**      | dot-separated lowercase                       | `widget.data.updated`     |

### Package Names

All workspace packages use the `@jarvis/` scope:

```
@jarvis/web
@jarvis/api
@jarvis/ui
@jarvis/types
@jarvis/sdk
@jarvis/ai
@jarvis/voice
@jarvis/config
```

---

## Folder Conventions

### Application (`apps/web`, `apps/api`)

```
apps/web/
├── src/
│   ├── app/                 # App shell, routing, providers
│   ├── features/            # Feature modules (one folder per feature)
│   │   └── mission-control/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── stores/
│   │       └── index.ts     # Public API of the feature
│   ├── shared/              # Cross-feature utilities and components
│   │   ├── components/
│   │   ├── hooks/
│   │   └── utils/
│   ├── assets/              # Static assets (images, fonts)
│   └── main.tsx             # Entry point
├── public/
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

```
apps/api/
├── src/
│   ├── routes/              # Fastify route handlers (one file per resource)
│   ├── services/            # Domain business logic
│   ├── plugins/             # Fastify plugins (auth, cors, websocket)
│   ├── events/              # Event bus definitions and handlers
│   ├── db/                  # Database client, migrations, queries
│   ├── providers/           # AI/voice/integration provider adapters
│   └── server.ts            # Entry point
├── tsconfig.json
└── package.json
```

### Shared Package (`packages/*`)

```
packages/types/
├── src/
│   ├── events/              # Domain event type definitions
│   ├── api/                 # Request/response types
│   ├── widgets/             # Widget-related types
│   └── index.ts             # Barrel export
├── tsconfig.json
└── package.json
```

### Feature Module Rules

- Each feature folder is **self-contained**: components, hooks, stores, and types used only by that feature live inside it.
- Cross-feature imports go through the feature's `index.ts` public API — never import another feature's internals directly.
- Shared code used by 2+ features belongs in `shared/`.

---

## Component Conventions (React)

### Structure

```tsx
// GlassPanel.tsx

import styles from './GlassPanel.module.css';

interface GlassPanelProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated';
}

export function GlassPanel({ children, variant = 'default' }: GlassPanelProps) {
  return (
    <div className={styles.panel} data-variant={variant}>
      {children}
    </div>
  );
}
```

### Rules

| Rule                       | Detail                                                                     |
| -------------------------- | -------------------------------------------------------------------------- |
| **Named exports**          | Use named exports for components (`export function`, not `export default`) |
| **One component per file** | File name matches component name                                           |
| **Props interface**        | Named `{ComponentName}Props`, defined in the same file                     |
| **No business logic**      | Components render UI; data fetching lives in hooks, logic in services      |
| **Colocation**             | Component-specific styles, tests, and stories live next to the component   |
| **Design system first**    | Use `@jarvis/ui` components before creating one-off styles                 |
| **Accessibility**          | All interactive elements must be keyboard-accessible with ARIA labels      |

### Hooks

- Prefix with `use`: `useWidgetData`, `useVoiceInput`
- One hook per file
- Hooks may call API clients and manage local state — never call external APIs directly

---

## Server Code Conventions (Fastify)

### Route Handlers

```typescript
// routes/calendar-events.ts

import type { FastifyInstance } from 'fastify';
import { calendarService } from '../services/calendar.js';

export async function calendarEventRoutes(app: FastifyInstance) {
  app.get('/api/v1/calendar-events', {
    schema: {
      response: { 200: CalendarEventListSchema },
    },
    handler: async (request, reply) => {
      const events = await calendarService.listEvents(request.user.id);
      return reply.send(events);
    },
  });
}
```

### Rules

| Rule                   | Detail                                                        |
| ---------------------- | ------------------------------------------------------------- |
| **Thin routes**        | Route handlers validate input and delegate to services        |
| **Services own logic** | Business rules live in `services/`, not route files           |
| **Schema validation**  | All routes define JSON Schema for request/response            |
| **Error handling**     | Use typed error classes; never expose stack traces to clients |
| **Imports**            | Use `.js` extension in import paths (ESM requirement)         |

---

## Documentation Rules

| Rule                       | Detail                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| **Source of truth**        | Architecture and design docs live in `docs/` — update docs before or alongside code changes |
| **README per package**     | Every `apps/` and `packages/` directory has a `README.md` explaining its purpose            |
| **JSDoc for public APIs**  | Exported functions, types, and classes in `packages/` must have JSDoc comments              |
| **No stale docs**          | If code changes invalidate a doc, update the doc in the same PR                             |
| **ADRs for big decisions** | Significant architecture changes require an ADR in `docs/adr/`                              |
| **Prompts are versioned**  | AI system prompts live in `prompts/` and are never hard-coded in source                     |

---

## Commit Message Conventions

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Types

| Type       | Use                         |
| ---------- | --------------------------- |
| `feat`     | New feature                 |
| `fix`      | Bug fix                     |
| `docs`     | Documentation only          |
| `style`    | Formatting, no logic change |
| `refactor` | Code change, no feature/fix |
| `test`     | Adding or updating tests    |
| `chore`    | Tooling, deps, CI           |
| `perf`     | Performance improvement     |

### Scope

Use package or app name: `web`, `api`, `ui`, `types`, `ai`, `voice`, `sdk`, `config`, `docs`.

### Examples

```
feat(web): add Mission Control layout shell
fix(api): handle expired OAuth refresh tokens
docs(ai-system): document provider adapter interface
chore(config): update TypeScript to 5.9.3
feat(sdk): add plugin manifest validation
```

---

## Testing Conventions (when implemented)

| Rule                  | Detail                                                                                    |
| --------------------- | ----------------------------------------------------------------------------------------- |
| **Framework**         | Vitest                                                                                    |
| **File location**     | Colocated: `Component.test.tsx` next to `Component.tsx`                                   |
| **Naming**            | `describe('ComponentName')` → `it('should do X when Y')`                                  |
| **Coverage**          | Services and utilities must have tests; UI components need tests for logic-heavy behavior |
| **No snapshot abuse** | Prefer explicit assertions over large snapshot tests                                      |

---

## Git & PR Conventions

| Rule               | Detail                                                                            |
| ------------------ | --------------------------------------------------------------------------------- |
| **Branch naming**  | `cursor/<descriptive-name>-<suffix>` or `feat/<description>`, `fix/<description>` |
| **PR size**        | Small, focused PRs — one feature or fix per PR                                    |
| **PR description** | Explain _what_ and _why_; link to docs/milestone                                  |
| **CI must pass**   | lint, typecheck, build — no exceptions                                            |
| **No secrets**     | Never commit `.env`, tokens, or credentials                                       |

---

## Instructions for Future Cursor Agents

### Mandatory Reading (before any code change)

Every Cursor Agent session **must begin** by reading:

1. [`vision.md`](./vision.md) — understand project goals and constraints
2. [`architecture.md`](./architecture.md) — understand where code belongs
3. [`coding-standards.md`](./this document) — follow conventions exactly

Additionally, read the relevant subsystem doc for your task:

| Task area        | Also read                                |
| ---------------- | ---------------------------------------- |
| UI work          | [`ui-philosophy.md`](./ui-philosophy.md) |
| Plugins          | [`plugin-system.md`](./plugin-system.md) |
| AI features      | [`ai-system.md`](./ai-system.md)         |
| Voice features   | [`voice-system.md`](./voice-system.md)   |
| Widgets          | [`widgets.md`](./widgets.md)             |
| Integrations     | [`integrations.md`](./integrations.md)   |
| Release planning | [`roadmap.md`](./roadmap.md)             |
| Monorepo tooling | [`MONOREPO.md`](./MONOREPO.md)           |

### Agent Workflow

```
1. Read mandatory docs (vision → architecture → coding-standards)
2. Read task-specific subsystem doc
3. Check roadmap.md — confirm feature belongs to current milestone
4. Implement following all conventions in this document
5. Run: pnpm lint && pnpm typecheck && pnpm format
6. Update relevant docs if behavior or architecture changed
7. Commit with conventional commit message
```

### Hard Rules for Agents

- **Never** create plain JavaScript files — TypeScript only
- **Never** use `export default` for React components
- **Never** put business logic in React components or route handlers
- **Never** call external APIs from the frontend
- **Never** hard-code AI prompts — use `prompts/` directory
- **Never** skip lint/typecheck before committing
- **Never** install packages without updating the relevant doc if it affects architecture
- **Always** use `@jarvis/` scoped package names
- **Always** update docs when changing architecture or adding new patterns
