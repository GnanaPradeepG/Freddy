# AI System

> Architecture for AI intelligence in Jarvis OS. Multiple providers, one interface.

---

## Overview

Jarvis OS treats AI as a **core infrastructure layer** — not a feature bolted onto a chat window. The AI system provides:

- **Conversational assistant** — natural language interaction via text and voice
- **Tool calling** — AI invokes plugin-provided tools to take actions
- **Proactive intelligence** — briefings, reminders, and contextual suggestions
- **Provider flexibility** — users choose their AI backend

```
┌──────────────┐     ┌──────────────┐     ┌─────────────────────────┐
│   Web UI     │────▶│  AI Router   │────▶│  Provider Adapter       │
│  (chat/voice)│     │  (packages/  │     │  ┌─────┐ ┌──────────┐  │
│              │◀────│   ai/)       │◀────│  │OpenAI│ │Anthropic │  │
└──────────────┘     └──────┬───────┘     │  └─────┘ └──────────┘  │
                            │              │  ┌─────┐ ┌──────────┐  │
                            │              │  │Ollama│ │ Custom   │  │
                     ┌──────▼───────┐      │  └─────┘ └──────────┘  │
                     │ Tool Registry│      └─────────────────────────┘
                     │ (from plugins│
                     │  + core)     │
                     └──────────────┘
```

---

## Design Principles

| Principle                | Detail                                                                      |
| ------------------------ | --------------------------------------------------------------------------- |
| **Provider agnostic**    | All AI calls go through the router — never call a vendor API directly       |
| **User choice**          | Users select their preferred provider and model in settings                 |
| **Local option**         | Support local models (Ollama) for privacy-conscious users                   |
| **Prompt versioning**    | System prompts live in `prompts/` — versioned, not hard-coded               |
| **Streaming**            | All conversational responses stream tokens to the client via WebSocket      |
| **Tool transparency**    | When AI invokes a tool, the user sees what action is being taken            |
| **Graceful degradation** | If AI provider is unavailable, UI shows clear status — never silent failure |

---

## AI Provider Interface

All providers implement a common adapter interface in `@jarvis/ai`:

```typescript
interface AIProvider {
  /** Unique provider identifier */
  id: string;

  /** Human-readable name */
  name: string;

  /** List available models for this provider */
  listModels(): Promise<AIModel[]>;

  /** Send a chat completion request (supports streaming) */
  chat(request: ChatRequest): AsyncIterable<ChatChunk>;

  /** Check if the provider is configured and reachable */
  healthCheck(): Promise<ProviderHealth>;
}

interface ChatRequest {
  model: string;
  messages: ChatMessage[];
  tools?: AITool[];
  temperature?: number;
  maxTokens?: number;
  stream: boolean;
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  toolCallId?: string;
  toolName?: string;
}

interface ChatChunk {
  type: 'token' | 'tool_call' | 'done' | 'error';
  content?: string;
  toolCall?: ToolCallRequest;
  error?: string;
}
```

### Planned Providers

| Provider      | Adapter ID  | Models (examples)                       | Hosting     |
| ------------- | ----------- | --------------------------------------- | ----------- |
| **OpenAI**    | `openai`    | gpt-4o, gpt-4o-mini                     | Cloud       |
| **Anthropic** | `anthropic` | claude-sonnet, claude-haiku             | Cloud       |
| **Ollama**    | `ollama`    | llama3, mistral, phi3                   | Local       |
| **Custom**    | `custom`    | User-defined OpenAI-compatible endpoint | Self-hosted |

New providers are added by implementing `AIProvider` — no changes to core code.

---

## AI Router

The router (`packages/ai/router`) selects a provider and orchestrates requests:

### Selection Logic

1. Read user's configured provider and model from `assistant_config`
2. Verify provider health (cached, 60s TTL)
3. If primary provider unavailable, fall back to configured secondary (if set)
4. Route request to selected adapter
5. Stream response chunks to client via WebSocket

### Request Flow

```
User message
  → API receives chat request
  → Router loads system prompt from prompts/ registry
  → Router gathers available tools from plugin registry
  → Router calls provider adapter (streaming)
  → Chunks streamed to client via WebSocket
  → If tool_call chunk received:
      → Execute tool via plugin handler
      → Send tool result back to provider
      → Continue streaming final response
  → Done chunk → save conversation turn to database
```

---

## Prompt Registry

System prompts are **never hard-coded** in source files. They live in `prompts/`:

```
prompts/
├── system/
│   ├── assistant-core.v1.md      # Base personality and rules
│   ├── assistant-briefing.v1.md  # Daily briefing template
│   └── assistant-tools.v1.md     # Tool usage instructions
├── agents/
│   ├── calendar-agent.v1.md
│   └── media-agent.v1.md
└── README.md
```

### Prompt File Format

```markdown
---
id: assistant-core
version: 1
model: any
description: Base system prompt for the Jarvis assistant
---

You are {assistant_name}, an intelligent assistant running on Jarvis OS.

## Rules

- Be concise and helpful
- Use the user's configured name when referring to yourself
- When you need to take an action, use the available tools
- Never fabricate data — if you don't know, say so
```

