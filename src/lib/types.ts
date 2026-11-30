export type AlertSound = 'default' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10'
export type Blinker = 'default' | '1' | '2' | '3' | '4' | '5';
export type TimerStatus = 'waiting' | 'alerting';

export interface AlertOptions {
  blinker: Blinker;
  audio: boolean;
  audioLoop: boolean;
  audioNotification: AlertSound;
  defaultAlertTime: number;
  recurentAlert: boolean;
}

export interface TimerRecord {
  tabId: number;
  title: string;
  url: string;
  delayMs: number;
  state: TimerStatus;
  dueAt: number | null;
  faviconError?: string;
}

export interface PopupState {
  options: AlertOptions;
  timers: TimerRecord[];
}

export type PopupRequest =
  | { type: 'GET_STATE' }
  | { type: 'START_TIMER'; tabId: number; seconds: number }
  | { type: 'REMOVE_TIMER'; tabId: number }
  | { type: 'SAVE_OPTIONS'; options: AlertOptions };

export type OffscreenRequest =
  | { target: 'offscreen'; type: 'play'; sound: AlertSound; loop: boolean }
  | { target: 'offscreen'; type: 'stop' };

export type ExtensionMessage = PopupRequest | OffscreenRequest;

export type MessageResponse<T = unknown> = { ok: true; result: T } | { ok: false; error: string };
