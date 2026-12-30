# Architecture Overview

## 5-Layer Topology

1. **Client (Track A — React + Vite):** Day-by-day board, budget/conflict feedback, session log, and AI Concierge Q&A.
2. **Application API Layer (Express.js):** JWT auth, trip/venue endpoints, AI constraint-grounded Q&A, and Admin venue uploads.
3. **Board Sync Gateway (Socket.io `/trip`):** Namespaced rooms keyed by `tripId`, handshake JWT validation, presence, chat, voting, and board updates.
4. **AI Concierge & Logistics Services:** Hard-constraint filtering (`filterCandidates`), weighted ranking (`rankCandidates`), schedule/budget conflict detection, and cent-exact budget splits.
5. **Persistence Layer (MongoDB + Mongoose):** Single shared connection pool across HTTP and WebSocket entry points.

## Optimistic Concurrency Control

`ItineraryItem` tracks a `positionVersion` integer. Moves (`trip.board.move`) require `expectedVersion` and reject non-locked stale writes via `findOneAndUpdate`, emitting `trip.board.conflict` with the authoritative server document so clients reconcile without row locks.

## RBAC Matrix

| Role | Scope |
| :--- | :--- |
| `viewer` | Read board state, join room, view chat |
| `planner` | Pin/move drafting items, cast votes, chat, ask AI Concierge |
| `leader` | Open votes, lock/override items, manage room settings |
| `admin` | Upload/validate destination venue datasets |