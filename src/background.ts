import { getBlinkerFrames } from './lib/blinkers';
import {
  DEFAULT_OPTIONS,
  isValidTimerSeconds,
  normalizeOptions,
  shouldPlayAlertSound,
} from './lib/timers.js';
import type {
  AlertOptions,
  ExtensionMessage,
  MessageResponse,
  PopupRequest,
  TimerRecord,
} from './lib/types.js';

const STORAGE_KEY = 'timers';
const ALARM_PREFIX = 'tab-timer-';
const SHORT_TIMER_MS = 30_000;
const shortTimeouts = new Map<number, ReturnType<typeof setTimeout>>();
const faviconOperations = new Map<number, Promise<void>>();
let restorePromise: Promise<void>;
let offscreenPromise: Promise<void> | undefined;

function toggleFavicon(
  action: 'apply' | 'restore',
  faviconUrl: string,
  frameUrls: string[],
  frameDelayMs: number,
): void {
  const markerId = 'tab-timer-alert-favicon';
  const originalRelAttribute = 'data-tab-timer-original-rel';
  const animationAttribute = 'data-tab-timer-alert-animation';
  const marker = document.querySelector<HTMLLinkElement>(`link#${markerId}`);

  if (action === 'restore') {
    const animationId = Number(marker?.getAttribute(animationAttribute));
    if (Number.isFinite(animationId) && animationId > 0) window.clearInterval(animationId);
    marker?.remove();
    document.querySelectorAll<HTMLLinkElement>(`link[${originalRelAttribute}]`).forEach((link) => {
      link.setAttribute('rel', link.getAttribute(originalRelAttribute) ?? 'icon');
      link.removeAttribute(originalRelAttribute);
    });
    return;
  }

  if (document.visibilityState === 'visible') return;

  document.querySelectorAll<HTMLLinkElement>('link[rel]').forEach((link) => {
    if (link.id === markerId || link.hasAttribute(originalRelAttribute)) return;
    const relValues = (link.getAttribute('rel') ?? '').toLowerCase().split(/\s+/);
    if (relValues.some((value) => ['icon', 'shortcut', 'mask-icon'].includes(value))) {
      link.setAttribute(originalRelAttribute, link.getAttribute('rel') ?? 'icon');
      link.setAttribute('rel', 'tab-timer-suppressed');
    }
  });

  const favicon = marker ?? document.createElement('link');
  const previousAnimationId = Number(favicon.getAttribute(animationAttribute));
  if (Number.isFinite(previousAnimationId) && previousAnimationId > 0) {
    window.clearInterval(previousAnimationId);
  }
  favicon.removeAttribute(animationAttribute);
  favicon.id = markerId;
  favicon.rel = 'icon';
  favicon.type = 'image/gif';
  favicon.href = frameUrls[0] ?? faviconUrl;
  (document.head ?? document.documentElement).appendChild(favicon);
  if (frameUrls.length > 1) {
    let frameIndex = 0;
    const animationId = window.setInterval(() => {
      const currentFavicon = document.querySelector<HTMLLinkElement>(`link#${markerId}`);
      if (!currentFavicon) {
        window.clearInterval(animationId);
        return;
      }
      frameIndex = (frameIndex + 1) % frameUrls.length;
      currentFavicon.href = frameUrls[frameIndex];
    }, frameDelayMs);
    favicon.setAttribute(animationAttribute, String(animationId));
  }
}

