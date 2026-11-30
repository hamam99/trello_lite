import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import { createMMKV } from 'react-native-mmkv';

import type { AppState, Board, BoardList, Card } from '../types/models';
import { createId, reducer } from './reducer';
import { DEFAULT_BOARD_ID, DEFAULT_BOARD_TITLE } from '../constants';

export interface Actions {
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

      reset: () => {
        set(defaultState);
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
    useShallow(state => state.cards.filter(card => card.listId === listId)),
  );
}
