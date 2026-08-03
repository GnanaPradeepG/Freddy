# Roadmap

> Milestones from MVP to v1.0. This document is the authoritative release plan. Update it when scope changes — do not let the codebase drift from documented milestones.

---

## Overview

| Milestone | Codename   | Target      | Theme                              |
| --------- | ---------- | ----------- | ---------------------------------- |
| **M0**    | Foundation | ✅ Complete | Monorepo, tooling, CI              |
| **M1**    | Spark      | MVP         | First pixels on screen             |
| **M2**    | Nerve      | Alpha       | Backend, data, realtime            |
| **M3**    | Voice      | Alpha+      | AI and voice interaction           |
| **M4**    | Extend     | Beta        | Plugins, widgets, layout engine v1 |
| **M5**    | Connect    | Beta+       | Integrations                       |
| **M6**    | Ambient    | RC          | Full workspace generation, kiosk   |
| **M7**    | Launch     | **v1.0**    | Production-ready release           |

---

## M0 — Foundation ✅

**Status:** Complete

Monorepo scaffolding and developer experience.

- [x] Directory structure (`apps/`, `packages/`, `docs/`, etc.)
- [x] pnpm workspace + Turborepo pipeline
- [x] Shared TypeScript config (`@jarvis/config`)
- [x] ESLint (flat config), Prettier, EditorConfig
- [x] VS Code workspace settings
- [x] GitHub Actions CI (lint, typecheck, build)
- [x] Project documentation (`docs/`)

---

## M1 — Spark (MVP)

**Goal:** A running application shell that proves the ambient UI direction. The M1 centered title is a **temporary scaffold** — not the target architecture (see [`layout-engine.md`](./layout-engine.md)).

### Deliverables

- [ ] `apps/dashboard` — Vite + React application scaffold
- [ ] `packages/ui` — Design system foundation (tokens, glass components, typography)
- [ ] Mission Control **workspace shell** (renderer ready for `WorkspaceFrame` — not a fixed grid)
- [ ] Clock widget (hardcoded — no backend yet)
- [ ] Responsive layout (desktop + tablet breakpoints)
- [ ] Dark theme with glassmorphism aesthetic per [`ui-philosophy.md`](./ui-philosophy.md)

**In progress (shell):**

- [x] `apps/dashboard` — Vite + React shell with centered title
- [x] `apps/api` — Fastify server with health endpoint
- [x] `packages/ui`, `packages/shared`, `packages/events` — shared packages
- [x] `pnpm dev` starts frontend and backend together

### Exit Criteria

- `pnpm dev` launches the web app
- Mission Control renders with glass aesthetic and one functional widget
- Lighthouse performance score ≥ 90 on desktop

---

## M2 — Nerve (Alpha)

**Goal:** Backend services, persistence, realtime updates, and **Context Engine** foundation.

### Deliverables

- [ ] `apps/api` — Fastify server with health checks and structured logging
- [ ] Extend `@jarvis/shared` / `@jarvis/events` — workspace and context type schemas per [`layout-engine.md`](./layout-engine.md)
- [ ] PostgreSQL schema (users, widgets, assistant_config, `user_preferences`, `context_state`)
- [ ] JWT authentication (register, login, refresh)
- [ ] **Context Engine v1** — time-based + manual contexts (`morning`, `work`, `night`, etc.)
- [ ] REST API for user preferences and context override
- [ ] WebSocket hub for widget data and context change events
- [ ] Internal event bus (in-process, typed)
- [ ] Web app connected to API (TanStack Query + WebSocket)

### Exit Criteria

- User can register, log in, and set context preferences
- Context changes propagate to clients via WebSocket
- Widget data updates propagate via WebSocket within 500ms

---

## M2b — Priority (Alpha, parallel with M3)

**Goal:** Rule-based **Priority Engine** — visibility and size without AI.

### Deliverables

- [ ] Priority Engine service — scoring from context, time, calendar signals
- [ ] User pin/hide overrides persisted in `user_preferences`
- [ ] Widget metadata schema extended per [`layout-engine.md`](./layout-engine.md) Section 3

### Exit Criteria

- Given the same context, priority scores are deterministic and testable
- Pinned widgets maintain minimum visibility score

---

## M3 — Voice (Alpha+)

**Goal:** AI assistant and voice interaction layer.

### Deliverables

- [ ] `packages/ai` — AI provider abstraction (OpenAI adapter first)
- [ ] `packages/voice` — Voice provider abstraction (STT + TTS adapters)
- [ ] AI router service in API (chat completions, streaming)
- [ ] Voice interaction UI overlay (listening, thinking, speaking states)
- [ ] User-configurable assistant name
- [ ] User-configurable AI and voice provider selection
- [ ] Prompt registry in `prompts/` (versioned system prompts)
- [ ] Basic chat widget on Mission Control

### Exit Criteria

- User can rename assistant and converse via text chat
- User can speak to assistant via microphone (browser Web Speech or provider STT)
- Assistant responds with TTS in configured voice
- AI provider swappable via settings (at least OpenAI + one alternative)

---

## M4 — Extend (Beta)

**Goal:** Plugin system, widget framework, and **Layout Engine v1**.

### Deliverables

- [ ] `packages/sdk` — Plugin developer SDK and manifest schema (incl. layout hints)
- [ ] Plugin host in API (load, enable, disable, permission enforcement)
- [ ] Plugin discovery and installation UI
- [ ] Widget registration API with full metadata per [`layout-engine.md`](./layout-engine.md)
- [ ] **Layout Engine v1** — constraint-based placement; no fixed grid
- [ ] **Workspace Engine v1** — emits `WorkspaceFrame` to renderer
- [ ] Device profiles (`desktop`, `tablet`, `raspberry-pi`) per [`layout-engine.md`](./layout-engine.md)
- [ ] Widget runtime renders `PlacedWidget` bounds — **no hardcoded positions**
- [ ] User override UX (pin, hide, context picker) — feeds Priority Engine
- [ ] First-party example plugin (`plugins/example`)
- [ ] Plugin documentation for third-party developers

