import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { EmptyState } from '../components/EmptyState';
import { PromptDialog } from '../components/PromptDialog';
import { RowActions } from '../components/RowActions';
import type { RootStackParamList } from '../navigation/types';
import { useStore } from '../store/useStore';
import type { Board } from '../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Boards'>;

type DialogState =
  | { mode: 'create' }
  | { mode: 'rename'; board: Board }
  | null;

export function BoardsScreen({ navigation }: Props) {
  const boards = useStore(state => state.boards);
  const addBoard = useStore(state => state.addBoard);
  const renameBoard = useStore(state => state.renameBoard);
  const deleteBoard = useStore(state => state.deleteBoard);
  const [dialog, setDialog] = useState<DialogState>(null);

  const handleSubmit = (title: string) => {
    if (dialog?.mode === 'rename') {
      renameBoard(dialog.board.id, title);
    } else {
      addBoard(title);
    }
    setDialog(null);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={boards}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState message="No boards yet. Create your first board to get started." />
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              navigation.navigate('BoardDetail', { boardId: item.id })
            }
            accessibilityRole="button"
            testID={`board-row-${item.id}`}
          >
            <Text style={styles.rowTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <RowActions
              testIDPrefix={`board-${item.id}`}
              onEdit={() => setDialog({ mode: 'rename', board: item })}
              onDelete={() => deleteBoard(item.id)}
            />
          </Pressable>
        )}
      />
      <Pressable
        style={styles.fab}
        onPress={() => setDialog({ mode: 'create' })}
        accessibilityRole="button"
        accessibilityLabel="Create board"
        testID="create-board"
      >
        <Text style={styles.fabLabel}>+ Board</Text>
      </Pressable>

      <PromptDialog
        visible={dialog !== null}
        title={dialog?.mode === 'rename' ? 'Rename board' : 'New board'}
        submitLabel={dialog?.mode === 'rename' ? 'Rename' : 'Create'}
        initialValue={dialog?.mode === 'rename' ? dialog.board.title : ''}
        onCancel={() => setDialog(null)}
        onSubmit={handleSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  listContent: {
    padding: 16,
    gap: 12,
    flexGrow: 1,
  },
  row: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    backgroundColor: '#2563eb',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  fabLabel: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
