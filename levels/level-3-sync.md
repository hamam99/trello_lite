# Level 3 — Sync

## Brief

The starter never talks to the backend — it is local-only, and that was a documented
decision so this level starts from a known baseline. Make the app persist to the mock
API: every create, edit, delete and move should reach the server, and the server's state
should be the source of truth on next launch.

The naive version of this — send the request, await it, then update the UI — feels slow
because every tap waits on the network. The point of this level is **optimistic updates
with rollback**: apply the change locally at once, send it in the background, and if the
server rejects it, put the UI back and tell the user.

### User stories

- As a user, my boards, lists and cards are stored on the server and come back when I
  reopen the app or log in on another device.
- As a user, when I create or edit something, the change appears immediately — I never
  wait on a spinner for my own action.
- As a user, if a change fails to save, I am told, and the UI reflects reality (rolled
  back), not a lie.
- As a user, while the initial load is happening I see a loading state, and if it fails I
  see an error with a way to retry.
- As a user, I can delete a board and it stays deleted after a restart.

## Key challenge

Server/client state separation, retries, and rollback. You need to distinguish "what the
user sees" from "what the server confirmed", and you need a failure path that is not just
a console warning.

## Acceptance criteria

- [ ] On login, the app fetches the user's boards/lists/cards and renders them.
- [ ] Initial load shows a loading state; a failed load shows an error and a retry action.
- [ ] Create, rename, delete and reorder for boards/lists/cards all persist to the API.
- [ ] Updates are optimistic: the UI changes before the network responds.
- [ ] A rejected/failed mutation rolls the UI back to the last confirmed state and
      surfaces an error to the user.
- [ ] Failed requests are retried a bounded number of times before giving up.
- [ ] State restored from the server after a restart matches what the user last saw.
- [ ] No duplicate entities are created when a request is retried.
- [ ] `bun run typecheck`, `bun run lint` and `bun run test` pass.
- [ ] Tests cover the optimistic-update reducer (apply, confirm, rollback) with a fake
      client.

## Backend changes

- The app now consumes the existing CRUD endpoints from Levels 0–2.
- Add request latency to the mock server so loading and optimistic behaviour are
  observable.
- Add a way to force a failure (e.g. a header or a query flag) so rollback can be tested
  deliberately.
- Return consistent error shapes with a status code and message.
- Keep endpoints idempotent enough that a retried create does not duplicate a row
  (accept a client-generated id, or echo it back).

## Reference solution (locked)

Unlocks when you declare Level 3 complete. Ships as a diff against Level 2's code with
comparison notes covering: server/client state separation, how optimistic mutations and
rollback were modelled, the retry strategy, and why the chosen layer is the right seam
for Level 4's offline queue.
