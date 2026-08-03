# UI Philosophy

> Visual and interaction design principles for Jarvis OS. This document ensures every screen feels like Mission Control — not enterprise software.

---

## Design Intent

Jarvis OS should feel like **the interface of a calm, intelligent presence** on your desk or wall. It is ambient, beautiful, and unobtrusive. Information is always available but never shouts.

**Design for glanceability.** A user walking past their smart display should absorb the day's essentials in two seconds. A user sitting at their desk should feel supported, not overwhelmed.

---

## Inspiration

| Source            | What to borrow                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| **Apple**         | Typography hierarchy, generous whitespace, premium material quality, attention to micro-detail    |
| **visionOS**      | Spatial depth, layered glass surfaces, soft shadows, content that floats in space                 |
| **Nothing OS**    | Dot-matrix accents, monospace data displays, minimal chrome, functional beauty                    |
| **Iron Man HUD**  | Arc-reactor glow accents, circular data visualizations, contextual overlays that appear on demand |
| **Glassmorphism** | Frosted translucent panels, backdrop blur, subtle border luminance                                |
| **Liquid Glass**  | Fluid transitions between states, surfaces that feel physically responsive                        |

### What We Are Not Inspired By

- Bootstrap admin templates
- Material Design dense data tables
- Grafana / Datadog monitoring dashboards
- Sidebar + breadcrumb enterprise SaaS layouts
- Skeuomorphic leather-and-wood "premium" themes

---

## Core Visual Principles

### 1. Glass Surfaces

Primary UI containers use **frosted glass** treatment:

- Semi-transparent backgrounds (`rgba` with 10–20% opacity)
- Backdrop blur (`backdrop-filter: blur(20px)`)
- Subtle luminous border (1px, white at 10–15% opacity)
- Soft inner shadow for depth

Glass panels float over a **dark, atmospheric background** — never pure `#000000`. Use deep navy, charcoal, or subtle gradient meshes.

### 2. Minimalism

- Show only what is needed for the current context
- No permanent navigation bars, sidebars, or tab strips
- Controls appear on hover or interaction — not always visible
- Maximum 3 font sizes per view
- Maximum 2 accent colors per view

### 3. Ambient Motion

Animations serve function, not decoration:

| Animation          | Purpose                | Duration    |
| ------------------ | ---------------------- | ----------- |
| **Fade in**        | New content appearing  | 200–300ms   |
| **Slide up**       | Widget entering layout | 300–400ms   |
| **Scale in**       | Modal/overlay opening  | 250ms       |
| **Pulse glow**     | AI listening state     | 1.5s loop   |
| **Progress sweep** | Loading/data refresh   | continuous  |
| **Parallax drift** | Background atmosphere  | 20–30s loop |

Use `ease-out` for entrances, `ease-in` for exits. **Never** use linear timing for UI transitions.

On Raspberry Pi targets, reduce blur radius and limit simultaneous animations. Provide a `prefers-reduced-motion` fallback that disables non-essential animation.

### 4. Typography

| Role        | Style                                                                |
| ----------- | -------------------------------------------------------------------- |
| **Display** | Large, light weight — clock, greeting, hero data                     |
| **Body**    | Regular weight, high readability                                     |
| **Data**    | Monospace — numbers, timestamps, status codes (Nothing OS influence) |
| **Label**   | Small caps or uppercase, tracked, muted opacity                      |

Prefer system-adjacent sans-serif fonts. Avoid decorative or serif fonts.

### 5. Color

| Role               | Guideline                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------- |
| **Background**     | Deep dark (hue 220–240), never flat black                                                            |
| **Surface**        | Glass white overlay on dark background                                                               |
| **Text primary**   | White at 90–95% opacity                                                                              |
| **Text secondary** | White at 50–60% opacity                                                                              |
| **Accent**         | Single accent color per scene (user-configurable) — default: soft cyan/teal (Iron Man HUD influence) |
| **Success**        | Muted green                                                                                          |
| **Warning**        | Muted amber                                                                                          |
| **Error**          | Muted red — never aggressive                                                                         |

No rainbow color schemes. No high-saturation backgrounds.

### 6. Iconography

- Thin-stroke icons (1.5–2px weight)
- Consistent 24px grid
- Icons supplement text — never replace critical labels
- Animated icons only for state indication (listening, loading, playing)

---

## Layout Philosophy

### Mission Control Canvas

The primary view is a **full-screen canvas** — no chrome, no frame:

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   ┌──────────┐  ┌────────────────────┐  ┌──────────┐      │
│   │  Clock   │  │    Calendar        │  │  Weather │      │
│   │  Widget  │  │    Widget          │  │  Widget  │      │
│   └──────────┘  └────────────────────┘  └──────────┘      │
│                                                             │
│   ┌─────────────────────────────────────────────────┐      │
│   │              Media / Now Playing                 │      │
│   └─────────────────────────────────────────────────┘      │
│                                                             │
│              ┌─────────────────────┐                        │
│              │   AI Assistant Orb  │                        │
│              └─────────────────────┘                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

