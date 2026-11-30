# Level 1 — Drag-and-drop

## Brief

Right now lists and cards are locked in creation order. That is fine for a demo and
useless for a real board: you cannot reprioritise work or move it through a workflow.
Your job is to make ordering editable — reorder cards inside a list, move cards between
lists, and reorder the lists themselves.

This is the first level where the data model has to change. Cards and lists are stored
as arrays today, and order is "whatever position the array happens to be in". That works
until you need to move one item: you either splice arrays on every drag or you invent an
ordering scheme. Think about which one survives Level 4, where two devices edit order at
the same time.

### User stories

- As a user, I can drag a card within its list to change its order, and the new order
  survives an app restart.
- As a user, I can drag a card onto another list to move it there, at the position I
  drop it.
- As a user, I can drag a list left or right to reorder lists within a board.
- As a user, dragging feels responsive: the card follows my finger and the drop target
  is obvious.
- As a user, if I make a mistake, the card ends up exactly where I dropped it — no
  teleporting back or landing one slot off.

## Key challenge

Gesture handling, smooth animation, and a **stable ordering model**. Adding a `position`
field is the obvious move; fractional indexing (order values with gaps, so a move rewrites
one row) is the one that scales to sync. Pick deliberately and be able to defend it.

## Acceptance criteria

- [ ] A card can be dragged within its list and the order updates on drop.
- [ ] A card can be dragged from one list to another and appears at the dropped index in
      the target list.
- [ ] Lists can be reordered by drag within a board.
- [ ] Order survives a reload of the screen, and you add whatever local persistence is
      needed to keep it across an app restart (the starter is memory-only).
- [ ] Dropping a card does not shift it by one position, and cancelling a drag leaves
      the order unchanged.
- [ ] Reordering an empty list or dragging the only card in a list does not crash.
- [ ] The domain model is extended deliberately (e.g. `position`) and the README or a
      short note explains the ordering scheme chosen.
- [ ] No regression: create/rename/delete for boards, lists and cards still work.
- [ ] `bun run typecheck`, `bun run lint` and `bun run test` pass.
- [ ] Tests cover the ordering logic (e.g. move-into-the-middle produces the expected
      order) independently of the gesture layer.

## Backend changes

- Extend lists and cards with the ordering field you chose.
- Update `server/index.ts` responses so cards/lists come back in the correct order.
- `POST /cards` and `POST /lists` assign an order value at the end of the target.
- Add `PATCH` support for the ordering field (reorder within a list, move to another
  list — which also changes `listId`, reorder lists within a board).
- The app may keep ignoring the backend this level, but the contract must stay honest.

## Reference solution (locked)

Unlocks when you declare Level 1 complete. Ships as a diff against the starter plus
this brief, with comparison notes covering: fractional indexing vs. array splicing,
why the gesture layer is separated from the ordering reducer, and how the ordering
scheme was chosen to survive Level 4's conflict resolution.
