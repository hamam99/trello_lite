import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import { createMMKV } from 'react-native-mmkv';

import type { AppState, Board, BoardList, Card } from '../../types/models';
import { createId, reducer } from '../../db/reducer';
import { DEFAULT_BOARD_ID, DEFAULT_BOARD_TITLE } from '../../constants';
import { StoreAction } from '../../types/StoreAction';
import { useMemo } from 'react';

export type Store = AppState & StoreAction;

const STORAGE_ID = 'kanbanlab';
const STORAGE_KEY = 'state';

const storage = createMMKV({ id: STORAGE_ID });

const defaultState: AppState = {
  boards: [{ id: DEFAULT_BOARD_ID, title: DEFAULT_BOARD_TITLE }],
  lists: [],
  cards: [],
};

const mmkvStorage = {
  setItem: (name: string, value: string) => {
    storage.set(name, value);
  },
  getItem: (name: string) => {
    return storage.getString(name) ?? null;
  },
  removeItem: (name: string) => {
    storage.remove(name);
  },
};

export const useStoreZustand = create<Store>()(
  persist(
    set => ({
      ...defaultState,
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

      addCards: cards =>
        set(state => reducer(state, { type: 'ADD_CARDS', cards })),

      updateCard: (id, title, description) =>
        set(state =>
          reducer(state, { type: 'UPDATE_CARD', id, title, description }),
        ),

      deleteCard: id =>
        set(state => reducer(state, { type: 'DELETE_CARD', id })),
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

export function useFilteredListsForBoard(
  boardId: string,
  query = '',
): BoardList[] {
  const normalizedQuery = query.trim().toLowerCase();

  return useStoreZustand(
    useShallow(state => {
      const boardLists = state.lists.filter(list => list.boardId === boardId);

      if (!normalizedQuery) {
        return boardLists;
      }

      return boardLists.filter(list =>
        state.cards.some(
          card =>
            card.listId === list.id && matchesCardQuery(card, normalizedQuery),
        ),
      );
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

  const cardsByList = useMemo(() => {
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

    return grouped;
  }, [cards, lists, normalizedQuery]);

  const filteredLists = normalizedQuery
    ? lists.filter(list => cardsByList[list.id]?.length)
    : lists;

  return { lists: filteredLists, cardsByList };
}

export function matchesCardQuery(card: Card, normalizedQuery: string): boolean {
  return (
    card.title.toLowerCase().includes(normalizedQuery) ||
    (card.description ?? '').toLowerCase().includes(normalizedQuery)
  );
}