Variables (`{assistant_name}`) are injected at runtime from user configuration.

### Versioning

- Prompts use SemVer in filenames: `{name}.v{version}.md`
- Only one active version per prompt ID at a time
- Version changes require explicit activation (not auto-updated)

---

## Tool Calling

The AI assistant can invoke **tools** registered by core and plugins:

### Core Tools (built-in)

| Tool                  | Description                                                   |
| --------------------- | ------------------------------------------------------------- |
| `get_current_time`    | Returns current date/time in user's timezone                  |
| `get_weather`         | Returns weather for user's location (requires weather plugin) |
| `get_calendar_events` | Returns upcoming calendar events                              |
| `get_notifications`   | Returns recent notifications                                  |
| `set_timer`           | Sets a countdown timer                                        |
| `control_media`       | Play/pause/skip media playback                                |

### Plugin Tools

Plugins register tools via manifest (see [`plugin-system.md`](./plugin-system.md)). The router aggregates all tools from enabled plugins and presents them to the LLM.

### Tool Execution Rules

1. AI requests tool call → router validates tool exists and plugin is enabled
2. Router executes tool handler server-side
3. Tool result returned to AI as a `tool` role message
4. AI generates final response incorporating tool result
5. Tool invocation logged in `events_log` for audit

---

## Assistant Configuration

Per-user settings stored in `assistant_config`:

| Field                  | Description                   | Default          |
| ---------------------- | ----------------------------- | ---------------- |
| `name`                 | Assistant display name        | `"Jarvis"`       |
| `ai_provider`          | Primary AI provider ID        | `"openai"`       |
| `ai_model`             | Model identifier              | `"gpt-4o-mini"`  |
| `ai_fallback_provider` | Secondary provider (optional) | `null`           |
| `ai_fallback_model`    | Fallback model (optional)     | `null`           |
| `temperature`          | Response creativity (0–1)     | `0.7`            |
| `proactive_briefings`  | Enable daily briefing         | `true`           |
| `briefing_time`        | Time for daily briefing       | `"08:00"`        |
| `personality`          | Prompt personality variant    | `"professional"` |

Users rename the assistant here — the name propagates to UI, voice, and system prompts.

---

## Conversation Management

| Aspect             | Decision                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------- |
| **Storage**        | Conversations stored in PostgreSQL (last 100 turns per user)                             |
| **Context window** | Router trims history to fit model context limit                                          |
| **Summarization**  | Long conversations summarized server-side (future)                                       |
| **Privacy**        | Users can clear conversation history at any time                                         |
| **No training**    | Conversation data is never sent to providers for model training (use provider API flags) |

---

## Proactive Intelligence (Post-MVP)

| Feature                    | Milestone | Description                                              |
| -------------------------- | --------- | -------------------------------------------------------- |
| **Daily briefing**         | M3+       | AI-generated morning summary of calendar, weather, tasks |
| **Contextual suggestions** | M4+       | "You have a meeting in 10 minutes" surfaced on dashboard |
| **Smart notifications**    | M5+       | AI filters and prioritizes notification noise            |
| **Automation recipes**     | Post-v1.0 | User-defined "when X, do Y" rules with AI interpretation |

---

## Environment Variables

| Variable            | Required               | Description                                           |
| ------------------- | ---------------------- | ----------------------------------------------------- |
| `OPENAI_API_KEY`    | For OpenAI provider    | OpenAI API key                                        |
| `ANTHROPIC_API_KEY` | For Anthropic provider | Anthropic API key                                     |
| `OLLAMA_BASE_URL`   | For Ollama provider    | Ollama server URL (default: `http://localhost:11434`) |

Provider keys are server-side only — never exposed to the client bundle.

---

## Error Handling

| Scenario               | Behavior                                                             |
| ---------------------- | -------------------------------------------------------------------- |
| Provider unreachable   | Show "AI unavailable" in UI; offer retry; use fallback if configured |
| Rate limited           | Queue request with backoff; inform user of delay                     |
| Tool execution failure | Return error to AI; AI explains failure to user                      |
| Context too long       | Trim oldest messages; warn if trimming is aggressive                 |
| Invalid API key        | Log error; show configuration prompt in settings                     |

---

## Instructions for Future Cursor Agents

1. **Never call OpenAI/Anthropic/Ollama directly** — always use the AI router in `@jarvis/ai`.
2. **Never hard-code system prompts** — add them to `prompts/` with versioned filenames.
3. When adding a new provider, implement `AIProvider` interface and register in the router — update this doc.
4. AI tools must be registered through the plugin system or core tool registry — no ad-hoc tool handlers.
5. All AI responses must stream via WebSocket — no blocking HTTP responses for chat.
6. Read [`voice-system.md`](./voice-system.md) for voice-triggered AI interactions.
7. Read [`plugin-system.md`](./plugin-system.md) for plugin-provided AI tools.
