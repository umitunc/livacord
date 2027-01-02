<div align="center">
  <p>
    <img src="docs/logo/livacord-amblem.png" alt="Livacord Icon Logo" width="128" />
  </p>
  <p>
    <img src="docs/logo/livacord-colored.png" alt="Livacord Wordmark" width="360" />
  </p>
  <p>
    <img src="docs/logo/livacord-maskod.png" alt="Livacord 3D Mascot" width="148" />
  </p>

  <h1>Livacord — Self-Hosted LiveKit Embeddable &amp; Standalone Communication Platform</h1>

  <p>
    <strong>Open-source, Dockerized LiveKit WebRTC SFU voice, video, 1080p60 screen-sharing, and team chat platform</strong><br />
    that embeds natively into existing React applications with RBAC &amp; JWT (zero duplicate user tables) or runs standalone on your own server.
  </p>

  <p>
    <img src="https://img.shields.io/badge/LiveKit-WebRTC%20SFU-00E5FF?style=for-the-badge&logo=webrtc&logoColor=white" alt="LiveKit SFU" />
    <img src="https://img.shields.io/badge/React%2019-TypeScript-1D6BFF?style=for-the-badge&logo=react&logoColor=white" alt="React TypeScript" />
    <img src="https://img.shields.io/badge/UI%20Kit-truncgil--uxigl-8B2CF5?style=for-the-badge" alt="truncgil-uxigl" />
    <img src="https://img.shields.io/badge/Architecture-Clean%20%26%20SOLID-FF2E7E?style=for-the-badge" alt="Clean Architecture" />
    <img src="https://img.shields.io/badge/Docker-Self--Hosted-10B981?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  </p>

  <p>
    <a href="#key-features">Features</a> ·
    <a href="#dual-deployment-modes">Deployment Modes</a> ·
    <a href="#ui-mockups">UI Mockups</a> ·
    <a href="#architecture--engineering-constitution">Architecture</a> ·
    <a href="#landing-page-i18n--geo-seo">Landing Page</a> ·
    <a href="#türkçe-özet">Türkçe</a>
  </p>
</div>

---

## Overview

**Livacord** brings a modern Discord-like real-time collaboration experience to organizations, software teams, and education/internship portals without sacrificing data sovereignty or duplicating user databases.

