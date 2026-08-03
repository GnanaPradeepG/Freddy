# Voice System

> Architecture for speech interaction in Jarvis OS. Multiple voice providers, one interface.

---

## Overview

Voice is a **first-class input and output modality** in Jarvis OS — equal to touch, keyboard, and mouse. Users speak to their named assistant and hear spoken responses.

The voice system handles:

- **Speech-to-text (STT)** — converting user speech to text for the AI router
- **Text-to-speech (TTS)** — converting AI responses to spoken audio
- **Wake word / activation** — triggering the assistant via voice or button
- **Voice state management** — idle, listening, processing, speaking

```
┌──────────────┐     ┌──────────────┐     ┌─────────────────────────┐
│  Microphone  │────▶│ Voice Router │────▶│  STT Provider Adapter   │
│  (browser /  │     │ (packages/   │     │  ┌──────────┐           │
│   hardware)  │     │  voice/)     │     │  │ Web      │           │
│              │◀────│              │◀────│  │ Speech   │           │
│  Speaker     │     │              │     │  ├──────────┤           │
│              │     │              │     │  │ Whisper  │           │
└──────────────┘     └──────┬───────┘     │  ├──────────┤           │
                            │              │  │ Deepgram │           │
                     ┌──────▼───────┐      │  └──────────┘           │
                     │  AI Router   │      └─────────────────────────┘
                     │  (text chat) │                ┌─────────────────────────┐
                     └──────────────┘                │  TTS Provider Adapter   │
                                                     │  ┌──────────┐           │
                                                     │  │ Web      │           │
                                                     │  │ Speech   │           │
                                                     │  ├──────────┤           │
                                                     │  │ ElevenL. │           │
                                                     │  ├──────────┤           │
                                                     │  │ OpenAI   │           │
                                                     │  │ TTS      │           │
                                                     │  └──────────┘           │
                                                     └─────────────────────────┘
```

---

## Design Principles

| Principle             | Detail                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------- |
| **Provider agnostic** | STT and TTS are separate adapter pairs — mix and match vendors                               |
| **User choice**       | Users select STT and TTS providers independently in settings                                 |
| **Local option**      | Browser Web Speech API and local TTS engines work offline                                    |
| **Low latency**       | Optimize for conversational flow — target < 500ms STT, streaming TTS                         |
| **Visual feedback**   | Every voice state has a distinct UI animation (see [`ui-philosophy.md`](./ui-philosophy.md)) |
| **Privacy**           | Audio is processed and discarded — never stored unless user opts in                          |
| **Graceful fallback** | If STT fails, offer text input; if TTS fails, show text response                             |

---

## Voice Provider Interface

### STT (Speech-to-Text)

```typescript
interface STTProvider {
  id: string;
  name: string;

  /** Start listening and transcribe speech */
  transcribe(options: STTOptions): AsyncIterable<STTChunk>;

  /** Check if provider is available */
  healthCheck(): Promise<ProviderHealth>;
}

interface STTOptions {
  language: string; // BCP 47 tag, e.g. 'en-US'
  continuous: boolean; // Keep listening after first utterance
  interimResults: boolean; // Stream partial transcriptions
}

interface STTChunk {
  type: 'interim' | 'final' | 'error';
  text?: string;
  confidence?: number;
  error?: string;
}
```

### TTS (Text-to-Speech)

```typescript
interface TTSProvider {
  id: string;
  name: string;

  /** List available voices */
  listVoices(): Promise<Voice[]>;

  /** Synthesize speech from text */
  synthesize(request: TTSRequest): AsyncIterable<TTSChunk>;

  /** Check if provider is available */
  healthCheck(): Promise<ProviderHealth>;
}

interface TTSRequest {
  text: string;
  voice: string; // Provider-specific voice ID
  speed?: number; // 0.5–2.0, default 1.0
  language?: string;
}

interface TTSChunk {
  type: 'audio' | 'done' | 'error';
  audio?: ArrayBuffer; // Audio data chunk (format depends on provider)
  error?: string;
}
```

---

## Planned Providers

### STT Providers

| Provider                           | ID               | Hosting         | Notes                                             |
| ---------------------------------- | ---------------- | --------------- | ------------------------------------------------- |
| **Web Speech API**                 | `web-speech-stt` | Browser (local) | Free, no API key; quality varies by browser       |
| **OpenAI Whisper**                 | `whisper`        | Cloud / local   | High accuracy; local via whisper.cpp (future)     |
| **Deepgram**                       | `deepgram`       | Cloud           | Low latency, streaming                            |
| **Browser MediaRecorder + server** | `server-stt`     | Server-side     | Generic — server routes to configured STT backend |

### TTS Providers

| Provider           | ID               | Hosting         | Notes                                         |
| ------------------ | ---------------- | --------------- | --------------------------------------------- |
| **Web Speech API** | `web-speech-tts` | Browser (local) | Free, robotic but functional offline          |
| **OpenAI TTS**     | `openai-tts`     | Cloud           | Natural voices, low cost                      |
| **ElevenLabs**     | `elevenlabs`     | Cloud           | Premium voice quality, voice cloning (future) |
| **Piper**          | `piper`          | Local           | Offline neural TTS for Raspberry Pi           |

---

## Voice State Machine

