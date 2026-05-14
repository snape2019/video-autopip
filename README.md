# Auto Picture-in-Picture Toggle

A small userscript for Chromium-based browsers that tries to enter Picture-in-Picture automatically when you leave a video tab, with a simple manual toggle hotkey as a fallback.

It is useful for browsers where automatic Picture-in-Picture only works on some sites, such as YouTube, but not consistently on Bilibili or smaller video sites.

## Features

- Automatically tries to enter Picture-in-Picture when the current tab becomes hidden.
- Picks the most likely active video on the page.
- Provides one hotkey for manual Picture-in-Picture toggle.
- Ignores text fields and editable areas so normal typing is not interrupted.
- Fails silently when Chromium blocks automatic Picture-in-Picture.

## Install

1. Install a userscript manager such as Tampermonkey or Violentmonkey.
2. Create a new userscript.
3. Paste the contents of `auto-picture-in-picture.user.js`.
4. Save the script and keep it enabled.

## Usage

- Leave a video tab while a video is playing: the script will try to enter Picture-in-Picture automatically.
- Press `Alt + P`: toggle Picture-in-Picture manually.

If Picture-in-Picture is already open, `Alt + P` exits it. If it is not open, `Alt + P` opens it for the best available video.

## Chromium Limitation

Chromium usually requires a recent user action before a page can call `requestPictureInPicture()`. Because of that, fully automatic Picture-in-Picture may still be blocked on some sites.

The hotkey works more reliably because it counts as a user action.

## Browser Flag

For newer Chromium-based browsers, this experimental flag may improve automatic behavior:

```text
chrome://flags/#browser-initiated-automatic-picture-in-picture
```

Some browsers may expose the same page with their own scheme, for example:

```text
helium://flags/#browser-initiated-automatic-picture-in-picture
```

## Hotkey

The default hotkey is defined near the top of the script:

```js
const HOTKEY_TOGGLE_PIP = { altKey: true, shiftKey: false, code: "KeyP" };
```

You can change it if your browser or operating system already uses `Alt + P`.
