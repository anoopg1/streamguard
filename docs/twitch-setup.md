# Twitch Setup Guide

## 1. Create a Twitch Developer Application

1. Go to [dev.twitch.tv/console/apps](https://dev.twitch.tv/console/apps)
2. Click **Register Your Application**
3. Fill in:
   - **Name:** StreamGuard (or any unique name)
   - **OAuth Redirect URLs:** `http://localhost:3000/callback` (for local token generation)
   - **Category:** Broadcasting Suite
4. Copy the **Client ID** and generate a **Client Secret**

Add to `backend/.env`:
```
TWITCH_CLIENT_ID=your_client_id
TWITCH_CLIENT_SECRET=your_client_secret
```

## 2. Obtain OAuth Tokens

StreamGuard needs a broadcaster token (for mod actions) and a separate bot token (for IRC chat).

### Broadcaster Token (for mod actions, stream info)

Open this URL in your browser (replace `CLIENT_ID`):
```
https://id.twitch.tv/oauth2/authorize
  ?client_id=CLIENT_ID
  &redirect_uri=http://localhost:3000/callback
  &response_type=code
  &scope=moderation:read+moderator:manage:banned_users+moderator:manage:chat_messages+channel:read:subscriptions
```

Exchange the `code` for tokens:
```bash
curl -X POST https://id.twitch.tv/oauth2/token \
  -d "client_id=CLIENT_ID" \
  -d "client_secret=CLIENT_SECRET" \
  -d "code=CODE_FROM_REDIRECT" \
  -d "grant_type=authorization_code" \
  -d "redirect_uri=http://localhost:3000/callback"
```

Add to `.env`:
```
TWITCH_ACCESS_TOKEN=<access_token>
TWITCH_REFRESH_TOKEN=<refresh_token>
TWITCH_BROADCASTER_ID=<your numeric user ID>
```

Get your broadcaster ID:
```bash
curl -H "Client-Id: CLIENT_ID" -H "Authorization: Bearer ACCESS_TOKEN" \
  https://api.twitch.tv/helix/users?login=your_channel_name
```

### Bot Account Token (for IRC chat messages)

Create a separate Twitch account for the bot (e.g. `myChannel_bot`). Generate a token using [twitchapps.com/tmi](https://twitchapps.com/tmi/) with that account.

Add to `.env`:
```
TWITCH_BOT_USERNAME=myChannel_bot
TWITCH_BOT_TOKEN=oauth:xxxxxxxxxxxxxx
TWITCH_CHANNEL_NAME=your_channel_name
```

## 3. Register EventSub Subscriptions

EventSub requires your server to be publicly reachable over HTTPS. Register subscriptions after deploying.

### Required subscription types

| Type | Purpose |
|---|---|
| `channel.subscribe` | New subscriptions |
| `channel.subscription.gift` | Gifted subs |
| `channel.cheer` | Bits cheers |
| `channel.raid` | Incoming raids |
| `stream.online` | Stream goes live |
| `stream.offline` | Stream ends |
| `channel.follow` (v2) | New followers (fraud detection) |

### Register a subscription (example: stream.online)

```bash
curl -X POST https://api.twitch.tv/helix/eventsub/subscriptions \
  -H "Authorization: Bearer $TWITCH_ACCESS_TOKEN" \
  -H "Client-Id: $TWITCH_CLIENT_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "stream.online",
    "version": "1",
    "condition": { "broadcaster_user_id": "YOUR_BROADCASTER_ID" },
    "transport": {
      "method": "webhook",
      "callback": "https://your-domain.com/api/v1/revenue/webhook",
      "secret": "YOUR_TWITCH_CLIENT_SECRET"
    }
  }'
```

Repeat for each subscription type. The webhook signature uses your `TWITCH_CLIENT_SECRET` as the HMAC key.

### Verify subscriptions are active

```bash
curl -H "Authorization: Bearer $TWITCH_ACCESS_TOKEN" \
     -H "Client-Id: $TWITCH_CLIENT_ID" \
     https://api.twitch.tv/helix/eventsub/subscriptions
```

## 4. Token Refresh

StreamGuard auto-refreshes the broadcaster access token on 401 responses using the stored refresh token. No manual action needed in normal operation.

If the refresh token expires (after 30 days of no use), repeat Step 2 to get new tokens and update `.env`, then restart the backend.

## 5. IRC Bot Setup

tmi.js connects automatically on startup using `TWITCH_BOT_USERNAME` and `TWITCH_BOT_TOKEN`. The bot must be a moderator in your channel for mod actions to work:

```
/mod myChannel_bot
```

## 6. Broadcaster ID Quick Reference

```bash
# Get your numeric broadcaster ID (needed for mod API calls)
curl -s \
  -H "Client-Id: $TWITCH_CLIENT_ID" \
  -H "Authorization: Bearer $TWITCH_ACCESS_TOKEN" \
  "https://api.twitch.tv/helix/users?login=$TWITCH_CHANNEL_NAME" \
  | jq '.data[0].id'
```
