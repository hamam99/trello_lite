import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { BoardsScreen } from '../src/screens/BoardsScreen';
import { useStore } from '../src/store/useStore';

async function renderBoards(navigate = jest.fn()) {
  const navigation = { navigate } as never;
  const route = { key: 'Boards', name: 'Boards' } as never;
  const utils = await render(
    <BoardsScreen navigation={navigation} route={route} />,
  );
  return { ...utils, navigate };
}

describe('BoardsScreen', () => {
  beforeEach(() => {
    useStore.getState().reset();
  });

  it('shows the empty state before any boards exist', async () => {
    const utils = await renderBoards();
    await waitFor(() =>
      expect(utils.getByText(/No boards yet/i)).toBeOnTheScreen(),
    );
  });

  it('creates a board and renders it in the list', async () => {
    const utils = await renderBoards();
    await utils.findByText(/No boards yet/i);

    await fireEvent.press(utils.getByTestId('create-board'));
    await fireEvent.changeText(
      await utils.findByTestId('prompt-input'),
      'My Board',
    );
    await fireEvent.press(utils.getByTestId('prompt-submit'));

    await waitFor(() =>
      expect(utils.getByText('My Board')).toBeOnTheScreen(),
    );
  });

  it('navigates to the board detail when a board is pressed', async () => {
    const utils = await renderBoards();
    await utils.findByText(/No boards yet/i);

    await fireEvent.press(utils.getByTestId('create-board'));
    await fireEvent.changeText(
      await utils.findByTestId('prompt-input'),
      'Trip Plan',
    );
    await fireEvent.press(utils.getByTestId('prompt-submit'));

    await fireEvent.press(await utils.findByText('Trip Plan'));

    expect(utils.navigate).toHaveBeenCalledWith('BoardDetail', {
      boardId: expect.any(String),
    });
  });
});
