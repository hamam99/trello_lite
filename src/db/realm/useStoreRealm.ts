import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import Realm from 'realm';

import type {
  AppState,
  Board,
  BoardList,
  Card,
  TimingLog,
  TimingOperation,
} from '../../types/models';
import { createId } from '../reducer';
import { upsertTimingLog } from '../timing';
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

let timingLogs: TimingLog[] = [];
const timingListeners = new Set<() => void>();

export function recordTiming(
  operation: TimingOperation,
  durationMs: number,
): void {
  timingLogs = upsertTimingLog(timingLogs, operation, durationMs);
  timingListeners.forEach(listener => listener());
}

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
    const startedAt = Date.now();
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
    recordTiming('Bulk Insert Cards', Date.now() - startedAt);
  },

  updateCard: (id, title, description) => {
    const startedAt = Date.now();
    realm.write(() => {
      realm.create(
        'Card',
        { id, title, description: description ?? null },
        Realm.UpdateMode.Modified,
      );
    });
    recordTiming('Update Card', Date.now() - startedAt);
  },

  deleteCard: id => {
    const startedAt = Date.now();
    realm.write(() => {
      const card = realm.objectForPrimaryKey<Card>('Card', id);
      if (card) {
        realm.delete(card);
      }
    });
    recordTiming('Delete Card', Date.now() - startedAt);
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
  timingListeners.add(onStoreChange);
  return () => {
    realm.removeListener('change', listener);
    timingListeners.delete(onStoreChange);
  };
}

export function useStoreRealm(): AppState &
  StoreAction & { timingLogs: TimingLog[] } {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { ...state, ...actions, timingLogs };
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
    recordTiming('Filter Cards', filterDurationRef.current);
  }, [cardsByList, filteredLists, normalizedQuery]);

  return { lists: filteredLists, cardsByList };
}

export function matchesCardQuery(card: Card, normalizedQuery: string): boolean {
  return (
    card.title.toLowerCase().includes(normalizedQuery) ||
    (card.description ?? '').toLowerCase().includes(normalizedQuery)
  );
}
