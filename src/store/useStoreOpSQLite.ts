import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { eq, inArray } from 'drizzle-orm';

import type { AppState, Board, BoardList, Card } from '../types/models';
import { createId, reducer } from './reducer';
import { DEFAULT_BOARD_ID, DEFAULT_BOARD_TITLE } from '../constants';
import { db, migrationsReady } from '../db/client';
import { boardLists, boards, cards as cardsTable } from '../db/schema';

export interface Actions {
  addBoard: (title: string) => Board;
  renameBoard: (id: string, title: string) => void;
  deleteBoard: (id: string) => void;
  addList: (title: string) => BoardList;
  renameList: (id: string, title: string) => void;
  deleteList: (id: string) => void;
  addCard: (listId: string, title: string, description?: string) => Card;
  addCards: (cards: Card[]) => void;
  updateCard: (id: string, title: string, description?: string) => void;
  deleteCard: (id: string) => void;
  reset: () => void;
}

export type Store = AppState & Actions;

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

async function loadState(): Promise<AppState> {
  const [boardRows, listRows, cardRows] = await Promise.all([
    db.select().from(boards),
    db.select().from(boardLists),
    db.select().from(cardsTable),
  ]);

  return {
    boards: boardRows.map(board => ({ id: board.id, title: board.title })),
    lists: listRows.map(list => ({
      id: list.id,
      boardId: list.boardId,
      title: list.title,
    })),
    cards: cardRows.map(card => ({
      id: card.id,
      listId: card.listId,
      title: card.title,
      description: card.description ?? undefined,
    })),
  };
}

export const useStoreOpSQLite = create<Store>()(set => ({
  ...defaultState,

  addBoard: title => {
    const board: Board = { id: createId(), title };
    mutationCount += 1;
    set(state => reducer(state, { type: 'ADD_BOARD', board }));
    enqueueWrite(() => db.insert(boards).values(board));
    return board;
  },

  renameBoard: (id, title) => {
    mutationCount += 1;
    set(state => reducer(state, { type: 'RENAME_BOARD', id, title }));
    enqueueWrite(() =>
      db.update(boards).set({ title }).where(eq(boards.id, id)),
    );
  },

  deleteBoard: id => {
    mutationCount += 1;
    set(state => reducer(state, { type: 'DELETE_BOARD', id }));
    enqueueWrite(async () => {
      const listRows = await db
        .select({ id: boardLists.id })
        .from(boardLists)
        .where(eq(boardLists.boardId, id));
      const listIds = listRows.map(list => list.id);

      await db.transaction(async tx => {
        if (listIds.length > 0) {
          await tx
            .delete(cardsTable)
            .where(inArray(cardsTable.listId, listIds));
        }
        await tx.delete(boardLists).where(eq(boardLists.boardId, id));
        await tx.delete(boards).where(eq(boards.id, id));
      });
    });
  },

  addList: title => {
    const list: BoardList = {
      id: createId(),
      boardId: DEFAULT_BOARD_ID,
      title,
    };
    mutationCount += 1;
    set(state => reducer(state, { type: 'ADD_LIST', list }));
    enqueueWrite(() => db.insert(boardLists).values(list));
    return list;
  },

  renameList: (id, title) => {
    mutationCount += 1;
    set(state => reducer(state, { type: 'RENAME_LIST', id, title }));
    enqueueWrite(() =>
      db.update(boardLists).set({ title }).where(eq(boardLists.id, id)),
    );
  },

  deleteList: id => {
    mutationCount += 1;
    set(state => reducer(state, { type: 'DELETE_LIST', id }));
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
    set(state => reducer(state, { type: 'ADD_CARD', card }));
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
    set(state => reducer(state, { type: 'ADD_CARDS', cards }));
    enqueueWrite(() => insertCards(cards));
  },

  updateCard: (id, title, description) => {
    mutationCount += 1;
    set(state =>
      reducer(state, { type: 'UPDATE_CARD', id, title, description }),
    );
    enqueueWrite(() =>
      db
        .update(cardsTable)
        .set({ title, description: description ?? null })
        .where(eq(cardsTable.id, id)),
    );
  },

  deleteCard: id => {
    mutationCount += 1;
    set(state => reducer(state, { type: 'DELETE_CARD', id }));
    enqueueWrite(() => db.delete(cardsTable).where(eq(cardsTable.id, id)));
  },

  reset: () => {
    mutationCount += 1;
    set(defaultState);
    enqueueWrite(async () => {
      await db.transaction(async tx => {
        await tx.delete(cardsTable);
        await tx.delete(boardLists);
        await tx.delete(boards);
        await tx.insert(boards).values(defaultState.boards);
      });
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
    useStoreOpSQLite.setState(state);
  }
}

hydrate().catch(error => {
  console.warn('[useStoreOpSQLite] Failed to load persisted state', error);
});

export function useBoard(boardId: string): Board | undefined {
  return useStoreOpSQLite(state =>
    state.boards.find(board => board.id === boardId),
  );
}

export function useListsForBoard(boardId: string): BoardList[] {
  return useStoreOpSQLite(
    useShallow(state => state.lists.filter(list => list.boardId === boardId)),
  );
}

export function useCardsForList(listId: string): Card[] {
  return useStoreOpSQLite(
    useShallow(state => state.cards.filter(card => card.listId === listId)),
  );
}
