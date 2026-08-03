# Plugin System

> How Jarvis OS is extended without modifying core code. Plugins are the primary mechanism for adding features, integrations, and widgets.

---

## Overview

Jarvis OS core provides **infrastructure** — auth, events, layout, AI/voice routing, and the widget runtime. Everything else ships as a **plugin**.

```
┌─────────────────────────────────────────────────────────────┐
│                      JARVIS OS CORE                         │
│  Auth · Events · Layout · Widget Runtime · AI/Voice Router  │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Calendar │  │  Spotify │  │  Weather │  │  Custom  │   │
│  │  Plugin  │  │  Plugin  │  │  Plugin  │  │  Plugin  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

Users install only the plugins they need. Developers publish plugins without forking core.

---

## Plugin Types

| Type                   | Description                                  | Example                       |
| ---------------------- | -------------------------------------------- | ----------------------------- |
| **Widget plugin**      | Registers one or more dashboard widgets      | Weather, clock, calendar      |
| **Integration plugin** | Connects to external services via OAuth/API  | Google Calendar, Spotify      |
| **AI tool plugin**     | Exposes tools the AI assistant can invoke    | "Set a timer", "Send message" |
| **Service plugin**     | Adds backend domain logic and event handlers | Notification rules engine     |
| **Theme plugin**       | Overrides design tokens and visual styles    | Seasonal themes               |

A single plugin may combine multiple types (e.g., Spotify is both an integration and a widget plugin).

---

## Plugin Manifest

Every plugin includes a `manifest.json` at its root:

```json
{
  "id": "com.jarvis.plugin.weather",
  "name": "Weather",
  "version": "1.0.0",
  "description": "Current weather and forecast widget",
  "author": "Jarvis OS Team",
  "license": "MIT",
  "type": ["widget"],
  "permissions": ["network:outbound", "storage:settings"],
  "widgets": [
    {
      "id": "weather-current",
      "name": "Current Weather",
      "description": "Shows current conditions and temperature",
      "defaultSize": { "w": 2, "h": 2 },
      "minSize": { "w": 1, "h": 1 },
      "maxSize": { "w": 4, "h": 3 },
      "component": "./widgets/WeatherWidget.js"
    }
  ],
  "settings": {
    "schema": "./settings.schema.json"
  },
  "events": {
    "subscribes": ["system.tick.hourly"],
    "publishes": ["weather.updated"]
  }
}
```

### Manifest Fields

| Field          | Required | Description                          |
| -------------- | -------- | ------------------------------------ |
| `id`           | Yes      | Reverse-domain unique identifier     |
| `name`         | Yes      | Human-readable name                  |
| `version`      | Yes      | SemVer version                       |
| `description`  | Yes      | Short description                    |
| `author`       | Yes      | Author name or organization          |
| `license`      | Yes      | SPDX license identifier              |
| `type`         | Yes      | Array of plugin types                |
| `permissions`  | Yes      | Required permissions (see below)     |
| `widgets`      | No       | Widget definitions                   |
| `integrations` | No       | Integration definitions              |
| `aiTools`      | No       | AI tool definitions                  |
| `settings`     | No       | Settings schema path                 |
| `events`       | No       | Event subscriptions and publications |

---

## Permission Model

Plugins declare required permissions in their manifest. The user grants permissions at install time. The plugin host enforces them at runtime.

| Permission           | Description                         |
| -------------------- | ----------------------------------- |
| `network:outbound`   | Make HTTP requests to external APIs |
| `network:webhook`    | Register inbound webhook endpoints  |
| `storage:settings`   | Read/write plugin-specific settings |
| `storage:user`       | Read user profile data              |
| `events:subscribe`   | Subscribe to domain events          |
| `events:publish`     | Publish domain events               |
| `ai:tools`           | Register AI-invokable tools         |
| `voice:commands`     | Register voice command patterns     |
| `notifications:send` | Send notifications to the user      |
| `layout:widgets`     | Register widgets on the dashboard   |

**Principle of least privilege:** Plugins receive only the permissions they declare. Undeclared access attempts are denied and logged.

---

## Plugin Lifecycle

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│ Discover │───▶│ Install  │───▶│ Enable   │───▶│ Running  │
└──────────┘    └──────────┘    └──────────┘    └────┬─────┘
                                                     │
                    ┌──────────┐    ┌──────────┐     │
                    │ Uninstall│◀───│ Disable  │◀────┘
                    └──────────┘    └──────────┘
```

