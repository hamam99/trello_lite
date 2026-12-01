export const boardSchema: Realm.ObjectSchema = {
  name: 'Board',
  primaryKey: 'id',
  properties: {
    id: 'string',
    title: 'string',
  },
};

export const listSchema: Realm.ObjectSchema = {
  name: 'BoardList',
  primaryKey: 'id',
  properties: {
    id: 'string',
    boardId: 'string',
    title: 'string',
  },
};

export const cardSchema: Realm.ObjectSchema = {
  name: 'Card',
  primaryKey: 'id',
  properties: {
    id: 'string',
    listId: 'string',
    title: 'string',
    description: 'string?',
  },
};
