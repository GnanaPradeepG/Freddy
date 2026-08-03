# Integrations

> How Jarvis OS connects to external services. Integrations power widgets, AI tools, and notifications.

---

## Overview

Integrations connect Jarvis OS to the services users already rely on — calendars, email, media, smart home, and more. Each integration is implemented as a **plugin** (see [`plugin-system.md`](./plugin-system.md)) with OAuth authentication and standardized data flows.

```
┌──────────────┐     ┌──────────────┐     ┌─────────────────────────┐
│  External    │     │ Integration  │     │  Jarvis OS              │
│  Service     │◀───▶│  Plugin      │────▶│  Events · Widgets · AI  │
│  (Google,    │     │  (OAuth +    │     │                         │
│   Spotify,   │     │   API client)│     │                         │
│   etc.)      │     └──────────────┘     └─────────────────────────┘
└──────────────┘
```

---

## Design Principles

| Principle                | Detail                                                                  |
| ------------------------ | ----------------------------------------------------------------------- |
| **OAuth2 standard**      | All integrations use OAuth2 authorization code flow                     |
| **Minimum scopes**       | Request only the permissions needed — never over-scope                  |
| **Token security**       | OAuth tokens encrypted at rest, refreshed automatically                 |
| **Plugin-based**         | Each integration is a plugin — not hard-coded in core                   |
| **Graceful degradation** | Integration failure does not break the dashboard                        |
| **User control**         | Users connect, disconnect, and configure each integration independently |

---

## Integration Architecture

### OAuth Flow

```
User clicks "Connect Google"
  → Frontend redirects to /api/v1/integrations/google/authorize
  → Backend redirects to Google OAuth consent screen
  → User grants permissions
  → Google redirects to /api/v1/integrations/google/callback
  → Backend exchanges code for tokens
  → Tokens encrypted and stored in integrations table
  → Backend publishes integration.connected event
  → Frontend shows "Connected" status
```

### Token Management

| Aspect             | Implementation                                                 |
| ------------------ | -------------------------------------------------------------- |
| **Storage**        | `integrations` table — tokens encrypted with server-side key   |
| **Refresh**        | Background job refreshes tokens before expiry                  |
| **Revocation**     | User disconnect → tokens deleted, plugin handlers unregistered |
| **Scope tracking** | Stored scopes validated against plugin manifest requirements   |

### Integration Plugin Manifest

```json
{
  "id": "com.jarvis.plugin.google-calendar",
  "name": "Google Calendar",
  "type": ["integration", "widget"],
  "permissions": ["network:outbound", "storage:settings", "events:subscribe", "events:publish"],
  "integrations": [
    {
      "id": "google",
      "name": "Google",
      "authType": "oauth2",
      "authorizationUrl": "https://accounts.google.com/o/oauth2/v2/auth",
      "tokenUrl": "https://oauth2.googleapis.com/token",
      "scopes": ["https://www.googleapis.com/auth/calendar.readonly"],
      "envKeys": {
        "clientId": "GOOGLE_CLIENT_ID",
        "clientSecret": "GOOGLE_CLIENT_SECRET"
      }
    }
  ],
  "widgets": [
    {
      "id": "google-calendar-upcoming",
      "name": "Google Calendar",
      "defaultSize": { "w": 4, "h": 3 }
    }
  ],
  "events": {
    "subscribes": ["system.tick.fifteen-minutes"],
    "publishes": ["calendar.event.created", "calendar.event.upcoming"]
  }
}
```

---

## Planned Integrations

### v1.0 Integrations

| Integration           | Plugin ID                             | OAuth Provider | Scopes                                                   | Widgets                              |
| --------------------- | ------------------------------------- | -------------- | -------------------------------------------------------- | ------------------------------------ |
| **Google Calendar**   | `com.jarvis.plugin.google-calendar`   | Google         | `calendar.readonly`                                      | Upcoming events, today's schedule    |
| **Google Gmail**      | `com.jarvis.plugin.google-gmail`      | Google         | `gmail.readonly`                                         | Unread count, priority inbox preview |
| **Microsoft Outlook** | `com.jarvis.plugin.microsoft-outlook` | Microsoft      | `Calendars.Read`, `Mail.Read`                            | Calendar events, unread mail         |
| **Spotify**           | `com.jarvis.plugin.spotify`           | Spotify        | `user-read-playback-state`, `user-modify-playback-state` | Now playing, playback controls       |

### Post-v1.0 Integrations

| Integration          | Notes                                            |
| -------------------- | ------------------------------------------------ |
| **Home Assistant**   | REST/WebSocket API for smart home status         |
| **Slack**            | Unread messages, channel activity                |
| **GitHub**           | PR reviews, issue notifications                  |
| **Todoist / Things** | Task management widgets                          |
| **OpenWeatherMap**   | Weather data (API key, not OAuth)                |
| **Apple Calendar**   | CalDAV integration (no OAuth — credential-based) |

---

## Integration Data Flow

### Polling Pattern (Calendar, Mail)

```
Timer event (every 15 min)
  → Integration plugin fetches new data from external API
  → Compares with cached state
  → If changed: publishes domain event (e.g., calendar.event.created)
  → Event bus delivers to:
      → Widget runtime (updates calendar widget)
      → Notification service (schedules reminders)
      → AI context (updates assistant knowledge)
```

