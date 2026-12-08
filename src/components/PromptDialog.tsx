import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

interface PromptDialogProps {
  visible: boolean;
  title: string;
  submitLabel?: string;
  initialValue?: string;
  withDescription?: boolean;
  initialDescription?: string;
  onCancel: () => void;
  onSubmit: (value: string, description?: string) => void;
  onDelete?: () => void;
}

export function PromptDialog({
  visible,
  title,
  submitLabel = 'Save',
  initialValue = '',
  withDescription = false,
  initialDescription = '',
  onCancel,
  onSubmit,
  onDelete,
}: PromptDialogProps) {
  const [value, setValue] = useState(initialValue);
  const [description, setDescription] = useState(initialDescription);

  useEffect(() => {
    if (visible) {
      setValue(initialValue);
      setDescription(initialDescription);
    }
  }, [visible, initialValue, initialDescription]);

  const trimmed = value.trim();
  const canSubmit = trimmed.length > 0;

  const handleSubmit = () => {
    if (!canSubmit) {
      return;
    }
    onSubmit(trimmed, withDescription ? description.trim() : undefined);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={setValue}
            placeholder="Title"
            placeholderTextColor="#94a3b8"
            autoFocus
            testID="prompt-input"
          />
          {withDescription ? (
            <TextInput
              style={[styles.input, styles.description]}
              value={description}
              onChangeText={setDescription}
              placeholder="Description (optional)"
              placeholderTextColor="#94a3b8"
              multiline
              testID="prompt-description"
            />
          ) : null}
          <View style={styles.actions}>
            {onDelete ? (
              <Pressable
                onPress={onDelete}
                style={[styles.button, styles.deleteButton]}
                accessibilityRole="button"
                testID="prompt-delete"
              >
                <Text style={styles.deleteLabel}>Delete</Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={onCancel}
              style={[styles.button, styles.secondaryButton]}
              accessibilityRole="button"
              testID="prompt-cancel"
            >
              <Text style={styles.secondaryLabel}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={handleSubmit}
              disabled={!canSubmit}
              style={[
                styles.button,
                styles.primaryButton,
                !canSubmit && styles.disabledButton,
              ]}
              accessibilityRole="button"
              testID="prompt-submit"
            >
              <Text style={styles.primaryLabel}>{submitLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#0f172a',
  },
  description: {
    marginTop: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
    gap: 12,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  primaryButton: {
    backgroundColor: '#2563eb',
  },
  secondaryButton: {
    backgroundColor: '#e2e8f0',
  },
  deleteButton: {
    backgroundColor: '#fee2e2',
    marginRight: 'auto',
  },
  deleteLabel: {
    color: '#dc2626',
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.5,
  },
  primaryLabel: {
    color: '#ffffff',
    fontWeight: '600',
  },
  secondaryLabel: {
    color: '#0f172a',
    fontWeight: '600',
  },
});
