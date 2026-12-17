import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import { createMMKV } from 'react-native-mmkv';

import type {
  AppState,
  Board,
  BoardList,
  Card,
  TimingLog,
  TimingOperation,
} from '../../types/models';
import { createId, reducer } from '../../db/reducer';
import { upsertTimingLog } from '../timing';
import { DEFAULT_BOARD_ID, DEFAULT_BOARD_TITLE } from '../../constants';
import { StoreAction } from '../../types/StoreAction';
import { useEffect, useMemo, useRef } from 'react';

export type Store = AppState &
  StoreAction & {
    timingLogs: TimingLog[];
    recordTiming: (operation: TimingOperation, durationMs: number) => void;
  };

const STORAGE_ID = 'kanbanlab';
const STORAGE_KEY = 'state';

const storage = createMMKV({ id: STORAGE_ID });

const defaultState: AppState = {
  boards: [{ id: DEFAULT_BOARD_ID, title: DEFAULT_BOARD_TITLE }],
  lists: [],
  cards: [],
};

let mmkvLogTime = 0;
const mmkvStorage = {
  setItem: (name: string, value: string) => {
    const startedAt = Date.now();
    storage.set(name, value);
    mmkvLogTime += Date.now() - startedAt;
    console.log('mmkvLogTime', mmkvLogTime);
  },
  getItem: (name: string) => {
    return storage.getString(name) ?? null;
  },
  removeItem: (name: string) => {
    const startedAt = Date.now();
    storage.remove(name);
    mmkvLogTime += Date.now() - startedAt;
  },
};

export const useStoreZustand = create<Store>()(
  persist(
    (set, get) => ({
      ...defaultState,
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
        set(state => reducer(state, { type: 'ADD_LIST', list }));
        return list;
      },

      renameList: (id, title) =>
        set(state => reducer(state, { type: 'RENAME_LIST', id, title })),

      deleteList: id =>
        set(state => reducer(state, { type: 'DELETE_LIST', id })),

      addCard: (listId, title, description) => {
        const card: Card = { id: createId(), listId, title, description };
        set(state => reducer(state, { type: 'ADD_CARD', card }));
        return card;
      },

      addCards: cards => {
        if (cards.length === 0) {
          return;
        }
        mmkvLogTime = 0;
        const startedAt = Date.now();
        set(state => reducer(state, { type: 'ADD_CARDS', cards }));
        get().recordTiming(
          'Bulk Insert Cards',
          Date.now() - startedAt + mmkvLogTime,
        );
      },

      updateCard: (id, title, description) => {
        mmkvLogTime = 0;
        const startedAt = Date.now();
        set(state =>
          reducer(state, { type: 'UPDATE_CARD', id, title, description }),
        );
        get().recordTiming('Update Card', Date.now() - startedAt + mmkvLogTime);
      },

      deleteCard: id => {
        mmkvLogTime = 0;
        const startedAt = Date.now();
        set(state => reducer(state, { type: 'DELETE_CARD', id }));
        get().recordTiming('Delete Card', Date.now() - startedAt + mmkvLogTime);
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);

export function useBoard(boardId: string): Board | undefined {
  return useStoreZustand(state =>
    state.boards.find(board => board.id === boardId),
  );
}

export function useListsForBoard(boardId: string): BoardList[] {
  return useStoreZustand(
    useShallow(state => state.lists.filter(list => list.boardId === boardId)),
  );
}

export function useCardsForList(listId: string): Card[] {
  return useStoreZustand(
    useShallow(state => {
      const listCards = state.cards.filter(card => card.listId === listId);
      return listCards;
    }),
  );
}

export function useFilteredBoard(
  boardId: string,
  query = '',
): { lists: BoardList[]; cardsByList: Record<string, Card[]> } {
  const normalizedQuery = query.trim().toLowerCase();

  const lists = useListsForBoard(boardId);
  const cards = useStoreZustand(state => state.cards);
  const filterDurationRef = useRef(0);

  const { cardsByList, filteredLists } = useMemo(() => {
    const startedAt = Date.now();
    const listIds = new Set(lists.map(list => list.id));
    const grouped: Record<string, Card[]> = {};

    for (const card of cards) {
      if (!listIds.has(card.listId)) {
        continue;
      }
      if (normalizedQuery && !matchesCardQuery(card, normalizedQuery)) {
        continue;
      }
      (grouped[card.listId] ??= []).push(card);
    }

    const filtered = normalizedQuery
      ? lists.filter(list => grouped[list.id]?.length)
      : lists;

    filterDurationRef.current = Date.now() - startedAt;
    return { cardsByList: grouped, filteredLists: filtered };
  }, [cards, lists, normalizedQuery]);

  useEffect(() => {
    if (!normalizedQuery) {
      return;
    }
    useStoreZustand
      .getState()
      .recordTiming('Filter Cards', filterDurationRef.current);
  }, [cardsByList, filteredLists, normalizedQuery]);

  return { lists: filteredLists, cardsByList };
}

export function matchesCardQuery(card: Card, normalizedQuery: string): boolean {
  return (
    card.title.toLowerCase().includes(normalizedQuery) ||
    (card.description ?? '').toLowerCase().includes(normalizedQuery)
  );
}
