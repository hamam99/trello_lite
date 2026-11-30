import { emptyState, reducer } from '../src/store/reducer';
import type { AppState } from '../src/types/models';

const populated: AppState = {
  boards: [
    { id: 'b1', title: 'Board 1' },
    { id: 'b2', title: 'Board 2' },
  ],
  lists: [
    { id: 'l1', boardId: 'b1', title: 'List 1' },
    { id: 'l2', boardId: 'b1', title: 'List 2' },
    { id: 'l3', boardId: 'b2', title: 'List 3' },
  ],
  cards: [
    { id: 'c1', listId: 'l1', title: 'Card 1' },
    { id: 'c2', listId: 'l1', title: 'Card 2' },
    { id: 'c3', listId: 'l3', title: 'Card 3' },
  ],
};

describe('reducer', () => {
  it('adds boards in creation order', () => {
    const next = reducer(emptyState, {
      type: 'ADD_BOARD',
      board: { id: 'b1', title: 'First' },
    });
    expect(next.boards.map(b => b.id)).toEqual(['b1']);
  });

  it('renames a board', () => {
    const next = reducer(populated, {
      type: 'RENAME_BOARD',
      id: 'b1',
      title: 'Renamed',
    });
    expect(next.boards[0].title).toBe('Renamed');
    expect(next.boards[1].title).toBe('Board 2');
  });

  it('deleting a board cascades to its lists and cards', () => {
    const next = reducer(populated, { type: 'DELETE_BOARD', id: 'b1' });
    expect(next.boards.map(b => b.id)).toEqual(['b2']);
    expect(next.lists.map(l => l.id)).toEqual(['l3']);
    expect(next.cards.map(c => c.id)).toEqual(['c3']);
  });

  it('deleting a list cascades to its cards only', () => {
    const next = reducer(populated, { type: 'DELETE_LIST', id: 'l1' });
    expect(next.lists.map(l => l.id)).toEqual(['l2', 'l3']);
    expect(next.cards.map(c => c.id)).toEqual(['c3']);
  });

  it('updates a card title and description', () => {
    const next = reducer(populated, {
      type: 'UPDATE_CARD',
      id: 'c1',
      title: 'Updated',
      description: 'Details',
    });
    expect(next.cards[0]).toEqual({
      id: 'c1',
      listId: 'l1',
      title: 'Updated',
      description: 'Details',
    });
  });

  it('deletes a single card', () => {
    const next = reducer(populated, { type: 'DELETE_CARD', id: 'c2' });
    expect(next.cards.map(c => c.id)).toEqual(['c1', 'c3']);
  });
});