```
         ┌──────────────────────────────────────────┐
         │                                          │
         ▼                                          │
    ┌─────────┐   wake word /    ┌───────────┐     │
    │  IDLE   │───button press──▶│ LISTENING │     │
    └─────────┘                  └─────┬─────┘     │
         ▲                             │           │
         │                    speech detected      │
         │                             │           │
         │                             ▼           │
         │                      ┌────────────┐     │
         │                      │ PROCESSING │     │
         │                      │ (STT → AI) │     │
         │                      └─────┬──────┘     │
         │                             │           │
         │                      AI response ready  │
         │                             │           │
         │                             ▼           │
         │                      ┌──────────┐      │
         └──── timeout /────────│ SPEAKING │      │
           user dismiss          │  (TTS)   │──────┘
                                 └──────────┘   speech done
```

| State          | UI Behavior                             | Backend                                          |
| -------------- | --------------------------------------- | ------------------------------------------------ |
| **Idle**       | Subtle orb glow at anchor point         | No active processing                             |
| **Listening**  | Pulsing ring, waveform visualization    | STT provider active, streaming interim results   |
| **Processing** | Shimmer/particle effect                 | STT final → sent to AI router, awaiting response |
| **Speaking**   | Glow intensity synced with audio output | TTS streaming audio to client                    |

State transitions are broadcast to the client via WebSocket (`voice.state.changed`).

---

## Voice Activation

| Method                | Description                              | Platform                         |
| --------------------- | ---------------------------------------- | -------------------------------- |
| **UI button**         | Tap the assistant orb                    | All                              |
| **Keyboard shortcut** | Configurable hotkey (e.g., `Ctrl+Space`) | Desktop                          |
| **Wake word**         | "Hey {assistant_name}"                   | Pi kiosk (future, via local STT) |
| **Auto-trigger**      | Proactive briefings at configured time   | All                              |

Wake word detection is post-v1.0 — requires always-on local STT which has privacy and performance implications.

---

## Voice Configuration

Per-user settings (stored in `assistant_config`):

| Field               | Description                          | Default            |
| ------------------- | ------------------------------------ | ------------------ |
| `stt_provider`      | STT provider ID                      | `"web-speech-stt"` |
| `stt_language`      | Recognition language                 | `"en-US"`          |
| `tts_provider`      | TTS provider ID                      | `"web-speech-tts"` |
| `tts_voice`         | Voice identifier (provider-specific) | Provider default   |
| `tts_speed`         | Speech rate                          | `1.0`              |
| `voice_enabled`     | Master voice toggle                  | `true`             |
| `activation_method` | `button`, `hotkey`, `wake_word`      | `"button"`         |
| `activation_hotkey` | Keyboard shortcut (if hotkey method) | `"Ctrl+Space"`     |

---

## Audio Handling

### Browser (Web)

- STT via Web Speech API uses browser's built-in recognition
- TTS via Web Speech API uses browser's built-in synthesis
- For cloud providers, audio is captured via `MediaRecorder` API and sent to server
- TTS audio streamed back and played via `AudioContext`

### Raspberry Pi Kiosk

- USB microphone or ReSpeaker HAT for input
- 3.5mm or HDMI audio for output
- Prefer local providers (Piper TTS, whisper.cpp STT) for offline operation
- Cloud providers available when network is connected

### Privacy

- Audio is **never stored** by default
- Audio streams are processed in real-time and discarded
- Users can opt in to conversation recording for debugging (local storage only)
- Cloud STT/TTS providers receive audio per their privacy policies — disclosed in settings

---

## Voice Commands (Plugin-Registered)

Plugins can register voice command patterns:

```json
{
  "voiceCommands": [
    {
      "pattern": "play {artist} on Spotify",
      "tool": "spotify-play",
      "description": "Play music by artist on Spotify"
    }
  ]
}
```

The voice router matches transcribed text against registered patterns before sending to the AI router. Exact matches invoke tools directly (fast path); unmatched speech goes to AI for interpretation (slow path).

---

## Environment Variables

| Variable             | Required                     | Description           |
| -------------------- | ---------------------------- | --------------------- |
| `ELEVENLABS_API_KEY` | For ElevenLabs TTS           | ElevenLabs API key    |
| `DEEPGRAM_API_KEY`   | For Deepgram STT             | Deepgram API key      |
| `OPENAI_API_KEY`     | For Whisper STT / OpenAI TTS | Shared with AI system |

Voice provider keys are server-side only.

---

## Performance Targets

| Metric                             | Target   | Platform     |
| ---------------------------------- | -------- | ------------ |
| STT latency (first interim result) | < 300ms  | Desktop      |
| STT latency (final result)         | < 800ms  | Desktop      |
| TTS latency (first audio chunk)    | < 500ms  | Desktop      |
| STT latency (final result)         | < 1500ms | Raspberry Pi |
| TTS latency (first audio chunk)    | < 1000ms | Raspberry Pi |
| State transition UI update         | < 50ms   | All          |

---

## Instructions for Future Cursor Agents

1. **Never call STT/TTS APIs directly** — use the voice router in `@jarvis/voice`.
2. STT and TTS are independent — users may mix providers (e.g., Web Speech STT + ElevenLabs TTS).
3. Every voice state change must emit a WebSocket event and update the UI orb animation.
4. Audio processing is ephemeral — do not persist audio data unless explicitly requested.
5. Test voice features with both cloud and browser-local providers.
6. On Raspberry Pi, prefer local providers and test with reduced CPU budget.
7. Read [`ai-system.md`](./ai-system.md) for how transcribed text flows to the AI router.
8. Read [`ui-philosophy.md`](./ui-philosophy.md) for voice state visual design.
