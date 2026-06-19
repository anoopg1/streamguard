# StreamGuard

Self-hosted Twitch channel monitoring and defense system. Real-time chat monitoring, revenue tracking, fraud detection, Claude-powered chatbot, stream analytics, and evidence logging.

## Stack

- **Backend:** Node.js 20 + Express + PostgreSQL 16 + WebSocket
- **Web:** React 18 (Vite) + Tailwind CSS + TanStack Query + Zustand
- **Mobile:** Flutter + Riverpod
- **Deployment:** Hetzner VPS · Nginx · PM2

## Quick Start

### Prerequisites

- Node.js 20 LTS
- PostgreSQL 16
- Flutter SDK (for mobile)

### Backend

```bash
cd backend
cp .env.example .env        # fill in your values
npm install
npm run migrate
npm run dev
```

### Web

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

### Flutter

```bash
cd flutter
flutter pub get
flutter run
```

## Structure

```
streamguard/
├── backend/     # Express API, WebSocket, tmi.js IRC
├── web/         # React dashboard
├── flutter/     # Mobile + desktop app
└── docs/        # Architecture, API reference, deployment
```

## Docs

| File | Purpose |
|---|---|
| [Architecture](docs/architecture.md) | System design and data flow |
| [API Reference](docs/api.md) | Full REST + WebSocket API |
| [Deployment](docs/deployment.md) | VPS, Nginx, PM2 setup |
| [Twitch Setup](docs/twitch-setup.md) | OAuth, EventSub, IRC |
| [Security](docs/security.md) | Token management and practices |

## Modules

| Module | Description |
|---|---|
| `chat` | IRC ingestion, keyword flagging, auto-mod |
| `revenue` | EventSub subs/bits/raids, earnings tracking |
| `fraud` | Viewbot detection, follow spike alerts |
| `bot` | Claude-powered chat commands |
| `analytics` | Viewer counts, session history |
| `evidence` | Incident capture, PDF export |

## License

Private — all rights reserved.
