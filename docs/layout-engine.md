# Layout Engine

> **The interface is generated, not designed.** This document defines how Jarvis OS decides what appears on screen, where it appears, and how it moves.

Jarvis OS is **not a dashboard**. It is an **AI-powered Ambient Operating System** where the UI is assembled dynamically on every frame of relevance — driven by context, priority, device capabilities, user preferences, AI reasoning, and installed plugins.

**Nothing on screen is permanently positioned.**

---

## Architectural Position

The Layout Engine stack sits between data/services and the React renderer:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         INPUT SIGNALS                                    │
│  Time · Location · Calendar · Sensors · Voice · User Actions · Plugins  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼─────────────────────────────────────┐
│                        CONTEXT ENGINE                                    │
│              Determines active context(s) and confidence               │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼─────────────────────────────────────┐
│                        PRIORITY ENGINE                                   │
│         Scores widgets, actions, and surfaces for the moment             │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼─────────────────────────────────────┐
│                     AI LAYOUT PLANNER                                    │
│        Structured layout decisions — never React code                    │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼─────────────────────────────────────┐
│                        LAYOUT ENGINE                                     │
│     Spatial negotiation · device adaptation · animation planning         │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼─────────────────────────────────────┐
│                     WORKSPACE ENGINE                                     │
│              Orchestrates the full pipeline · emits WorkspaceFrame        │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼─────────────────────────────────────┐
│                     RENDERER (React / @jarvis/dashboard)                  │
│     Converts WorkspaceFrame → glass surfaces · motion · widget content   │
└─────────────────────────────────────────────────────────────────────────┘
```

| Engine                | Question it answers                                             |
| --------------------- | --------------------------------------------------------------- |
| **Context Engine**    | _What situation is the user in right now?_                      |
| **Priority Engine**   | _What matters most in this situation?_                          |
| **AI Layout Planner** | _What should change about visibility, size, and emphasis?_      |
| **Layout Engine**     | _Where does everything go on this device, in this orientation?_ |
| **Workspace Engine**  | _What is the complete generated interface for this moment?_     |

See also: [`vision.md`](./vision.md) · [`architecture.md`](./architecture.md) · [`widgets.md`](./widgets.md) · [`ai-system.md`](./ai-system.md) · [`plugin-system.md`](./plugin-system.md) · [`ui-philosophy.md`](./ui-philosophy.md)

---

## 1. Workspace Engine

### Purpose

The **Workspace Engine** is the orchestration layer for the entire ambient interface. There is **no fixed dashboard**, no default grid, and no permanent home screen layout.

Instead, the Workspace Engine produces a **`WorkspaceFrame`** — a complete, ephemeral description of what the UI should be _right now_.

### Inputs

The Workspace Engine aggregates six input domains on every evaluation cycle (and on significant events):

| Input                        | Source                         | Examples                                    |
| ---------------------------- | ------------------------------ | ------------------------------------------- |
| **Current Context**          | Context Engine                 | `work`, `meeting`, `focus`, `night`         |
| **Available Widgets**        | Plugin registry + core widgets | Calendar, weather, media, timers            |
| **AI Layout Recommendation** | AI Layout Planner              | Boost meeting widget; hide entertainment    |
| **User Preferences**         | PostgreSQL / local profile     | Minimal mode, pinned widgets, quiet hours   |
| **Device Information**       | Device Profile service         | Pi kiosk, phone portrait, ultrawide desktop |
| **Plugin Information**       | Plugin host                    | Enabled plugins, permissions, layout hints  |

### Output: WorkspaceFrame

A `WorkspaceFrame` is a structured, serializable snapshot — not JSX:

```typescript
// Illustrative contract — implement in @jarvis/shared or @jarvis/types
interface WorkspaceFrame {
  frameId: string;
  timestamp: string;
  context: ActiveContext;
  deviceProfile: DeviceProfileId;
  surfaces: SurfaceLayout[]; // Primary, secondary, overlay, ambient
  widgets: PlacedWidget[]; // Resolved positions and sizes
  animations: AnimationPlan; // Entry, exit, transition instructions
  assistant: AssistantPresence; // Orb state, overlay eligibility
  metadata: {
    generatedBy: 'workspace-engine';
    aiInfluence: number; // 0–1 confidence weight applied
    fallbackMode: boolean; // true when AI unavailable
  };
}
```

### Evaluation Triggers

The Workspace Engine re-evaluates when:

- Context changes (manual, inferred, or scheduled)
- A high-priority domain event arrives (`calendar.event.upcoming`, `notification.critical`)
- User preference or plugin configuration changes
- Device orientation or profile changes
- AI Layout Planner publishes new recommendations
- Refresh interval elapses for visible widgets (staggered, not simultaneous)

### Hard Rules

1. **No hardcoded layouts** in application code — only in test fixtures.
2. **Renderer is dumb** — it paints `WorkspaceFrame`; it does not decide placement.
3. **User override is sacred** — explicit user pins and locks override AI suggestions unless safety context (e.g., `emergency`) applies.
4. **Degrade gracefully** — without AI, Context + Priority + Preferences still produce a valid frame.

---

## 2. Context Engine

### Purpose

The **Context Engine** determines which **context(s)** are active and with what confidence. Context drives default widget relevance, animation tone, and priority baselines.

### Built-In Context Examples

| Context          | Typical signals                       | UI intent                               |
| ---------------- | ------------------------------------- | --------------------------------------- |
| **Morning**      | Time 05:00–10:00, wake sensor         | Briefing, weather, calendar             |
| **Work**         | Weekday hours, work calendar          | Schedule, comms, tasks                  |
| **Meeting**      | Calendar event starting ≤ 15 min      | Countdown, join link, mute distractions |
| **Focus**        | User enabled, DND active              | Minimal surfaces, timer, no media       |
| **Coding**       | IDE focus plugin, dev machine         | Git, CI, docs, minimal notifications    |
| **Travel**       | GPS motion, travel calendar           | Maps, flights, ETA widgets              |
| **Driving**      | CarPlay/Android Auto, motion          | Large touch targets, voice-first        |
| **Shopping**     | Location geofence, list plugin        | Lists, barcode, budget                  |
| **Gym**          | Location, health plugin               | Workout, heart rate, timer              |
| **Gaming**       | Fullscreen game detected              | Suppress non-critical widgets           |
| **Night**        | Time, low ambient light               | Dim palette, sleep, tomorrow preview    |
| **Emergency**    | User trigger, smoke/alert integration | Full-screen alerts, contacts            |
| **Presentation** | Screen share detected                 | Clock, notes only                       |
| **Movie**        | Media fullscreen                      | Now playing, lights, DND                |
| **Sleep**        | Schedule, bedside device              | Clock dim, no notifications             |

This list is **not exhaustive**. The architecture supports **unlimited custom contexts**.

### Context Sources

Contexts may be activated by any combination of:

| Source              | Mechanism                                                |
| ------------------- | -------------------------------------------------------- |
| **Time-based**      | Cron-like rules, sunrise/sunset, user schedules          |
| **Location-based**  | Geofences, Wi-Fi SSID, Bluetooth beacons                 |
| **Calendar-based**  | Event type, attendees, location field                    |
| **Sensor-based**    | Ambient light, motion, presence (with consent)           |
| **Voice-triggered** | "I'm focusing for an hour" → `focus` context             |
| **AI-inferred**     | LLM evaluates signals → proposes context with confidence |
| **Manual**          | User selects context or scene from UI/voice              |
| **Plugin-declared** | Plugin registers context rules via manifest              |

### Context Model

```typescript
interface ContextDefinition {
  id: string; // e.g. 'work', 'com.plugin.gym.session'
  name: string;
  priority: number; // Base priority when active
  sources: ContextSourceRule[];
  conflictsWith?: string[]; // Mutually exclusive contexts
  expiresAt?: string; // Auto-clear for voice/manual contexts
}