async function setTabFavicon(
  tabId: number,
  blinker: AlertOptions['blinker'] | null,
): Promise<boolean> {
  const previousOperation = faviconOperations.get(tabId) ?? Promise.resolve();
  const frameSet = blinker === null ? null : getBlinkerFrames(blinker);
  const operation = previousOperation
    .catch(() => {})
    .then(async () => {
      await chrome.scripting.executeScript({
        target: { tabId },
        func: toggleFavicon,
        args: [
          blinker === null ? 'restore' : 'apply',
          blinker === null ? '' : chrome.runtime.getURL(`res/blinkers/${blinker}.gif`),
          frameSet?.paths.map((path) => chrome.runtime.getURL(path)) ?? [],
          frameSet?.delayMs ?? 0,
        ],
      });
    });
  faviconOperations.set(tabId, operation);
  try {
    await operation;
    return true;
  } catch (error) {
    console.warn(`Unable to update the favicon for tab ${tabId}.`, error);
    return false;
  } finally {
    if (faviconOperations.get(tabId) === operation) faviconOperations.delete(tabId);
  }
}

function alarmName(tabId: number): string {
  return `${ALARM_PREFIX}${tabId}`;
}

async function readTimers(): Promise<Record<string, TimerRecord>> {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  return (data[STORAGE_KEY] as Record<string, TimerRecord> | undefined) ?? {};
}

async function writeTimers(timers: Record<string, TimerRecord>): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: timers });
}

async function getOptions(): Promise<AlertOptions> {
  const data = await chrome.storage.sync.get('options');
  return normalizeOptions(data.options ?? DEFAULT_OPTIONS);
}

async function isTimerAlerting(tabId: number): Promise<boolean> {
  const timers = await readTimers();
  return timers[String(tabId)]?.state === 'alerting';
}

async function clearTimerSchedule(tabId: number): Promise<void> {
  const timeout = shortTimeouts.get(tabId);
  if (timeout !== undefined) clearTimeout(timeout);
  shortTimeouts.delete(tabId);
  await chrome.alarms.clear(alarmName(tabId));
}

async function scheduleTimer(timer: TimerRecord): Promise<void> {
  await clearTimerSchedule(timer.tabId);
  if (timer.state !== 'waiting' || timer.dueAt === null) return;

  const remaining = Math.max(0, timer.dueAt - Date.now());
  chrome.alarms.create(alarmName(timer.tabId), { when: timer.dueAt });
  if (remaining < SHORT_TIMER_MS) {
    shortTimeouts.set(
      timer.tabId,
      setTimeout(() => {
        void triggerTimer(timer.tabId);
      }, remaining),
    );
  }
}

async function showAlert(timer: TimerRecord, restoring = false): Promise<void> {
  const options = await getOptions();
  if (!(await isTimerAlerting(timer.tabId))) return;
  await chrome.notifications.create(`tab-timer-${timer.tabId}`, {
    type: 'basic',
    iconUrl: 'images/tabTimerAlert_icon128.png',
    title: 'Tab timer alert',
    message: timer.title || 'Your tab timer has finished.',
    priority: 2,
  });
  if (!(await isTimerAlerting(timer.tabId))) {
    await stopAlert(timer.tabId);
    return;
  }
  await chrome.action.setBadgeBackgroundColor({ color: '#c0392b', tabId: timer.tabId });
  await chrome.action.setBadgeText({ text: '!', tabId: timer.tabId });
  if (!(await isTimerAlerting(timer.tabId))) {
    await stopAlert(timer.tabId);
    return;
  }
  const faviconUpdated = await setTabFavicon(timer.tabId, options.blinker);
  const timers = await readTimers();
  const currentTimer = timers[String(timer.tabId)];
  if (currentTimer?.state !== 'alerting') {
    await stopAlert(timer.tabId);
    return;
  }
  if (faviconUpdated) {
    delete currentTimer.faviconError;
  } else {
    currentTimer.faviconError = 'The site favicon could not be changed on this page.';
  }
  await writeTimers(timers);
  if (shouldPlayAlertSound(options, restoring)) {
    await playAlert(options.audioNotification, options.audioLoop);
    if (!(await isTimerAlerting(timer.tabId))) await stopAlert(timer.tabId);
  }
}

