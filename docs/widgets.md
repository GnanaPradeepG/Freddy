# Widgets

> The visual building blocks of Mission Control. Widgets are how information appears on the dashboard.

---

## Overview

A **widget** is a self-contained UI unit that displays a specific type of information on the Mission Control canvas. Widgets are rendered inside glass panels and positioned on a responsive grid.

```
┌─────────────────────────────────────────────────────────────┐
│                    MISSION CONTROL CANVAS                    │
│                                                             │
│  ┌─────────────┐  ┌─────────────────────┐  ┌────────────┐  │
│  │   Clock     │  │     Calendar        │  │  Weather   │  │
│  │  ┌───────┐  │  │  ┌───────────────┐  │  │ ┌──────┐  │  │
│  │  │  widget│  │  │  │    widget     │  │  │ │widget│  │  │
│  │  │  data  │  │  │  │    data       │  │  │ │ data │  │  │
│  │  └───────┘  │  │  └───────────────┘  │  │ └──────┘  │  │
│  │  [glass]    │  │  [glass panel]      │  │ [glass]   │  │
│  └─────────────┘  └─────────────────────┘  └────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

Widgets come from two sources:

1. **Core widgets** — shipped with Jarvis OS (clock, system status)
2. **Plugin widgets** — registered by installed plugins (calendar, weather, media)

---

## Widget Anatomy

Every widget consists of:

| Layer             | Responsibility                                                    |
| ----------------- | ----------------------------------------------------------------- |
| **Glass panel**   | Container with glassmorphism styling (provided by widget runtime) |
| **Header**        | Optional — icon + title (hideable per widget)                     |
| **Content**       | The widget-specific React component                               |
| **Configuration** | Per-instance settings (stored in database)                        |

Widget authors implement only the **content** layer. The runtime handles chrome, sizing, and glass styling.

---

## Widget Definition

### In Plugin Manifest

```json
{
  "widgets": [
    {
      "id": "calendar-upcoming",
      "name": "Upcoming Events",
      "description": "Shows next calendar events for today",
      "icon": "calendar",
      "defaultSize": { "w": 4, "h": 3 },
      "minSize": { "w": 2, "h": 2 },
      "maxSize": { "w": 6, "h": 4 },
      "component": "./widgets/CalendarWidget.js",
      "configSchema": "./widgets/calendar-config.schema.json",
      "refreshInterval": 300
    }
  ]
}
```

### Widget Metadata Fields

| Field             | Required | Description                                        |
| ----------------- | -------- | -------------------------------------------------- |
| `id`              | Yes      | Unique widget type identifier                      |
| `name`            | Yes      | Display name in widget picker                      |
| `description`     | Yes      | Short description                                  |
| `icon`            | No       | Icon identifier from design system                 |
| `defaultSize`     | Yes      | Default grid size `{ w, h }`                       |
| `minSize`         | Yes      | Minimum grid size                                  |
| `maxSize`         | Yes      | Maximum grid size                                  |
| `component`       | Yes      | Path to React component                            |
| `configSchema`    | No       | JSON Schema for widget instance settings           |
| `refreshInterval` | No       | Auto-refresh interval in seconds (0 = manual only) |

---

## Widget Instance

When a user adds a widget to their layout, a **widget instance** is created:

```typescript
interface WidgetInstance {
  id: string; // Unique instance ID (UUID)
  widgetTypeId: string; // References widget definition ID
  pluginId: string; // Owning plugin
  layoutId: string; // Parent layout/page
  position: { x: number; y: number; w: number; h: number };
  config: Record<string, unknown>; // Instance-specific settings
  visible: boolean;
  createdAt: string;
  updatedAt: string;
}
```

Users can have **multiple instances** of the same widget type (e.g., two clock widgets in different timezones).

---

## Widget Component Interface

Widget React components receive standardized props from the runtime:

```typescript
interface WidgetProps {
  /** Instance-specific configuration */
  config: Record<string, unknown>;

  /** Instance ID */
  instanceId: string;

  /** Current widget size in grid units */
  size: { w: number; h: number };

  /** Update instance configuration */
  onConfigChange: (config: Record<string, unknown>) => void;
}
```

### Example Widget Component

```tsx
import type { WidgetProps } from '@jarvis/types';

interface ClockConfig {
  timezone: string;
  format24h: boolean;
  showSeconds: boolean;
}

