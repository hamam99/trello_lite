import type { TimingLog, TimingOperation } from '../types/models';

const TIMING_ORDER: TimingOperation[] = [
  'Bulk Insert Cards',
  'Filter Cards',
  'Delete Card',
  'Update Card',
];

export function upsertTimingLog(
  logs: TimingLog[],
  operation: TimingOperation,
  durationMs: number,
): TimingLog[] {
  const next = logs.filter(log => log.operation !== operation);
  next.push({ operation, durationMs: Math.round(durationMs) });
  return next.sort(
    (a, b) =>
      TIMING_ORDER.indexOf(a.operation) - TIMING_ORDER.indexOf(b.operation),
  );
}
