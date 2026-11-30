# PRD: React Native Kanban Starter & Level-Based Challenge

_Working title: **KanbanLab** · Format: starter codebase + progressive levels · Platform: iOS & Android_

## 1. Overview

KanbanLab is a Trello-style app (boards, lists, cards) delivered as a **starter project** for a hands-on learning challenge. The starter ships with a deliberately minimal feature set: local CRUD, basic UI and a mock REST backend with no sync logic. The developer then builds on it level by level, adding drag-and-drop, authentication, sync and so on. The reference solution for each level stays hidden until the developer finishes that level.

The product has two parts:

1. **The starter app**, a working but intentionally naive React Native codebase.
2. **The level curriculum**, a sequence of well-specified challenges, each with acceptance criteria and a locked reference solution.

## 2. Goals and Non-Goals

### Goals

- Give the developer a clean, runnable foundation in minutes, with no setup time spent on scaffolding.
- Make each level's gap obvious: the starter's limitations should be the natural motivation for the next feature.
- Hold back reference solutions so the developer builds and struggles first, then compares.
- Keep the starter small enough to read in one sitting.

### Non-Goals

- A production-ready Kanban product.
- Real backend infrastructure. The backend is a mock.
- Visual polish beyond basic, functional UI.
- Solving sync, auth or drag-and-drop in the starter. These are the levels.

## 3. Target User

A React Native developer, from intermediate to senior, who wants realistic practice on problems that appear in production apps: gesture-driven UI, state architecture, authentication flows, offline-first data and conflict resolution. They are comfortable with TypeScript and want to compare their own architecture against a reference.

## 4. Starter Scope (Level 0)

### 4.1 Tech Foundation

| Area       | Requirement                                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| Framework  | Expo (preferred) or bare React Native                                                                                    |
| Language   | TypeScript, strict mode on                                                                                               |
| Navigation | React Navigation (or Expo Router) configured with at least: Boards screen, Board detail screen                           |
| State      | Simple in-memory state or naive local storage (e.g. AsyncStorage). No architectural opinion that pre-solves later levels |
| Tooling    | ESLint, Prettier, README with run instructions                                                                           |

### 4.2 Functional Requirements

**Boards**

- FR-1: Create, rename and delete boards.
- FR-2: View a list of all boards.
- FR-3: Tap a board to open its detail screen.
  **Lists (columns)**

- FR-4: Create, rename and delete lists within a board.
- FR-5: Lists display in a fixed, creation-based order.
  **Cards**

- FR-6: Create, edit (title and description) and delete cards within a list.
- FR-7: Cards display in a fixed, creation-based order within a list.
  **Persistence**

- FR-8: Data lives in memory or naive storage only. Persistence across app restarts is optional and, if present, must be simple (e.g. serialize the whole state).

### 4.3 Mock REST Backend

- A mock REST API (e.g. json-server, MSW or a small Express app) exposing CRUD endpoints for boards, lists and cards.
- **No sync logic.** No timestamps for conflict resolution, no versioning, no change feeds, no idempotency keys.
- No authentication on any endpoint.
- The starter app may either ignore the backend entirely or call it in a basic fire-and-forget way. The decision must be documented in the README so that Level 3 starts from a known baseline.

### 4.4 UI Requirements

- Basic, functional components built with core React Native primitives (or a minimal component set).
- **No drag-and-drop.** Reordering is not possible.
- **No authentication.** There are no login screens and no user concept.
- Loading and empty states are optional and basic.

### 4.5 Explicit Exclusions in the Starter

- Drag-and-drop or any reordering
- Auth, users or sessions
- Real-time updates

## 5. Level Curriculum

The levels below are a proposed progression. Each builds on the previous level's code.

