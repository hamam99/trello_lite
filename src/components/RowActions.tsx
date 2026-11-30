import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface RowActionsProps {
  onEdit: () => void;
  onDelete: () => void;
  testIDPrefix?: string;
}

export function RowActions({ onEdit, onDelete, testIDPrefix }: RowActionsProps) {
  return (
    <View style={styles.container}>
      <Pressable
        onPress={onEdit}
        accessibilityRole="button"
        accessibilityLabel="Edit"
        hitSlop={8}
        testID={testIDPrefix ? `${testIDPrefix}-edit` : undefined}
      >
        <Text style={styles.action}>Edit</Text>
      </Pressable>
      <Pressable
        onPress={onDelete}
        accessibilityRole="button"
        accessibilityLabel="Delete"
        hitSlop={8}
        testID={testIDPrefix ? `${testIDPrefix}-delete` : undefined}
      >
        <Text style={[styles.action, styles.delete]}>Delete</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 16,
  },
  action: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '500',
  },
  delete: {
    color: '#dc2626',
  },
});
