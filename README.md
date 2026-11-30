# Tab Timer Alert

Manifest V3 Chrome extension built with Svelte 5, TypeScript, Vite, and CRXJS.

## Development

- `bun install` installs the build dependencies.
- `bun run dev` starts the Vite/CRXJS development server.
- `bun run test` runs the timer and settings unit tests.
- `bun run typecheck` checks TypeScript and Svelte types.
- `bun run check` runs Biome lint and formatting checks; `bun run format` formats supported files.
- `bun run build` creates the unpacked extension in `dist/`.
- In Chrome, open `chrome://extensions`, enable Developer mode, and choose **Load unpacked** to load `dist/`.

## Short Description

Timers start counting down when you leave a tab. The extension notifies, plays the configured sound, and replaces that tab's favicon with the selected animated blinker when the timer expires. Returning to the tab restores its original favicon and stops the alert; if repeating is enabled, its timer is armed again when you next leave. The popup lists all active tab timers and lets you remove them individually.

The extension needs access to HTTP and HTTPS tabs to replace and restore their favicons. The popup theme toggle selects light or dark mode; without a saved choice, the system color scheme is used. It does not collect or transmit page data.

## Download & more Info

For more info, you can check [docs website](https://tab-alert-timer.flashsoft.eu.flashsoft.eu/)

Chrome Store Link: [https://chromewebstore.google.com/detail/tab-alert-with-timer-control/fnaaphnopbacdnekofacnlhablgmmfki](https://chromewebstore.google.com/detail/tab-alert-with-timer-control/fnaaphnopbacdnekofacnlhablgmmfki)

## Full Description

This open-source extension lets you set an alert timer on any tab, so you know when to return to it after that time has passed. After you place a timer on a tab, the countdown will start once you leave the tab.

    The alert can:

        - show a native notification if you are not in the browser at that moment
        - emit a short notification sound that you can configure
        - change the icon of the tab when the alert is triggered to a blinker ( animated image ); the icon of the tab will return to normal when the tab is visited again

    Possible useful scenarios for this extension:

        - an online exam when you have to return to a tab in x seconds
        - waiting for a download link to be prepared
        - in case of remote work when you need to check a tab frequently 

    Features:

        - Includes 10 notification sounds you can choose from
        - Includes 6 blinkers
        - Works with multiple tabs
        - Light/Dark mode 
        - Live counter in the extension page
        - Native OS notifications
        - Option page with various settings

Source at:  https://github.com/andrei0x309/Tab-Alert-with-Timer-Control

Note: it will require host permissions because it changes the icon of the website.

## Demo

https://github.com/user-attachments/assets/261eb31c-e014-4608-baec-0e6ecb3afc56

## LICENSE

MIT
