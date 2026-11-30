import express, { type NextFunction, type Request, type Response } from 'express';

import type { AppState, Board, BoardList, Card } from '../src/types/models';
import { createSeedState } from './data';

const app = express();
const state: AppState = createSeedState();

let counter = 100;
const nextId = (prefix: string) => `${prefix}-${counter++}`;

app.use(express.json());
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});
app.options('*splat', (_req, res) => res.sendStatus(204));

/**
 * No auth, no timestamps, no versioning, no idempotency. This is a deliberately
 * naive contract for Levels 1-2; Level 3/4 extend it.
 */

app.get('/boards', (_req, res) => {
  res.json(state.boards);
});

app.post('/boards', (req, res) => {
  const { title } = req.body as { title?: string };
  if (!isNonEmpty(title)) {
    res.status(400).json({ error: 'title is required' });
    return;
  }
  const board: Board = { id: nextId('board'), title: title.trim() };
  state.boards.push(board);
  res.status(201).json(board);
});

app.patch('/boards/:id', (req, res) => {
  const { title } = req.body as { title?: string };
  const board = state.boards.find(b => b.id === req.params.id);
  if (!board) {
    res.sendStatus(404);
    return;
  }
  if (!isNonEmpty(title)) {
    res.status(400).json({ error: 'title is required' });
    return;
  }
  board.title = title.trim();
  res.json(board);
});

app.delete('/boards/:id', (req, res) => {
  const { id } = req.params;
  const listIds = new Set(
    state.lists.filter(list => list.boardId === id).map(list => list.id),
  );
  state.boards = state.boards.filter(board => board.id !== id);
  state.lists = state.lists.filter(list => list.boardId !== id);
  state.cards = state.cards.filter(card => !listIds.has(card.listId));
  res.sendStatus(204);
});

app.get('/lists', (req, res) => {
  const boardId = req.query.boardId;
  if (typeof boardId === 'string') {
    res.json(state.lists.filter(list => list.boardId === boardId));
    return;
  }
  res.json(state.lists);
});

app.post('/lists', (req, res) => {
  const { boardId, title } = req.body as { boardId?: string; title?: string };
  if (!isNonEmpty(boardId) || !isNonEmpty(title)) {
    res.status(400).json({ error: 'boardId and title are required' });
    return;
  }
  if (!state.boards.some(board => board.id === boardId)) {
    res.status(404).json({ error: 'board not found' });
    return;
  }
  const list: BoardList = { id: nextId('list'), boardId, title: title.trim() };
  state.lists.push(list);
  res.status(201).json(list);
});

app.patch('/lists/:id', (req, res) => {
  const { title } = req.body as { title?: string };
  const list = state.lists.find(l => l.id === req.params.id);
  if (!list) {
    res.sendStatus(404);
    return;
  }
  if (!isNonEmpty(title)) {
    res.status(400).json({ error: 'title is required' });
    return;
  }
  list.title = title.trim();
  res.json(list);
});

app.delete('/lists/:id', (req, res) => {
  const { id } = req.params;
  state.lists = state.lists.filter(list => list.id !== id);
  state.cards = state.cards.filter(card => card.listId !== id);
  res.sendStatus(204);
});

app.get('/cards', (req, res) => {
  const listId = req.query.listId;
  if (typeof listId === 'string') {
    res.json(state.cards.filter(card => card.listId === listId));
    return;
  }
  res.json(state.cards);
});

app.post('/cards', (req, res) => {
  const { listId, title, description } = req.body as {
    listId?: string;
    title?: string;
    description?: string;
  };
  if (!isNonEmpty(listId) || !isNonEmpty(title)) {
    res.status(400).json({ error: 'listId and title are required' });
    return;
  }
  if (!state.lists.some(list => list.id === listId)) {
    res.status(404).json({ error: 'list not found' });
    return;
  }
  const card: Card = {
    id: nextId('card'),
    listId,
    title: title.trim(),
    ...(isNonEmpty(description) ? { description: description.trim() } : {}),
  };
  state.cards.push(card);
  res.status(201).json(card);
});

app.patch('/cards/:id', (req, res) => {
  const { title, description } = req.body as {
    title?: string;
    description?: string;
  };
  const card = state.cards.find(c => c.id === req.params.id);
  if (!card) {
    res.sendStatus(404);
    return;
  }
  if (!isNonEmpty(title)) {
    res.status(400).json({ error: 'title is required' });
    return;
  }
  card.title = title.trim();
  card.description = isNonEmpty(description) ? description.trim() : undefined;
  res.json(card);
});

app.delete('/cards/:id', (req, res) => {
  state.cards = state.cards.filter(card => card.id !== req.params.id);
  res.sendStatus(204);
});

const PORT = Number(process.env.PORT ?? 4000);
app.listen(PORT, () => {
  console.log(`Mock Kanban API listening on http://localhost:${PORT}`);
});

function isNonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