- Widgets are **free-form grid tiles** — not rigid table rows
- Layout adapts to screen size (responsive grid)
- Multiple pages/scenes swipable or auto-rotating (kiosk mode)
- AI assistant orb sits at a consistent anchor point (bottom-center default)

### Widget Chrome

Each widget is a glass panel with:

- **Minimal header** — icon + title (optional, hideable)
- **Content area** — the data
- **No footer** — actions appear on hover/interaction

Widgets should look like floating information cards, not application windows.

### Settings & Configuration

Settings use a **slide-over panel** or **modal overlay** — never a separate "settings page" that navigates away from Mission Control. The dashboard is always the home.

---

## Interaction Patterns

### Primary Interactions

| Input                 | Action                                     |
| --------------------- | ------------------------------------------ |
| **Tap/click widget**  | Expand or show detail overlay              |
| **Long press widget** | Enter layout edit mode                     |
| **Swipe horizontal**  | Change scene/page                          |
| **Voice**             | Activate AI assistant                      |
| **Keyboard shortcut** | Quick actions (focus mode, toggle overlay) |

### AI Assistant Overlay

When activated, the assistant appears as a **glass overlay** above the dashboard:

- **Idle** — subtle orb glow at anchor point
- **Listening** — pulsing ring animation, waveform visualization
- **Thinking** — gentle particle or shimmer effect
- **Speaking** — synchronized glow intensity with TTS output
- **Dismiss** — fade out, return to ambient dashboard

The overlay must never fully obscure the dashboard for more than a few seconds. Conversation history slides in from the side if the user engages in extended chat.

### Edit Mode

Layout editing is a **mode**, not a separate page:

- Widgets show resize handles and drag grips
- Grid snaps to alignment guides
- Add widget button appears as a floating action
- Save/cancel bar appears at top
- Exit edit mode returns to ambient view

---

## Responsive & Multi-Surface

| Surface                 | Layout                                                            |
| ----------------------- | ----------------------------------------------------------------- |
| **Desktop (≥ 1280px)**  | Multi-column widget grid, full glass effects                      |
| **Tablet (768–1279px)** | 2-column grid, reduced blur                                       |
| **Kiosk / Pi (any)**    | Single-column or 2-column, simplified animations, no hover states |
| **Ultrawide**           | Extended canvas with more widget slots                            |

Design **mobile-last** — Jarvis OS is primarily a desk/wall display, not a phone app.

---

## Accessibility

| Requirement          | Implementation                                           |
| -------------------- | -------------------------------------------------------- |
| **Contrast**         | WCAG 2.1 AA minimum for all text                         |
| **Keyboard**         | All widgets and controls reachable via Tab               |
| **Screen reader**    | ARIA labels on all interactive elements                  |
| **Reduced motion**   | `prefers-reduced-motion` disables ambient animations     |
| **Focus indicators** | Visible focus ring on glass surfaces (accent color glow) |

---

## Design Tokens (for `@jarvis/ui`)

When implementing the design system, define tokens — never hard-code values in components:

```css
/* Illustrative — actual tokens live in @jarvis/ui */
--color-bg-deep: hsl(225, 25%, 8%);
--color-surface-glass: rgba(255, 255, 255, 0.08);
--color-border-glass: rgba(255, 255, 255, 0.12);
--blur-glass: 20px;
--radius-panel: 16px;
--radius-widget: 12px;
--shadow-panel: 0 8px 32px rgba(0, 0, 0, 0.3);
--font-display: 'Inter', system-ui, sans-serif;
--font-data: 'JetBrains Mono', monospace;
--duration-fast: 200ms;
--duration-normal: 300ms;
--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
```

---

## Anti-Patterns (Never Do This)

| Anti-pattern                   | Why                                                 |
| ------------------------------ | --------------------------------------------------- |
| Sidebar navigation             | Breaks full-screen ambient canvas                   |
| Data tables with 10+ columns   | This is not an admin panel                          |
| Modal dialogs for every action | Use inline overlays and slide panels                |
| Bright white backgrounds       | Destroys ambient aesthetic                          |
| Loading spinners everywhere    | Use skeleton glass panels or subtle pulse           |
| "Dashboard" in the UI copy     | Use "Mission Control" or the user's chosen name     |
| Hamburger menus                | No hidden navigation — the canvas IS the navigation |
| Tooltip overload               | Glass UI should be self-explanatory                 |

---

## Instructions for Future Cursor Agents

Before implementing any UI:

1. Read this document completely.
2. Ask: "Does this look like Mission Control or like admin software?" If admin — redesign.
3. Use design tokens from `@jarvis/ui` — never hard-code colors, blur, or spacing.
4. Test visual changes at both desktop and 1280×720 (Pi kiosk) resolutions.
5. Verify `prefers-reduced-motion` behavior.
6. Reference [`vision.md`](./vision.md) — the UI must feel ambient, not demanding.

When creating new components, place them in `@jarvis/ui` if reusable across 2+ features. Feature-specific UI stays in the feature folder.
