import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TimingLog } from '../types/models';
import useStoreZustandHelper from '../db/zustand/useStoreZustandHelper';
import useStoreDrizzleHelper from '../db/drizzle/useStoreDrizzleHelper';

export type { TimingLog };

interface TimingLogModalProps {
  visible: boolean;
  onClose: () => void;
}

export function TimingLogModal({ visible, onClose }: TimingLogModalProps) {
  const zustand = useStoreZustandHelper().timingLogs;
  const drizzle = useStoreDrizzleHelper().timingLogs;

  const LogTime = ({
    title,
    timingLogs = [],
  }: {
    title: string;
    timingLogs: TimingLog[];
  }) => {
    return (
      <View>
        <Text style={styles.title}>Timing Log {title}</Text>
        {timingLogs.length === 0 ? (
          <Text style={styles.empty}>No timing logs yet.</Text>
        ) : (
          <View style={styles.list}>
            {timingLogs.map(log => (
              <View key={log.operation} style={styles.row}>
                <Text style={styles.operation}>{log.operation}</Text>
                <Text style={styles.duration}>{log.durationMs} ms</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <LogTime timingLogs={zustand} title="Zustand" />
          <View style={{ height: 12 }} />
          <LogTime timingLogs={drizzle} title="Drizzle" />
          <View style={styles.actions}>
            <Pressable
              onPress={onClose}
              style={[styles.button, styles.primaryButton]}
              accessibilityRole="button"
              testID="timing-log-close"
            >
              <Text style={styles.primaryLabel}>Close</Text>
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
  list: {
    gap: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // backgroundColor: '#f8fafc',
    borderRadius: 8,
    paddingHorizontal: 12,
    // paddingVertical: 10,
    gap: 16,
  },
  operation: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#0f172a',
  },
  duration: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563eb',
  },
  empty: {
    fontSize: 14,
    color: '#64748b',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  primaryButton: {
    backgroundColor: '#2563eb',
  },
  primaryLabel: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
