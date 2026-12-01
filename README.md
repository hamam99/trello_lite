# KanbanLab

A Trello-style Kanban app for React Native, built as a **starter plus a level
curriculum**. You get a working, deliberately naive app in minutes, then build the hard
parts — drag-and-drop, auth, sync, offline-first — one level at a time. Reference
solutions stay locked until you finish each level.

This repo is **Level 0**. It is intentionally incomplete. That is the point.

## What works today

- Boards: create, rename, delete, open.
- Lists (columns): create, rename, delete inside a board.
- Cards: create, edit (title + description), delete inside a list.
- Ordering is creation order. Drag-and-drop does not exist yet.
- State persists locally in SQLite via op-sqlite + Drizzle. Restarting the app keeps it.

## What it deliberately does **not** do

- No reordering or drag-and-drop (Level 1).
- No users, login, or sessions (Level 2).
- **The app never calls the mock backend.** It is local-only. The backend exists as a
  documented contract for Level 3. This is the Level 3 baseline decision, made here on
  purpose so you start from a known state.
- No offline queue, retries, or conflict handling (Level 4).
- No real-time updates (Level 5, out of scope unless you take it on).

If you only read this README, the sentence to remember is: **no reordering, no auth,
no sync.**

## Requirements

- Node 22.11+ (the repo pins this in `package.json`).
- Bun 1.x (used for installs and the mock server script).
- Xcode + CocoaPods for iOS, Android Studio + an emulator for Android.
- React Native environment set up per the official guide.

## Run it

```sh
bun install

# iOS (first clone or after native deps change)
bundle install
bundle exec pod install
bun run ios

# Android
bun run android
```

Start Metro separately if your workflow needs it:

```sh
bun start
```

### Mock REST API (optional at Level 0)

```sh
bun run server
```

Listens on `http://localhost:4000`. Endpoints:

| Method | Path           | Notes                                  |
| ------ | -------------- | -------------------------------------- |
| GET    | `/boards`      | all boards                             |
| POST   | `/boards`      | `{ title }`                            |
| PATCH  | `/boards/:id`  | `{ title }`                            |
| DELETE | `/boards/:id`  | cascades to lists and cards            |
| GET    | `/lists`       | `?boardId=` filters                    |
| POST   | `/lists`       | `{ boardId, title }`                   |
| PATCH  | `/lists/:id`   | `{ title }`                            |
| DELETE | `/lists/:id`   | cascades to cards                      |
| GET    | `/cards`       | `?listId=` filters                     |
| POST   | `/cards`       | `{ listId, title, description? }`      |
| PATCH  | `/cards/:id`   | `{ title, description? }`              |
| DELETE | `/cards/:id`   |                                        |

No auth, no timestamps, no versioning, no idempotency keys — those arrive in later
levels. Data is in-memory and resets when the server restarts.

## Commands

```sh
bun run typecheck   # tsc --noEmit
bun run lint        # eslint
bun run test        # jest
bun run server      # mock REST API on :4000
```

## Project layout

```
App.tsx                     root: SafeAreaProvider → NavigationContainer
src/
  types/models.ts           Board / BoardList / Card / AppState (shared with the server)
  store/
    reducer.ts              pure reducer + createId
    useStoreZustand.ts      zustand + MMKV store (wired into BoardDetailScreen)
    useStoreZustandHelper.ts
    useStoreOpSQLite.ts     op-sqlite + Drizzle store (kept for reference)
    useStoreOpSQLiteHelper.ts
    useStoreWatermelonDB.ts WatermelonDB store: async actions + reactive queries
    useStoreWatermelonDBHelper.ts
    useStoreRealm.ts        earlier Realm store (kept for reference)
  db/
    schema.ts               Drizzle table definitions (boards, board_lists, cards)
    client.ts               op-sqlite connection + migrations
    watermelon/
      schema.ts             WatermelonDB schema
      models.ts             WatermelonDB models
      index.ts              WatermelonDB database + default-board seed
  navigation/
    types.ts                RootStackParamList
    RootNavigator.tsx       native stack: Boards → BoardDetail
  screens/
    BoardsScreen.tsx        board list + create/rename/delete
    BoardDetailScreen.tsx   horizontal columns for a board
  components/
    ListColumn.tsx          one column of cards
    PromptDialog.tsx        cross-platform modal input (title, optional description)
    RowActions.tsx          Edit / Delete row buttons
    EmptyState.tsx
__tests__/                  reducer + screen tests
server/                     mock Express API (not used by the app yet)
levels/                     Level 1–4 briefs and acceptance criteria
drizzle/                    generated SQL migrations bundled into the app
```

## Data model

```ts
Board     { id, title }
BoardList { id, boardId, title }   // PRD calls this `List`; renamed to avoid clashing with RN's List
Card      { id, listId, title, description? }
```

There is no `userId`, no `updatedAt`, no `version`, and no `position`. Ordering is array
order only. Adding `position` is Level 1's job; adding `userId` is Level 2's.

## Architecture notes

- **State** comes from a store helper. `BoardDetailScreen` currently consumes
  `useStoreZustandHelper`; the op-sqlite/Drizzle and WatermelonDB stores expose the same
  action names and selector hooks on their own persistence.
- **WatermelonDB alternative** (`src/store/useStoreWatermelonDB.ts`) keeps the same
  actions and `useBoard` / `useListsForBoard` / `useCardsForList` hooks, but they are
  async and reactive: writes run inside `database.write`, reads subscribe to
  `query().observe()`. `patches/@nozbe%2Fwatermelondb@0.28.0.patch` carries the two
  upstream fixes needed to compile it on React Native 0.88 / AGP 9.
- **Persistence** in the op-sqlite store goes through Drizzle (`src/db/schema.ts`). That
  store hydrates from SQLite on startup and queues each mutation so the UI updates
  immediately while the row is written in order. Schema changes are generated into
  `drizzle/` with `bun run db:generate`.
- **The reducer** (`src/store/reducer.ts`) holds the pure transitions and is still unit
  tested on its own. The store delegates every action to it.
- **Delete cascades** live in the reducer: deleting a board drops its lists and their
  cards; deleting a list drops its cards. The store mirrors that in its SQL deletes.
- **The mock server** shares the same `src/types/models.ts`, so the API contract and the
  app cannot drift apart.

## Levels

See [`levels/README.md`](./levels/README.md) for the curriculum and the reference-solution
rules. Each level file has a brief, user stories, acceptance criteria, backend changes,
and the gating rules for its locked reference.

## Not production

This is a learning starter. No error boundaries, no analytics, no deep links, no
accessibility audit, no polish beyond functional.
