# Jarvis OS Documentation

> **This directory is the single source of truth for the Jarvis OS project.** Every AI agent (Cursor Agent) and human contributor must read and follow these documents before making changes.

---

## For AI Agents (Cursor)

Jarvis OS is developed **almost entirely by AI agents**. These documents exist so every agent session starts with full context — regardless of which agent, model, or session is running.

### Mandatory Reading Order

Before writing any code or making any architectural change, read these documents **in this order**:

| #   | Document                                       | Why                                                                |
| --- | ---------------------------------------------- | ------------------------------------------------------------------ |
| 1   | [`vision.md`](./vision.md)                     | Understand project goals, constraints, and what Jarvis OS is/isn't |
| 2   | [`architecture.md`](./architecture.md)         | Understand system structure, layers, and where code belongs        |
| 3   | [`layout-engine.md`](./layout-engine.md)       | **How UI is generated** — Workspace, Context, Priority, Layout     |
| 4   | [`coding-standards.md`](./coding-standards.md) | Follow naming, folder, component, and commit conventions           |

### Task-Specific Reading

After the mandatory docs, read the document relevant to your task:

| If your task involves…                    | Read                                                                                |
| ----------------------------------------- | ----------------------------------------------------------------------------------- |
| UI components, styling, motion            | [`ui-philosophy.md`](./ui-philosophy.md) + [`layout-engine.md`](./layout-engine.md) |
| Workspace, context, priority, layout      | [`layout-engine.md`](./layout-engine.md) **(required)**                             |
| Plugins or extensibility                  | [`plugin-system.md`](./plugin-system.md)                                            |
| AI assistant, chat, LLM providers         | [`ai-system.md`](./ai-system.md) + [`layout-engine.md`](./layout-engine.md) §6      |
| Voice, speech, TTS/STT                    | [`voice-system.md`](./voice-system.md)                                              |
| Dashboard widgets                         | [`widgets.md`](./widgets.md) + [`layout-engine.md`](./layout-engine.md) §3          |
| External services (Google, Spotify, etc.) | [`integrations.md`](./integrations.md)                                              |
| Milestones, release planning              | [`roadmap.md`](./roadmap.md)                                                        |
| Monorepo tooling (pnpm, Turbo, CI)        | [`MONOREPO.md`](./MONOREPO.md)                                                      |

### Core Architectural Truths (Layout Engine)

Every agent working on Jarvis OS **must internalize**:

| Truth                                        | Implication                                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **Jarvis OS is not a dashboard**             | There is no fixed home screen grid or permanent widget positions                           |
| **The interface is generated dynamically**   | The [Workspace Engine](./layout-engine.md) emits `WorkspaceFrame` on every relevant change |
| **The Layout Engine is the source of truth** | Renderer paints frames — it does not decide placement                                      |
| **The Priority Engine decides what appears** | Visibility, size, and refresh rate come from scoring — not designer intent                 |
| **AI influences layout — never UI code**     | AI Layout Planner returns structured JSON only; no React, JSX, or CSS                      |
| **No hardcoded layouts**                     | Production code must not fix widget coordinates or dashboard grids                         |

---

### Agent Workflow Checklist

```
□ 1. Read vision.md
□ 2. Read architecture.md
□ 3. Read layout-engine.md
□ 4. Read coding-standards.md
□ 5. Read task-specific doc(s)
□ 6. Check roadmap.md — confirm work belongs to current milestone
□ 7. Implement following all conventions — no hardcoded layouts
□ 8. Run: pnpm lint && pnpm typecheck && pnpm format
□ 9. Update docs if behavior or architecture changed
□ 10. Commit with conventional commit message
```

### Hard Rules

These rules apply to **every agent session** without exception:

- **Never** implement features that violate [`vision.md`](./vision.md) principles
- **Never** create code without reading the mandatory docs first
- **Never** put business logic in React components or route handlers
- **Never** call external APIs from the frontend
- **Never** hard-code AI prompts — use the `prompts/` directory
- **Never** hard-code integrations — use the plugin system
- **Never** hardcode widget positions, dashboard grids, or fixed layouts — see [`layout-engine.md`](./layout-engine.md)
- **Never** let AI generate React components or CSS for layout
- **Never** skip lint/typecheck before committing
- **Always** update documentation when changing architecture or behavior
- **Always** follow naming conventions in [`coding-standards.md`](./coding-standards.md)

---

## Document Index

### Core Documents

