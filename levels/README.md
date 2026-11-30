# KanbanLab — Level Curriculum

The starter you just cloned is **Level 0**. It runs, it stores data locally, and it
deliberately stops short of every hard problem. Each level below closes one of those
gaps, building on the previous level's code.

Work through the levels in order. Level 1 changes the data model that Levels 3 and 4
depend on, so skipping ahead usually means redoing work.

| Level          | Theme         | You build                                                     |
| -------------- | ------------- | ------------------------------------------------------------- |
| 0              | Starter       | Nothing — this is the baseline you were given                 |
| 1              | Drag-and-drop | Reorder cards in a list, move cards across lists, reorder lists |
| 2              | Auth          | Sign up, login, logout, token storage, protected routes, per-user boards |
| 3              | Sync          | Persist changes to the backend with optimistic updates and rollback |
| 4              | Offline-first | Offline queue, background sync, conflict resolution           |
| 5 _(stretch)_  | Collaboration | Real-time updates across devices and presence                 |

Level 5 is **not in scope** unless you decide to take it on. The core path is 1–4.

## How each level works

Every level ships with:

1. **Brief** — the problem statement and user stories.
2. **Acceptance criteria** — a checklist you can test against.
3. **Backend changes** — any new mock endpoints the level needs.
4. **Locked reference solution** — held back until you declare the level complete.
5. **Comparison notes** — released with the reference; explains trade-offs.

### Reference solution release rules

- A level's reference solution is **locked until you declare that level complete**.
- You declare completion yourself. Run the acceptance checklist (and any tests this
  repo provides) and be honest about the result.
- The reference arrives as a **diff or branch against the starter plus prior levels**,
  so you can see exactly what changed.
- **Your own solution is never overwritten.** The reference is additive; compare it,
  do not paste it over your work.

### Self-check before you unlock a level

Use the checklist in the level file. If you can tick every box by driving the app (and
by running `bun run typecheck && bun run lint && bun run test` where the level adds
tests), the level is done. Two people reading the same checklist should reach the same
verdict — that is the bar these criteria are written to.

## What the starter deliberately does not do

These are the gaps each level closes, not bugs:

- No reordering of any kind (Level 1)
- No users, login, or sessions (Level 2)
- No network calls from the app — it ignores the mock backend entirely (Level 3)
- No offline queue, retries, or conflict handling (Level 4)
- No real-time updates (Level 5)

See the root `README.md` for how the starter is wired.
