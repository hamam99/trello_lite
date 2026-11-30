import React, { useLayoutEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { EmptyState } from '../components/EmptyState';
import { ListColumn } from '../components/ListColumn';
import { PromptDialog } from '../components/PromptDialog';
import { DEFAULT_BOARD_ID } from '../constants';
import type { RootStackParamList } from '../navigation/types';
import useStoreZustand from '../store/useStoreZustand';

type Props = NativeStackScreenProps<RootStackParamList, 'Board'>;

export function BoardDetailScreen({ navigation }: Props) {
  const {
    lists,
    addCards,
    addList,
    cards,
    deleteList,
    renameList,
    updateCard,
    board,
  } = useStoreZustand();
  const [creating, setCreating] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: board?.title ?? 'Board' });
  }, [navigation, board?.title]);

  if (!board) {
    return (
      <View style={styles.container}>
        <EmptyState message="This board no longer exists." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        horizontal
        data={lists}
        keyExtractor={list => list.id}
        style={styles.columnsList}
        contentContainerStyle={styles.columns}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <ListColumn
            list={item}
            cards={cards.filter(card => card.listId === item.id)}
            renameList={renameList}
            deleteList={deleteList}
            addCards={addCards}
            updateCard={updateCard}
          />
        )}
        ListFooterComponent={
          <Pressable
            style={styles.addList}
            onPress={() => setCreating(true)}
            accessibilityRole="button"
            testID="add-list"
          >
            <Text style={styles.addListLabel}>+ List</Text>
          </Pressable>
        }
      />

      <PromptDialog
        visible={creating}
        title="New list"
        submitLabel="Create"
        onCancel={() => setCreating(false)}
        onSubmit={title => {
          addList(DEFAULT_BOARD_ID, title);
          setCreating(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  columnsList: {
    flex: 1,
  },
  columns: {
    padding: 16,
    alignItems: 'stretch',
  },
  addList: {
    width: 200,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addListLabel: {
    color: '#2563eb',
    fontWeight: '600',
  },
});
