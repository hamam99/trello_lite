import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '../components/EmptyState';
import { PromptDialog } from '../components/PromptDialog';
import { RowActions } from '../components/RowActions';
import { useCardsForList, useStore } from '../store/useStore';
import type { BoardList, Card } from '../types/models';

type DialogState =
  | { mode: 'create' }
  | { mode: 'edit'; card: Card }
  | { mode: 'renameList' }
  | null;

interface ListColumnProps {
  list: BoardList;
}

export function ListColumn({ list }: ListColumnProps) {
  const cards = useCardsForList(list.id);
  const renameList = useStore(state => state.renameList);
  const deleteList = useStore(state => state.deleteList);
  const addCard = useStore(state => state.addCard);
  const updateCard = useStore(state => state.updateCard);
  const [dialog, setDialog] = useState<DialogState>(null);

  const dialogTitle = getDialogTitle(dialog);
  const submitLabel = dialog?.mode === 'edit' ? 'Save' : 'Add';
  const withDescription = dialog?.mode === 'create' || dialog?.mode === 'edit';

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
      // can inject 10.000 card here
      addCard(list.id, title, description);
    }
    setDialog(null);
  };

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

      <ScrollView contentContainerStyle={styles.cardList}>
        {cards.length === 0 ? (
          <EmptyState message="No cards yet. Tap + Card to add one." />
        ) : (
          cards.map(card => (
            <Pressable
              key={card.id}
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
          ))
        )}
      </ScrollView>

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
        onPress={() => {
          for (let i = 0; i < 500; i++) {
            handleSubmit(`title-${i + 1}`, `description-${i + 1}`);
          }
        }}
        accessibilityRole="button"
        testID={`inject-500-${list.id}`}
      >
        <Text style={styles.addCardLabel}>Inject 100 data</Text>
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
      />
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
    maxHeight: '100%',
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
  cardList: {
    gap: 8,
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
