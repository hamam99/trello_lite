import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

import type { AppState, Board, BoardList, Card } from '../types/models';
import { createId, reducer } from './reducer';
import { DEFAULT_BOARD_ID, DEFAULT_BOARD_TITLE } from '../constants';

export interface Actions {
  addBoard: (title: string) => Board;
  renameBoard: (id: string, title: string) => void;
  deleteBoard: (id: string) => void;
  addList: (boardId: string, title: string) => BoardList;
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

export const useStore = create<Store>()(set => ({
  ...defaultState,

  addBoard: title => {
    const board: Board = { id: createId(), title };
    set(state => reducer(state, { type: 'ADD_BOARD', board }));
    return board;
  },

  renameBoard: (id, title) =>
    set(state => reducer(state, { type: 'RENAME_BOARD', id, title })),

  deleteBoard: id => set(state => reducer(state, { type: 'DELETE_BOARD', id })),

  addList: (boardId, title) => {
    const list: BoardList = { id: createId(), boardId, title };
    set(state => reducer(state, { type: 'ADD_LIST', list }));
    return list;
  },

  renameList: (id, title) =>
    set(state => reducer(state, { type: 'RENAME_LIST', id, title })),

  deleteList: id => set(state => reducer(state, { type: 'DELETE_LIST', id })),

  addCard: (listId, title, description) => {
    const card: Card = { id: createId(), listId, title, description };
    set(state => reducer(state, { type: 'ADD_CARD', card }));
    return card;
  },

  addCards: cards => set(state => reducer(state, { type: 'ADD_CARDS', cards })),

  updateCard: (id, title, description) =>
    set(state => reducer(state, { type: 'UPDATE_CARD', id, title, description })),

  deleteCard: id => set(state => reducer(state, { type: 'DELETE_CARD', id })),

  reset: () => set(defaultState),
}));

export function useBoard(boardId: string): Board | undefined {
  return useStore(state => state.boards.find(board => board.id === boardId));
}

export function useListsForBoard(boardId: string): BoardList[] {
  return useStore(
    useShallow(state => state.lists.filter(list => list.boardId === boardId)),
  );
}

export function useCardsForList(listId: string): Card[] {
  return useStore(
    useShallow(state => state.cards.filter(card => card.listId === listId)),
  );
}