async function playAlert(sound: AlertOptions['audioNotification'], loop: boolean): Promise<void> {
  if (!offscreenPromise) {
    offscreenPromise = (async () => {
      const contexts = await chrome.runtime.getContexts({
        contextTypes: ['OFFSCREEN_DOCUMENT'],
        documentUrls: [chrome.runtime.getURL('src/offscreen.html')],
      });
      if (contexts.length === 0) {
        await chrome.offscreen.createDocument({
          url: 'src/offscreen.html',
          reasons: ['AUDIO_PLAYBACK'],
          justification: 'Play the configured sound when a tab timer expires.',
        });
      }
    })().finally(() => {
      offscreenPromise = undefined;
    });
  }
  await offscreenPromise;
  await chrome.runtime.sendMessage({ target: 'offscreen', type: 'play', sound, loop });
}

async function stopAlert(tabId: number): Promise<void> {
  await chrome.notifications.clear(`tab-timer-${tabId}`);
  await chrome.action.setBadgeText({ text: '', tabId });
  await setTabFavicon(tabId, null);
  await chrome.runtime.sendMessage({ target: 'offscreen', type: 'stop' }).catch(() => {});
}

async function triggerTimer(tabId: number): Promise<void> {
  const timers = await readTimers();
  const timer = timers[tabId];
  if (timer?.state !== 'waiting' || timer.dueAt === null) return;
  if (timer.dueAt > Date.now()) {
    await scheduleTimer(timer);
    return;
  }

  clearTimeout(shortTimeouts.get(tabId));
  shortTimeouts.delete(tabId);
  timers[tabId] = { ...timer, state: 'alerting', dueAt: null };
  await writeTimers(timers);
  await showAlert(timers[tabId]);
}

async function startCountdown(timer: TimerRecord): Promise<void> {
  const updated: TimerRecord = {
    ...timer,
    state: 'waiting',
    dueAt: Date.now() + timer.delayMs,
  };
  const timers = await readTimers();
  timers[timer.tabId] = updated;
  await writeTimers(timers);
  await scheduleTimer(updated);
}

async function handleTabActivated(tabId: number): Promise<void> {
  const timers = await readTimers();
  const activeTimer = timers[tabId];
  if (activeTimer && (activeTimer.state === 'alerting' || activeTimer.dueAt !== null)) {
    if (activeTimer.state === 'alerting') {
      await stopAlert(tabId);
    }
    await clearTimerSchedule(tabId);
    if ((await getOptions()).recurentAlert) {
      const nextTimer: TimerRecord = { ...activeTimer, state: 'waiting', dueAt: null };
      delete nextTimer.faviconError;
      timers[tabId] = nextTimer;
    } else {
      delete timers[tabId];
    }
    await writeTimers(timers);
  }

  for (const [id, timer] of Object.entries(timers)) {
    if (Number(id) !== tabId && timer.state === 'waiting' && timer.dueAt === null) {
      await startCountdown(timer);
    }
  }
}

async function restoreTimers(): Promise<void> {
  const activeTabs = await chrome.tabs.query({ active: true });
  const activeIds = new Set(activeTabs.map((tab) => tab.id));
  const options = await getOptions();
  const timers = await readTimers();
  for (const [id, timer] of Object.entries(timers)) {
    const tabId = Number(id);
    try {
      await chrome.tabs.get(tabId);
    } catch {
      delete timers[id];
      continue;
    }

    if (activeIds.has(tabId) && (timer.state === 'alerting' || timer.dueAt !== null)) {
      if (timer.state === 'alerting') await stopAlert(tabId);
      await clearTimerSchedule(tabId);
      if (options.recurentAlert) {
        const nextTimer: TimerRecord = { ...timer, state: 'waiting', dueAt: null };
        delete nextTimer.faviconError;
        timers[id] = nextTimer;
      } else {
        delete timers[id];
      }
    } else if (timer.state === 'alerting') {
      if (!activeIds.has(tabId)) {
        await showAlert(timer, true);
      }
    } else if (activeIds.has(tabId)) {
      await clearTimerSchedule(tabId);
      timers[id] = { ...timer, dueAt: null };
    } else if (timer.dueAt === null) {
      await startCountdown(timer);
    } else {
      await scheduleTimer(timer);
    }
  }
  await writeTimers(timers);
}