- **Portal:** [intern.truncgil.com](https://intern.truncgil.com)
- **Product Requirements Document (PRD):** [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)
- **Engineering Constitution:** [AGENTS.md](AGENTS.md)
- **UI Mockup Catalog:** [docs/mockup/README.md](docs/mockup/README.md)
- **Difficulty / Timeline:** `intermediate` · 8 weeks
- **Tech Stack:** `React` · `TypeScript` · `truncgil-uxigl` · `LiveKit` · `WebRTC` · `Node.js` · `PostgreSQL` · `Redis` · `Docker` · `Go`

---

## Key Features

| Code | Module | Description |
| :--- | :--- | :--- |
| `FR-01` | **Self-Hosted LiveKit SFU** | Docker Compose stack (`livekit/livekit-server` + Redis) with TLS (`wss://`) and low-latency UDP media routing (`< 20 ms`). |
| `FR-02` | **Zero-User-Table JWT Tokens** | Existing backend mints short-lived LiveKit JWT Access Tokens (`identity`, `name`, `VideoGrant`) from the host session. |
| `FR-03` | **Public & Private RBAC Rooms** | Public rooms visible to all authenticated users; private rooms strictly scoped by roles/members. Unauthorized token requests return `HTTP 403 Forbidden`. |
| `FR-04` | **Live Participant Previews** | Displays active participants inside each channel before joining via `RoomServiceClient.listParticipants` + Redis cache. |
| `FR-05` | **Native React & `truncgil-uxigl`** | Built natively with `@livekit/components-react`, `livekit-client`, and the corporate standard [`truncgil-uxigl`](https://uxigl.truncgil.com) design system. |
| `FR-06` | **ScreenShare Spotlight Stage** | Automatically focuses `Track.Source.ScreenShare` (1080p60 simulcast) on the main stage while arranging participant tiles in a strip. |
| `FR-07` | **Clean Session Lifecycle** | Full track disposal and state reset via `onDisconnected` on room switches and disconnects—zero ghost audio/video connections. |
| `FR-08` | **Real-Time Room Chat & Notes** | Persistent + LiveKit DataChannel chat paired with pinned working notes/links. |
| `FR-09` | **1-on-1 P2P Private Calls** | One-click private voice/video/screen-share room creation between two users. |
| `FR-10` | **Dual Mode (Embedded & Standalone)** | Inject host auth via `AuthAdapter` for embedded React usage or run standalone with corporate SSO and invite links. |
| `FR-11` | **Room Moderation (`roomAdmin`)** | Mute participants, kick users, lock rooms, and manage member permissions. |

---

## Dual Deployment Modes

### 1. Embedded Mode (Native React SDK)

Embed Livacord directly into an existing React portal (ERP, LMS, intern portal) sharing the host session, RBAC roles, and light/dark theme:

```tsx
import { WorkspaceProvider, LiveKitWorkspace } from '@livacord/react';
import { useHostAuth } from './auth/useHostAuth';

export function TeamRoomsPage() {
  const { user, getAccessToken } = useHostAuth();

  return (
    <WorkspaceProvider
      livekitUrl={import.meta.env.VITE_LIVEKIT_URL}
      authAdapter={{ user, getAccessToken }}
    >
      <LiveKitWorkspace theme="auto" />
    </WorkspaceProvider>
  );
}
```

### 2. Standalone Mode (Self-Hosted App)

Deploy on your own domain with corporate SSO (Truncgil SSO, GitHub Auth) and shareable room invite links via Docker Compose:

```bash
git clone https://github.com/umitunc/livacord
cd livacord
docker compose up -d
```

---

## UI Mockups (Dark & Light Mode)

High-resolution Dark & Light mode UI mockups designed with the Livacord brand palette and 3D mascot live in [docs/mockup/](docs/mockup/README.md):

| Screen | Dark Mode | Light Mode |
| :--- | :---: | :---: |
| **01 · Standalone Login & Welcome** (`FR-10`) | ![Standalone Login Dark](docs/mockup/01-login-standalone.jpg) | ![Standalone Login Light](docs/mockup/01-login-standalone-light.jpg) |
| **02 · Main Workspace — ScreenShare Spotlight** (`FR-04`–`FR-08`) | ![ScreenShare Stage Dark](docs/mockup/02-workspace-screenshare-stage.jpg) | ![ScreenShare Stage Light](docs/mockup/02-workspace-screenshare-stage-light.jpg) |
| **03 · 2×3 Voice/Video Grid, 1-1 P2P & Moderation** (`FR-09`, `FR-11`) | ![Grid & Moderation Dark](docs/mockup/03-voice-grid-p2p-moderation.jpg) | ![Grid & Moderation Light](docs/mockup/03-voice-grid-p2p-moderation-light.jpg) |
| **04 · Embedded Mode — Host Portal Integration** (`FR-02`, `FR-10`) | ![Embedded Mode Dark](docs/mockup/04-embedded-host-mode-dark.jpg) | ![Embedded Mode Light](docs/mockup/04-embedded-host-mode.jpg) |
| **05 · RBAC Room Modal & HTTP 403 Forbidden** (`FR-03`, `FR-11`) | ![RBAC & 403 Dark](docs/mockup/05-rbac-modals-and-403.jpg) | ![RBAC & 403 Light](docs/mockup/05-rbac-modals-and-403-light.jpg) |

---

## Architecture & Engineering Constitution

Every contributor and AI agent working in this repository follows [AGENTS.md](AGENTS.md):

```text
Presentation  ──▶  Application  ──▶  Domain  ◀──  Infrastructure
```

- **SOLID Principles:** Strict adherence to SRP, OCP, LSP, ISP, and DIP across backend and frontend modules.
- **Clean Architecture:** Framework-independent `domain/` core, single-responsibility `application/` use cases, `infrastructure/` adapters & DI container, and thin `presentation/` orchestrators.
- **Modularity & 300-Line Limit:** No source or stylesheet file may exceed **300 lines** (zero god-files).
- **Semantic Atomic Commits:** Conventional Commits (`feat`, `fix`, `refactor`, `docs`, `perf`, `test`, `chore`) with one buildable logical change per commit.
- **Zero Client Secrets:** `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` exist strictly on the backend and never enter frontend builds.

---

## Landing Page (i18n & GEO-SEO)

The [landing/](landing/) directory contains the modular React 19 + TypeScript + Vite landing page built with **`truncgil-uxigl`** (`WebGLAuroraCanvas`, `ThemeProvider`, `ToastProvider`):

- **Clean Architecture & SOLID:** Separate `domain/`, `application/`, `infrastructure/`, and `presentation/` layers.
- **Bilingual i18n (`TR` / `EN`):** Live language switcher (`?lang=tr` / `?lang=en`) with localized repositories and dynamic `<html lang>` + SEO meta synchronization.
- **GEO & Technical SEO:** Includes `public/robots.txt` (explicitly welcoming `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Bingbot`), `public/llms.txt`, bilingual `public/sitemap.xml`, JSON-LD `@graph` (`Organization`, `WebSite`, `SoftwareApplication`, `FAQPage`), and an interactive FAQ section.

```bash
cd landing
npm install
npm run dev      # http://localhost:5173
npm run build    # TypeScript check + optimized Vite production bundle
```

---

## Repository Structure

```text
livacord/
├── AGENTS.md                 # Engineering & commit constitution (SOLID, Clean Arch, <=300 lines)
├── README.md                 # Project documentation (EN + TR)
├── backend/                  # Node.js + Express + TS Clean Architecture API (RBAC, LiveKit JWT, presence)
├── frontend/                 # React 19 + TS + truncgil-uxigl workspace & Embedded SDK
├── docs/
│   ├── REQUIREMENTS.md       # Full Product Requirements Document (PRD)
│   ├── logo/                 # Brand logos, emblem, SVGs, and 3D mascot
│   └── mockup/               # High-resolution UI mockups & catalog
└── landing/                  # Modular React + TS + truncgil-uxigl landing page (i18n + GEO-SEO)
```

---

## Contributing & Workflow

1. Track all tasks via **GitHub Issues**; create a dedicated branch (`feature/<topic>`, `fix/<topic>`, or `docs/<topic>`).
2. Do not push directly to `main` in team workflows; merge via **Pull Request** and peer Code Review.
3. Follow [AGENTS.md](AGENTS.md) and [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) for architecture, 300-line modularity, `truncgil-uxigl` usage, and semantic atomic commits.

---

## Türkçe Özet

**Livacord**, mevcut web projelerine ikinci bir kullanıcı tablosu kurmadan RBAC uyumlu entegre olabilen veya kendi sunucunuzda bağımsız uygulama olarak çalışabilen, Dockerize edilmiş **LiveKit WebRTC SFU** tabanlı sesli/görüntülü görüşme, ekran paylaşımı ve yazışma platformudur.

- **Portal:** [intern.truncgil.com](https://intern.truncgil.com)
- **Gereksinim Kılavuzu (PRD):** [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)
- **Mühendislik Anayasası:** [AGENTS.md](AGENTS.md) (SOLID, Clean Architecture, maksimum 300 satır, Semantic Atomic Commit kuralları)
- **UI Mockup Kataloğu:** [docs/mockup/README.md](docs/mockup/README.md)
- **Tanıtım Sayfası (TR/EN + GEO-SEO):** [landing/README.md](landing/README.md)
