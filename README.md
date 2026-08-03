# Jarvis OS

> AI-first Mission Control for your digital life — web, desktop, and kiosk.

Jarvis OS is a unified **Mission Control dashboard** that surfaces calendar, tasks, communications, media, and automations in one intelligent interface. The system is designed **AI-first**: natural-language interaction, proactive suggestions, and agent-driven workflows are first-class, not bolted on.

---

## Vision

Build a personal operating layer that feels like mission control — always aware, always actionable, and always under your control.

- **One dashboard** for the signals that matter: schedule, inbox, tasks, smart home, media, and custom integrations.
- **AI-native UX** where voice and chat are peers to clicks and taps, with context carried across sessions and devices.
- **Runs everywhere you need it**: full web app, native Linux shell, and Raspberry Pi kiosk for a dedicated wall display.
- **Privacy and ownership**: self-hostable core, explicit credentials, and clear boundaries between cloud AI and local data.

---

## High-Level Architecture

Jarvis OS is organized as a **pnpm monorepo**. Applications live in `apps/`; shared libraries and contracts live in `packages/`. Infrastructure and automation live in `docker/`, `scripts/`, and `.github/`.

```
jarvis-os/
├── apps/                 # Deployable applications (web, Linux shell, kiosk, API)
├── packages/             # Shared UI, types, SDK, config, and utilities
├── docs/                 # Architecture, ADRs, runbooks, and onboarding
├── prompts/              # Versioned AI system and tool prompts
├── scripts/              # Repo automation (setup, release, codegen)
├── docker/               # Compose stacks and deployment assets (future)
└── .github/              # CI/CD workflows and repository automation
```

**Planned runtime split (future phases):**

| Layer               | Role                                                           |
| ------------------- | -------------------------------------------------------------- |
| **Web client**      | Primary Mission Control UI (Vite + React)                      |
| **API / gateway**   | Auth, integrations, WebSocket hub (Fastify)                    |
| **Shared packages** | Design system, types, API client, AI tool schemas              |
| **Edge / kiosk**    | Chromium kiosk on Raspberry Pi, systemd-managed                |
| **Data**            | Supabase (Postgres, auth, realtime) + integration OAuth stores |

Cross-cutting concerns — environment config, logging, feature flags, and observability — will live in shared packages so every app stays thin and consistent.

---

## Planned Tech Stack

| Area                 | Technology                               |
| -------------------- | ---------------------------------------- |
| **Monorepo**         | pnpm workspaces, Turborepo               |
| **Language**         | TypeScript (strict)                      |
| **Web UI**           | React, Vite                              |
| **API**              | Fastify                                  |
| **Styling**          | TBD (design system in `packages/`)       |
| **Database / Auth**  | Supabase                                 |
| **AI**               | OpenAI API (+ extensible provider layer) |
| **Integrations**     | Google, Microsoft, Spotify (OAuth)       |
| **Containerization** | Docker Compose (planned)                 |
| **CI/CD**            | GitHub Actions                           |

Stack choices are intentional defaults; ADRs in `docs/` will record changes as the system evolves.

---

## Repository Layout

| Path        | Purpose                                               |
| ----------- | ----------------------------------------------------- |
| `apps/`     | End-user and operator-facing applications             |
| `packages/` | Reusable libraries consumed by apps                   |
| `docs/`     | Human-readable project documentation                  |
| `prompts/`  | Curated, versioned prompts for AI agents and features |
| `scripts/`  | Development and release automation                    |
| `docker/`   | Local and production container definitions (future)   |
| `.github/`  | Workflows, issue templates, and repo policies         |

Copy `.env.example` to `.env` at the repo root when applications are added. **Never commit secrets.**

---

## Roadmap

### Phase 0 — Foundation _(current)_

- [x] Monorepo directory structure
- [x] Workspace manifest (`pnpm-workspace.yaml`)
- [x] Environment variable template (`.env.example`)
- [x] Turborepo pipeline and root `package.json`
- [x] Shared TypeScript config package (`@jarvis/config`)
- [x] ESLint (flat config), Prettier, EditorConfig, VS Code settings
- [x] GitHub Actions CI (lint, typecheck, build)
- [x] Project documentation (`docs/` — vision, architecture, subsystems, agent guide)

### Phase 1 — Core Platform

- [ ] API gateway (Fastify) with health checks and structured logging
- [ ] Web Mission Control shell (Vite + React)
- [ ] Supabase schema, auth, and row-level security
- [ ] OpenAI integration layer and prompt registry (`prompts/`)

### Phase 2 — Integrations

- [ ] Google Calendar & Gmail OAuth flows
- [ ] Microsoft Graph (Outlook / Calendar)
- [ ] Spotify playback and queue control
- [ ] Unified notification and event bus

### Phase 3 — Multi-Surface

- [ ] Linux desktop wrapper (Tauri or Electron — TBD)
- [ ] Raspberry Pi kiosk image and auto-start
- [ ] Offline-tolerant caching and sync strategy

### Phase 4 — Intelligence

- [ ] Proactive daily briefing agent
- [ ] Natural-language command router
- [ ] User-tunable automation recipes

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 20 (22 recommended)
- **pnpm** ≥ 10 — enable via Corepack: `corepack enable && corepack prepare pnpm@10.33.3 --activate`

### Setup

```bash
git clone <repository-url>
cd jarvis-os
pnpm install
```

### Development commands

```bash
pnpm dev          # Start dev watchers (Turbo)
pnpm build        # Build all packages
pnpm lint         # Lint all packages
pnpm typecheck    # Type-check all packages
pnpm format       # Check formatting
pnpm format:write # Apply formatting
pnpm clean        # Remove build artifacts
```

Copy `.env.example` to `.env` when applications are added. See [`docs/README.md`](docs/README.md) for the full documentation index and [`docs/MONOREPO.md`](docs/MONOREPO.md) for monorepo tooling.

---

## Contributing

Contribution guidelines, coding standards, and PR expectations are documented in [`docs/coding-standards.md`](docs/coding-standards.md). See [`docs/README.md`](docs/README.md) for the complete documentation index.

---

## License

TBD.
