import { describe, expect, test } from 'bun:test';
import { getBlinkerFrames } from '../src/lib/blinkers.js';
import {
  DEFAULT_OPTIONS,
  isValidTimerSeconds,
  normalizeOptions,
  secondsRemaining,
  shouldPlayAlertSound,
} from '../src/lib/timers.js';

describe('timer helpers', () => {
  test('builds the selected animated blinker frame sequence', () => {
    const blinker = getBlinkerFrames('1');
    expect(blinker.delayMs).toBe(10);
    expect(blinker.paths).toHaveLength(7);
    expect(blinker.paths[0]).toBe('res/blinkers/frames/1/frame_0_delay-0.01s.gif');
    expect(blinker.paths[6]).toBe('res/blinkers/frames/1/frame_6_delay-0.01s.gif');
    expect(getBlinkerFrames('default').paths).toHaveLength(6);
  });

  test('validates the configured 5–5000 second range', () => {
    expect(isValidTimerSeconds(5)).toBe(true);
    expect(isValidTimerSeconds(5000)).toBe(true);
    expect(isValidTimerSeconds(4)).toBe(false);
    expect(isValidTimerSeconds(5001)).toBe(false);
    expect(isValidTimerSeconds(5.5)).toBe(false);
  });

  test('normalizes invalid persisted settings and retains defaults', () => {
    expect(normalizeOptions({ defaultAlertTime: 6000, audio: false })).toEqual({
      ...DEFAULT_OPTIONS,
      defaultAlertTime: 5000,
      audio: false,
    });
    expect(normalizeOptions({ defaultAlertTime: 'not a number' }).defaultAlertTime).toBe(5);
    for (const sound of ['6', '9', '10'] as const) {
      expect(normalizeOptions({ audioNotification: sound }).audioNotification).toBe(sound);
    }
    expect(normalizeOptions({ audioNotification: 'unknown' }).audioNotification).toBe('default');
    expect(normalizeOptions({ blinker: '2' }).blinker).toBe('2');
    expect(normalizeOptions({ blinker: 'unknown' }).blinker).toBe('default');
  });

  test('rounds remaining time up and ignores timers that are not counting down', () => {
    expect(secondsRemaining({ state: 'waiting', dueAt: 10_500 }, 10_000)).toBe(1);
    expect(secondsRemaining({ state: 'waiting', dueAt: 10_001 }, 10_000)).toBe(1);
    expect(secondsRemaining({ state: 'waiting', dueAt: 9_000 }, 10_000)).toBe(0);
    expect(secondsRemaining({ state: 'alerting', dueAt: null }, 10_000)).toBeNull();
  });

  test('only resumes alert audio after restoration when looping is enabled', () => {
    expect(shouldPlayAlertSound({ audio: true, audioLoop: false }, false)).toBe(true);
    expect(shouldPlayAlertSound({ audio: true, audioLoop: false }, true)).toBe(false);
    expect(shouldPlayAlertSound({ audio: true, audioLoop: true }, true)).toBe(true);
    expect(shouldPlayAlertSound({ audio: false, audioLoop: true }, true)).toBe(false);
  });
});
