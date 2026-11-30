import { useEffect, useMemo, useState } from 'react';
import { Q } from '@nozbe/watermelondb';
import { map } from 'rxjs';

import type { Board, BoardList, Card } from '../types/models';
import { DEFAULT_BOARD_ID } from '../constants';
import {
  boardLists,
  boards,
  cards,
  database,
  databaseReady,
  ensureDefaultBoard,
} from '../db/watermelon';
import type {
  BoardListModel,
  BoardModel,
  CardModel,
} from '../db/watermelon/models';

export interface Actions {
  addList: (title: string) => Promise<BoardList | undefined>;
  renameList: (id: string, title: string) => Promise<void>;
  deleteList: (id: string) => Promise<void>;
  addCard: (
    listId: string,
    title: string,
    description?: string,
  ) => Promise<Card | undefined>;
  addCards: (cards: Card[]) => Promise<void>;
  updateCard: (
    id: string,
    title: string,
    description?: string,
  ) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  reset: () => Promise<void>;
}

// WatermelonDB commits batches synchronously on the native side, but keeping
// each batch modest keeps the JS work queue responsive during large imports.
const CARDS_PER_BATCH = 1000;

// `observe()` only emits when the *set* of matching records changes, so edits to
// a column of an already matching record would never reach the UI. These raw
// column names are passed to `observeWithColumns()` to react to those edits.
const BOARD_COLUMNS = ['title'];
const LIST_COLUMNS = ['board_id', 'title'];
const CARD_COLUMNS = ['list_id', 'title', 'description'];

function toBoard(board: BoardModel): Board {
  return { id: board.id, title: board.title };
}

function toList(list: BoardListModel): BoardList {
  return { id: list.id, boardId: list.boardId, title: list.title };
}

function toCard(card: CardModel): Card {
  return {
    id: card.id,
    listId: card.listId,
    title: card.title,
    description: card.description ?? undefined,
  };
}

async function run<T>(
  action: string,
  work: () => Promise<T>,
): Promise<T | undefined> {
  await databaseReady;
  try {
    return await work();
  } catch (error) {
    console.warn(`[useStoreWatermelonDB] ${action} failed`, error);
    return undefined;
  }
}

export const actions: Actions = {
  addList: title =>
    run('addList', async () => {
      const list = await database.write(() =>
        boardLists.create(record => {
          record.boardId = DEFAULT_BOARD_ID;
          record.title = title;
        }),
      );
      return toList(list);
    }),

  renameList: (id, title) =>
    run('renameList', async () => {
      const list = await boardLists.find(id);
      await database.write(() =>
        list.update(record => {
          record.title = title;
        }),
      );
    }),

  deleteList: id =>
    run('deleteList', async () => {
      await database.write(async () => {
        const list = await boardLists.find(id);
        const listCards = await cards.query(Q.where('list_id', id)).fetch();

        await database.batch(
          ...listCards.map(card => card.prepareDestroyPermanently()),
          list.prepareDestroyPermanently(),
        );
      });
    }),

  addCard: (listId, title, description) =>
    run('addCard', async () => {
      const card = await database.write(() =>
        cards.create(record => {
          record.listId = listId;
          record.title = title;
          record.description = description ?? null;
        }),
      );
      return toCard(card);
    }),

  addCards: cardsToAdd =>
    run('addCards', async () => {
      await database.write(async () => {
        for (let i = 0; i < cardsToAdd.length; i += CARDS_PER_BATCH) {
          const batch = cardsToAdd
            .slice(i, i + CARDS_PER_BATCH)
            .map(card =>
              cards.prepareCreate(record => {
                record._raw.id = card.id;
                record.listId = card.listId;
                record.title = card.title;
                record.description = card.description ?? null;
              }),
            );
          await database.batch(...batch);
        }
      });
    }),

  updateCard: (id, title, description) =>
    run('updateCard', async () => {
      const card = await cards.find(id);
      await database.write(() =>
        card.update(record => {
          record.title = title;
          record.description = description ?? null;
        }),
      );
    }),

  deleteCard: id =>
    run('deleteCard', async () => {
      const card = await cards.find(id);
      await database.write(() => card.destroyPermanently());
    }),

  reset: () =>
    run('reset', async () => {
      await database.write(async () => {
        const [allBoards, allLists, allCards] = await Promise.all([
          boards.query().fetch(),
          boardLists.query().fetch(),
          cards.query().fetch(),
        ]);

        const prepared = [
          ...allCards.map(card => card.prepareDestroyPermanently()),
          ...allLists.map(list => list.prepareDestroyPermanently()),
          ...allBoards.map(board => board.prepareDestroyPermanently()),
        ];

        if (prepared.length > 0) {
          await database.batch(...prepared);
        }
      });

      await ensureDefaultBoard();
    }),
};

export function useBoard(boardId: string): Board | undefined {
  const [board, setBoard] = useState<BoardModel | undefined>();

  useEffect(() => {
    const subscription = boards
      .query(Q.where('id', boardId))
      .observeWithColumns(BOARD_COLUMNS)
      .pipe(map(rows => rows[0]))
      .subscribe(setBoard);

    return () => subscription.unsubscribe();
  }, [boardId]);

  return useMemo(() => (board ? toBoard(board) : undefined), [board]);
}

export function useListsForBoard(boardId: string): BoardList[] {
  const [lists, setLists] = useState<BoardListModel[]>([]);

  useEffect(() => {
    const subscription = boardLists
      .query(Q.where('board_id', boardId))
      .observeWithColumns(LIST_COLUMNS)
      .subscribe(setLists);

    return () => subscription.unsubscribe();
  }, [boardId]);

  return useMemo(() => lists.map(toList), [lists]);
}

export function useCardsForList(listId: string): Card[] {
  const [listCards, setListCards] = useState<CardModel[]>([]);

  useEffect(() => {
    const subscription = cards
      .query(Q.where('list_id', listId))
      .observeWithColumns(CARD_COLUMNS)
      .subscribe(setListCards);

    return () => subscription.unsubscribe();
  }, [listId]);

  return useMemo(() => listCards.map(toCard), [listCards]);
}

export function useCards(): Card[] {
  const [allCards, setAllCards] = useState<CardModel[]>([]);

  useEffect(() => {
    const subscription = cards
      .query()
      .observeWithColumns(CARD_COLUMNS)
      .subscribe(setAllCards);
    return () => subscription.unsubscribe();
  }, []);

  return useMemo(() => allCards.map(toCard), [allCards]);
}
