import type { AppState } from '../src/types/models';

/**
 * A tiny in-memory seed so the API is not empty on first run. Everything is
 * mutable and shared process-wide; restarting the server resets the data.
 */
export function createSeedState(): AppState {
  return {
    boards: [
      { id: 'board-1', title: 'Product Roadmap' },
      { id: 'board-2', title: 'Personal Tasks' },
    ],
    lists: [
      { id: 'list-1', boardId: 'board-1', title: 'Backlog' },
      { id: 'list-2', boardId: 'board-1', title: 'In Progress' },
      { id: 'list-3', boardId: 'board-2', title: 'Today' },
    ],
    cards: [
      {
        id: 'card-1',
        listId: 'list-1',
        title: 'Write the PRD',
        description: 'Capture the starter scope and level curriculum.',
      },
      { id: 'card-2', listId: 'list-2', title: 'Scaffold the app' },
      { id: 'card-3', listId: 'list-3', title: 'Buy groceries' },
    ],
  };
}
