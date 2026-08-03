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

| Layer | Role |
|-------|------|
| **Web client** | Primary Mission Control UI (Vite + React) |
| **API / gateway** | Auth, integrations, WebSocket hub (Fastify) |
| **Shared packages** | Design system, types, API client, AI tool schemas |
| **Edge / kiosk** | Chromium kiosk on Raspberry Pi, systemd-managed |
| **Data** | Supabase (Postgres, auth, realtime) + integration OAuth stores |

Cross-cutting concerns — environment config, logging, feature flags, and observability — will live in shared packages so every app stays thin and consistent.

---

## Planned Tech Stack

| Area | Technology |
|------|------------|
| **Monorepo** | pnpm workspaces, Turborepo (planned) |
| **Language** | TypeScript (strict) |
| **Web UI** | React, Vite |
| **API** | Fastify |
| **Styling** | TBD (design system in `packages/`) |
| **Database / Auth** | Supabase |
| **AI** | OpenAI API (+ extensible provider layer) |
| **Integrations** | Google, Microsoft, Spotify (OAuth) |
| **Containerization** | Docker Compose (planned) |
| **CI/CD** | GitHub Actions |

Stack choices are intentional defaults; ADRs in `docs/` will record changes as the system evolves.

---

## Repository Layout

| Path | Purpose |
|------|---------|
| `apps/` | End-user and operator-facing applications |
| `packages/` | Reusable libraries consumed by apps |
| `docs/` | Human-readable project documentation |
| `prompts/` | Curated, versioned prompts for AI agents and features |
| `scripts/` | Development and release automation |
| `docker/` | Local and production container definitions (future) |
| `.github/` | Workflows, issue templates, and repo policies |

Copy `.env.example` to `.env` at the repo root when applications are added. **Never commit secrets.**

---

## Roadmap

### Phase 0 — Foundation *(current)*

- [x] Monorepo directory structure
- [x] Workspace manifest (`pnpm-workspace.yaml`)
- [x] Environment variable template (`.env.example`)
- [ ] Turborepo pipeline and root `package.json`
- [ ] Shared TypeScript and ESLint config packages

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

This repository is in **scaffold-only** mode: structure and documentation are in place; applications and dependencies are not yet initialized.

When Phase 0 continues:

1. Install [pnpm](https://pnpm.io/) (version pinned in future root `package.json`).
2. Copy environment template: `cp .env.example .env` and fill in values.
3. Follow setup instructions in `docs/` (to be added).

---

## Contributing

Contribution guidelines, coding standards, and PR expectations will be documented in `docs/CONTRIBUTING.md` as the codebase grows.

---

## License

TBD.
