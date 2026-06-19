# StreamGuard API Reference

## Base URL

```
http://localhost:3001/api/v1
```

## Authentication

All routes (except `/auth/login`, `/auth/register`, `/revenue/webhook`) require a valid JWT.

**Header:**
```
Authorization: Bearer <accessToken>
```

**Cookie (browser):** `streamguard_token=<accessToken>` (httpOnly, set on login)

## Standard Response Shapes

**Success:**
```json
{ "success": true, "data": { ... } }
```

**Error:**
```json
{ "success": false, "error": { "code": "ERROR_CODE", "message": "Human readable" } }
```

**Validation error:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [{ "field": "username", "message": "Required" }]
  }
}
```

---

## Auth

### POST /auth/register
Register a new operator account.

**Body:** `{ username: string, password: string (min 8) }`

**Response 201:** `{ user: { id, username, role, created_at } }`

---

### POST /auth/login
Authenticate and receive tokens.

**Body:** `{ username: string, password: string }`

**Response 200:**
```json
{
  "data": {
    "user": { "id": "uuid", "username": "anoop", "role": "admin" },
    "accessToken": "eyJ...",
    "refreshToken": "hex64chars"
  }
}
```
Also sets `streamguard_token` httpOnly cookie.

---

### POST /auth/refresh
Exchange a refresh token for a new access token.

**Body:** `{ refreshToken: string }`

**Response 200:** `{ accessToken, refreshToken }`

---

### POST /auth/logout
Invalidate the current refresh token.

**Body:** `{ refreshToken: string }`

**Response 200:** `{ message: "Logged out" }`

---

### GET /auth/me
Returns the authenticated user's profile.

**Response 200:** `{ user: { id, username, role, created_at } }`

---

## Chat

### GET /chat/messages
Returns paginated chat messages.

**Query params:** `limit` (default 50), `offset`, `flagged` (true/false), `startDate`, `endDate`

**Response 200:** `{ messages: [...] }`

---

### GET /chat/messages/:id
Single message by ID.

**Response 200:** `{ message: { id, channel_id, username, message, message_type, flagged, created_at, ... } }`

---

### GET /chat/rules
Returns all flag rules.

**Response 200:** `{ rules: [{ id, pattern, pattern_type, action, duration, reason, is_active }] }`

---

### POST /chat/rules
Create a flag rule.

**Body:**
```json
{
  "pattern": "badword",
  "patternType": "keyword",
  "action": "timeout",
  "duration": 600,
  "reason": "Profanity",
  "isActive": true
}
```

**Response 201:** `{ rule: { ... } }`

---

### PUT /chat/rules/:id
Update a flag rule (partial update).

**Body:** Same fields as POST, all optional.

**Response 200:** `{ rule: { ... } }`

---

### DELETE /chat/rules/:id
Delete a flag rule.

**Response 200:** `{ message: "Rule deleted" }`

---

### GET /chat/stats
Aggregate statistics.

**Query params:** `startDate`, `endDate`

**Response 200:** `{ stats: { message_count, unique_chatters, flagged_count } }`

---

## Revenue

### POST /revenue/webhook
Twitch EventSub notification. **No JWT required — Twitch HMAC signature verified.**

**Headers:** `Twitch-Eventsub-Message-Id`, `Twitch-Eventsub-Message-Timestamp`, `Twitch-Eventsub-Message-Signature`

**Response:** 204 (notification) or 200 with challenge (verification)

---

### GET /revenue/events
Paginated revenue events.

**Query params:** `limit`, `offset`, `eventType` (sub/gift_sub/cheer/raid), `startDate`, `endDate`

**Response 200:** `{ events: [{ id, event_type, username, amount, tier, quantity, created_at }] }`

---

### GET /revenue/summary
Revenue totals grouped by event type.

**Query params:** `startDate`, `endDate`

**Response 200:** `{ summary: [{ event_type, count, total_amount }] }`

---

### POST /revenue/sessions
Start a stream session.

**Body:** `{ title: string }`

**Response 201:** `{ session: { id, stream_title, started_at } }`

---

### PUT /revenue/sessions/:id/end
End a stream session.

**Response 200:** `{ session: { ..., ended_at } }`

---

## Fraud

### GET /fraud/alerts
Paginated fraud alerts.

**Query params:** `limit`, `offset`, `severity` (low/medium/high/critical), `resolved` (true/false), `startDate`, `endDate`

**Response 200:** `{ alerts: [{ id, alert_type, severity, description, resolved, created_at }] }`

---

### PUT /fraud/alerts/:id/resolve
Mark an alert as resolved.

**Body:** `{ notes: string }`

**Response 200:** `{ alert: { ..., resolved: true, resolved_at, resolution_notes } }`

---

### GET /fraud/stats
Alert counts by severity.

**Response 200:** `{ stats: [{ severity, total, resolved_count }] }`

---

## Bot

### GET /bot/config
Returns bot configuration.

**Response 200:** `{ config: { id, system_prompt, is_enabled, cooldown_seconds, max_response_length } }`

---

### PUT /bot/config
Update bot configuration.

**Body:** (all optional)
```json
{
  "systemPrompt": "...",
  "isEnabled": true,
  "cooldownSeconds": 30,
  "maxResponseLength": 200
}
```

**Response 200:** `{ config: { ... } }`

---

### GET /bot/interactions
Paginated interaction log.

**Query params:** `limit`, `offset`

**Response 200:** `{ interactions: [{ id, username, user_message, bot_response, tokens_used, created_at }] }`

---

## Analytics

### GET /analytics/stats
Aggregate stream statistics.

**Query params:** `startDate`, `endDate`

**Response 200:** `{ stats: { session_count, total_hours, avg_viewers, peak_viewers } }`

---

### GET /analytics/sessions
Paginated session list with computed stats.

**Query params:** `limit`, `offset`

**Response 200:** `{ sessions: [{ id, stream_title, started_at, ended_at, duration_seconds, peak_viewers, avg_viewers }] }`

---

### GET /analytics/sessions/:id
Single session with full stats.

**Response 200:** `{ session: { ... } }`

---

### GET /analytics/viewer-history
Viewer count time series.

**Query params:** `sessionId` (UUID, optional), `startDate`, `endDate`

**Response 200:** `{ history: [{ id, session_id, viewer_count, created_at }] }`

---

## Evidence

### POST /evidence/incidents
Capture a new incident. Auto-fetches last 50 chat messages + current viewer count.

**Body:**
```json
{
  "title": "Viewbot attack",
  "description": "Viewer count spiked from 200 to 5000 in 30 seconds...",
  "tags": ["viewbot", "fraud"]
}
```

**Response 201:** `{ incident: { id, title, description, tags, chat_snapshot, viewer_count, created_at } }`

---

### GET /evidence/incidents
Paginated incidents.

**Query params:** `limit`, `offset`, `tags` (comma-separated)

**Response 200:** `{ incidents: [...] }`

---

### GET /evidence/incidents/:id
Single incident with annotations.

**Response 200:** `{ incident: { ..., annotations: [...] } }`

---

### PUT /evidence/incidents/:id
Update title/description/tags.

**Response 200:** `{ incident: { ... } }`

---

### DELETE /evidence/incidents/:id
Delete an incident.

**Response 200:** `{ message: "Incident deleted" }`

---

### GET /evidence/incidents/:id/export
Returns structured export payload (JSON).

**Response 200:** `{ exportedAt, incident, chatSnapshot, annotations }`

---

### POST /evidence/incidents/:id/annotations
Add an annotation.

**Body:** `{ text: string }`

**Response 201:** `{ annotation: { id, incident_id, text, author, created_at } }`

---

## WebSocket

### Connection

```
ws://localhost:3001/ws?token=<accessToken>
```

JWT is verified on connection. Invalid token closes with code 4001.

### Frame Format (server → client)

```json
{
  "event": "CHAT_MESSAGE",
  "data": { ... },
  "timestamp": "2026-06-19T10:00:00Z"
}
```

### Events

| Event | Data |
|---|---|
| `CHAT_MESSAGE` | Full `chat_messages` row |
| `VIEWER_UPDATE` | `{ viewerCount: number, timestamp: string }` |
| `FRAUD_ALERT` | Full `fraud_alerts` row |
| `REVENUE_EVENT` | Full `revenue_events` row |
| `BOT_RESPONSE` | Full `bot_interactions` row |
| `STREAM_STATUS` | `{ online: boolean, sessionId: string, title?: string }` |
