# AI Trip War Room

Collaborative Group Itinerary Canvas & Real-Time Logistics Engine (MERN Track — Option B).

## Repository Layout

- `server/`: Express REST API, Socket.io `/trip` gateway, Mongoose schemas, constraint/budget/conflict services, seed script, and Jest tests.
- `client/`: React + Vite multiplayer canvas, lobby, chat, and AI Concierge panel.

## Prerequisites

- Node.js (v18+ recommended)
- MongoDB (local instance or Atlas URI)

## Setup & Run

### 1. Backend

```bash
cd server
cp .env.example .env
npm run seed
npm run dev
```

### 2. Frontend

```bash
cd client
echo "VITE_API_URL=http://localhost:5000" > .env
npm run dev
```

## Testing

```bash
cd server
npm test
```

## Current Status & Incremental Log

- [x] Backend scaffolding, Mongoose models, auth/RBAC middleware, seed dataset, core services, and initial routes/gateway
- [x] Frontend Vite scaffolding and core components (`AuthPanel`, `TripLobby`, `WarRoom`)
- [ ] Pin-item REST route, chat/voting Socket.io handlers, and Jest test suite (pending submission)
- [ ] Measured sync drift, API P95 latency, AI Concierge P95 latency, and recorded demo walkthrough