import type { AlertOptions, Blinker, TimerRecord } from './types';

export const MIN_TIMER_SECONDS = 5;
export const MAX_TIMER_SECONDS = 5000;
const BLINKERS: Blinker[] = ['default', '1', '2', '3', '4', '5'];

export const DEFAULT_OPTIONS: AlertOptions = {
  blinker: 'default',
  audio: true,
  audioLoop: false,
  audioNotification: 'default',
  defaultAlertTime: 30,
  recurentAlert: true,
};

export function normalizeOptions(options: unknown = {}): AlertOptions {
  const persisted =
    typeof options === 'object' && options !== null ? (options as Partial<AlertOptions>) : {};
  const merged = { ...DEFAULT_OPTIONS, ...persisted };
  const seconds = Number(merged.defaultAlertTime);
  const sound = merged.audioNotification;
  return {
    ...merged,
    blinker: BLINKERS.includes(merged.blinker as Blinker)
      ? (merged.blinker as Blinker)
      : DEFAULT_OPTIONS.blinker,
    audio: Boolean(merged.audio),
    audioLoop: Boolean(merged.audioLoop),
    recurentAlert: Boolean(merged.recurentAlert),
    defaultAlertTime: Number.isInteger(seconds)
      ? Math.min(MAX_TIMER_SECONDS, Math.max(MIN_TIMER_SECONDS, seconds))
      : DEFAULT_OPTIONS.defaultAlertTime,
    audioNotification:
      typeof sound === 'string' &&
      ['default', ...[...Array(10).keys()].map(i => String(i + 1))].includes(sound)
        ? (sound as AlertOptions['audioNotification'])
        : DEFAULT_OPTIONS.audioNotification,
  };
}

export function isValidTimerSeconds(seconds: unknown): seconds is number {
  return (
    typeof seconds === 'number' &&
    Number.isInteger(seconds) &&
    seconds >= MIN_TIMER_SECONDS &&
    seconds <= MAX_TIMER_SECONDS
  );
}

export function shouldPlayAlertSound(
  options: Pick<AlertOptions, 'audio' | 'audioLoop'>,
  restoring: boolean,
): boolean {
  return options.audio && (!restoring || options.audioLoop);
}

export function secondsRemaining(
  timer: Pick<TimerRecord, 'state' | 'dueAt'>,
  now = Date.now(),
): number | null {
  if (timer.state !== 'waiting' || timer.dueAt === null) return null;
  return Math.max(0, Math.ceil((timer.dueAt - now) / 1000));
}
