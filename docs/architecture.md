# Architecture

> Technical blueprint for Jarvis OS. This document is the authoritative reference for system structure, data flow, and module boundaries.

---

## Architectural Overview

Jarvis OS follows an **event-driven**, **modular service** architecture inside a **pnpm monorepo**. The frontend is a React SPA that **renders generated workspace frames** — it does not own layout decisions. The backend is a Fastify API server; persistence uses PostgreSQL. Cross-cutting capabilities — **workspace generation**, AI, voice, plugins, and widgets — are implemented as **abstraction layers** with swappable providers.

> **Jarvis OS is an Ambient Operating System, not a dashboard.** The [Layout Engine](./layout-engine.md) decides what appears on screen. Read [`layout-engine.md`](./layout-engine.md) before any UI work.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENT SURFACES                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────────┐  │
│  │  Web Browser │  │ Linux Shell  │  │  Raspberry Pi Kiosk (Chromium)│  │
│  │  (React SPA) │  │  (WebView)   │  │  (same React SPA)            │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────────┬───────────────┘  │
└─────────┼─────────────────┼─────────────────────────┼──────────────────┘
          │                 │                         │
          └─────────────────┼─────────────────────────┘
                            │  HTTPS / WSS
┌───────────────────────────▼─────────────────────────────────────────────┐
│                         API GATEWAY (Fastify)                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────────┐  │
│  │    Auth     │  │  REST/JSON  │  │  WebSocket  │  │  Plugin Host  │  │
│  │   (JWT)     │  │   Routes    │  │    Hub      │  │   (sandbox)   │  │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────────┘  │
└───────────────────────────┬─────────────────────────────────────────────┘
                            │
          ┌─────────────────┼─────────────────┐
          │                 │                 │
┌─────────▼──────┐ ┌────────▼────────┐ ┌─────▼──────────────────────────┐
│  Event Bus     │ │  Service Layer  │ │  Provider Abstractions         │
│  (internal)    │ │  (domain logic) │ │  ┌──────────┐ ┌─────────────┐ │
│                │ │                 │ │  │ AI       │ │ Voice       │ │
│  publish/sub   │ │  calendar       │ │  │ Provider │ │ Provider    │ │
│ scribe events │ │  notifications  │ │  └──────────┘ └─────────────┘ │
└────────┬───────┘ │  widgets        │ └────────────────────────────────┘
         │         │  integrations   │
         │         └────────┬────────┘
         │                  │
┌────────▼──────────────────▼────────────────────────────────────────────┐
│                         PostgreSQL                                       │
│  users · layouts · plugins · widget_state · integrations · events_log  │
└──────────────────────────────────────────────────────────────────────────┘
          │
┌─────────▼────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES (via Integrations)                    │
│  Google · Microsoft · Spotify · OpenAI · Anthropic · Ollama · ElevenLabs  │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## Design Principles

| Principle                | Implementation                                                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Generated UI**         | No fixed dashboard — [Workspace Engine](./layout-engine.md) emits `WorkspaceFrame`; React renderer paints it.                                            |
| **Event-driven**         | Domain events (`calendar.event.started`, `notification.received`) flow through an internal bus. Services react; they are not called directly by UI code. |
| **Modular services**     | Each domain (calendar, media, AI, voice) is an isolated module with a defined public API.                                                                |
| **Thin clients**         | React app handles presentation and local state; business logic lives server-side.                                                                        |
| **Provider abstraction** | AI and voice are interfaces — concrete vendors are plugins/adapters.                                                                                     |
| **Plugin extensibility** | Core is minimal; features ship as plugins with declared permissions.                                                                                     |
| **Type-safe contracts**  | Shared types in `packages/` define API shapes, events, and plugin manifests.                                                                             |

---

## Workspace & Layout Engine

The **Workspace Engine** orchestrates dynamic interface generation. It is one of the most critical subsystems in Jarvis OS.

