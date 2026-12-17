import { useEffect, useMemo, useRef, useState } from 'react';
import { create } from 'zustand';
import { and, eq, inArray, like, or } from 'drizzle-orm';

import type {
  AppState,
  Board,
  BoardList,
  Card,
  TimingLog,
  TimingOperation,
} from '../../types/models';
import { createId, reducer } from '../../db/reducer';
import { DEFAULT_BOARD_ID, DEFAULT_BOARD_TITLE } from '../../constants';
import { db, migrationsReady } from '../../db/drizzle/client';
import {
  boardLists,
  boards,
  cards as cardsTable,
} from '../../db/drizzle/schema';
import { StoreAction } from '../../types/StoreAction';
import { useShallow } from 'zustand/shallow';
import { upsertTimingLog } from '../timing';

export type Store = AppState &
  StoreAction & {
    revision: number;
    timingLogs: TimingLog[];
    recordTiming: (operation: TimingOperation, durationMs: number) => void;
  };

const defaultState: AppState = {
  boards: [{ id: DEFAULT_BOARD_ID, title: DEFAULT_BOARD_TITLE }],
  lists: [],
  cards: [],
};

// SQLite writes go through Drizzle, which is async. Actions stay synchronous
// (and return their entity immediately) while the writes are queued in order.
let writeQueue: Promise<unknown> = migrationsReady;
let mutationCount = 0;

function enqueueWrite(operation: () => Promise<unknown>): void {
  writeQueue = writeQueue.then(operation).catch(error => {
    console.warn('[useStoreOpSQLite] Failed to persist change', error);
  });
}

// SQLite caps a single statement at 32,766 bound variables (op-sqlite's bundled
// build uses the default). A card row binds 4 columns, so 10,000 cards would need
// 40,000 variables and the whole insert would fail. Keep each statement far below
// the ceiling.
const CARDS_PER_INSERT = 4000;

type CardRow = {
  id: string;
  listId: string;
  title: string;
  description: string | null;
};

function toRows(cards: Card[]): CardRow[] {
  return cards.map(card => ({
    id: card.id,
    listId: card.listId,
    title: card.title,
    description: card.description ?? null,
  }));
}

async function insertCards(cards: Card[]): Promise<void> {
  const rows = toRows(cards);

  await db.transaction(async tx => {
    for (let i = 0; i < rows.length; i += CARDS_PER_INSERT) {
      await tx.insert(cardsTable).values(rows.slice(i, i + CARDS_PER_INSERT));
    }
  });
}

// Cards are too large to keep in memory. Only boards and lists are hydrated
// into the store; every card read goes through SQLite.
async function loadState(): Promise<AppState> {
  const [boardRows, listRows] = await Promise.all([
    db.select().from(boards),
    db.select().from(boardLists),
  ]);

  return {
    boards: boardRows.map(board => ({ id: board.id, title: board.title })),
    lists: listRows.map(list => ({
      id: list.id,
      boardId: list.boardId,
      title: list.title,
    })),
    cards: [],
  };
}

export const useStoreDrizzle = create<Store>()((set, get) => ({
  ...defaultState,
  revision: 0,
  timingLogs: [],
  recordTiming: (operation, durationMs) =>
    set(state => ({
      timingLogs: upsertTimingLog(state.timingLogs, operation, durationMs),
    })),

  addList: title => {
    const list: BoardList = {
      id: createId(),
      boardId: DEFAULT_BOARD_ID,
      title,
    };
    mutationCount += 1;
    set(state => ({
      ...reducer(state, { type: 'ADD_LIST', list }),
      revision: state.revision + 1,
    }));
    enqueueWrite(() => db.insert(boardLists).values(list));
    return list;
  },

  renameList: (id, title) => {
    mutationCount += 1;
    set(state => ({
      ...reducer(state, { type: 'RENAME_LIST', id, title }),
      revision: state.revision + 1,
    }));
    enqueueWrite(() =>
      db.update(boardLists).set({ title }).where(eq(boardLists.id, id)),
    );
  },

  deleteList: id => {
    mutationCount += 1;
    set(state => ({
      ...reducer(state, { type: 'DELETE_LIST', id }),
      revision: state.revision + 1,
    }));
    enqueueWrite(async () => {
      await db.transaction(async tx => {
        await tx.delete(cardsTable).where(eq(cardsTable.listId, id));
        await tx.delete(boardLists).where(eq(boardLists.id, id));
      });
    });
  },

  addCard: (listId, title, description) => {
    const card: Card = { id: createId(), listId, title, description };
    mutationCount += 1;
    set(state => ({ ...state, revision: state.revision + 1 }));
    enqueueWrite(() =>
      db.insert(cardsTable).values({
        id: card.id,
        listId: card.listId,
        title: card.title,
        description: card.description ?? null,
      }),
    );
    return card;
  },

  addCards: cards => {
    if (cards.length === 0) {
      return;
    }
    mutationCount += 1;
    set(state => ({ ...state, revision: state.revision + 1 }));
    enqueueWrite(async () => {
      const startedAt = Date.now();
      await insertCards(cards);
      get().recordTiming('Bulk Insert Cards', Date.now() - startedAt);
    });
  },

  updateCard: (id, title, description) => {
    mutationCount += 1;
    set(state => ({ ...state, revision: state.revision + 1 }));
    // enqueueWrite(() =>
    //   db
    //     .update(cardsTable)
    //     .set({ title, description: description ?? null })
    //     .where(eq(cardsTable.id, id)),
    // );
    enqueueWrite(async () => {
      const startedAt = Date.now();
      await db
        .update(cardsTable)
        .set({ title, description: description ?? null })
        .where(eq(cardsTable.id, id));
      get().recordTiming('Update Card', Date.now() - startedAt);
    });
  },

  deleteCard: id => {
    mutationCount += 1;
    set(state => ({ ...state, revision: state.revision + 1 }));
    enqueueWrite(async () => {
      const startedAt = Date.now();
      await db.delete(cardsTable).where(eq(cardsTable.id, id));
      get().recordTiming('Delete Card', Date.now() - startedAt);
    });
  },
}));

