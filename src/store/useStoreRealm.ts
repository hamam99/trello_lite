import { useSyncExternalStore } from 'react';
import Realm from 'realm';

import type { AppState, Board, BoardList, Card } from '../types/models';
import { createId } from './reducer';
import { DEFAULT_BOARD_ID, DEFAULT_BOARD_TITLE } from '../constants';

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

const boardSchema: Realm.ObjectSchema = {
  name: 'Board',
  primaryKey: 'id',
  properties: {
    id: 'string',
    title: 'string',
  },
};

const listSchema: Realm.ObjectSchema = {
  name: 'BoardList',
  primaryKey: 'id',
  properties: {
    id: 'string',
    boardId: 'string',
    title: 'string',
  },
};

const cardSchema: Realm.ObjectSchema = {
  name: 'Card',
  primaryKey: 'id',
  properties: {
    id: 'string',
    listId: 'string',
    title: 'string',
    description: 'string?',
  },
};

export const realm = new Realm({
  schema: [boardSchema, listSchema, cardSchema],
});

if (realm.objects<Board>('Board').length === 0) {
  realm.write(() => {
    realm.create('Board', {
      id: DEFAULT_BOARD_ID,
      title: DEFAULT_BOARD_TITLE,
    });
  });
}

const defaultState: AppState = {
  boards: [{ id: DEFAULT_BOARD_ID, title: DEFAULT_BOARD_TITLE }],
  lists: [],
  cards: [],
};

function loadState(): AppState {
  const boards = realm.objects<Board>('Board').map(board => ({
    id: board.id,
    title: board.title,
  }));

  if (boards.length === 0) {
    return defaultState;
  }

  const lists = realm.objects<BoardList>('BoardList').map(list => ({
    id: list.id,
    boardId: list.boardId,
    title: list.title,
  }));

  const cards = realm.objects<Card>('Card').map(card => ({
    id: card.id,
    listId: card.listId,
    title: card.title,
    description: card.description ?? undefined,
  }));

  return { boards, lists, cards };
}

function persist(state: AppState): void {
  realm.write(() => {
    realm.deleteAll();

    for (const board of state.boards) {
      realm.create('Board', board);
    }
    for (const list of state.lists) {
      realm.create('BoardList', list);
    }
    for (const card of state.cards) {
      realm.create('Card', {
        id: card.id,
        listId: card.listId,
        title: card.title,
        description: card.description ?? null,
      });
    }
  });
}

const actions: Actions = {
  addBoard: title => {
    const board: Board = { id: createId(), title };
    realm.write(() => {
      realm.create('Board', board);
    });
    return board;
  },

  renameBoard: (id, title) => {
    realm.write(() => {
      const board = realm.objectForPrimaryKey<Board>('Board', id);
      if (board) {
        board.title = title;
      }
    });
  },

  deleteBoard: id => {
    realm.write(() => {
      const listIds = realm
        .objects<BoardList>('BoardList')
        .filtered('boardId == $0', id)
        .map(list => list.id);
      realm.delete(
        realm
          .objects<Card>('Card')
          .filter(card => listIds.includes(card.listId)),
      );
      realm.delete(
        realm.objects<BoardList>('BoardList').filtered('boardId == $0', id),
      );
      const board = realm.objectForPrimaryKey<Board>('Board', id);
      if (board) {
        realm.delete(board);
      }
    });
  },

  addList: title => {
    const list: BoardList = {
      id: createId(),
      boardId: DEFAULT_BOARD_ID,
      title,
    };
    realm.write(() => {
      realm.create('BoardList', list);
    });
    return list;
  },

  renameList: (id, title) => {
    realm.write(() => {
      const list = realm.objectForPrimaryKey<BoardList>('BoardList', id);
      if (list) {
        list.title = title;
      }
    });
  },

  deleteList: id => {
    realm.write(() => {
      realm.delete(realm.objects<Card>('Card').filtered('listId == $0', id));
      const list = realm.objectForPrimaryKey<BoardList>('BoardList', id);
      if (list) {
        realm.delete(list);
      }
    });
  },

  addCard: (listId, title, description) => {
    const card: Card = { id: createId(), listId, title, description };
    realm.write(() => {
      realm.create('Card', {
        id: card.id,
        listId: card.listId,
        title: card.title,
        description: card.description ?? null,
      });
    });
    return card;
  },

  addCards: cards => {
    realm.write(() => {
      for (const card of cards) {
        realm.create('Card', {
          id: card.id,
          listId: card.listId,
          title: card.title,
          description: card.description ?? null,
        });
      }
    });
  },

  updateCard: (id, title, description) => {
    realm.write(() => {
      realm.create(
        'Card',
        { id, title, description: description ?? null },
        Realm.UpdateMode.Modified,
      );
    });
  },

  deleteCard: id => {
    realm.write(() => {
      const card = realm.objectForPrimaryKey<Card>('Card', id);
      if (card) {
        realm.delete(card);
      }
    });
  },

  reset: () => {
    persist(defaultState);
  },
};

let snapshot: AppState | null = null;

function getSnapshot(): AppState {
  if (snapshot === null) {
    snapshot = loadState();
  }
  return snapshot;
}

function subscribe(onStoreChange: () => void): () => void {
  const listener = () => {
    snapshot = loadState();
    onStoreChange();
  };
  realm.addListener('change', listener);
  return () => {
    realm.removeListener('change', listener);
  };
}

export function useStoreRealm(): AppState & Actions {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { ...state, ...actions };
}

export function useBoard(boardId: string): Board | undefined {
  return useStoreRealm().boards.find(board => board.id === boardId);
}

export function useListsForBoard(boardId: string): BoardList[] {
  return useStoreRealm().lists.filter(list => list.boardId === boardId);
}

export function useCardsForList(listId: string): Card[] {
  return useStoreRealm().cards.filter(card => card.listId === listId);
}