```
┌─────────────────────────────────────────────────────────────────┐
│                      WORKSPACE ENGINE                            │
│  Inputs: Context · Widgets · AI · Preferences · Device · Plugins │
└────────────────────────────┬────────────────────────────────────┘
                             │
     ┌───────────────────────┼───────────────────────┐
     │                       │                       │
┌────▼─────┐  ┌──────────────▼────────────┐  ┌──────▼──────┐
│ Context  │  │     Priority Engine       │  │ AI Layout   │
│ Engine   │  │  (visibility · size ·     │  │ Planner     │
│          │  │   refresh scoring)        │  │ (structured │
└────┬─────┘  └──────────────┬────────────┘  │  decisions) │
     │                       │               └──────┬──────┘
     └───────────────────────┼──────────────────────┘
                             │
                    ┌────────▼────────┐
                    │  Layout Engine  │
                    │  (spatial       │
                    │   negotiation)  │
                    └────────┬────────┘
                             │ WorkspaceFrame
                    ┌────────▼────────┐
                    │ React Renderer  │
                    │ (@jarvis/       │
                    │  dashboard)     │
                    └─────────────────┘
```

### Planned Packages

| Package                     | Responsibility                                                       |
| --------------------------- | -------------------------------------------------------------------- |
| `@jarvis/shared`            | `WorkspaceFrame`, `LayoutDecision`, context types (extend over time) |
| `@jarvis/events`            | Domain events including `context.changed`, `workspace.frame.updated` |
| Future: `@jarvis/workspace` | Context Engine, Priority Engine, Layout Engine (server-side)         |
| Future: `@jarvis/ai`        | AI Layout Planner integration (structured output only)               |

Full specification: [`layout-engine.md`](./layout-engine.md)

### Key Rules

1. **AI never generates React components** — only structured `LayoutDecision` JSON.
2. **Renderer never hardcodes widget positions** — only renders `PlacedWidget` bounds from `WorkspaceFrame`.
3. **Priority Engine decides what appears**; **Layout Engine decides where**.
4. **Plugins register metadata and hints** — they do not patch the engine.

---

Jarvis OS uses **pnpm workspaces** + **Turborepo**. See [`MONOREPO.md`](./MONOREPO.md) for tooling details.

```
jarvis-os/
├── apps/
│   ├── dashboard/           # React + Vite Mission Control UI (@jarvis/dashboard)
│   ├── api/                 # Fastify backend server (@jarvis/api)
│   └── kiosk/               # Raspberry Pi launcher config (future)
├── packages/
│   ├── config/              # Shared TS/ESLint/Prettier configs (@jarvis/config)
│   ├── ui/                  # Design system — shadcn/ui (@jarvis/ui)
│   ├── shared/              # Types, constants (@jarvis/shared)
│   ├── events/              # Domain events (@jarvis/events)
│   ├── workspace/           # Context, Priority, Layout engines (future)
│   ├── sdk/                 # Plugin SDK for third-party developers (future)
│   ├── ai/                  # AI provider + Layout Planner abstraction (future)
│   └── voice/               # Voice provider abstraction (future)
├── docs/                    # ← You are here (source of truth)
├── prompts/                 # Versioned AI system prompts
├── plugins/                 # First-party plugins (future)
├── scripts/                 # Repo automation
├── docker/                  # Compose stacks (future)
└── .github/                 # CI/CD workflows
```

### Package Naming

All workspace packages use the `@jarvis/` scope:

- `@jarvis/dashboard` — frontend application
- `@jarvis/api` — backend application
- `@jarvis/types` — shared contracts
- `@jarvis/ui` — design system
- `@jarvis/sdk` — plugin developer SDK

---

## Frontend (React)

| Aspect        | Decision                                                                     |
| ------------- | ---------------------------------------------------------------------------- |
| **Framework** | React 19+ with TypeScript (strict)                                           |
| **Bundler**   | Vite                                                                         |
| **State**     | Server state via TanStack Query; local UI state via Zustand or React context |
| **Routing**   | React Router (workspace is primary view — no multi-page dashboard chrome)    |
| **Styling**   | CSS Modules or Tailwind + design tokens from `@jarvis/ui`                    |
| **Realtime**  | WebSocket connection to API for live widget updates and notifications        |

