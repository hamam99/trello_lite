import type { AppState, Board, BoardList, Card } from '../types/models';

export const emptyState: AppState = { boards: [], lists: [], cards: [] };

export type Action =
  | { type: 'ADD_BOARD'; board: Board }
  | { type: 'RENAME_BOARD'; id: string; title: string }
  | { type: 'DELETE_BOARD'; id: string }
  | { type: 'ADD_LIST'; list: BoardList }
  | { type: 'RENAME_LIST'; id: string; title: string }
  | { type: 'DELETE_LIST'; id: string }
  | { type: 'ADD_CARD'; card: Card }
  | { type: 'ADD_CARDS'; cards: Card[] }
  | { type: 'UPDATE_CARD'; id: string; title: string; description?: string }
  | { type: 'DELETE_CARD'; id: string };

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_BOARD':
      return { ...state, boards: [...state.boards, action.board] };

    case 'RENAME_BOARD':
      return {
        ...state,
        boards: state.boards.map(board =>
          board.id === action.id ? { ...board, title: action.title } : board,
        ),
      };

    case 'DELETE_BOARD': {
      const listIds = new Set(
        state.lists.filter(list => list.boardId === action.id).map(l => l.id),
      );
      return {
        boards: state.boards.filter(board => board.id !== action.id),
        lists: state.lists.filter(list => list.boardId !== action.id),
        cards: state.cards.filter(card => !listIds.has(card.listId)),
      };
    }

    case 'ADD_LIST':
      return { ...state, lists: [...state.lists, action.list] };

    case 'RENAME_LIST':
      return {
        ...state,
        lists: state.lists.map(list =>
          list.id === action.id ? { ...list, title: action.title } : list,
        ),
      };

    case 'DELETE_LIST':
      return {
        ...state,
        lists: state.lists.filter(list => list.id !== action.id),
        cards: state.cards.filter(card => card.listId !== action.id),
      };

    case 'ADD_CARD':
      return { ...state, cards: [...state.cards, action.card] };

    case 'ADD_CARDS':
      if (action.cards.length === 0) {
        return state;
      }
      return { ...state, cards: [...state.cards, ...action.cards] };

    case 'UPDATE_CARD':
      return {
        ...state,
        cards: state.cards.map(card =>
          card.id === action.id
            ? { ...card, title: action.title, description: action.description }
            : card,
        ),
      };

    case 'DELETE_CARD':
      return {
        ...state,
        cards: state.cards.filter(card => card.id !== action.id),
      };

    default:
      return state;
  }
}

let idCounter = 0;

/**
 * IDs are only used for lookups, never for ordering or versioning, so a plain
 * timestamp + counter + random suffix is enough for the starter. The counter keeps
 * IDs unique when many are created in the same millisecond (e.g. bulk imports).
 */
export function createId(): string {
  idCounter += 1;
  return `${Date.now().toString(36)}-${idCounter.toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}