async function hydrate(): Promise<void> {
  await migrationsReady;

  let state = await loadState();

  // First launch: mirror the seeded board the other stores start with.
  if (state.boards.length === 0) {
    await db.insert(boards).values(defaultState.boards);
    state = await loadState();
  }

  // A user action landed before the read finished; keep the in-memory state.
  if (mutationCount === 0) {
    useStoreDrizzle.setState(state);
  }
}

hydrate().catch(error => {
  console.warn('[useStoreOpSQLite] Failed to load persisted state', error);
});

export function useBoard(boardId: string): Board | undefined {
  return useStoreDrizzle(state =>
    state.boards.find(board => board.id === boardId),
  );
}

export function useListsForBoard(boardId: string): BoardList[] {
  return useStoreDrizzle(
    useShallow(state => state.lists.filter(list => list.boardId === boardId)),
  );
}

function useRevision(): number {
  return useStoreDrizzle(state => state.revision);
}

export function useCardsForList(listId: string): Card[] {
  const revision = useRevision();
  const [cards, setCards] = useState<Card[]>([]);

  useEffect(() => {
    let cancelled = false;
    const startMutation = mutationCount;

    const run = async () => {
      await writeQueue;

      const rows = await db
        .select()
        .from(cardsTable)
        .where(eq(cardsTable.listId, listId));

      if (cancelled || mutationCount !== startMutation) {
        return;
      }

      setCards(
        rows.map(row => ({
          id: row.id,
          listId: row.listId,
          title: row.title,
          description: row.description ?? undefined,
        })),
      );
    };

    run().catch(error => {
      console.warn('[useStoreOpSQLite] Failed to load cards for list', error);
    });

    return () => {
      cancelled = true;
    };
  }, [listId, revision]);

  return cards;
}

// One SQL query resolves both the matching lists and their matching cards:
// a keystroke no longer runs a query per column (N+1). The result is grouped
// by listId so each column can read its slice without another round-trip.
export function useFilteredBoard(
  boardId: string,
  query = '',
): { lists: BoardList[]; cardsByList: Record<string, Card[]> } {
  const normalizedQuery = query.trim().toLowerCase();
  const revision = useRevision();
  const [cardsByList, setCardsByList] = useState<Record<string, Card[]>>({});

  const lists = useListsForBoard(boardId);

  useEffect(() => {
    if (!normalizedQuery) {
      setCardsByList({});
      return;
    }

    let cancelled = false;
    const startMutation = mutationCount;

    const run = async () => {
      await writeQueue;

      const startedAt = Date.now();

      const rows = await db
        .select({
          id: cardsTable.id,
          listId: cardsTable.listId,
          title: cardsTable.title,
          description: cardsTable.description,
        })
        .from(cardsTable)
        .where(
          and(
            inArray(
              cardsTable.listId,
              lists.map(list => list.id),
            ),
            cardQueryCondition(normalizedQuery),
          ),
        );

      if (cancelled || mutationCount !== startMutation) {
        return;
      }

      const grouped: Record<string, Card[]> = {};
      for (const row of rows) {
        (grouped[row.listId] ??= []).push({
          id: row.id,
          listId: row.listId,
          title: row.title,
          description: row.description ?? undefined,
        });
      }
      useStoreDrizzle
        .getState()
        .recordTiming('Filter Cards', Date.now() - startedAt);
      setCardsByList(grouped);
    };

    run().catch(error => {
      console.warn('[useStoreOpSQLite] Failed to filter board', error);
    });

    return () => {
      cancelled = true;
    };
  }, [lists, normalizedQuery, revision]);

  const filteredLists = normalizedQuery
    ? lists.filter(list => cardsByList[list.id]?.length)
    : lists;

  return { lists: filteredLists, cardsByList };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, match => `\\${match}`);
}

function cardQueryCondition(normalizedQuery: string) {
  const pattern = `%${escapeLike(normalizedQuery)}%`;
  return or(
    like(cardsTable.title, pattern),
    like(cardsTable.description, pattern),
  );
}