### Frontend Responsibilities

- **Render** `WorkspaceFrame` produced by the Workspace Engine (via WebSocket or REST)
- Paint widget content inside engine-assigned bounds (glass chrome from `@jarvis/ui`)
- Execute `AnimationPlan` transitions (Framer Motion / CSS springs)
- Display AI/voice interaction overlays on designated surfaces
- Subscribe to WebSocket events for frame updates and widget data
- Collect **user overrides** (pin, hide, manual context) and send to API — never decide layout locally
- **Must not** contain business logic, OAuth flows, direct external API calls, or **hardcoded widget layouts**

---

## Backend (Fastify)

| Aspect         | Decision                                                            |
| -------------- | ------------------------------------------------------------------- |
| **Framework**  | Fastify with TypeScript                                             |
| **Validation** | JSON Schema via Fastify's built-in validator (or Zod → JSON Schema) |
| **Auth**       | JWT sessions; OAuth2 for third-party integrations                   |
| **Realtime**   | `@fastify/websocket` for event streaming to clients                 |
| **Logging**    | Structured JSON logs (pino — Fastify default)                       |

### Backend Responsibilities

- Authenticate users and manage sessions
- Execute domain services (calendar, notifications, media)
- Host plugin runtime and enforce permissions
- Route AI requests through provider abstractions; route layout reasoning through **AI Layout Planner** (structured output)
- Run Context Engine, Priority Engine, and Layout Engine services (server-side)
- Emit `WorkspaceFrame` to clients on context change and significant events
- Persist and retrieve user data from PostgreSQL
- Publish/subscribe to internal event bus

---

## Database (PostgreSQL)

PostgreSQL is the system of record. Supabase may be used as a managed Postgres + auth layer during development, but the schema must remain portable to self-hosted Postgres.

### Core Tables (planned)

| Table              | Purpose                                              |
| ------------------ | ---------------------------------------------------- |
| `users`            | User accounts and preferences                        |
| `assistant_config` | Assistant name, AI provider, voice provider settings |
| `user_preferences` | Priority overrides, pins, hides, quiet hours         |
| `context_state`    | Active and historical context activations            |
| `workspace_frames` | Optional persisted frame snapshots (debug/restore)   |
| `widgets`          | Widget instances and configuration                   |
| `plugins`          | Installed plugins and their settings                 |
| `integrations`     | OAuth tokens and integration state                   |
| `events_log`       | Audit and event history                              |

> **Note:** The legacy `layouts` table concept (fixed JSON grid) is superseded by the Workspace Engine model. User **overrides** persist in `user_preferences`; frames are generated — not stored as primary layout. See [`layout-engine.md`](./layout-engine.md).

Row-level security (RLS) ensures users can only access their own data when using Supabase or equivalent policies in self-hosted mode.

---

## Event-Driven Architecture

### Internal Event Bus

Services communicate through typed domain events rather than direct function calls where possible.

```typescript
// Example event shape (illustrative — see @jarvis/types when implemented)
interface DomainEvent {
  id: string;
  type: string; // e.g. 'calendar.event.upcoming'
  payload: unknown;
  timestamp: string;
  source: string; // service or plugin that emitted
  userId: string;
}
```

### Event Flow

1. **Integration service** detects a new calendar event → publishes `calendar.event.created`
2. **Notification service** subscribes → evaluates user rules → publishes `notification.scheduled`
3. **WebSocket hub** subscribes → pushes update to connected clients
4. **Widget runtime** on client receives update → re-renders calendar widget

### WebSocket Protocol

Clients connect to `/ws` with JWT auth. Server pushes:

- Widget data updates
- **`workspace.frame.updated`** — new `WorkspaceFrame` from Workspace Engine
- Context change notifications
- Notification alerts
- AI streaming tokens
- Voice state changes (listening, speaking, idle)

