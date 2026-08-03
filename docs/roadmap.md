# Roadmap

> Milestones from MVP to v1.0. This document is the authoritative release plan. Update it when scope changes — do not let the codebase drift from documented milestones.

---

## Overview

| Milestone | Codename   | Target      | Theme                      |
| --------- | ---------- | ----------- | -------------------------- |
| **M0**    | Foundation | ✅ Complete | Monorepo, tooling, CI      |
| **M1**    | Spark      | MVP         | First pixels on screen     |
| **M2**    | Nerve      | Alpha       | Backend, data, realtime    |
| **M3**    | Voice      | Alpha+      | AI and voice interaction   |
| **M4**    | Extend     | Beta        | Plugins and widgets        |
| **M5**    | Connect    | Beta+       | Integrations               |
| **M6**    | Ambient    | RC          | Kiosk, performance, polish |
| **M7**    | Launch     | **v1.0**    | Production-ready release   |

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

**Goal:** A running Mission Control shell that proves the UI direction.

### Deliverables

- [ ] `apps/dashboard` — Vite + React application scaffold
- [ ] `packages/ui` — Design system foundation (tokens, glass components, typography)
- [ ] Mission Control layout shell (empty widget grid)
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

**Goal:** Backend services, persistence, and realtime updates.

### Deliverables

- [ ] `apps/api` — Fastify server with health checks and structured logging
- [ ] `packages/types` — Shared event schemas and API contracts
- [ ] PostgreSQL schema (users, layouts, widgets, assistant_config)
- [ ] JWT authentication (register, login, refresh)
- [ ] REST API for layout CRUD
- [ ] WebSocket hub for realtime widget updates
- [ ] Internal event bus (in-process, typed)
- [ ] Web app connected to API (TanStack Query + WebSocket)

### Exit Criteria

- User can register, log in, and save a custom layout
- Layout persists across sessions
- Widget data updates propagate via WebSocket within 500ms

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

**Goal:** Plugin system and widget framework.

### Deliverables

- [ ] `packages/sdk` — Plugin developer SDK and manifest schema
- [ ] Plugin host in API (load, enable, disable, permission enforcement)
- [ ] Plugin discovery and installation UI
- [ ] Widget registration API (plugins register widget types)
- [ ] Widget runtime in web app (dynamic loading, configuration panel)
- [ ] Layout editor (drag-and-drop, resize, add/remove widgets)
- [ ] First-party example plugin (`plugins/example`)
- [ ] Plugin documentation for third-party developers

### Exit Criteria

- User can install and enable a plugin from the UI
- Plugin registers a widget that renders on Mission Control
- User can drag, resize, and configure widgets without code changes
- Plugin permissions are enforced server-side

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

**Goal:** Multi-surface deployment, performance, and polish.

### Deliverables

- [ ] Docker Compose stack (API + Postgres + web static build)
- [ ] Raspberry Pi kiosk setup guide and systemd unit
- [ ] Performance optimization pass (Pi-class hardware targets)
- [ ] Offline/degraded mode (cached layout, stale data indicators)
- [ ] Accessibility audit (WCAG 2.1 AA target)
- [ ] Animation polish pass per [`ui-philosophy.md`](./ui-philosophy.md)
- [ ] Error boundaries and graceful failure UX
- [ ] Security audit (auth, OAuth token storage, plugin sandbox)

### Exit Criteria

- Jarvis OS runs on Raspberry Pi 4/5 with ≥ 30 fps UI
- Docker Compose deploys successfully on a fresh Ubuntu VM
- Offline mode shows last-known data with clear stale indicators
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
2. ✅ Beautiful Mission Control in browser
3. ✅ Customizable layout with third-party plugin support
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
      └── M2 Nerve (Alpha)
           ├── M3 Voice (Alpha+)
           └── M4 Extend (Beta)
                └── M5 Connect (Beta+)
                     └── M6 Ambient (RC)
                          └── M7 Launch (v1.0)
```

M3 and M4 can partially overlap once M2 is stable, but M4 (plugins) should not start until M2 (backend) is complete.

---

## Instructions for Future Cursor Agents

1. **Check the current milestone** before starting work. Only implement features belonging to the active milestone unless explicitly instructed otherwise.
2. **Update checkboxes** in this document when deliverables are completed.
3. **Do not skip milestones** — backend (M2) before plugins (M4), plugins (M4) before integrations (M5).
4. If a feature request conflicts with the current milestone, note it in the issue/PR and defer to the appropriate milestone.
5. When completing a milestone, verify all exit criteria before marking it done.
