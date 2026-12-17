import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { EmptyState } from '../components/EmptyState';
import { PromptDialog } from '../components/PromptDialog';
import { RowActions } from '../components/RowActions';
import { createId } from '../db/reducer';
import type { BoardList, Card } from '../types/models';

const TOTAL_DATA = 2 * 100 * 1000;

type DialogState =
  | { mode: 'create' }
  | { mode: 'edit'; card: Card }
  | { mode: 'renameList' }
  | null;

export interface ListColumnProps {
  list: BoardList;
  cards?: Card[];
  renameList: (id: string, title: string) => void;
  deleteList: (id: string) => void;
  addCards: (cards: Card[]) => void;
  updateCard: (id: string, title: string, description?: string) => void;
  deleteCard: (id: string) => void;
  // injectData: (listId: string) => Promise<void>;
}

export function ListColumn({
  list,
  addCards,
  cards,
  deleteList,
  renameList,
  updateCard,
  deleteCard,
}: ListColumnProps) {
  const [dialog, setDialog] = useState<DialogState>(null);

  const dialogTitle = getDialogTitle(dialog);
  const submitLabel = dialog?.mode === 'edit' ? 'Save' : 'Add';
  const withDescription = dialog?.mode === 'create' || dialog?.mode === 'edit';

  const [loading, setLoading] = useState(false);

  const initialValue =
    dialog?.mode === 'edit'
      ? dialog.card.title
      : dialog?.mode === 'renameList'
      ? list.title
      : '';

  const initialDescription =
    dialog?.mode === 'edit' ? dialog.card.description : '';

  const handleSubmit = (title: string, description?: string) => {
    if (dialog?.mode === 'renameList') {
      renameList(list.id, title);
    } else if (dialog?.mode === 'edit') {
      updateCard(dialog.card.id, title, description);
    } else {
      addCards([{ id: createId(), listId: list.id, title, description }]);
    }
    setDialog(null);
  };

  const handleDelete = () => {
    if (dialog?.mode !== 'edit') {
      return;
    }
    deleteCard(dialog.card.id);
    setDialog(null);
  };

  const injectData = useCallback(async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 50));
    const batch: Card[] = Array.from({ length: TOTAL_DATA }, (_, i) => ({
      id: createId(),
      listId: list.id,
      title: `title-${i + 1}`,
      description: `description-${i + 1}`,
    }));
    addCards(batch);
    setLoading(false);
  }, [addCards, list.id]);

  return (
    <View style={styles.column}>
      <View style={styles.columnHeader}>
        <Text style={styles.columnTitle} numberOfLines={1}>
          {list.title}
        </Text>
        <RowActions
          testIDPrefix={`list-${list.id}`}
          onEdit={() => setDialog({ mode: 'renameList' })}
          onDelete={() => deleteList(list.id)}
        />
      </View>

      <FlatList
        data={cards}
        keyExtractor={card => card.id}
        style={styles.cardListContainer}
        contentContainerStyle={styles.cardList}
        ListEmptyComponent={
          <EmptyState message="No cards yet. Tap + Card to add one." />
        }
        renderItem={({ item: card }) => (
          <Pressable
            style={styles.card}
            onPress={() => setDialog({ mode: 'edit', card })}
            accessibilityRole="button"
            testID={`card-${card.id}`}
          >
            <Text style={styles.cardTitle}>{card.title}</Text>
            {card.description ? (
              <Text style={styles.cardDescription} numberOfLines={2}>
                {card.description}
              </Text>
            ) : null}
          </Pressable>
        )}
      />

      <Pressable
        style={styles.addCard}
        onPress={() => setDialog({ mode: 'create' })}
        accessibilityRole="button"
        testID={`add-card-${list.id}`}
      >
        <Text style={styles.addCardLabel}>+ Card</Text>
      </Pressable>
      <Pressable
        style={styles.addCard}
        onPress={injectData}
        accessibilityRole="button"
        testID={`inject-500-${list.id}`}
      >
        <Text style={styles.addCardLabel}>Inject 10K+ data</Text>
      </Pressable>

      <PromptDialog
        visible={dialog !== null}
        title={dialogTitle}
        submitLabel={submitLabel}
        initialValue={initialValue}
        withDescription={withDescription}
        initialDescription={initialDescription}
        onCancel={() => setDialog(null)}
        onSubmit={handleSubmit}
        onDelete={dialog?.mode === 'edit' ? handleDelete : undefined}
      />
      {loading && (
        <View style={styles.loadingOverlay} testID={`loading-${list.id}`}>
          <ActivityIndicator color="#2563eb" size="large" />
          <Text style={styles.loadingLabel}>Adding cards…</Text>
        </View>
      )}
    </View>
  );
}

function getDialogTitle(dialog: DialogState): string {
  switch (dialog?.mode) {
    case 'edit':
      return 'Edit card';
    case 'renameList':
      return 'Rename list';
    default:
      return 'New card';
  }
}

const styles = StyleSheet.create({
  column: {
    width: 280,
    backgroundColor: '#e2e8f0',
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    flexShrink: 0,
    alignSelf: 'stretch',
  },
  columnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  columnTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
  },
  cardListContainer: {
    flex: 1,
  },
  cardList: {
    gap: 8,
    paddingBottom: 8,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(226, 232, 240, 0.8)',
    borderRadius: 12,
    zIndex: 100,
    gap: 12,
  },
  loadingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  cardDescription: {
    marginTop: 4,
    fontSize: 13,
    color: '#475569',
  },
  addCard: {
    marginTop: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#f8fafc',
  },
  addCardLabel: {
    color: '#2563eb',
    fontWeight: '600',
  },
});