### Webhook Pattern (Future)

```
External service sends webhook
  → API receives at /api/v1/webhooks/{integrationId}
  → Integration plugin validates and processes payload
  → Publishes domain event
  → Same downstream flow as polling
```

Prefer webhooks over polling when the external service supports them.

---

## Domain Events (Integration)

Integrations publish standardized domain events:

| Event                      | Payload                                  | Source           |
| -------------------------- | ---------------------------------------- | ---------------- |
| `calendar.event.created`   | `{ eventId, title, start, end }`         | Calendar plugins |
| `calendar.event.upcoming`  | `{ eventId, title, startsIn }`           | Calendar plugins |
| `mail.received`            | `{ messageId, from, subject, priority }` | Mail plugins     |
| `media.playback.changed`   | `{ track, artist, album, isPlaying }`    | Spotify plugin   |
| `integration.connected`    | `{ integrationId, provider }`            | Any integration  |
| `integration.disconnected` | `{ integrationId, provider }`            | Any integration  |
| `integration.error`        | `{ integrationId, error, retryable }`    | Any integration  |

All events follow the schema defined in `@jarvis/types`.

---

## Notification Aggregation

Multiple integrations produce notifications. The notification service aggregates and prioritizes:

### Priority Levels

| Level        | Source examples                    | Display                      |
| ------------ | ---------------------------------- | ---------------------------- |
| **Critical** | Calendar event starting now        | Full overlay + optional TTS  |
| **High**     | Important email, meeting in 15 min | Notification badge on widget |
| **Normal**   | New email, media track change      | Widget data update only      |
| **Low**      | Background sync complete           | Silent — no UI change        |

### Deduplication

- Same event from multiple sources → show once
- Rapid-fire events → batch within 5-second window
- User-configurable notification rules (future)

---

## Integration Settings UI

Each integration exposes a settings panel in Mission Control:

```
┌─────────────────────────────────────────┐
│  Google Calendar                    ✓   │
│  Connected as user@gmail.com            │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │ Calendars to show:              │    │
│  │ ☑ Personal                      │    │
│  │ ☑ Work                          │    │
│  │ ☐ Holidays                      │    │
│  └─────────────────────────────────┘    │
│                                         │
│  Refresh interval: [15 min ▾]           │
│                                         │
│  [Disconnect]                           │
└─────────────────────────────────────────┘
```

Settings are stored per-plugin in the plugin settings storage.

---

## Environment Variables

Integration OAuth credentials are configured via environment variables (see `.env.example`):

| Variable                  | Integration              |
| ------------------------- | ------------------------ |
| `GOOGLE_CLIENT_ID`        | Google (Calendar, Gmail) |
| `GOOGLE_CLIENT_SECRET`    | Google (Calendar, Gmail) |
| `MICROSOFT_CLIENT_ID`     | Microsoft (Outlook)      |
| `MICROSOFT_CLIENT_SECRET` | Microsoft (Outlook)      |
| `SPOTIFY_CLIENT_ID`       | Spotify                  |
| `SPOTIFY_CLIENT_SECRET`   | Spotify                  |

These are **server-side only** — never exposed to the client. Users do not provide their own OAuth app credentials; the Jarvis OS instance operator configures them.

For self-hosted deployments, the operator registers OAuth apps with each provider and sets these variables.

---

## Error Handling

| Scenario            | Behavior                                                                 |
| ------------------- | ------------------------------------------------------------------------ |
| OAuth token expired | Auto-refresh; if refresh fails, mark integration as "needs reconnection" |
| API rate limited    | Back off with exponential retry; show "sync delayed" on widget           |
| API unreachable     | Show cached data with "last synced X ago" indicator                      |
| Scope insufficient  | Prompt user to reconnect with additional permissions                     |
| User revokes access | Detect on next API call; mark as disconnected; notify user               |

Integration errors never crash the dashboard or other integrations.

---

## Security

| Concern                    | Mitigation                                                                |
| -------------------------- | ------------------------------------------------------------------------- |
| **Token theft**            | Tokens encrypted at rest (AES-256-GCM); encryption key in env var         |
| **Scope escalation**       | Scopes fixed at OAuth consent; cannot be changed without re-authorization |
| **CSRF in OAuth**          | State parameter validated on callback                                     |
| **Token in logs**          | Tokens never logged; log token IDs only                                   |
| **Multi-tenant isolation** | Row-level security ensures users access only their own tokens             |

---

## Instructions for Future Cursor Agents

1. **Every integration is a plugin** — never hard-code Google, Spotify, or other service logic in core.
2. Use the standard OAuth2 flow documented above — do not invent custom auth patterns.
3. Publish domain events — do not call widgets or AI directly from integration code.
4. Request minimum OAuth scopes — justify every scope in the plugin README.
5. Store tokens encrypted — use the integration storage API from `@jarvis/sdk`.
6. Handle token refresh, rate limits, and API errors gracefully.
7. Add new environment variables to `.env.example` with comments.
8. Read [`plugin-system.md`](./plugin-system.md) for plugin structure and [`widgets.md`](./widgets.md) for widget data display.
