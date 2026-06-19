# StreamGuard Architecture

## System Overview

```
┌──────────────────────────────────────────────────────────────┐
│                        Twitch Platform                        │
│  IRC Chat ─────────────────────┐  EventSub Webhooks ──────┐  │
└────────────────────────────────┼──────────────────────────┼──┘
                                 │                          │
                    ┌────────────▼──────────────────────────▼────────────┐
                    │              StreamGuard Backend                     │
                    │  Node.js 20 · Express · WebSocket (ws)              │
                    │                                                      │
                    │  ┌─────────┐ ┌─────────┐ ┌────────┐ ┌──────────┐  │
                    │  │  Chat   │ │ Revenue │ │ Fraud  │ │   Bot    │  │
                    │  │ Service │ │ Service │ │Service │ │ Service  │  │
                    │  └────┬────┘ └────┬────┘ └───┬────┘ └────┬─────┘  │
                    │       │           │           │           │         │
                    │  ┌────▼───────────▼───────────▼───────────▼──────┐ │
                    │  │              PostgreSQL 16                      │ │
                    │  └────────────────────────────────────────────────┘ │
                    │                                                      │
                    │  ┌────────────────────────────────────────────────┐ │
                    │  │        WebSocket Server  (/ws)                  │ │
                    │  └──────────────┬─────────────────────────────────┘ │
                    └─────────────────┼────────────────────────────────────┘
                                      │ JWT-authenticated WS frames
               ┌──────────────────────┼──────────────────────────┐
               │                      │                           │
    ┌──────────▼──────────┐           │              ┌────────────▼──────────┐
    │   React Web Dashboard│           │              │  Flutter Mobile App    │
    │   (Vite + Tailwind)  │           │              │  (Riverpod + Dio)      │
    └─────────────────────┘           │              └───────────────────────┘
                                      │
                    ┌─────────────────▼──────────────────┐
                    │           Anthropic API              │
                    │   claude-haiku-4-5 (bot responses)  │
                    └────────────────────────────────────┘
```

## Data Flows

### 1. Chat Ingestion
```
Twitch IRC → tmi.js (IrcService) → ChatService.processMessage()
  → INSERT chat_messages
  → check flag_rules
  → if match: TwitchService.timeoutUser() / banUser()
  → broadcast(CHAT_MESSAGE) → WebSocket → Dashboard live feed
```

### 2. Revenue / EventSub
```
Twitch EventSub POST /api/v1/revenue/webhook
  → verify HMAC-SHA256 signature
  → RevenueService.handleEventSub()
  → INSERT revenue_events
  → broadcast(REVENUE_EVENT) → Dashboard
```

### 3. Claude Bot
```
Twitch viewer: "!ask What is XYZ?"
  → IrcService emits 'message'
  → BotService.handleCommand()
  → check cooldown (bot_user_cooldowns)
  → Anthropic API (claude-haiku-4-5)
  → IrcService.sendMessage() → Twitch chat
  → INSERT bot_interactions
  → broadcast(BOT_RESPONSE) → Dashboard
```

### 4. Fraud Detection
```
AnalyticsService polls viewer count every 60s
  → compare vs chat message count (last 5 min)
  → if ratio < 2%: FraudService.createAlert()
  → INSERT fraud_alerts
  → broadcast(FRAUD_ALERT) → Dashboard alert banner
```

### 5. Evidence Capture
```
Operator clicks "Capture Incident" → POST /api/v1/evidence/incidents
  → EvidenceService.captureIncident()
  → fetch last 50 chat messages + current viewer count
  → INSERT incidents (with chat_snapshot JSONB)
  → return full incident for display
```

## PostgreSQL Schema

| Table | Purpose |
|---|---|
| `users` | Operator account (single user) |
| `refresh_tokens` | JWT refresh token hashes |
| `chat_messages` | Every IRC message received |
| `flag_rules` | Keyword/regex moderation rules |
| `stream_sessions` | Each broadcast session |
| `revenue_events` | Subs, bits, raids, gifts |
| `fraud_alerts` | Detected anomalies |
| `bot_config` | Claude bot settings (singleton) |
| `bot_interactions` | Log of all `!ask` Q&A pairs |
| `bot_user_cooldowns` | Per-viewer cooldown timestamps |
| `viewer_snapshots` | Viewer count time series |
| `incidents` | Evidence captures with chat snapshots |
| `incident_annotations` | Notes added to incidents |

## WebSocket Event Catalog

| Event | Payload | Triggered by |
|---|---|---|
| `CHAT_MESSAGE` | Full `chat_messages` row | Every IRC message |
| `VIEWER_UPDATE` | `{ viewerCount, timestamp }` | Every 60s poll |
| `FRAUD_ALERT` | Full `fraud_alerts` row | Anomaly detected |
| `REVENUE_EVENT` | Full `revenue_events` row | EventSub notification |
| `BOT_RESPONSE` | Full `bot_interactions` row | Bot replies in chat |
| `STREAM_STATUS` | `{ online, sessionId, title? }` | stream.online/offline |

## Authentication Flow

```
1. POST /api/v1/auth/login { username, password }
   ← { accessToken (JWT 24h), refreshToken (random hex, 30d) }
   ← Set-Cookie: streamguard_token=<accessToken>; HttpOnly; Secure; SameSite=Strict

2. All API requests: Authorization: Bearer <accessToken>  OR cookie

3. WS connection: ws://host/ws?token=<accessToken>

4. On 401: POST /api/v1/auth/refresh { refreshToken }
   ← new { accessToken, refreshToken }
   (old refresh token deleted from DB)
```
