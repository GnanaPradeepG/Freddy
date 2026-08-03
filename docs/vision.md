# Vision

> **Jarvis OS** is an open-source, AI-powered ambient operating system for desks and smart displays.

This document defines _why_ the project exists and _what_ it must never compromise. Every design decision, feature, and line of code should trace back to these principles.

---

## One-Sentence Mission

Build an **AI-powered Ambient Operating System** that dynamically surfaces what matters — on your desk, wall display, and every device — intelligent, beautiful, and entirely under your control.

> **Jarvis OS is not a dashboard.** The interface is generated in real time by the [Workspace Engine](./layout-engine.md). The name **Mission Control** describes the _experience_ of ambient awareness — not a fixed layout of tiles.

---

## Ambient Operating System Philosophy

Jarvis OS is an **Ambient Operating System** — a personal computing layer where:

- **Nothing is permanently positioned** on screen
- **Context decides relevance** — morning, work, meeting, focus, travel, sleep, and unlimited custom contexts
- **The UI is generated, not designed** — assembled from widgets, priorities, device capabilities, and AI reasoning
- **AI influences attention** — it recommends what to show, hide, expand, or collapse; it never renders UI directly

Every frame of the interface is the output of the [Layout Engine stack](./layout-engine.md): Context Engine → Priority Engine → AI Layout Planner → Layout Engine → Workspace Engine → Renderer.

---

## Core Principles

### Open Source

Jarvis OS is developed in the open. The codebase, architecture, and plugin contracts are public and auditable. Users and contributors can inspect, fork, extend, and self-host without vendor lock-in.

### Local-First

User data, preferences, layout configurations, and plugin state live on infrastructure the user controls. Cloud services are optional accelerators — not requirements. The system must remain functional (with degraded intelligence) when offline or when cloud APIs are unavailable.

### Browser-First

The primary experience runs in a modern web browser. This maximizes reach (desktop, tablet, kiosk) and simplifies deployment. Native wrappers (Linux desktop, Raspberry Pi kiosk) are thin shells around the same web application — not separate codebases.

### Raspberry Pi Compatible

Jarvis OS must run on resource-constrained hardware for dedicated wall displays and desk kiosks. Performance budgets, asset sizes, and animation complexity must account for Pi-class devices from day one.

### AI-First

Artificial intelligence is not a chatbot sidebar — it is a core interaction layer. Natural language, proactive briefings, contextual suggestions, and agent-driven automations are peers to traditional UI controls. Every surface should assume an AI assistant is present.

### Plugin-Based

The core platform provides infrastructure; features ship as plugins. Users install only what they need. Third-party developers can extend Jarvis OS without modifying core source code.

### Beautiful, Apple-Inspired UI

The interface should feel premium, calm, and intentional — inspired by Apple's design language, visionOS spatial clarity, and Nothing OS minimalism. This is **not** a traditional admin dashboard. See [`ui-philosophy.md`](./ui-philosophy.md).

### Generated Interface

The UI is **generated dynamically** — not composed from a fixed dashboard template. Placement, visibility, and size are decided by the [Priority Engine](./layout-engine.md) and [Layout Engine](./layout-engine.md). See [`layout-engine.md`](./layout-engine.md).

---

## The Mission Control Experience

The central experience is **Mission Control** — an ambient, dynamically generated workspace that surfaces calendar, tasks, communications, media, and automations when context makes them relevant:

| Surface               | Purpose                                                |
| --------------------- | ------------------------------------------------------ |
| **Time & context**    | Clock, weather, location, day overview                 |
| **Schedule**          | Upcoming events, deadlines, reminders                  |
| **Communications**    | Priority messages, notifications (filtered, not noisy) |
| **Media**             | Now playing, quick controls                            |
| **Tasks & focus**     | Active tasks, focus mode, daily goals                  |
| **Smart environment** | Home/office device status (via integrations)           |
| **AI assistant**      | Voice and chat overlay, always reachable               |

