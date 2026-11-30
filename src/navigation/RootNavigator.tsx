import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type { RootStackParamList } from './types';
import { BoardDetailScreen } from '../screens/BoardDetailScreen';
import { DEFAULT_BOARD_TITLE } from '../constants';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Board"
        component={BoardDetailScreen}
        options={{ title: DEFAULT_BOARD_TITLE }}
      />
    </Stack.Navigator>
  );
}
