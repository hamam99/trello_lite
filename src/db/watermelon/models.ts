import { Model, associations } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export class BoardModel extends Model {
  static table = 'boards';

  static associations = associations([
    'board_lists',
    { type: 'has_many', foreignKey: 'board_id' },
  ]);

  @text('title') title!: string;
}

export class BoardListModel extends Model {
  static table = 'board_lists';

  static associations = associations(
    ['boards', { type: 'belongs_to', key: 'board_id' }],
    ['cards', { type: 'has_many', foreignKey: 'list_id' }],
  );

  @text('board_id') boardId!: string;
  @text('title') title!: string;
}

export class CardModel extends Model {
  static table = 'cards';

  static associations = associations([
    'board_lists',
    { type: 'belongs_to', key: 'list_id' },
  ]);

  @text('list_id') listId!: string;
  @text('title') title!: string;
  @field('description') description!: string | null;
}
