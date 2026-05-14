// ==UserScript==
// @name         自动画中画
// @namespace    https://local.codex/auto-picture-in-picture
// @version      1.1.1
// @description  离开视频标签页时自动尝试进入画中画，并提供中文设置页面和快捷键切换。
// @match        *://*/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  const STORE_HOTKEY = "pipHotkey";
  const STORE_EXIT_ON_RETURN = "exitOnReturn";
  const DEFAULT_HOTKEY = {
    altKey: true,
    shiftKey: false,
    ctrlKey: false,
    metaKey: false,
    code: "KeyP",
    key: "p",
  };

  let hotkey = loadHotkey();
  let exitOnReturn = GM_getValue(STORE_EXIT_ON_RETURN, true);
  let lastUserActivationAt = 0;
  let autoPipOpenedByScript = false;
  let settingsRoot = null;

  function loadHotkey() {
    const saved = GM_getValue(STORE_HOTKEY, null);
    if (!saved || !saved.code) return { ...DEFAULT_HOTKEY };
    return { ...DEFAULT_HOTKEY, ...saved };
  }

  function saveHotkey(nextHotkey) {
    hotkey = nextHotkey;
    GM_setValue(STORE_HOTKEY, hotkey);
  }

  function hotkeyToText(value) {
    const keys = [];
    if (value.ctrlKey) keys.push("Ctrl");
    if (value.altKey) keys.push("Alt");
    if (value.shiftKey) keys.push("Shift");
    if (value.metaKey) keys.push("Meta");
    keys.push(normalizeKeyLabel(value));
    return keys.join(" + ");
  }

  function normalizeKeyLabel(value) {
    if (value.code && value.code.startsWith("Key")) return value.code.replace("Key", "").toUpperCase();
    if (value.code && value.code.startsWith("Digit")) return value.code.replace("Digit", "");
    if (value.key && value.key.length === 1) return value.key.toUpperCase();
    return value.key || value.code || "未知按键";
  }

  function eventToHotkey(event) {
    return {
      altKey: event.altKey,
      shiftKey: event.shiftKey,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      code: event.code,
      key: event.key,
    };
  }

  function matchesHotkey(event, value) {
    return (
      event.altKey === value.altKey &&
      event.shiftKey === value.shiftKey &&
      event.ctrlKey === value.ctrlKey &&
      event.metaKey === value.metaKey &&
      event.code === value.code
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
        autoPipOpenedByScript = false;
        return true;
      }

      const video = findBestVideo();
      if (!video) return false;
      await video.requestPictureInPicture();
      autoPipOpenedByScript = false;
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
      autoPipOpenedByScript = true;
    } catch {
      // Chromium 经常会因为没有近期用户操作而拒绝自动画中画，这里保持安静。
    }
  }

  async function exitPictureInPictureOnReturn() {
    if (!exitOnReturn) return;
    if (document.hidden) return;
    if (!document.pictureInPictureElement) return;
    if (!autoPipOpenedByScript) return;

    try {
      await document.exitPictureInPicture();
      autoPipOpenedByScript = false;
    } catch {
      // 页面返回时退出失败不需要打扰用户。
    }
  }

  function closeSettings() {
    if (!settingsRoot) return;
    settingsRoot.remove();
    settingsRoot = null;
  }

  function openSettings() {
    closeSettings();

    settingsRoot = document.createElement("div");
    settingsRoot.id = "auto-pip-settings-root";
    settingsRoot.innerHTML = `
      <style>
        #auto-pip-settings-root { position: fixed; inset: 0; z-index: 2147483647; background: rgba(15, 23, 42, 0.42); font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #111827; }
        #auto-pip-settings-root * { box-sizing: border-box; }
        .auto-pip-panel { position: fixed; top: 50%; left: 50%; width: min(420px, calc(100vw - 32px)); transform: translate(-50%, -50%); background: #ffffff; border: 1px solid #d1d5db; border-radius: 8px; box-shadow: 0 18px 48px rgba(15, 23, 42, 0.22); overflow: hidden; }
        .auto-pip-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 18px; border-bottom: 1px solid #e5e7eb; }
        .auto-pip-title { margin: 0; font-size: 17px; line-height: 1.25; font-weight: 700; }
        .auto-pip-close { width: 32px; height: 32px; border: 0; border-radius: 6px; background: #f3f4f6; color: #374151; font-size: 20px; line-height: 1; cursor: pointer; }
        .auto-pip-body { padding: 18px; }
        .auto-pip-row { display: grid; gap: 8px; margin-bottom: 18px; }
        .auto-pip-label { font-size: 14px; font-weight: 650; }
        .auto-pip-current { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 6px; background: #f9fafb; min-height: 42px; }
        .auto-pip-kbd { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 13px; color: #111827; }
        .auto-pip-actions { display: flex; flex-wrap: wrap; gap: 8px; }
        .auto-pip-button { min-height: 36px; padding: 0 12px; border: 1px solid #9ca3af; border-radius: 6px; background: #ffffff; color: #111827; cursor: pointer; font-size: 14px; }
        .auto-pip-button.primary { border-color: #2563eb; background: #2563eb; color: #ffffff; }
        .auto-pip-switch { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px; border: 1px solid #d1d5db; border-radius: 6px; background: #ffffff; }
        .auto-pip-switch input { width: 18px; height: 18px; flex: 0 0 auto; }
        .auto-pip-help { margin: 6px 0 0; color: #6b7280; font-size: 13px; line-height: 1.5; }
      </style>
      <div class="auto-pip-panel" role="dialog" aria-modal="true" aria-labelledby="auto-pip-title">
        <div class="auto-pip-header">
          <h2 class="auto-pip-title" id="auto-pip-title">自动画中画设置</h2>
          <button class="auto-pip-close" type="button" title="关闭" aria-label="关闭">×</button>
        </div>
        <div class="auto-pip-body">
          <div class="auto-pip-row">
            <div class="auto-pip-label">画中画快捷键</div>
            <div class="auto-pip-current">
              <span class="auto-pip-kbd" data-hotkey-text></span>
              <button class="auto-pip-button primary" type="button" data-record-hotkey>录入快捷键</button>
            </div>
            <p class="auto-pip-help" data-record-help>点击“录入快捷键”，然后按下你想使用的组合键。</p>
          </div>
          <label class="auto-pip-switch">
            <span>
              <span class="auto-pip-label">返回原标签页时自动退出画中画</span>
              <p class="auto-pip-help">开启后，切回视频播放标签页会自动关闭画中画窗口。</p>
            </span>
            <input type="checkbox" data-exit-on-return>
          </label>
          <div class="auto-pip-actions" style="margin-top: 18px;">
            <button class="auto-pip-button" type="button" data-reset-hotkey>恢复默认快捷键</button>
            <button class="auto-pip-button" type="button" data-close-settings>完成</button>
          </div>
        </div>
      </div>
    `;

    const recordButton = settingsRoot.querySelector("[data-record-hotkey]");
    const resetButton = settingsRoot.querySelector("[data-reset-hotkey]");
    const hotkeyText = settingsRoot.querySelector("[data-hotkey-text]");
    const recordHelp = settingsRoot.querySelector("[data-record-help]");
    const exitCheckbox = settingsRoot.querySelector("[data-exit-on-return]");

    hotkeyText.textContent = hotkeyToText(hotkey);
    exitCheckbox.checked = exitOnReturn;

    settingsRoot.querySelector(".auto-pip-close").addEventListener("click", closeSettings);
    settingsRoot.querySelector("[data-close-settings]").addEventListener("click", closeSettings);
    settingsRoot.addEventListener("click", (event) => {
      if (event.target === settingsRoot) closeSettings();
    });

    exitCheckbox.addEventListener("change", () => {
      exitOnReturn = exitCheckbox.checked;
      GM_setValue(STORE_EXIT_ON_RETURN, exitOnReturn);
    });

    resetButton.addEventListener("click", () => {
      saveHotkey({ ...DEFAULT_HOTKEY });
      hotkeyText.textContent = hotkeyToText(hotkey);
      recordHelp.textContent = "已恢复默认快捷键。";
    });

    recordButton.addEventListener("click", () => {
      recordHelp.textContent = "请按下新的快捷键组合。";
      recordButton.textContent = "等待按键...";

      const captureHotkey = (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (["ShiftLeft", "ShiftRight", "ControlLeft", "ControlRight", "AltLeft", "AltRight", "MetaLeft", "MetaRight"].includes(event.code)) {
          recordHelp.textContent = "请同时按下一个字母、数字或功能键。";
          return;
        }

        saveHotkey(eventToHotkey(event));
        hotkeyText.textContent = hotkeyToText(hotkey);
        recordHelp.textContent = "快捷键已保存。";
        recordButton.textContent = "录入快捷键";
        window.removeEventListener("keydown", captureHotkey, true);
      };

      window.addEventListener("keydown", captureHotkey, true);
    });

    document.documentElement.append(settingsRoot);
  }

  document.addEventListener("leavepictureinpicture", () => {
    autoPipOpenedByScript = false;
  });

  document.addEventListener("pointerdown", rememberUserActivation, true);
  document.addEventListener("keydown", rememberUserActivation, true);

  document.addEventListener(
    "keydown",
    async (event) => {
      if (settingsRoot) return;
      if (isEditableTarget(event.target)) return;

      if (matchesHotkey(event, hotkey)) {
        event.preventDefault();
        event.stopPropagation();
        await togglePictureInPicture();
      }
    },
    true
  );

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      setTimeout(exitPictureInPictureOnReturn, 0);
      return;
    }

    const userActivatedRecently = Date.now() - lastUserActivationAt < 5000;
    if (userActivatedRecently) {
      setTimeout(tryAutoPictureInPicture, 0);
      return;
    }

    tryAutoPictureInPicture();
  });

  if (typeof GM_registerMenuCommand === "function") {
    GM_registerMenuCommand("自动画中画设置", openSettings);
  }
})();
