# ADR-003: First Applications and Shared Packages

## Status

Accepted

## Context

Milestone M1 (Spark) requires the first runnable applications to validate the monorepo architecture before Mission Control features, widgets, AI, or integrations are implemented.

The repository already has pnpm workspaces, Turborepo, and `@jarvis/config`. We need:

- A React dashboard shell (`apps/dashboard`)
- A Fastify API shell (`apps/api`)
- Shared packages for UI, types/constants, and events

## Decision

### Application naming

| Path             | Package             | Rationale                                                                            |
| ---------------- | ------------------- | ------------------------------------------------------------------------------------ |
| `apps/dashboard` | `@jarvis/dashboard` | User-facing Mission Control UI; name reflects product language from `docs/vision.md` |
| `apps/api`       | `@jarvis/api`       | Backend gateway per `docs/architecture.md`                                           |

> Note: `docs/architecture.md` references `@jarvis/web` as a planned name. **`@jarvis/dashboard` is the canonical frontend package name** going forward. Update architecture doc references when that app grows beyond a shell.

### Shared packages

| Package          | Responsibility                                                                      |
| ---------------- | ----------------------------------------------------------------------------------- |
| `@jarvis/shared` | Cross-cutting constants (`APP_NAME`, ports) and shared types (`HealthResponse`)     |
| `@jarvis/events` | `DomainEvent`, `EventBus` interface, `createDomainEvent()` factory                  |
| `@jarvis/ui`     | Design system foundation — shadcn/ui conventions, `cn()` utility, global CSS tokens |

Business logic stays out of React components. The API exposes a health route only.

### Frontend stack

- React 19 + Vite 7 + TypeScript
- Tailwind CSS v4 via `@tailwindcss/vite`
- shadcn/ui conventions in `@jarvis/ui` (`components.json`, CSS variables, `cn()` helper)
- Framer Motion for entrance animation on the shell title
- Zustand, TanStack Query, React Router wired via providers (no feature logic yet)
- Phosphor Icons listed as dependency for upcoming UI work (not rendered in the shell)

### Backend stack

- Fastify 5 + TypeScript
- `@fastify/cors` for local dev cross-origin
- `tsx watch` for development (no compile step required during dev)
- Publishes `system.startup` domain event on boot using `@jarvis/events`

### Turbo `dev` pipeline

`turbo run dev` sets `dependsOn: ["^build"]` so workspace packages compile before apps start. Package `dev` scripts run TypeScript in watch mode; app `dev` scripts start Vite / tsx.

### API ↔ Dashboard local dev

Vite dev server proxies `/api` → `http://localhost:3001` for future client calls. The shell UI does not call the API yet.

## Consequences

- All new features import shared types from `@jarvis/shared` / `@jarvis/events`, not duplicated locally.
- shadcn components are added to `packages/ui` via the shadcn CLI (`-c packages/ui`).
- CI must build all packages before typechecking apps (`^build` dependency already configured).
- Architecture doc should be updated to replace `@jarvis/web` with `@jarvis/dashboard` in a follow-up docs PR.
