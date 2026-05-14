// ==UserScript==
// @name         Auto Picture-in-Picture Toggle
// @namespace    https://local.codex/auto-picture-in-picture
// @version      1.0.0
// @description  Try to enter Picture-in-Picture when leaving a video tab, with one hotkey for manual toggle.
// @match        *://*/*
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  const HOTKEY_TOGGLE_PIP = { altKey: true, shiftKey: false, code: "KeyP" };

  let lastUserActivationAt = 0;

  function matchesHotkey(event, hotkey) {
    return (
      event.altKey === hotkey.altKey &&
      event.shiftKey === hotkey.shiftKey &&
      event.code === hotkey.code &&
      !event.ctrlKey &&
      !event.metaKey
    );
  }

  function rememberUserActivation() {
    lastUserActivationAt = Date.now();
  }

  function isEditableTarget(target) {
    if (!target) return false;
    const element = target instanceof Element ? target : target.parentElement;
    if (!element) return false;
    return Boolean(
      element.closest("input, textarea, select, [contenteditable=''], [contenteditable='true']")
    );
  }

  function getVideoScore(video) {
    const rect = video.getBoundingClientRect();
    const area = Math.max(rect.width, video.clientWidth) * Math.max(rect.height, video.clientHeight);
    const playingScore = video.paused ? 0 : 100000000;
    const audibleScore = video.muted || video.volume === 0 ? 0 : 10000000;
    const visibleScore = rect.width > 0 && rect.height > 0 ? 1000000 : 0;
    return playingScore + audibleScore + visibleScore + area;
  }

  function findBestVideo() {
    return [...document.querySelectorAll("video")]
      .filter((video) => {
        if (video.disablePictureInPicture) return false;
        if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return false;
        if (video.duration && video.duration < 1) return false;
        return true;
      })
      .sort((a, b) => getVideoScore(b) - getVideoScore(a))[0];
  }

  async function togglePictureInPicture() {
    if (!document.pictureInPictureEnabled) return false;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        return true;
      }

      const video = findBestVideo();
      if (!video) return false;
      await video.requestPictureInPicture();
      return true;
    } catch {
      return false;
    }
  }

  async function tryAutoPictureInPicture() {
    if (!document.hidden) return;
    if (document.pictureInPictureElement) return;
    if (!document.pictureInPictureEnabled) return;

    const video = findBestVideo();
    if (!video || video.paused) return;

    try {
      await video.requestPictureInPicture();
    } catch {
      // Chromium often rejects this without a recent user action. Keep it quiet.
    }
  }

  document.addEventListener("pointerdown", rememberUserActivation, true);
  document.addEventListener("keydown", rememberUserActivation, true);

  document.addEventListener(
    "keydown",
    async (event) => {
      if (isEditableTarget(event.target)) return;

      if (matchesHotkey(event, HOTKEY_TOGGLE_PIP)) {
        event.preventDefault();
        event.stopPropagation();
        await togglePictureInPicture();
        return;
      }
    },
    true
  );

  document.addEventListener("visibilitychange", () => {
    const userActivatedRecently = Date.now() - lastUserActivationAt < 5000;
    if (userActivatedRecently) {
      setTimeout(tryAutoPictureInPicture, 0);
      return;
    }

    tryAutoPictureInPicture();
  });
})();
