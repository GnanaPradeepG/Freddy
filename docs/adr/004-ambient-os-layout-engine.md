# ADR-004: Ambient Operating System and Layout Engine

## Status

Accepted

## Context

Jarvis OS documentation initially described a **Mission Control dashboard** with customizable widget grids, drag-and-drop layout editing, and fixed responsive columns. The product direction has evolved:

- Jarvis OS is an **AI-powered Ambient Operating System**, not a dashboard
- **Nothing on screen is permanently positioned**
- The interface is **generated dynamically** from context, priority, device profile, user preferences, plugins, and AI reasoning
- AI must **influence layout through structured decisions** — never by generating React components

Early code (M1 shell) displays a centered static title. That is a **temporary scaffold**, not the architectural target.

## Decision

1. Adopt the **Workspace Engine** stack as the authoritative UI model (documented in [`layout-engine.md`](../layout-engine.md)):
   - Context Engine → Priority Engine → AI Layout Planner → Layout Engine → Workspace Engine → Renderer

2. **Extend** existing docs (`vision.md`, `architecture.md`, `roadmap.md`, `README.md`) — do not discard prior principles (local-first, plugin-based, glass UI, etc.).

3. Supersede the **fixed grid / layouts table** model with:
   - `user_preferences` (pins, hides, overrides)
   - `context_state` (active contexts)
   - Generated `WorkspaceFrame` (ephemeral; optionally cached)

4. Deprecate **drag-and-drop dashboard editing** as the primary layout model. User overrides (pin/hide/context) feed the Priority Engine; optional manual adjustments are overrides, not the source of truth.

5. Require **`layout-engine.md` in mandatory agent reading order** alongside `vision.md` and `architecture.md`.

## Consequences

- All future UI implementation must render `WorkspaceFrame` — no production hardcoded widget positions
- [`widgets.md`](../widgets.md) grid examples remain as **legacy reference** until updated in a follow-up docs PR; [`layout-engine.md`](../layout-engine.md) Section 3 is authoritative for placement metadata
- Roadmap gains M2b (Priority Engine), M4b (AI Layout Planner), and expanded M4/M6 deliverables
- M1 static shell is explicitly marked transitional in [`roadmap.md`](../roadmap.md)
- New package `@jarvis/workspace` planned for engine implementation

## References

- [`layout-engine.md`](../layout-engine.md)
- [`vision.md`](../vision.md) — Ambient OS philosophy section
- [`architecture.md`](../architecture.md) — Workspace & Layout Engine section
