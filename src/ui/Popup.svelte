<script lang="ts">
import { onMount } from 'svelte';
import { applyThemePreference, readThemePreference, saveThemePreference } from '../lib/theme';
import { secondsRemaining } from '../lib/timers.js';
import type { MessageResponse, PopupRequest, PopupState, TimerRecord } from '../lib/types';

type PopupViewState = { options: PopupState['options'] | null; timers: TimerRecord[] };

let popupState: PopupViewState = $state({
  options: null,
  timers: [],
});
let seconds: number = $state(5);
let activeTabId: number | null = $state(null);
let startingTimer = $state(false);
let error = $state('');
let notice = $state('');
let now = $state(Date.now());
let darkTheme = $state(false);
let activeTabHasTimer = $derived(
  activeTabId !== null && popupState.timers.some((timer) => timer.tabId === activeTabId),
);

function getErrorMessage(issue: unknown): string {
  return issue instanceof Error ? issue.message : 'The extension request failed.';
}

async function send<T>(message: PopupRequest): Promise<T> {
  const response = (await chrome.runtime.sendMessage(message)) as MessageResponse<T>;
  if (!response?.ok)
    throw new Error(response?.error ?? 'The extension could not complete that action.');
  return response.result;
}

async function refresh(loadDefaultDuration = false) {
  popupState = await send<PopupState>({ type: 'GET_STATE' });
  if (loadDefaultDuration && popupState.options) {
    seconds = popupState.options.defaultAlertTime;
  }
}

async function addTimer() {
  error = '';
  notice = '';
  try {
    if (activeTabId === null) throw new Error('No active tab is available.');
    startingTimer = true;
    popupState = await send<PopupState>({
      type: 'START_TIMER',
      tabId: activeTabId,
      seconds: Number(seconds),
    });
    notice = 'Timer set. It starts when you leave this tab.';
  } catch (issue: unknown) {
    error = getErrorMessage(issue);
  } finally {
    startingTimer = false;
  }
}

async function removeTimer(tabId: number) {
  try {
    await send<PopupState>({ type: 'REMOVE_TIMER', tabId });
    await refresh();
  } catch (issue: unknown) {
    error = getErrorMessage(issue);
  }
}

function toggleTheme() {
  const preference = darkTheme ? 'light' : 'dark';
  darkTheme = preference === 'dark';
  saveThemePreference(preference);
}

onMount(() => {
  let interval: ReturnType<typeof setInterval> | undefined;
  const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
  const updateSystemTheme = () => {
    if (readThemePreference() === null) {
      darkTheme = applyThemePreference(null) === 'dark';
    }
  };
  darkTheme = applyThemePreference(readThemePreference()) === 'dark';
  colorScheme.addEventListener('change', updateSystemTheme);
  void (async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    activeTabId = tab?.id ?? null;
    await refresh(true);
    interval = setInterval(() => {
      now = Date.now();
    }, 1000);
  })().catch((issue: unknown) => {
    error = getErrorMessage(issue);
  });
  const changed = () => {
    void refresh().catch((issue: unknown) => {
      error = getErrorMessage(issue);
    });
  };
  chrome.storage.onChanged.addListener(changed);
  return () => {
    if (interval !== undefined) clearInterval(interval);
    chrome.storage.onChanged.removeListener(changed);
    colorScheme.removeEventListener('change', updateSystemTheme);
  };
});
</script>

<main class="popup">
<header class="popup-header">
  <h1>Tab Alert with Timer Control</h1>
  <button
    class="theme-toggle"
    type="button"
    aria-pressed={darkTheme}
    aria-label={darkTheme ? 'Switch to light theme' : 'Switch to dark theme'}
    onclick={toggleTheme}
  >
    {#if darkTheme}
      <svg class="theme-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </svg>
    {:else}
      <svg class="theme-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5a8.5 8.5 0 1 0 12 12Z" />
      </svg>
    {/if}
  </button>
</header>
  <form onsubmit={(event) => { event.preventDefault(); void addTimer(); }}>
    <label for="seconds">Alert after you leave this tab</label>
    <div class="duration">
      <input id="seconds" type="number" min="5" max="5000" step="1" bind:value={seconds}>
      <span>seconds</span>
    </div>
    <button
      class="primary"
      type="submit"
      disabled={activeTabId === null || activeTabHasTimer || startingTimer}
    >
      Start timer on this tab
    </button>
  </form>

  {#if error}<p class="message error" role="alert">{error}</p>{/if}
  {#if notice}<p class="message success" role="status">{notice}</p>{/if}

  <section>
    <h2>Timers ({popupState.timers.length})</h2>
    {#if popupState.timers.length === 0}
      <p class="muted">No timers yet. Start one on the current tab.</p>
    {:else}
      <ul class="timer-list">
        {#each popupState.timers as timer (timer.tabId)}
          <li>
            <div class="timer-copy">
              <strong>{timer.title || timer.url || `Tab ${timer.tabId}`}</strong>
              <span>Duration: {timer.delayMs / 1000} seconds</span>
              <span>
                {timer.state === 'alerting'
                  ? 'Waiting to return to tab'
                  : timer.dueAt === null
                    ? 'Alerting after you leave this tab'
                    : `Alerting in ${secondsRemaining(timer, now)} seconds`}
              </span>
              {#if timer.faviconError}<small class="warning">{timer.faviconError}</small>{/if}
            </div>
            <button class="icon-button" aria-label={`Remove timer for ${timer.title || 'tab'}`} onclick={() => removeTimer(timer.tabId)}>Remove</button>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
  <button class="text-button" onclick={() => chrome.runtime.openOptionsPage()}>Settings</button>
</main>
