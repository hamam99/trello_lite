import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import { DEFAULT_BOARD_ID, DEFAULT_BOARD_TITLE } from '../../constants';
import { BoardModel, BoardListModel, CardModel } from './models';
import { schema } from './schema';

const adapter = new SQLiteAdapter({
  dbName: 'kanbanlab-watermelon',
  schema,
  // The bridge-based adapter is used on purpose: the JS work queue and
  // reactive queries are all the store needs.
  jsi: false,
  onSetUpError: error => {
    console.warn('[watermelon] Database failed to set up', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [BoardModel, BoardListModel, CardModel],
});

export const boards = database.get<BoardModel>('boards');
export const boardLists = database.get<BoardListModel>('board_lists');
export const cards = database.get<CardModel>('cards');

export async function ensureDefaultBoard(): Promise<void> {
  const count = await boards.query().fetchCount();
  if (count > 0) {
    return;
  }

  await database.write(() =>
    boards.create(board => {
      board._raw.id = DEFAULT_BOARD_ID;
      board.title = DEFAULT_BOARD_TITLE;
    }),
  );
}

/** Resolves once the database is set up and the default board exists. */
export const databaseReady = ensureDefaultBoard().catch(error => {
  console.warn('[watermelon] Failed to seed the default board', error);
});
