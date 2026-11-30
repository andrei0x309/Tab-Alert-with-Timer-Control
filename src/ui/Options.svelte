<script lang="ts">
import { onMount } from 'svelte';
import { applyThemePreference, readThemePreference } from '../lib/theme';
import { DEFAULT_OPTIONS, normalizeOptions } from '../lib/timers';
import type { AlertOptions, AlertSound, Blinker, MessageResponse } from '../lib/types';

const blinkers: Blinker[] = ['default', '1', '2', '3', '4', '5'];
let options = $state<AlertOptions>({ ...DEFAULT_OPTIONS });
let status = $state('');
let loading = $state(true);

async function save() {
  status = '';
  try {
    const response = (await chrome.runtime.sendMessage({
      type: 'SAVE_OPTIONS',
      options: { ...options },
    })) as MessageResponse<AlertOptions>;
    if (!response?.ok) throw new Error(response?.error ?? 'Settings could not be saved.');
    options = response.result;
    status = 'Settings saved.';
  } catch (error: unknown) {
    status = error instanceof Error ? error.message : 'Settings could not be saved.';
  }
}

async function load() {
  const data = await chrome.storage.sync.get('options');
  options = normalizeOptions(data.options);
  loading = false;
}

function preview(sound: AlertSound) {
  const audio = new Audio(
    chrome.runtime.getURL(
      `res/sounds/${sound}.ogg`,
    ),
  );
  void audio.play().catch(() => {
    status = 'This sound could not be played.';
  });
}

function blinkerUrl(blinker: Blinker): string {
  return chrome.runtime.getURL(`res/blinkers/${blinker}.gif`);
}

onMount(() => {
  applyThemePreference(readThemePreference());
  void load().catch((error: unknown) => {
    status = error instanceof Error ? error.message : 'Settings could not be loaded.';
    loading = false;
  });
});
</script>

<main class="settings">
  <h1>Tab Alert with Timer Control Settings</h1>
  {#if loading}
    <p>Loading settings…</p>
  {:else}
    <section class="settings-card">
      <h2>General</h2>
      <label class="setting-row">
        <span>Default timer duration (5–5000 seconds)</span>
        <input type="number" min="5" max="5000" step="1" bind:value={options.defaultAlertTime} onchange={save}>
      </label>
      <label class="setting-row">
        <span>Repeat the timer after returning to its tab</span>
        <input type="checkbox" bind:checked={options.recurentAlert} onchange={save}>
      </label>
      <label class="setting-row">
        <span>Play a sound when the timer expires</span>
        <input type="checkbox" bind:checked={options.audio} onchange={save}>
      </label>
      <label class="setting-row">
        <span>Loop the sound until the tab is opened</span>
        <input type="checkbox" bind:checked={options.audioLoop} onchange={save} disabled={!options.audio}>
      </label>
      <label class="setting-row">
        <span>Alert sound</span>
        <span class="sound-picker">
          <select bind:value={options.audioNotification} onchange={save}>
            <option value="default">Default</option>
          {#each Array(10) as _, i}
            <option value={(i + 1).toString()}>Sound {i + 1}</option>
          {/each}
          </select>
          <button class="secondary" onclick={() => preview(options.audioNotification)}>Test sound</button>
        </span>
      </label>
      <fieldset class="blinker-setting">
        <legend>Tab favicon blinker</legend>
        <div class="blinker-grid">
          {#each blinkers as blinker}
            <label class="blinker-choice">
              <input type="radio" name="blinker" value={blinker} bind:group={options.blinker} onchange={save}>
              <img src={blinkerUrl(blinker)} alt="">
              <span>{blinker === 'default' ? 'Default' : `Style ${blinker}`}</span>
            </label>
          {/each}
        </div>
      </fieldset>
      {#if status}<p class="message" role="status">{status}</p>{/if}
    </section>
  {/if}
  <p class="muted">Timers begin when you leave a tab. When you return, the alert stops and—if repeating is enabled—a new countdown starts the next time you leave.</p>
  <footer class="options-footer">
    made by <a href="https://blog.flashsoft.eu" target="_blank" rel="noopener noreferrer">andrei0x309</a>
    - <a href="https://flashsoft.eu/projects" target="_blank" rel="noopener noreferrer">check other projects</a>
  </footer>
</main>
