import type { AlertSound, OffscreenRequest } from './lib/types';

const sounds: Record<AlertSound, string> = {
  default: 'res/sounds/default.ogg',
  '1': 'res/sounds/1.ogg',
  '2': 'res/sounds/2.ogg',
  '3': 'res/sounds/3.ogg',
  '4': 'res/sounds/4.ogg',
  '5': 'res/sounds/5.ogg',
  '6': 'res/sounds/6.ogg',
  '7': 'res/sounds/7.ogg',
  '8': 'res/sounds/8.ogg',
  '9': 'res/sounds/9.ogg',
  '10': 'res/sounds/10.ogg',
};
let audio: HTMLAudioElement | undefined;

function stopAudio(): void {
  const previousAudio = audio;
  audio = undefined;
  previousAudio?.pause();
  if (previousAudio) previousAudio.currentTime = 0;
}

chrome.runtime.onMessage.addListener((rawMessage) => {
  const message = rawMessage as OffscreenRequest;
  if (message?.target !== 'offscreen') return;
  if (message.type === 'stop') {
    stopAudio();
  } else if (message.type === 'play') {
    stopAudio();
    const nextAudio = new Audio(chrome.runtime.getURL(sounds[message.sound]));
    audio = nextAudio;
    nextAudio.loop = message.loop;
    void nextAudio.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError' && audio !== nextAudio) {
        return;
      }
      console.error('Unable to play the tab timer alert sound.', error);
    });
  }
});
