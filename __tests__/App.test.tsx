import React from 'react';
import { render } from '@testing-library/react-native';

import App from '../App';
import { useStore } from '../src/store/useStore';

test('renders the boards screen', async () => {
  useStore.getState().reset();
  const utils = await render(<App />);
  expect(await utils.findByText(/No boards yet/i)).toBeOnTheScreen();
});