**Nothing on screen is permanently positioned.** The [Workspace Engine](./layout-engine.md) decides what appears, how large it is, and where it lives — based on context, priority, user preferences, device profile, plugins, and AI recommendations.

Users influence their environment through **preferences, pins, and plugins** — not by designing a static dashboard. No two moments need look the same; no two installations need behave the same.

---

## User Sovereignty

Jarvis OS belongs to the user. The platform must support:

| Capability                 | Description                                                                                                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rename the assistant**   | Default name is "Jarvis" — users choose any name. The assistant responds to the configured name in voice and UI.                                                                                     |
| **Customize preferences**  | Pin/hide widgets, set quiet hours, choose density — overrides feed the Priority Engine (see [`layout-engine.md`](./layout-engine.md)). Manual layout edits are **overrides**, not the primary model. |
| **Install plugins**        | Enable/disable plugins, configure per-plugin settings, manage permissions.                                                                                                                           |
| **Choose AI providers**    | OpenAI, Anthropic, local models (Ollama), and others via a provider abstraction.                                                                                                                     |
| **Choose voice providers** | Text-to-speech and speech-to-text from multiple vendors or local engines.                                                                                                                            |
| **Control data residency** | Self-host the backend and database; cloud AI is opt-in per provider.                                                                                                                                 |

---

## Target Users

1. **Desk operators** — developers, creators, and knowledge workers who want a unified command center.
2. **Smart display owners** — people running a wall-mounted or desk-mounted screen (including Raspberry Pi kiosks).
3. **Home lab enthusiasts** — self-hosters who want an open, extensible ambient OS.
4. **Plugin developers** — contributors who extend Jarvis OS with integrations and widgets.

---

## What Jarvis OS Is Not

- **Not a CRM, ERP, or admin panel.** Avoid dense data tables, sidebar navigation hell, and enterprise SaaS aesthetics.
- **Not a closed ecosystem.** No mandatory cloud account. No single AI vendor lock-in.
- **Not a voice assistant clone.** Voice is one input modality among many — not the entire product.
- **Not a static dashboard.** No fixed rows, columns, or permanent widget positions. See [`layout-engine.md`](./layout-engine.md).
- **Not a smart home hub replacement.** It integrates with existing services; it does not replace Home Assistant, etc.

---

## Success Criteria

Jarvis OS v1.0 succeeds when a user can:

1. Self-host the platform on their own hardware.
2. Open Mission Control in a browser and see a **dynamically generated** ambient workspace — not a static dashboard.
3. Influence what appears through preferences and plugins; the [Workspace Engine](./layout-engine.md) adapts to context.
4. Talk to their named assistant using their chosen voice and AI provider.
5. Connect calendar, email, or media via built-in integrations.
6. Run the same ambient model on a Raspberry Pi kiosk with acceptable performance.

---

## Relationship to Other Documents

| Document                                 | Relationship                                                               |
| ---------------------------------------- | -------------------------------------------------------------------------- |
| [`layout-engine.md`](./layout-engine.md) | **Workspace, Context, Priority, and Layout Engines** — how UI is generated |
| [`architecture.md`](./architecture.md)   | How the vision is implemented technically                                  |
| [`ui-philosophy.md`](./ui-philosophy.md) | Visual and interaction design principles                                   |
| [`roadmap.md`](./roadmap.md)             | Milestones from MVP to v1.0                                                |
| [`plugin-system.md`](./plugin-system.md) | How extensibility delivers user sovereignty                                |

---

## Instructions for Future Cursor Agents

Before implementing any feature, verify it aligns with this vision. Ask:

1. Does this respect **local-first** and **user sovereignty**?
2. Does this work on **browser-first** and **Raspberry Pi** targets?
3. Does this use the **generated interface model** — no hardcoded layouts? (see [`layout-engine.md`](./layout-engine.md))
4. Does this feel like **Mission Control**, not an admin dashboard?
5. Is this extensible via **plugins** rather than hard-coded into core?

If the answer to any question is "no," reconsider the approach or propose an ADR (Architecture Decision Record) in `docs/`.
