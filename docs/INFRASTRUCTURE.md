# Livacord Infrastructure Guide (Docker Compose, LiveKit SFU, Redis & Caddy TLS)

This document covers the self-hosted real-time media stack defined in `docker-compose.yml`: **LiveKit Server** (WebRTC SFU), **Redis** (LiveKit state & presence cache), **Caddy** (`wss://` TLS termination), and an optional **PostgreSQL** profile for backend development.

---

## 1. Quick Start

```bash
# 1. Create your local environment file (never commit `.env`)
cp .env.example .env

# 2. Start the core real-time media stack (redis + livekit + caddy)
docker compose up -d

# 3. (Optional) Include PostgreSQL 16 for backend API development
docker compose --profile database up -d
```

To stop and remove containers (preserving named volumes):

```bash
docker compose down
```

---

## 2. Port & Firewall Reference

| Port / Protocol | Service | Exposure | Purpose |
| :--- | :--- | :--- | :--- |
| `80/tcp` | `caddy` | Public / Host | HTTP-to-HTTPS redirect & Let's Encrypt ACME HTTP-01 challenge |
| `443/tcp`, `443/udp` | `caddy` | Public / Host | HTTPS & `wss://` LiveKit signaling proxy (HTTP/2 + HTTP/3) |
| `7880/tcp` | `livekit` | Host (dev) / Internal (prod) | LiveKit HTTP/WebSocket signaling & REST/Twirp API (`http://livekit:7880`) |
| `7881/tcp` | `livekit` | Public / Host | WebRTC ICE over TCP fallback when UDP is blocked |
| `7882/udp` | `livekit` | Public / Host | Single-port WebRTC UDP media mux (Docker Desktop & bridge friendly) |
| `50000-60000/udp` | `livekit` *(prod alt)* | Public / Host | Optional wide UDP range when running with `network_mode: host` on Linux |
| `3478/udp`, `5349/tcp` | `livekit` *(TURN, optional)* | Public / Host | Built-in TURN & TURN/TLS relay for restrictive corporate networks |
| `6379/tcp` | `redis` | `127.0.0.1` only | Redis state & presence cache (`redis:6379` inside `livacord_net`) |
| `5432/tcp` | `postgres` *(optional)* | `127.0.0.1` only | PostgreSQL 16 database (`--profile database`) |

---

## 3. Local vs. Production TLS (`wss://`) & Secret Rotation

### Local Development (`wss://localhost`)
- `.env.example` defaults to `LIVEKIT_DOMAIN=localhost` and `CADDY_TLS_MODE=internal`.
- Caddy provisions a local self-signed certificate so browsers can connect via `wss://localhost` (or directly via `ws://localhost:7880` for local testing).
- Align `frontend/.env` (`VITE_LIVEKIT_URL=ws://localhost:7880` or `wss://localhost`) and `backend/.env` (`LIVEKIT_HOST=http://localhost:7880` on host, or `http://livekit:7880` inside Compose).

### Production (`wss://rtc.example.com`)
1. Point an `A` / `AAAA` DNS record for your signaling domain (e.g., `rtc.example.com`) to your server's public IP and open `80/tcp`, `443/tcp`, `7881/tcp`, and `7882/udp` (or `50000-60000/udp`) on the firewall.
2. Update `.env` on the server (never commit it):
   - `LIVEKIT_DOMAIN=rtc.example.com`
   - `CADDY_TLS_MODE=ops@example.com` (Caddy automatically issues & renews Let's Encrypt TLS certificates)
   - `LIVEKIT_API_KEY=<unique-production-key>`
   - `LIVEKIT_API_SECRET=<random-secret-at-least-32-chars>` (e.g., `openssl rand -base64 32`)
3. For dedicated Linux production hosts, set `rtc.use_external_ip: true` in a mounted override or enable the commented `turn` block in `infra/livekit/livekit.yaml` for strict corporate NAT traversal.
4. Keep `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` strictly on the server/backend; they must **never** appear in `frontend/.env` or `frontend/dist/`.

---

## 4. Verification Commands

### Static Validation (No Daemon Required)
```bash
docker compose --env-file .env.example config --quiet
docker compose --env-file .env.example --profile database config --quiet
```

### Live Runtime Verification (Requires Running Docker Daemon)
```bash
# Start stack and check health status
docker compose --env-file .env.example up -d
docker compose ps

# Verify Redis health
docker compose exec -T redis redis-cli ping
# Expected: PONG

# Validate Caddyfile syntax inside container
docker compose exec -T caddy caddy validate --config /etc/caddy/Caddyfile

# Verify HTTPS -> LiveKit reverse proxy response
curl -skI https://localhost/
# Expected: HTTP/2 200 (or HTTP/1.1 200 OK) with security headers

# Tear down cleanly
docker compose down
```
