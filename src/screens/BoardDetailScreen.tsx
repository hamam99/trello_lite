import React, { useLayoutEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ListColumn } from '../components/ListColumn';
import { PromptDialog } from '../components/PromptDialog';
import { DEFAULT_BOARD_ID, DEFAULT_BOARD_TITLE } from '../constants';
import type { RootStackParamList } from '../navigation/types';
import { createId } from '../db/reducer';
import type { Board, BoardList, Card } from '../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Board'>;

export function BoardDetailScreen({ navigation }: Props) {
  const [creating, setCreating] = useState(false);

  const [board] = useState<Board>({
    id: DEFAULT_BOARD_ID,
    title: DEFAULT_BOARD_TITLE,
  });
  const [lists, setLists] = useState<BoardList[]>([]);
  const [cards, setCards] = useState<Card[]>([]);

  const addList = (title: string) => {
    setLists(prev => [...prev, { id: createId(), boardId: board.id, title }]);
  };

  const renameList = (id: string, title: string) => {
    setLists(prev =>
      prev.map(list => (list.id === id ? { ...list, title } : list)),
    );
  };

  const deleteList = (id: string) => {
    setLists(prev => prev.filter(list => list.id !== id));
    setCards(prev => prev.filter(card => card.listId !== id));
  };

  const addCards = (newCards: Card[]) => {
    setCards(prev => [...prev, ...newCards]);
  };

  const updateCard = (id: string, title: string, description?: string) => {
    setCards(prev =>
      prev.map(card =>
        card.id === id ? { ...card, title, description } : card,
      ),
    );
  };

  const deleteCard = (id: string) => {
    setCards(prev => prev.filter(card => card.id !== id));
  };

  useLayoutEffect(() => {
    navigation.setOptions({ title: board?.title });
  }, [navigation, board?.title]);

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
            deleteCard={deleteCard}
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
          addList(title);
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
