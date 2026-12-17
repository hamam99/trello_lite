export interface Board {
  id: string;
  title: string;
}

/**
 * The PRD calls this entity `List`. We use `BoardList` because `List` collides
 * with React Native's `List` naming, and a rename here is cheaper than an alias
 * in every screen.
 */
export interface BoardList {
  id: string;
  boardId: string;
  title: string;
}

export interface Card {
  id: string;
  listId: string;
  title: string;
  description?: string;
}

export interface AppState {
  boards: Board[];
  lists: BoardList[];
  cards: Card[];
}

export type TimingOperation =
  | 'Bulk Insert Cards'
  | 'Filter Cards'
  | 'Delete Card'
  | 'Update Card';

export interface TimingLog {
  operation: TimingOperation;
  durationMs: number;
}