export function ClockWidget({ config, size }: WidgetProps) {
  const { timezone, format24h, showSeconds } = config as ClockConfig;

  // Widget renders its content — glass panel provided by runtime
  return <div data-widget="clock">{/* Clock display using design tokens */}</div>;
}
```

### Widget Component Rules

| Rule                    | Detail                                                         |
| ----------------------- | -------------------------------------------------------------- |
| **No glass styling**    | Runtime provides the glass panel — widget renders content only |
| **Responsive to size**  | Widget adapts layout based on `size.w` and `size.h`            |
| **No direct API calls** | Fetch data via hooks that call plugin API routes               |
| **Config via props**    | Read settings from `config` prop, update via `onConfigChange`  |
| **Loading states**      | Show skeleton content while data loads — never blank panels    |
| **Error states**        | Show graceful error message — never crash the dashboard        |

---

## Widget Runtime (Frontend)

The widget runtime in `apps/web` manages the lifecycle of all widget instances:

### Responsibilities

- Render widget grid layout (CSS Grid or react-grid-layout)
- Load widget components dynamically from registered plugins
- Wrap each widget in a glass panel (from `@jarvis/ui`)
- Pass standardized props to widget components
- Handle edit mode (drag, resize, configure, remove)
- Subscribe to WebSocket updates for widget data refresh
- Manage widget loading and error boundaries

### Data Flow

```
Plugin API route
  → Backend service fetches/processes data
  → Publishes widget.data.updated event
  → WebSocket hub pushes to client
  → Widget runtime receives update
  → Passes new data to widget component via hook
  → Widget re-renders
```

Alternatively, widgets can fetch their own data via TanStack Query hooks that call plugin API routes directly.

---

## Layout System

### Grid

Mission Control uses a **responsive grid**:

| Breakpoint          | Columns | Row height |
| ------------------- | ------- | ---------- |
| Desktop (≥ 1280px)  | 12      | 80px       |
| Tablet (768–1279px) | 8       | 80px       |
| Kiosk (≤ 767px)     | 4       | 72px       |

### Layout Definition

```typescript
interface Layout {
  id: string;
  userId: string;
  name: string; // e.g. "Default", "Focus Mode", "Morning"
  isDefault: boolean;
  grid: {
    columns: number;
    rowHeight: number;
  };
  widgets: WidgetInstance[];
  createdAt: string;
  updatedAt: string;
}
```

Users can create **multiple layouts** (scenes) and switch between them:

- Swipe on touch/kiosk
- Keyboard shortcut on desktop
- Auto-rotate on kiosk (configurable interval)

### Edit Mode

| Action               | Interaction                                 |
| -------------------- | ------------------------------------------- |
| **Add widget**       | Floating "+" button → widget picker overlay |
| **Move widget**      | Drag to new grid position                   |
| **Resize widget**    | Drag corner/edge handles                    |
| **Configure widget** | Tap gear icon → settings slide-over         |
| **Remove widget**    | Tap remove icon or drag to trash zone       |
| **Save layout**      | Auto-save on change (debounced 1s)          |
| **Exit edit mode**   | Tap "Done" or press Escape                  |

---

## Core Widgets (First-Party)

These ship with Jarvis OS (not requiring plugins):

| Widget            | ID                   | Default Size | Milestone |
| ----------------- | -------------------- | ------------ | --------- |
| **Clock**         | `core.clock`         | 2×2          | M1        |
| **System Status** | `core.system-status` | 2×1          | M2        |
| **AI Chat**       | `core.ai-chat`       | 4×4          | M3        |
| **Assistant Orb** | `core.assistant-orb` | 1×1          | M3        |

All other widgets come from plugins (calendar, weather, media, etc.).

---

## Widget Data Refresh

| Strategy           | When                                                         |
| ------------------ | ------------------------------------------------------------ |
| **WebSocket push** | Backend event triggers data change (preferred)               |
| **Polling**        | Widget declares `refreshInterval` in manifest                |
| **Manual**         | User taps refresh icon on widget                             |
| **On visibility**  | Widget refreshes when scrolled into view (kiosk page switch) |

Prefer WebSocket push over polling. Polling is a fallback for integrations without realtime capability.

---

## Widget Configuration UI

When a widget declares a `configSchema`, the runtime renders a configuration form:

```json
{
  "type": "object",
  "properties": {
    "timezone": {
      "type": "string",
      "title": "Timezone",
      "default": "America/New_York"
    },
    "format24h": {
      "type": "boolean",
      "title": "24-hour format",
      "default": false
    }
  }
}
```

Configuration forms use glass-styled inputs from `@jarvis/ui`. Changes save immediately via `onConfigChange`.

---

## Error & Loading States

| State               | Visual                                                     |
| ------------------- | ---------------------------------------------------------- |
| **Loading**         | Skeleton shimmer inside glass panel (matching widget size) |
| **Error**           | Muted error icon + message + retry button                  |
| **No data**         | Contextual empty state (e.g., "No events today")           |
| **Plugin disabled** | Widget grayed out with "Plugin disabled" message           |
| **Offline**         | Stale data with timestamp + offline indicator badge        |

Never show a broken or blank widget on the dashboard.

---

## Instructions for Future Cursor Agents

1. Widget components render **content only** — the runtime provides glass panels.
2. New widgets are registered via **plugin manifests**, not hard-coded in the web app (except core widgets).
3. Use `WidgetProps` from `@jarvis/types` — never create ad-hoc prop interfaces.
4. Widget data fetching uses hooks calling plugin API routes — never direct external API calls.
5. Test widgets at minimum and maximum declared sizes.
6. Test widgets on 1280×720 (Pi kiosk resolution).
7. Read [`plugin-system.md`](./plugin-system.md) for widget registration and [`ui-philosophy.md`](./ui-philosophy.md) for visual design.