interface ActiveContext {
  primary: ContextDefinition;
  secondary: ContextDefinition[]; // Weighted blend allowed
  confidence: number; // 0–1
  activatedBy: string; // 'calendar', 'ai', 'user', 'plugin'
}
```

### Multi-Context Blending

When multiple contexts apply (e.g., `work` + `meeting`), the Context Engine produces a **blended profile** — not a winner-take-all switch. The Priority Engine receives all active contexts with weights.

---

## 3. Widget Definition

### Purpose

Widgets are **capabilities**, not rectangles. Every widget exposes rich **metadata** so the Layout Engine can negotiate space without hardcoded positions.

See [`widgets.md`](./widgets.md) for runtime and plugin registration. This section defines the **Layout Engine contract** — the superset of metadata required for dynamic placement.

### Required Metadata Fields

| Field                  | Type              | Description                                                |
| ---------------------- | ----------------- | ---------------------------------------------------------- |
| `id`                   | string            | Unique widget type identifier                              |
| `title`                | string            | Human-readable name                                        |
| `description`          | string            | Short explanation for picker and AI                        |
| `priorityScore`        | number            | Base relevance (0–100), modified by Priority Engine        |
| `minimumSize`          | Size2D            | Smallest renderable footprint                              |
| `preferredSize`        | Size2D            | Ideal footprint for current device class                   |
| `maximumSize`          | Size2D            | Largest allowed footprint                                  |
| `supportedDevices`     | DeviceProfileId[] | Where this widget may appear                               |
| `supportedContexts`    | string[]          | Context IDs where widget is eligible (empty = all)         |
| `refreshInterval`      | number            | Seconds between data refresh (0 = event-driven only)       |
| `canCollapse`          | boolean           | May shrink to summary/ icon state                          |
| `canFloat`             | boolean           | May appear as overlay/detached surface                     |
| `canHide`              | boolean           | May be fully hidden by engine                              |
| `canResize`            | boolean           | May respond to priority-driven resize                      |
| `permissions`          | string[]          | Required plugin/system permissions                         |
| `requiredIntegrations` | string[]          | OAuth integrations that must be connected                  |
| `animationPriority`    | number            | Motion budget priority (lower = animates first under load) |
| `resourceUsage`        | ResourceProfile   | CPU, memory, network weight for device throttling          |

### ResourceProfile (illustrative)

```typescript
interface ResourceProfile {
  cpu: 'low' | 'medium' | 'high';
  memory: 'low' | 'medium' | 'high';
  network: 'none' | 'low' | 'high';
  gpu: 'none' | 'blur' | 'particles'; // Pi may disable blur-heavy widgets
}
```

### Renderer Contract

> **The renderer must NEVER hardcode widget positions.**

Widgets receive **placement instructions** from `PlacedWidget` inside `WorkspaceFrame`:

```typescript
interface PlacedWidget {
  instanceId: string;
  widgetTypeId: string;
  bounds: Bounds; // Normalized or absolute — engine decides
  zIndex: number;
  visibility: 'visible' | 'collapsed' | 'hidden';
  emphasis: 'normal' | 'highlight' | 'critical';
  transition: TransitionSpec;
  config: Record<string, unknown>;
}
```

Widget React components render **content only** inside engine-assigned bounds. See [`ui-philosophy.md`](./ui-philosophy.md) for glass chrome rules.

---

## 4. Priority Engine

### Purpose

The **Priority Engine** computes a **final priority score** for every eligible widget, action, and ambient surface. Score drives visibility, size, placement tier, animation budget, and refresh frequency.

### Scoring Inputs

| Factor                     | Weight (illustrative) | Notes                                    |
| -------------------------- | --------------------- | ---------------------------------------- |
| **Current context**        | High                  | Widget `supportedContexts` match         |
| **Time of day**            | Medium                | Morning briefing vs night dim            |
| **Upcoming meetings**      | High                  | Boost calendar within 15–30 min          |
| **Travel**                 | High                  | Maps, flights when `travel` active       |
| **Weather**                | Medium–High           | Severe weather boosts; clear sky reduces |
| **AI recommendations**     | Medium                | From AI Layout Planner                   |
| **User interactions**      | High                  | Recent taps, pins, dismissals            |
| **Historical usage**       | Medium                | Frequent widgets gain baseline boost     |
| **Plugin recommendations** | Low–Medium            | Plugin `layoutHints` in manifest         |
| **Battery level**          | Medium                | Low battery suppresses heavy widgets     |
| **Internet availability**  | Medium                | Offline favors cached/local widgets      |

### Score → Behavior Mapping

| Score range | Visibility           | Size             | Placement              | Animation   | Refresh                  |
| ----------- | -------------------- | ---------------- | ---------------------- | ----------- | ------------------------ |
| **90–100**  | Required visible     | Maximum allowed  | Primary focal area     | Full motion | Real-time / min interval |
| **70–89**   | Visible              | Preferred        | Primary or secondary   | Standard    | Normal interval          |
| **40–69**   | Visible or collapsed | Reduced          | Secondary / peripheral | Reduced     | Stretched interval       |
| **10–39**   | Collapsed or hidden  | Minimum if shown | Edge / float           | Minimal     | On context change        |
| **0–9**     | Hidden               | —                | Not rendered           | None        | Paused                   |

### User Overrides

| Override           | Effect                                 |
| ------------------ | -------------------------------------- |
| **Pinned widget**  | Floor score at 85 unless `emergency`   |
| **Hidden by user** | Ceiling score at 5 until user unpins   |
| **Quiet hours**    | Suppress non-critical scores globally  |
| **Focus mode**     | Only focus-eligible widgets score > 50 |

### Output

The Priority Engine emits a **`PriorityMap`**: `{ widgetTypeId → PriorityResult }` consumed by the Layout Engine and AI Layout Planner.

---

## 5. Layout Engine

### Purpose

The **Layout Engine** converts priority scores and device constraints into **spatial layout** — without fixed rows, columns, or dashboard grids.

### Design Principles

| Principle             | Rule                                                                 |
| --------------------- | -------------------------------------------------------------------- |
| **No fixed grid**     | Placement uses constraint-based negotiation, not 12-column templates |
| **Negotiation**       | Widgets compete for space by priority; engine mediates               |
| **Fluid geometry**    | Bounds may be rectangular, circular (HUD), or freeform zones         |
| **Orientation-aware** | Portrait, landscape, and square layouts are different solutions      |
| **Reversible**        | Every layout change has a planned exit animation                     |

### Supported Form Factors

| Profile                        | Constraints                                          |
| ------------------------------ | ---------------------------------------------------- |
| **Portrait phone**             | Single focal column, float overlays                  |
| **Landscape phone**            | Split focal + peripheral                             |
| **Tablet**                     | Dual-pane or tri-zone                                |
| **Desktop**                    | Multi-zone with peripheral ambient band              |
| **Ultrawide**                  | Extended ambient canvas; avoid horizontal stretching |
| **Vertical monitor**           | Top-down priority stack                              |
| **Television / smart display** | Large type, 10-foot UI, minimal density              |
| **Raspberry Pi kiosk**         | Reduced blur, capped widget count, simplified motion |
| **Future XR**                  | Spatial zones; engine extensible via DeviceProfile   |

### Layout Algorithm (conceptual phases)

1. **Filter** — Remove widgets below visibility threshold or unsupported on device.
2. **Allocate tiers** — Assign primary, secondary, tertiary, ambient zones from DeviceProfile.
3. **Pack** — Place highest-priority widgets in focal tier; collapse/hide lower tiers.
4. **Resolve conflicts** — When bounds overlap, lower priority yields (collapse → hide).
5. **Plan motion** — Diff against previous frame; assign transitions.
6. **Emit** — Produce `SurfaceLayout[]` and `PlacedWidget[]` for WorkspaceFrame.

### Surfaces

| Surface       | Role                                            |
| ------------- | ----------------------------------------------- |
| **Primary**   | Main focal content — 1–3 widgets                |
| **Secondary** | Supporting information — peripheral             |
| **Ambient**   | Glanceable strip, background data, low emphasis |
| **Overlay**   | Assistant, alerts, temporary modals             |
| **Float**     | Detached widgets (`canFloat: true`)             |

---

## 6. AI Layout Planner

### Purpose

The AI Layout Planner provides **structured layout decisions** — never UI code, never React components, never direct DOM manipulation.

AI **influences** layout; the Layout Engine **executes** layout.

### Separation of Concerns

```
┌──────────────┐         ┌─────────────────────┐         ┌──────────────┐
│  AI Router   │────────▶│  AI Layout Planner  │────────▶│ Layout Engine│
│  (LLM)       │         │  (structured output)│         │ (deterministic)│
└──────────────┘         └─────────────────────┘         └──────────────┘
        │                           │
        │                           ▼
        │                  LayoutDecision JSON
        │                           │
        ▼                           ▼
   Natural language            Validated schema
   reasoning (internal)        Applied only if valid