| Level         | Theme         | Developer builds                                                                | Key challenge                                                                        |
| ------------- | ------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 0             | Starter       | Nothing; this is the provided baseline                                          | Understand the codebase                                                              |
| 1             | Drag-and-drop | Reorder cards within a list, move cards across lists, reorder lists             | Gesture handling, smooth animation, stable ordering model (e.g. fractional indexing) |
| 2             | Auth          | Sign up, login, logout, secure token storage, protected routes, per-user boards | Auth state architecture, token refresh, navigation guards                            |
| 3             | Sync          | Persist changes to the backend, optimistic updates, loading and error handling  | Server/client state separation, retries, rollback                                    |
| 4             | Offline-first | Offline queue, background sync, conflict resolution                             | Data model changes, idempotency, last-write-wins vs merge                            |
| 5 _(stretch)_ | Collaboration | Real-time updates across devices, presence                                      | WebSocket or SSE integration, reconciliation                                         |

_Assumption: levels 1–4 are the core path implied by the description (drag-and-drop, auth, sync). Level 5 is optional._

## 6. Level Mechanics

Each level ships with the following:

1. **Brief:** a one-page problem statement with user stories.
2. **Acceptance criteria:** testable checklist items.
3. **Backend changes:** any new mock endpoints or behaviors needed (e.g. auth endpoints at Level 2).
4. **Hidden reference solution:** a complete implementation, held back until the developer marks the level as finished.
5. **Comparison notes:** released with the reference, explaining architectural trade-offs and alternatives.

### Reference Solution Release Rules

- Each level's reference solution is **locked until the developer declares that level complete**.
- Completion is declared by the developer, optionally gated by a self-check against the acceptance criteria (and automated tests where provided).
- Reference code is delivered as a diff or branch against the starter and prior levels, so the developer can see exactly what changed.
- The developer's own solution is never overwritten by the reference.

## 7. Non-Functional Requirements

- **Runnability:** the starter runs on iOS simulator and Android emulator after `install` and `start`, with no extra configuration.
- **Readability:** target under roughly 1,500 lines of application code in the starter.
- **Type safety:** no `any` in the starter's domain models. Types for Board, List and Card are shared with the mock backend.
- **Extensibility:** the starter must not pre-solve later levels. For example, the data model should allow adding an order field, but it should not already include one.
- **Testability:** at least a minimal test setup (Jest and React Native Testing Library) so developers can add tests per level.

## 8. Data Model (Starter)

```
Board { id, title }
List  { id, boardId, title }
Card  { id, listId, title, description? }
```

Notes: ordering is implicit (array order or creation order). There are no `userId`, `updatedAt`, `version` or `position` fields in the starter. They arrive in later levels.

## 9. Success Metrics

- The starter reaches a running state in under 10 minutes from clone.
- All Level 0 functional requirements pass manual QA on both platforms.
- A developer can state the starter's limitations (no reordering, no auth, no sync) after reading the README alone.
- For each level, acceptance criteria are specific enough that two reviewers independently reach the same pass or fail verdict.

## 10. Risks and Open Questions

| Item                 | Notes                                                                                                      |
| -------------------- | ---------------------------------------------------------------------------------------------------------- |
| Expo vs bare RN      | Expo is faster to start. Bare RN is needed if later levels require custom native modules. Decide up front. |
| Local storage choice | AsyncStorage is naive but simple. Choosing SQLite or MMKV now would pre-empt Level 4 decisions.            |
| Mock backend tool    | json-server is quick but poor at auth. MSW or a small Express server gives more room for Levels 2–4.       |
| Solution gating      | Honor-system gating is simplest. Automated tests as a gate adds effort but gives stronger signal.          |
| Level count          | Confirm whether Level 5 (collaboration) is in scope.                                                       |

## 11. Deliverables Checklist

- [ ] Starter repository (app and mock backend) with README
- [ ] Level 1–4 briefs with acceptance criteria
- [ ] Mock backend extensions per level
- [ ] Locked reference solutions (one per level) with comparison notes
- [ ] Minimal test setup and example tests
