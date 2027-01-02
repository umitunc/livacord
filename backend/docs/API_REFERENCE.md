# Livacord Backend — API Reference (Single Source of Truth)

> **Status:** Issue #2 endpoints implemented (`health`, `rooms`, `members`). LiveKit token, presence, moderation, and message endpoints remain planned for upcoming issues (`#3`+).  
> **References:** [docs/REQUIREMENTS.md](../../docs/REQUIREMENTS.md) · [backend/AGENTS.md](../AGENTS.md) · [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)

---

## General Conventions

- **Base URL:** `/api` (workspace endpoints under `/api/workspace`)
- **Payload Casing:** `camelCase` in JSON requests/responses (`snake_case` in PostgreSQL via Prisma `@map`).
- **Authentication:** `Authorization: Bearer <token>` (HS256 JWT in `standalone` mode via `JWT_SECRET`, resolved via `AuthResolverPort`; `host-jwt` plugs into the same port in future phases).
- **Unified Response Envelope:**
  - Success:
    ```json
    { "success": true, "data": {}, "message": "Human-readable summary" }
    ```
  - Error:
    ```json
    { "success": false, "data": null, "code": "ROOM_FORBIDDEN", "message": "Summary", "errors": ["optional detail"] }
    ```
- **HTTP Status & Error Code Matrix:**
  - `400 Bad Request` (`INVALID_JSON`) — Malformed JSON body syntax.
  - `401 Unauthorized` (`UNAUTHORIZED`) — Missing, malformed, invalid, or expired Bearer token.
  - `403 Forbidden` (`ROOM_FORBIDDEN`) — Unauthorized access to a `private` room or restricted mutation.
  - `404 Not Found` (`ROOM_NOT_FOUND`, `MEMBER_NOT_FOUND`, `ROUTE_NOT_FOUND`) — Resource does not exist.
  - `409 Conflict` (`ROOM_SLUG_CONFLICT`) — Room slug already exists.
  - `422 Unprocessable Entity` (`VALIDATION_ERROR`, `LAST_ADMIN_PROTECTED`) — Schema validation failure or domain invariant violation.

---

## Implemented Endpoints (Issue #2)

### 1. Health Check
- **`GET /api/health`** *(public)*
  - **200 OK:** `{ "success": true, "data": { "status": "ok", "timestamp": "...", "uptimeSeconds": 12 }, "message": "Service is healthy" }`

### 2. Rooms CRUD (`/api/workspace/rooms`)

| Method | Path | Auth & RBAC | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/workspace/rooms?visibility=public\|private` | Authenticated; returns rooms passing `canAccessRoom` | `200`, `401`, `422` |
| `GET` | `/api/workspace/rooms/:slug` | Authenticated + `canAccessRoom` | `200`, `401`, `403`, `404`, `422` |
| `POST` | `/api/workspace/rooms` | Authenticated; creator auto-added as `admin` (+ `peerUserId` as `member` for P2P) | `201`, `400`, `401`, `409`, `422` |
| `PATCH` | `/api/workspace/rooms/:slug` | Authenticated + `canManageRoom` (global `admin`, room `admin` or `moderator`) | `200`, `400`, `401`, `403`, `404`, `422` |
| `DELETE` | `/api/workspace/rooms/:slug` | Authenticated + `canDeleteRoom` (global `admin` or room `admin`) | `200`, `401`, `403`, `404`, `422` |

**Example `POST /api/workspace/rooms` Request:**
```json
{
  "name": "Mimari İnceleme",
  "type": "voice_video",
  "visibility": "private",
  "allowedRoles": ["mentor", "admin"]
}
```
- `slug` is optional (auto-normalized from `name` with Turkish transliteration, or deterministic `p2p-<hash>` when `type: "p2p"` and `peerUserId` is set).
- `allowedRoles` must be non-empty when `visibility: "private"` and `type !== "p2p"`.
- Self-P2P (`peerUserId === caller.userId`) returns `422 VALIDATION_ERROR`.

**Example `RoomResponseDto` (`201 Created`):**
```json
{
  "success": true,
  "data": {
    "room": {
      "id": "uuid",
      "slug": "mimari-inceleme",
      "name": "Mimari İnceleme",
      "type": "voice_video",
      "visibility": "private",
      "allowedRoles": ["mentor", "admin"],
      "isLocked": false,
      "createdBy": "u-mentor",
      "memberCount": 1,
      "createdAt": "2026-12-31T12:00:00.000Z",
      "updatedAt": "2026-12-31T12:00:00.000Z"
    }
  },
  "message": "Room created"
}
```

### 3. Room Members CRUD (`/api/workspace/rooms/:slug/members`)

| Method | Path | Auth & RBAC | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/workspace/rooms/:slug/members` | Authenticated + `canAccessRoom` | `200`, `401`, `403`, `404`, `422` |
| `PUT` | `/api/workspace/rooms/:slug/members` | Authenticated + `canManageMembers` (global/room `admin`) + last-admin guard | `200`, `400`, `401`, `403`, `404`, `422` |
| `DELETE` | `/api/workspace/rooms/:slug/members/:userId` | Authenticated + `canManageMembers` → target check → last-admin guard | `200`, `401`, `403`, `404`, `422` |

**Example `PUT /api/workspace/rooms/:slug/members` Request:**
```json
{
  "externalUserId": "user-42",
  "role": "moderator"
}
```
- `DELETE` strictly checks: room exists (`404`) → caller is room/global `admin` (`403`) → target member exists (`404 MEMBER_NOT_FOUND`) → not last admin (`422 LAST_ADMIN_PROTECTED`).

---

## RBAC Policy Matrix

- **Global `admin` role** (case-insensitive): Can view, update, delete, and manage members of any room (still subject to last-admin protection).
- **`public` room:** Readable by any authenticated user.
- **`private` room:** Accessible iff global `admin`, explicit member in `room_members`, or role intersection with `allowedRoles` (case-insensitive). Unauthorized requests strictly return `403 ROOM_FORBIDDEN`.
- **Last-Admin Protection:** The sole member with `role: "admin"` cannot be demoted or removed (`422 LAST_ADMIN_PROTECTED`).

---

## Planned Endpoints (Upcoming — Issue #3+)

- `POST /api/workspace/rooms/:slug/token` — LiveKit JWT Access Token issuance (`FR-02`, `FR-03`) — **Issue #3**
- `RoomServiceClient.listParticipants` + Redis presence cache — **Issue #3**
- `POST /api/workspace/rooms/:slug/moderate` — LiveKit `mute` / `remove` moderation (`FR-11`) — **Issue #3+**
- `GET / POST /api/workspace/rooms/:slug/messages` — Room chat history & pinned notes (`FR-08`) — **Upcoming** *(DB table `room_messages` is already created in migration `0001_init_rooms`)*
