# Security Practices

## Secret Management

- **All secrets live in `backend/.env`** — never committed to git (listed in `.gitignore`)
- `backend/.env.example` contains only placeholder values with no actual secrets
- No secrets are referenced anywhere in source code — always `process.env.VARIABLE`
- Frontend (`web/`) never receives API keys, DB credentials, or Twitch tokens — all external calls go through the backend

## Authentication

### JWT Strategy
- Access tokens: short-lived (24h), signed with `JWT_SECRET` (HS256)
- Stored in **httpOnly, Secure, SameSite=Strict** cookies in the browser — not accessible to JavaScript
- Also accepted via `Authorization: Bearer` header for API clients
- WebSocket: token passed as query param on connect, verified server-side, connection closed on failure

### Refresh Tokens
- Random 64-byte hex string, 30-day expiry
- **Only the SHA-256 hash is stored in the database** — raw token never persisted
- Single-use: exchanging a refresh token deletes it and issues a new one
- Logout invalidates the specific refresh token

### Flutter Token Storage
- Access and refresh tokens stored via **flutter_secure_storage** (Keychain on iOS, Android Keystore on Android, libsecret on Linux)
- Never stored in SharedPreferences or plain files

## Database Security

- **Parameterized queries exclusively** — no string interpolation in SQL anywhere
- PostgreSQL user `streamguard_user` has only `CONNECT`, `SELECT`, `INSERT`, `UPDATE`, `DELETE` on the `streamguard` database — no `CREATE`/`DROP`/`TRUNCATE` in production
- Database not exposed on public ports (listen on `localhost` only)

```sql
-- Minimal privilege setup (run as postgres superuser):
REVOKE ALL ON DATABASE streamguard FROM PUBLIC;
GRANT CONNECT ON DATABASE streamguard TO streamguard_user;
```

## Nginx Security Headers

Configured in `docs/deployment.md`:
```nginx
add_header X-Frame-Options DENY;
add_header X-Content-Type-Options nosniff;
add_header Referrer-Policy strict-origin-when-cross-origin;
```

Add to Nginx for full hardening:
```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header Content-Security-Policy "default-src 'self'; connect-src 'self' wss://your-domain.com; script-src 'self'; style-src 'self' 'unsafe-inline'";
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()";
```

## Rate Limiting

| Limiter | Routes | Limit |
|---|---|---|
| `authLimiter` | `/auth/login`, `/auth/register`, `/auth/refresh` | 10 req / 15 min per IP |
| `apiLimiter` | All other routes | 100 req / 15 min per IP |
| `botLimiter` | `/bot/interactions` | 30 req / min per IP |

## Twitch Webhook Signature Verification

EventSub webhook endpoint (`POST /revenue/webhook`) verifies the Twitch HMAC-SHA256 signature before processing any payload:

```js
const hmacMessage = messageId + timestamp + rawBody;
const expectedSig = 'sha256=' + createHmac('sha256', TWITCH_CLIENT_SECRET).update(hmacMessage).digest('hex');
timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig));
```

- **`timingSafeEqual`** prevents timing attacks
- Raw body captured via Express `verify` callback before JSON parsing
- Returns 401 on signature mismatch

## Encryption at Rest

Sensitive tokens stored in the database (not currently used — Twitch tokens only live in `.env`) can be encrypted with AES-256-GCM via `backend/src/utils/crypto.js`:

- 12-byte random IV per encryption
- 16-byte GCM authentication tag
- Key derived from `ENCRYPTION_KEY` env var via SHA-256

## Input Validation

All user-supplied data is validated with **Zod** before touching the database or calling external APIs:

- Route body/query validated via `validate(schema)` middleware
- Types, lengths, and enum membership enforced at the boundary
- Zod errors return 422 with per-field details, never raw DB/runtime errors

## Helmet.js

Applied globally to every response:
```js
app.use(helmet());
```

Sets: `X-DNS-Prefetch-Control`, `Frameguard`, `HSTS`, `IE No Open`, `XSS Filter`, `No Sniff`, `Origin Agent Cluster`, `Permitted Cross-Domain Policies`, `Referrer-Policy`.

## CORS

```js
cors({ origin: config.webOrigin, credentials: true })
```

Only the explicit web origin (from `WEB_ORIGIN` env var) is allowed. Credentials (cookies) are permitted for the same-origin dashboard only.

## Deployment Checklist

- [ ] `NODE_ENV=production` is set in `.env`
- [ ] `JWT_SECRET` is a random string ≥ 32 chars
- [ ] `REFRESH_TOKEN_SECRET` is a different random string ≥ 32 chars
- [ ] `ENCRYPTION_KEY` is set to a random string ≥ 32 chars
- [ ] Database password is strong and unique
- [ ] UFW blocks all ports except 22, 80, 443
- [ ] SSL certificate is valid and auto-renewing
- [ ] PM2 `save` and `startup` configured for auto-restart
- [ ] `.env` not in git history (`git log --all -- backend/.env`)
- [ ] Twitch bot is moderator in channel
- [ ] EventSub subscriptions are verified active