---

## AI Provider Abstraction

See [`ai-system.md`](./ai-system.md) for full specification.

```
┌──────────────┐     ┌───────────────────┐     ┌─────────────────┐
│  AI Router   │────▶│  Provider Adapter │────▶│  OpenAI / etc.  │
│  (packages/  │     │  (per vendor)     │     │  External API   │
│   ai/)       │     └───────────────────┘     └─────────────────┘
└──────────────┘
```

The router selects a provider based on user configuration, task type, and availability.

---

## Voice Provider Abstraction

See [`voice-system.md`](./voice-system.md) for full specification.

```
┌──────────────┐     ┌───────────────────┐     ┌─────────────────┐
│ Voice Router │────▶│  STT/TTS Adapter  │────▶│  Vendor API or  │
│ (packages/   │     │  (per vendor)     │     │  local engine   │
│  voice/)     │     └───────────────────┘     └─────────────────┘
└──────────────┘
```

Speech-to-text (STT) and text-to-speech (TTS) are separate adapter pairs.

---

## Plugin Architecture

See [`plugin-system.md`](./plugin-system.md) for full specification.

Plugins extend Jarvis OS without modifying core code. They can:

- Register widgets
- Subscribe to and publish events
- Add API routes (namespaced, permission-gated)
- Provide integration connectors

---

## Widget Architecture

See [`widgets.md`](./widgets.md) for widget components and plugin registration.

See [`layout-engine.md`](./layout-engine.md) for **metadata, priority, and placement** — widgets are positioned by the Layout Engine, never hardcoded in the renderer.

---

## Security Model

| Layer              | Approach                                                                       |
| ------------------ | ------------------------------------------------------------------------------ |
| **Transport**      | HTTPS everywhere; WSS for WebSockets                                           |
| **Authentication** | JWT with short-lived access tokens + refresh tokens                            |
| **Authorization**  | Role-based (user, admin); plugin permission manifests                          |
| **Secrets**        | Environment variables only; never in client bundle                             |
| **Plugin sandbox** | Plugins run server-side with declared permissions; no arbitrary code in client |
| **OAuth tokens**   | Encrypted at rest; scoped to minimum required permissions                      |

---

## Deployment Targets

| Target            | Method                                                   |
| ----------------- | -------------------------------------------------------- |
| **Development**   | `pnpm dev` — local Vite + Fastify                        |
| **Self-hosted**   | Docker Compose (API + Postgres + static web build)       |
| **Raspberry Pi**  | Chromium kiosk in systemd; points to local or remote API |
| **Linux desktop** | Tauri or Electron wrapper (future — wraps same web app)  |

---

## Observability (planned)

- Structured logging (pino) with correlation IDs
- Health check endpoints (`/health`, `/ready`)
- Metrics endpoint for Prometheus (future)

---

## Architecture Decision Records (ADRs)

Significant architectural changes must be documented as ADRs in `docs/adr/` (create as needed):

```
docs/adr/
  001-event-bus-technology.md
  002-ai-provider-interface.md
  ...
```

---

## Instructions for Future Cursor Agents

Before writing code:

1. Read [`vision.md`](./vision.md) — confirm the feature aligns with project goals.
2. Read [`layout-engine.md`](./layout-engine.md) — **mandatory for any UI, widget, or layout work**.
3. Read this document — place code in the correct layer (frontend vs backend vs package).
4. Read [`coding-standards.md`](./coding-standards.md) — follow naming and structure conventions.

When adding a new service or module:

- Define its events (publish/subscribe) before implementing handlers.
- Add shared types to `@jarvis/types` — never duplicate type definitions.
- Register new environment variables in `.env.example` with comments.
- Update the relevant subsystem doc (`layout-engine.md`, `ai-system.md`, `widgets.md`, etc.).

**Never** put business logic in React components. **Never** call external APIs directly from the frontend. **Never** hardcode widget positions or fixed dashboard grids in production code.
