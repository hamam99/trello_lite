import { useCallback, useSyncExternalStore } from 'react';
import Realm from 'realm';

import type { AppState, Board, BoardList, Card } from '../../types/models';
import { createId } from '../reducer';
import { DEFAULT_BOARD_ID, DEFAULT_BOARD_TITLE } from '../../constants';
import { StoreAction } from '../../types/StoreAction';
import { boardSchema, cardSchema, listSchema } from './schema';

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

const actions: StoreAction = {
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

export function useStoreRealm(): AppState & StoreAction {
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

export function useFilteredBoard(
  boardId: string,
  query = '',
): { lists: BoardList[]; cardsByList: Record<string, Card[]> } {
  const normalizedQuery = query.trim().toLowerCase();
  const { cards } = useStoreRealm();

  const lists = useListsForBoard(boardId);
  const listIds = new Set(lists.map(list => list.id));

  const cardsByList: Record<string, Card[]> = {};
  for (const card of cards) {
    if (!listIds.has(card.listId)) {
      continue;
    }
    if (normalizedQuery && !matchesCardQuery(card, normalizedQuery)) {
      continue;
    }
    (cardsByList[card.listId] ??= []).push(card);
  }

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
