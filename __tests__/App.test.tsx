import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import App from '../App';
import { useStore } from '../src/store/useStore';

test('renders the default board with no lists', async () => {
  useStore.getState().reset();
  const utils = await render(<App />);
  expect(await utils.findByTestId('add-list')).toBeOnTheScreen();
});

test('adds a list to the default board', async () => {
  useStore.getState().reset();
  const utils = await render(<App />);

  await fireEvent.press(await utils.findByTestId('add-list'));
  await fireEvent.changeText(
    await utils.findByTestId('prompt-input'),
    'To Do',
  );
  await fireEvent.press(utils.getByTestId('prompt-submit'));

  expect(await utils.findByText('To Do')).toBeOnTheScreen();
});