### Exit Criteria

- User can install a plugin; widgets appear via generated layout — not fixed coordinates
- Context change produces a new `WorkspaceFrame` with visible transition
- Plugin permissions enforced server-side
- Renderer contains zero production hardcoded widget positions

---

## M4b — AI Layout (Beta+, with M5)

**Goal:** **AI Layout Planner** — structured layout decisions, never React code.

### Deliverables

- [ ] AI Layout Planner service — validates and applies `LayoutDecision` JSON
- [ ] Prompt registry in `prompts/layout/` (versioned)
- [ ] Fallback mode when AI unavailable (Priority Engine only)
- [ ] Transparency UI — optional "why this layout" debug view

### Exit Criteria

- AI produces only schema-valid layout actions
- Invalid AI output is rejected without breaking the workspace
- AI never receives or generates JSX/CSS

---

## M5 — Connect (Beta+)

**Goal:** External service integrations.

### Deliverables

- [ ] Integration framework (OAuth2 flows, token storage, refresh)
- [ ] Google Calendar integration (read events, display in widget)
- [ ] Google Gmail integration (unread count, priority inbox preview)
- [ ] Microsoft Graph integration (Outlook calendar + mail)
- [ ] Spotify integration (now playing, playback controls)
- [ ] Notification aggregation service (filter, deduplicate, prioritize)
- [ ] Integration settings UI (connect, disconnect, configure)

See [`integrations.md`](./integrations.md) for detailed integration specifications.

### Exit Criteria

- User can OAuth-connect Google and see calendar events in a widget
- User can OAuth-connect Spotify and control playback from Mission Control
- Notifications from integrations appear without duplicate noise

---

## M6 — Ambient (Release Candidate)

**Goal:** Full ambient workspace generation, multi-surface deployment, animation polish.

### Deliverables

- [ ] **Animation System** — context transitions, motion budgets per device profile
- [ ] Docker Compose stack (API + Postgres + web static build)
- [ ] Raspberry Pi kiosk setup guide and systemd unit
- [ ] Performance optimization pass (Pi-class hardware targets)
- [ ] Offline/degraded mode (last `WorkspaceFrame` cached, stale indicators)
- [ ] Accessibility audit (WCAG 2.1 AA target)
- [ ] Animation polish per [`ui-philosophy.md`](./ui-philosophy.md) and [`layout-engine.md`](./layout-engine.md)
- [ ] Error boundaries and graceful failure UX
- [ ] Security audit (auth, OAuth token storage, plugin sandbox)

### Exit Criteria

- Interface is fully generated — no static dashboard remains in production paths
- Jarvis OS runs on Raspberry Pi 4/5 with ≥ 30 fps UI during context transitions
- Docker Compose deploys successfully on a fresh Ubuntu VM
- Offline mode shows last-known frame with clear stale indicators
- No critical security findings in auth and plugin layers

---

## M7 — Launch (v1.0)

**Goal:** Production-ready open-source release.

### Deliverables

- [ ] Complete documentation (user guide, self-hosting guide, plugin developer guide)
- [ ] License finalized (MIT or Apache 2.0 — TBD)
- [ ] CHANGELOG and versioning strategy (SemVer)
- [ ] GitHub release with Docker images
- [ ] Default plugin bundle (clock, weather, calendar, media, chat)
- [ ] Migration tooling for database schema updates
- [ ] Community contribution guidelines (`docs/CONTRIBUTING.md`)

### Exit Criteria (v1.0 Definition of Done)

All success criteria from [`vision.md`](./vision.md) are met:

1. ✅ Self-hostable on user's own hardware
2. ✅ Dynamically generated Mission Control workspace (see [`layout-engine.md`](./layout-engine.md))
3. ✅ Context-driven layout with plugin support and user overrides
4. ✅ Named assistant with chosen voice and AI provider
5. ✅ Calendar, email, or media integration connected
6. ✅ Runs on Raspberry Pi kiosk with acceptable performance

---

## Post-v1.0 (Future)

These are explicitly **out of scope** for v1.0. Track as ideas, not commitments:

- Linux desktop wrapper (Tauri/Electron)
- Mobile companion app
- Multi-user / household mode
- Automation recipe builder (visual workflow editor)
- Local LLM inference optimization (llama.cpp, etc.)
- Marketplace for community plugins
- Home Assistant deep integration

---

## Milestone Dependencies

```
M0 Foundation ✅
 └── M1 Spark (MVP)
      └── M2 Nerve (Alpha) — Context Engine
           ├── M2b Priority — Priority Engine
           ├── M3 Voice (Alpha+)
           └── M4 Extend (Beta) — Layout + Workspace Engine
                ├── M4b AI Layout — AI Layout Planner
                └── M5 Connect (Beta+)
                     └── M6 Ambient (RC) — full generation + animation
                          └── M7 Launch (v1.0)
```

M3 and M4 can partially overlap once M2 is stable, but M4 (plugins) should not start until M2 (backend) is complete.

---

## Instructions for Future Cursor Agents

1. **Check the current milestone** before starting work. Only implement features belonging to the active milestone unless explicitly instructed otherwise.
2. **Update checkboxes** in this document when deliverables are completed.
3. **Do not skip milestones** — backend (M2) before plugins (M4), plugins (M4) before integrations (M5).
4. If implementing UI, widgets, or layout — read [`layout-engine.md`](./layout-engine.md) first. **No hardcoded layouts.**
5. When completing a milestone, verify all exit criteria before marking it done.
