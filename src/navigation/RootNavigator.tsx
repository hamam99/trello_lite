import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type { RootStackParamList } from './types';
import { BoardsScreen } from '../screens/BoardsScreen';
import { BoardDetailScreen } from '../screens/BoardDetailScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Boards"
        component={BoardsScreen}
        options={{ title: 'Boards' }}
      />
      <Stack.Screen
        name="BoardDetail"
        component={BoardDetailScreen}
        options={{ title: 'Board' }}
      />
    </Stack.Navigator>
  );
}
