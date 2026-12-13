import { index, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/**
 * Drizzle mirror of the `Board` / `BoardList` / `Card` models in
 * `src/types/models.ts`. Column names stay snake_case while the TS field names
 * keep the camelCase shape the rest of the app already uses.
 */
export const boards = sqliteTable('boards', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
});

export const boardLists = sqliteTable('board_lists', {
  id: text('id').primaryKey(),
  boardId: text('board_id')
    .notNull()
    .references(() => boards.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
});

export const cards = sqliteTable(
  'cards',
  {
    id: text('id').primaryKey(),
    listId: text('list_id')
      .notNull()
      .references(() => boardLists.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description'),
  },
  table => [
    index('cards_list_id_idx').on(table.listId),
    index('cards_title_idx').on(table.title),
  ],
);

export type BoardRow = typeof boards.$inferSelect;
export type BoardListRow = typeof boardLists.$inferSelect;
export type CardRow = typeof cards.$inferSelect;
