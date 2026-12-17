import React, { useLayoutEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ListColumn, ListColumnProps } from '../components/ListColumn';
import { PromptDialog } from '../components/PromptDialog';
import { TimingLogModal, TimingLog } from '../components/TimingLogModal';
import { DEFAULT_BOARD_ID, DEFAULT_BOARD_TITLE } from '../constants';
import type { RootStackParamList } from '../navigation/types';
import type { Board, BoardList, Card } from '../types/models';
import { SearchInput } from '../components/SearchInput';
import { createId } from '../db/reducer';

type Props = NativeStackScreenProps<RootStackParamList, 'Board'>;

export function BoardDetailScreen({ navigation }: Props) {
  const [creating, setCreating] = useState(false);
  const [timingVisible, setTimingVisible] = useState(false);

  const [board] = useState<Board>({
    id: DEFAULT_BOARD_ID,
    title: DEFAULT_BOARD_TITLE,
  });

  const [lists, setLists] = useState<BoardList[]>([]);
  const [cards, setCards] = useState<Card[]>([]);

  const [query, setQuery] = useState<string>('');

  const filteredList = useMemo<BoardList[]>(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (normalizedQuery.length <= 0) {
      return lists;
    }

    return lists.filter(list =>
      cards.some(
        card =>
          card.listId === list.id &&
          (card.title.toLowerCase().includes(normalizedQuery) ||
            (card.description ?? '').toLowerCase().includes(normalizedQuery)),
      ),
    );
  }, [lists, cards, query]);

  const cardsByList = useMemo<Record<string, Card[]>>(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const grouped: Record<string, Card[]> = {};

    for (const card of cards) {
      if (
        normalizedQuery &&
        !card.title.toLowerCase().includes(normalizedQuery) &&
        !(card.description ?? '').toLowerCase().includes(normalizedQuery)
      ) {
        continue;
      }
      (grouped[card.listId] ??= []).push(card);
    }

    return grouped;
  }, [cards, query]);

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
      <View style={styles.searchBar}>
        <SearchInput onChangeText={setQuery} value={query} />
      </View>
      <FlatList
        horizontal
        data={filteredList}
        keyExtractor={list => list.id}
        style={styles.columnsList}
        contentContainerStyle={styles.columns}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => {
          return (
            <FilteredListColumn
              useCardsForList={useCardsForListBase}
              list={item}
              query={query}
              cards={cardsByList[item.id] ?? []}
              renameList={renameList}
              deleteList={deleteList}
              addCards={addCards}
              updateCard={updateCard}
              deleteCard={deleteCard}
            />
          );
        }}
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

      <Pressable
        style={styles.timingButton}
        onPress={() => setTimingVisible(true)}
        accessibilityRole="button"
        accessibilityLabel="Timing Log"
        testID="timing-log-button"
      >
        <Text style={styles.timingButtonLabel}>Timing Log</Text>
      </Pressable>

      <TimingLogModal
        visible={timingVisible}
        onClose={() => setTimingVisible(false)}
      />
    </View>
  );
}

type FilteredListColumnProps = ListColumnProps & {
  query: string;
  useCardsForList: (listId: string, query?: string) => Card[];
};

function FilteredListColumn({
  list,
  query,
  cards,
  useCardsForList,
  ...actions
}: FilteredListColumnProps) {
  const ownCards = useCardsForList(list.id, query.trim());
  return (
    <ListColumn
      {...actions}
      list={list}
      cards={query.trim() ? cards : ownCards}
    />
  );
}

const useCardsForListBase = (listId: string, query?: string): Card[] => {
  return [];
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  searchBar: {
    paddingHorizontal: 16,
    paddingTop: 16,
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
  timingButton: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: '#2563eb',
    zIndex: 50,
    elevation: 4,
    shadowColor: '#0f172a',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  timingButtonLabel: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
