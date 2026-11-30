# Level 4 — Offline-first

## Brief

Level 3 assumes the network is there. Real phones go through tunnels, lose signal in
lifts, and come back. Offline-first means the app works from the last-known data with no
network at all, queues the user's changes, and reconciles them when connectivity returns.

The hard part is not the queue — it is what happens when the same list was edited on two
devices while one was offline. Last-write-wins loses data. Naive merging duplicates
cards. You need a rule, and you need to be able to explain why it is safe.

### User stories

- As a user, I can open the app with no network and still see my boards from last time.
- As a user, I can create, edit, move and delete while offline; my changes show
  immediately and are held until I reconnect.
- As a user, when I come back online, my queued changes are sent automatically, in order,
  without me doing anything.
- As a user, if the same thing was changed on another device, the app ends in a
  predictable state and I am not shown duplicates or lost work.
- As a user, I can see that I am offline, and that I have unsynced changes.
- As a user, an operation that was applied twice (a retry after a timeout) does not
  duplicate a card.

## Key challenge

Data model changes, idempotency, and conflict resolution (last-write-wins vs. merge).
Decide what "conflict" even means for this model before you pick a strategy.

## Acceptance criteria

- [ ] With networking disabled, the app opens and shows cached boards/lists/cards.
- [ ] Offline mutations apply to local state immediately and are queued.
- [ ] Queued mutations survive an app restart (persisted, not in-memory only).
- [ ] On reconnect, the queue drains automatically and in order.
- [ ] A mutation sent twice (e.g. retry after a timeout) does not create duplicates
      (idempotency via client-generated ids or idempotency keys).
- [ ] A documented conflict rule is implemented (last-write-wins with a version/timestamp,
      or a merge), and a concurrent-edit scenario resolves to the documented outcome.
- [ ] The UI exposes offline/unsynced state clearly.
- [ ] After sync, local and server state agree (no duplicated or ghost entities).
- [ ] The data model change needed for conflict detection is explained in a short note.
- [ ] `bun run typecheck`, `bun run lint` and `bun run test` pass.
- [ ] Tests cover queue persistence, ordered draining, idempotent replay, and the
      conflict rule.

## Backend changes

- Add a version or `updatedAt` field to lists and cards for conflict detection.
- Accept idempotency: a repeated `POST` with the same client id returns the existing
  record instead of creating a new one.
- Return `409` (or a documented conflict payload) when a write is based on a stale
  version, so the client can apply its conflict rule.
- Add an endpoint or flag to simulate going offline/online, or document how to test it
  with the emulator's network controls.

## Reference solution (locked)

Unlocks when you declare Level 4 complete. Ships as a diff against Level 3's code with
comparison notes covering: the queue design, idempotency choice, the conflict-resolution
rule and why it fits this model, and how the Level 1 ordering scheme interacts with
merging concurrent reorders.
