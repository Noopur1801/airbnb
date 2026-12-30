# API & WebSocket Reference

## REST Endpoints (`/api/v1`)

- `GET /health`: Service liveness check.
- `POST /api/v1/auth/register`: Register a user and return a short-lived JWT.
- `POST /api/v1/auth/login`: Authenticate credentials and return a JWT.
- `POST /api/v1/trips`: Create a Trip Room and generate an invite code.
- `POST /api/v1/trips/:id/items`: Pin a venue onto the itinerary board (pending submission).
- `GET /api/v1/destinations/:destination/venues`: Fetch destination venues, optionally filtered by `near=lat,lng` and `radiusKm`.
- `POST /api/v1/trips/:id/ai/ask`: Run hard-constraint filtering and ranking for a grounded AI Concierge response.
- `POST /api/v1/admin/venues/upload`: Admin-only bulk venue ingestion.

## WebSocket Envelope (`/trip`)

```json
{
  "event": "<event.name>",
  "tripId": "tr_44210",
  "payload": {},
  "ts": 1690000000123
}
```

### Core Events

- `trip.join` / `trip.state.sync`: Join room and hydrate items + recent messages.
- `trip.presence.update`: Participant join/leave notifications.
- `trip.board.move` / `trip.board.update` / `trip.board.conflict`: Version-checked moves, broadcasts, and conflict reconciliation.
- `trip.chat.message`: Persisted group chat (pending submission).
- `trip.vote.open` / `trip.vote.cast` / `trip.vote.resolved`: Contested-slot voting lifecycle (pending submission).
- `trip.sync.ping` / `trip.sync.pong`: Round-trip latency measurement.