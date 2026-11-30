import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'boards',
      columns: [{ name: 'title', type: 'string' }],
    }),
    tableSchema({
      name: 'board_lists',
      columns: [
        { name: 'board_id', type: 'string', isIndexed: true },
        { name: 'title', type: 'string' },
      ],
    }),
    tableSchema({
      name: 'cards',
      columns: [
        { name: 'list_id', type: 'string', isIndexed: true },
        { name: 'title', type: 'string' },
        { name: 'description', type: 'string', isOptional: true },
      ],
    }),
  ],
});