| State           | Description                                                |
| --------------- | ---------------------------------------------------------- |
| **Discovered**  | Plugin found in registry or local directory                |
| **Installed**   | Plugin files stored, permissions granted by user           |
| **Enabled**     | Plugin activated — registers widgets, events, routes       |
| **Running**     | Plugin handlers actively processing events                 |
| **Disabled**    | Plugin deactivated — widgets hidden, handlers unregistered |
| **Uninstalled** | Plugin files and settings removed                          |

---

## Plugin Host (Backend)

The plugin host runs server-side inside `apps/api`:

### Responsibilities

- Load and validate plugin manifests
- Enforce permission model
- Register plugin API routes under `/api/v1/plugins/{pluginId}/`
- Wire event subscriptions and publications
- Manage plugin settings CRUD
- Provide plugin SDK utilities (`@jarvis/sdk`)

### Plugin API Routes

Plugins may expose namespaced routes:

```
/api/v1/plugins/com.jarvis.plugin.weather/current
/api/v1/plugins/com.jarvis.plugin.spotify/now-playing
```

All plugin routes require authentication and are permission-gated.

---

## Plugin SDK (`@jarvis/sdk`)

Third-party plugin developers use the SDK:

```typescript
import { definePlugin, widget, event } from '@jarvis/sdk';

export default definePlugin({
  id: 'com.example.plugin.hello',
  // ... manifest fields

  onEnable(ctx) {
    ctx.log.info('Plugin enabled');
  },

  onDisable(ctx) {
    ctx.log.info('Plugin disabled');
  },

  handlers: {
    'system.tick.hourly': async (event, ctx) => {
      // React to hourly tick
    },
  },
});
```

The SDK provides:

- Manifest validation helpers
- Typed event publish/subscribe
- Settings storage API
- HTTP client with permission checks
- Logging with plugin context
- Widget component registration helpers

---

## Plugin Directory Structure

```
plugins/
├── weather/
│   ├── manifest.json
│   ├── settings.schema.json
│   ├── src/
│   │   ├── index.ts              # Plugin entry (server)
│   │   ├── handlers/
│   │   │   └── hourly-refresh.ts
│   │   └── widgets/
│   │       └── WeatherWidget.tsx  # Widget component (shared with web)
│   ├── package.json
│   └── README.md
└── example/
    └── ...
```

First-party plugins live in `plugins/`. Third-party plugins are installed from a registry (future) or sideloaded.

---

## Widget Registration

Widget plugins register visual components rendered by the web app:

1. Plugin manifest declares widget metadata (id, name, sizes)
2. Plugin provides a React component (bundled or loaded dynamically)
3. Widget runtime in `apps/web` renders the component inside a glass panel
4. Widget fetches data from the plugin's API routes

See [`widgets.md`](./widgets.md) for the widget runtime specification.

---

## AI Tool Registration

Plugins can expose **tools** the AI assistant can invoke:

```json
{
  "aiTools": [
    {
      "id": "set-timer",
      "name": "Set Timer",
      "description": "Set a countdown timer for the specified duration",
      "parameters": {
        "type": "object",
        "properties": {
          "duration": { "type": "number", "description": "Duration in seconds" }
        },
        "required": ["duration"]
      },
      "handler": "./tools/set-timer.js"
    }
  ]
}
```

The AI router discovers tools from enabled plugins and includes them in the LLM tool-calling context. See [`ai-system.md`](./ai-system.md).

---

## Security Considerations

| Concern                   | Mitigation                                                                       |
| ------------------------- | -------------------------------------------------------------------------------- |
| **Malicious plugins**     | Permission model, server-side execution only, manifest validation                |
| **Data exfiltration**     | Network permission required for outbound requests; logged                        |
| **Resource exhaustion**   | Rate limits on plugin API routes and event handlers                              |
| **Code injection**        | Plugins cannot execute arbitrary client-side code; server handlers are sandboxed |
| **Permission escalation** | Permissions fixed at install time; cannot be changed without reinstall           |

---

## Plugin Registry (Future)

Post-v1.0, a community plugin registry will allow:

- Search and browse plugins
- One-click install from Mission Control settings
- Verified publisher badges
- User ratings and reviews

For v1.0, plugins are installed manually (directory or package URL).

---

## Instructions for Future Cursor Agents

1. **Never hard-code features** that should be plugins. Calendar, weather, media — all plugins.
2. When implementing core infrastructure, ask: "Does this enable plugins?" — not "Does this implement the feature?"
3. Plugin manifests are the contract — validate them strictly.
4. All plugin code runs **server-side**. Client receives widget components through the widget runtime.
5. Read [`widgets.md`](./widgets.md) for widget rendering and [`integrations.md`](./integrations.md) for OAuth-based plugins.
6. Follow [`coding-standards.md`](./coding-standards.md) naming conventions for plugin IDs (`com.jarvis.plugin.*` for first-party).