async function getPopupState(): Promise<{
  options: AlertOptions;
  timers: Array<TimerRecord & { title: string; url: string }>;
}> {
  const [timers, options, tabs] = await Promise.all([
    readTimers(),
    getOptions(),
    chrome.tabs.query({}),
  ]);
  const tabsById = new Map(tabs.map((tab) => [String(tab.id), tab]));
  return {
    options,
    timers: Object.values(timers).map((timer) => ({
      ...timer,
      title: tabsById.get(String(timer.tabId))?.title || timer.title,
      url: tabsById.get(String(timer.tabId))?.url || timer.url,
    })),
  };
}

async function handleMessage(message: PopupRequest): Promise<unknown> {
  if (message?.type === 'GET_STATE') return getPopupState();

  if (message?.type === 'START_TIMER') {
    if (!isValidTimerSeconds(message.seconds)) {
      throw new Error('Timer duration must be from 5 to 5000 seconds.');
    }
    const tab = await chrome.tabs.get(message.tabId);
    const timers = await readTimers();
    if (timers[message.tabId]) throw new Error('This tab already has a timer.');
    timers[message.tabId] = {
      tabId: message.tabId,
      title: tab.title || tab.url || 'Untitled tab',
      url: tab.url || '',
      delayMs: message.seconds * 1000,
      state: 'waiting',
      dueAt: null,
    };
    await writeTimers(timers);
    return getPopupState();
  }

  if (message?.type === 'REMOVE_TIMER') {
    const timers = await readTimers();
    delete timers[message.tabId];
    await clearTimerSchedule(message.tabId);
    await stopAlert(message.tabId);
    await writeTimers(timers);
    return getPopupState();
  }

  if (message?.type === 'SAVE_OPTIONS') {
    const options = normalizeOptions(message.options);
    await chrome.storage.sync.set({ options });
    return options;
  }

  throw new Error('Unsupported extension message.');
}

chrome.runtime.onMessage.addListener((rawMessage, _sender, sendResponse) => {
  const message = rawMessage as ExtensionMessage;
  if ('target' in message && message.target === 'offscreen') return false;
  void handleMessage(message as PopupRequest)
    .then((result) => sendResponse({ ok: true, result } satisfies MessageResponse))
    .catch((error: unknown) =>
      sendResponse({
        ok: false,
        error: error instanceof Error ? error.message : 'The extension request failed.',
      } satisfies MessageResponse),
    );
  return true;
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name.startsWith(ALARM_PREFIX)) {
    const tabId = Number(alarm.name.slice(ALARM_PREFIX.length));
    void triggerTimer(tabId);
  }
});

chrome.tabs.onActivated.addListener(({ tabId }) => {
  void restorePromise.then(() => handleTabActivated(tabId));
});

chrome.tabs.onRemoved.addListener((tabId) => {
  void (async () => {
    const timers = await readTimers();
    delete timers[tabId];
    await clearTimerSchedule(tabId);
    await chrome.notifications.clear(`tab-timer-${tabId}`);
    await chrome.runtime.sendMessage({ target: 'offscreen', type: 'stop' }).catch(() => {});
    await writeTimers(timers);
  })();
});

chrome.notifications.onClicked.addListener((notificationId) => {
  if (!notificationId.startsWith('tab-timer-')) return;
  const tabId = Number(notificationId.slice('tab-timer-'.length));
  void chrome.tabs
    .get(tabId)
    .then((tab) =>
      chrome.tabs
        .update(tabId, { active: true })
        .then(() => chrome.windows.update(tab.windowId, { focused: true })),
    );
});

chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.sync.get('options');
  await chrome.storage.sync.set({
    options: normalizeOptions(data.options),
  });
});

restorePromise = restoreTimers();