| Document                                       | Purpose                                                                  |
| ---------------------------------------------- | ------------------------------------------------------------------------ |
| [`vision.md`](./vision.md)                     | Project mission, principles, and success criteria                        |
| [`layout-engine.md`](./layout-engine.md)       | **Workspace, Context, Priority, Layout Engines** — dynamic UI generation |
| [`architecture.md`](./architecture.md)         | System design, layers, data flow, and tech stack                         |
| [`roadmap.md`](./roadmap.md)                   | Milestones from MVP (M1) to v1.0 (M7)                                    |
| [`coding-standards.md`](./coding-standards.md) | Code conventions, naming, and agent instructions                         |

### Subsystem Documents

| Document                                 | Purpose                                                |
| ---------------------------------------- | ------------------------------------------------------ |
| [`ui-philosophy.md`](./ui-philosophy.md) | Visual design principles and interaction patterns      |
| [`plugin-system.md`](./plugin-system.md) | Plugin architecture, manifests, and permissions        |
| [`ai-system.md`](./ai-system.md)         | AI provider abstraction, prompts, and tool calling     |
| [`voice-system.md`](./voice-system.md)   | Voice provider abstraction, STT/TTS, and state machine |
| [`widgets.md`](./widgets.md)             | Widget framework, layout system, and runtime           |
| [`integrations.md`](./integrations.md)   | External service connections and OAuth flows           |

### Tooling Documents

| Document                       | Purpose                                      |
| ------------------------------ | -------------------------------------------- |
| [`MONOREPO.md`](./MONOREPO.md) | pnpm workspace, Turborepo, CI, and dev setup |

---

## Document Maintenance

### When to Update Docs

| Trigger                    | Action                                                                |
| -------------------------- | --------------------------------------------------------------------- |
| New architectural decision | Add ADR in `docs/adr/`, update [`architecture.md`](./architecture.md) |
| New subsystem or module    | Create or update the relevant subsystem doc                           |
| Milestone completed        | Update checkboxes in [`roadmap.md`](./roadmap.md)                     |
| New coding pattern adopted | Update [`coding-standards.md`](./coding-standards.md)                 |
| UI design decision         | Update [`ui-philosophy.md`](./ui-philosophy.md)                       |
| New integration planned    | Update [`integrations.md`](./integrations.md)                         |
| Vision or scope change     | Update [`vision.md`](./vision.md) — requires explicit approval        |

### Documentation Rules

1. **Docs lead code** — when planning a feature, update the doc first (or in the same PR).
2. **No stale docs** — if a doc contradicts the codebase, the doc is authoritative until updated.
3. **One source of truth** — do not duplicate information across docs; cross-reference instead.
4. **Write for agents** — docs should be precise and unambiguous; agents parse them literally.
5. **ADR for big decisions** — Architecture Decision Records live in `docs/adr/NNN-title.md`.

---

## Architecture Decision Records (ADRs)

Significant decisions are recorded as ADRs:

```
docs/adr/
  001-monorepo-tooling.md
  003-first-applications.md
  004-ambient-os-layout-engine.md
```

ADR format:

```markdown
# ADR-NNN: Title

## Status

Accepted | Proposed | Deprecated

## Context

Why this decision is needed.

## Decision

What we decided.

## Consequences

What follows from this decision.
```

---

## For Human Contributors

Human contributors follow the same documentation workflow as AI agents:

1. Read the mandatory docs before your first contribution (including [`layout-engine.md`](./layout-engine.md))
2. Follow [`coding-standards.md`](./coding-standards.md) conventions
3. Check [`roadmap.md`](./roadmap.md) to see what's in scope
4. Update docs alongside code changes
5. Use conventional commit messages

Contribution guidelines will be formalized in `docs/CONTRIBUTING.md` (planned for M7).

---

## Quick Reference

```
Jarvis OS = Ambient OS · AI-first · Local-first · Browser-first · Plugin-based · Open source

Stack       = React + Vite · Fastify · PostgreSQL · TypeScript · pnpm · Turborepo
Workspace   = Context Engine → Priority Engine → AI Layout Planner → Layout Engine → Renderer
UI          = Generated · Glassmorphism · Ambient · NOT a static dashboard
Layout      = No hardcoded positions · WorkspaceFrame is source of truth
AI          = Multi-provider · Structured layout decisions only · Never generates UI code
Voice       = Multi-provider STT/TTS · State machine · Visual feedback
Plugins     = Manifest-based · Widgets · Contexts · Layout hints
Widgets     = Metadata-rich · Plugin-provided · Placed by Layout Engine
Integrations = OAuth2 · Plugin-based · Domain events
```