```

### LayoutDecision Schema (conceptual)

```typescript
interface LayoutDecision {
  decisionId: string;
  timestamp: string;
  contextId: string;
  confidence: number;
  actions: LayoutAction[];
  rationale?: string; // For debug / user transparency (optional)
}

type LayoutAction =
  | { type: 'boost_priority'; widgetId: string; delta: number }
  | { type: 'reduce_priority'; widgetId: string; delta: number }
  | { type: 'hide'; widgetId: string }
  | { type: 'show'; widgetId: string }
  | { type: 'expand'; widgetId: string; targetSize?: Size2D }
  | { type: 'collapse'; widgetId: string }
  | { type: 'emphasize'; widgetId: string; level: 'highlight' | 'critical' }
  | { type: 'set_surface'; widgetId: string; surface: SurfaceId }
  | { type: 'suggest_context'; contextId: string; confidence: number };
```

### Example Decisions (natural language → structured)

| Situation              | AI decision (structured)                                                       |
| ---------------------- | ------------------------------------------------------------------------------ |
| Meeting in 8 minutes   | `boost_priority(calendar)`, `collapse(media)`, `emphasize(calendar, critical)` |
| User said "focus mode" | `hide(all except focus)`, `boost_priority(timer)`                              |
| Rainstorm alert        | `expand(weather)`, `boost_priority(weather, +40)`                              |
| Movie playing          | `hide(calendar, comms)`, `expand(media)`                                       |

### Validation Rules

1. Actions reference **registered widget IDs only**.
2. Deltas clamped to Priority Engine bounds (±30 per cycle default).
3. `hide` cannot override user-pinned widgets.
4. Invalid JSON → discarded; engine uses Priority Map alone.
5. AI never receives raw screen pixels — only metadata and context summaries.

Prompts for the AI Layout Planner live in `prompts/layout/` (versioned). See [`ai-system.md`](./ai-system.md).

---

## 7. Animation System

### Purpose

Animations **communicate state** — context transitions, priority shifts, widget arrival and departure. Motion is functional, not decorative.

Align with [`ui-philosophy.md`](./ui-philosophy.md): Apple-quality, glassmorphism, liquid transitions, restrained on Pi.

### AnimationPlan (in WorkspaceFrame)

```typescript
interface AnimationPlan {
  contextTransition?: ContextTransition; // Cross-fade, morph, or spatial shift
  widgets: WidgetTransition[]; // Per-widget enter/update/exit
  global: {
    durationMs: number;
    easing: EasingCurve; // Default: ease-out cubic
    reducedMotion: boolean; // From prefers-reduced-motion or device profile
  };
}
```

### Context Transitions

When context changes (`work` → `meeting`):

- Background atmosphere shifts (color temperature, subtle gradient)
- Non-relevant widgets **exit** with fade + slight downward drift
- New focal widgets **enter** with scale-in + glass bloom
- Duration: 300–500ms desktop; 200–300ms Pi

### Physics-Based Movement

Widget repositioning uses **spring physics** (stiffness/damping tuned per device):

- High-priority promotion: subtle scale-up + forward z-translate
- Demotion: shrink + fade toward peripheral zone
- Collision resolution: lower priority widget yields with elastic slide

### Motion Budget

Device profiles cap simultaneous animations:

| Device       | Max concurrent widget animations |
| ------------ | -------------------------------- |
| Desktop      | 8                                |
| Tablet       | 5                                |
| Raspberry Pi | 2                                |
| Phone        | 3                                |

`animationPriority` on widget metadata determines who animates first when budget is exceeded.

### Hard Limits

- No infinite loops except assistant listening pulse
- No parallax on Pi
- Respect `prefers-reduced-motion` — cross-fade only, no springs
- Emergency context: instant placement, no entrance delay

---

## 8. Device Profiles

### Purpose

The **Device Profile** system adapts the Workspace Engine output to hardware realities — screen size, input method, performance, viewing distance.

### Profile Catalog

| Profile ID         | Characteristics                 | Engine adaptations                               |
| ------------------ | ------------------------------- | ------------------------------------------------ |
| `phone`            | Small touch, portrait/landscape | Max 4 widgets; float overlays                    |
| `tablet`           | Medium touch                    | Max 8 widgets; dual-zone                         |
| `desktop`          | Mouse + keyboard, large display | Full negotiation; ambient band                   |
| `vertical-display` | Portrait monitor                | Vertical priority stack                          |
| `smart-display`    | Wall-mounted, touch optional    | Glance-first; large typography                   |
| `raspberry-pi`     | Low CPU/GPU, kiosk              | Cap widgets; disable heavy blur; stretch refresh |
| `smart-mirror`     | Touch + reflection UX           | High contrast; minimal density                   |
| `television`       | 10-foot UI, D-pad/remote        | Focus grid; huge targets                         |
| `xr-headset`       | Spatial (future)                | Zone-based placement in 3D canvas                |

### DeviceProfile Schema

```typescript
interface DeviceProfile {
  id: DeviceProfileId;
  maxVisibleWidgets: number;
  allowBlur: boolean;
  allowParticles: boolean;
  defaultDensity: 'compact' | 'comfortable' | 'spacious';
  inputMode: 'touch' | 'pointer' | 'remote' | 'voice' | 'mixed';
  viewingDistance: 'near' | 'medium' | 'far';
  layoutZones: LayoutZoneDefinition[];
}
```

Detection combines user agent, screen metrics, explicit user setting, and deployment config (e.g., Pi kiosk flag).

---

## 9. Plugin System Integration

Plugins extend the ambient platform — they **never modify core engine code directly**.

### Plugin Capabilities (Layout-Relevant)

| Capability               | Mechanism                                        |
| ------------------------ | ------------------------------------------------ |
| **Register widgets**     | Manifest metadata (Section 3 fields)             |
| **Create contexts**      | `contexts[]` in plugin manifest                  |
| **Add actions**          | Voice commands, AI tools, quick actions          |
| **Add integrations**     | OAuth connectors feeding widget data             |
| **Provide layout hints** | `layoutHints` object — soft priority nudges      |
| **Add AI tools**         | Tools AI Layout Planner may invoke for decisions |

### Layout Hints (plugin manifest)

```json
{
  "layoutHints": {
    "boostInContexts": ["work", "coding"],
    "suppressInContexts": ["sleep", "movie"],
    "preferredSurface": "secondary",
    "suggestedRefreshInterval": 120
  }
}
```

Hints are **recommendations** — Priority Engine may ignore them. Plugins cannot force placement.

### Engine Isolation

| Allowed                      | Forbidden                                |
| ---------------------------- | ---------------------------------------- |
| Register metadata via SDK    | Patch Workspace Engine                   |
| Publish domain events        | Hardcode coordinates in widget component |
| Provide layout hints         | Bypass permission model                  |
| Subscribe to context changes | Inject React into renderer root          |

See [`plugin-system.md`](./plugin-system.md) for manifests and permissions.

---

## 10. Future Vision

### Ambient Computing Platform

Jarvis OS evolves into an **Ambient Computing Platform** — an operating layer where:

- **Information finds you** when relevant, and recedes when not
- **Context is continuous** — not a mode you manually switch (though you can)
- **AI is ambient** — reasoning about attention, not waiting in a chat box
- **Devices share a workspace model** — phone, desk display, and wall unit express the same context differently
- **Plugins enrich the environment** — without fragmenting the experience

### What Success Looks Like

| Today (evolution path)          | Future state                           |
| ------------------------------- | -------------------------------------- |
| Static shell (M1)               | Fully generated WorkspaceFrames        |
| Manual scenes                   | AI + context-driven automatic scenes   |
| Fixed widget grid (legacy docs) | Constraint-based negotiation           |
| Chat sidebar AI                 | AI Layout Planner + voice as peers     |
| Single display                  | Multi-display coordinated ambient mesh |

### Non-Goals

- Jarvis OS will **not** become a general-purpose window manager replacing macOS/Linux shells in v1.
- Jarvis OS will **not** generate arbitrary third-party app UIs — only registered widgets and surfaces.
- AI will **not** render HTML or JSX — structured decisions only.

---

## Implementation Roadmap (Documentation Cross-Reference)

| Phase                     | Milestone | Deliverable                                                 |
| ------------------------- | --------- | ----------------------------------------------------------- |
| **Schema**                | M2        | Context, Priority, WorkspaceFrame types in `@jarvis/shared` |
| **Context Engine**        | M2–M3     | Time + calendar contexts; manual override                   |
| **Priority Engine**       | M3–M4     | Rule-based scoring; user pins                               |
| **Layout Engine v1**      | M4        | Constraint layout; device profiles                          |
| **AI Layout Planner**     | M4–M5     | Structured LLM decisions                                    |
| **Animation System**      | M5–M6     | Context transitions; Pi motion budget                       |
| **Full Workspace Engine** | M6–M7     | End-to-end generated UI                                     |

See [`roadmap.md`](./roadmap.md) for milestone details.

---

## Instructions for Future Cursor Agents

Before implementing any UI, layout, or widget work:

1. Read this document — **the Layout Engine is the source of truth for what appears on screen**.
2. **Never hardcode widget positions** in React components or CSS grid templates intended as production layout.
3. **Never let AI output JSX or CSS** — only validated `LayoutDecision` JSON.
4. Widget metadata must include all fields from Section 3 (extend [`widgets.md`](./widgets.md) when implementing).
5. The **Priority Engine decides visibility and size**; the **Layout Engine decides placement**.
6. The **renderer converts `WorkspaceFrame` to UI** — it does not participate in negotiation.
7. When legacy docs mention "drag-and-drop grid" or "fixed dashboard," treat those as **user override UX** layered on top of the engine — not as the primary architecture.
8. Propose ADRs for changes to scoring weights, layout algorithms, or AI decision schemas.

**If you are about to place a widget at a fixed coordinate — stop. Wire metadata and let the engine decide.**
