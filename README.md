# 自动画中画

一个适用于 Chromium 系浏览器的用户脚本：离开正在播放视频的标签页时，自动尝试进入画中画；如果浏览器拦截自动触发，也可以用一个快捷键手动切换。

它适合 Helium、Chrome、Edge 等 Chromium 系浏览器，尤其是浏览器自带自动画中画只对 YouTube 等少数网站有效，而在 Bilibili 或一些小视频网站上不稳定的情况。

## 功能

- 离开当前视频标签页时，自动尝试进入画中画。
- 自动选择页面里最可能正在播放的那个视频。
- 提供一个中文图形设置页面，可以录入快捷键。
- 返回原视频标签页时，可以自动退出画中画。
- 在输入框、文本框、可编辑区域里不会拦截按键。
- 如果 Chromium 拦截自动画中画，会静默失败，不弹窗打扰。

## 安装

1. 安装 Tampermonkey 或 Violentmonkey 之类的用户脚本管理器。
2. 新建一个用户脚本。
3. 粘贴 `auto-picture-in-picture.user.js` 的内容。
4. 保存脚本，并保持启用。

## 使用

- 播放视频时离开当前标签页：脚本会尝试自动进入画中画。
- 回到原视频标签页：默认会自动退出画中画。
- 按 `Alt + P`：手动切换画中画。

如果画中画已经开启，`Alt + P` 会退出画中画；如果还没开启，`Alt + P` 会给当前页面里最合适的视频开启画中画。

## 图形设置

在 Tampermonkey 或 Violentmonkey 的脚本菜单里打开“自动画中画设置”。

设置页面里可以：

- 录入新的画中画快捷键。
- 恢复默认快捷键 `Alt + P`。
- 开启或关闭“返回原标签页时自动退出画中画”。


## YouTube 与浏览器自动画中画

如果浏览器自己的自动画中画已经对 YouTube 生效，脚本不会在你返回 YouTube 标签页时强行关闭浏览器自己打开的画中画。这样可以避免 YouTube 页面显示仍在使用画中画、但小窗已经消失的状态不同步问题。

## Chromium 限制

Chromium 通常要求页面调用 `requestPictureInPicture()` 前必须有一次近期的用户操作。因此，有些网站上完全自动的画中画仍然会被浏览器拦截。

快捷键更可靠，因为按键本身会被浏览器视为用户操作。

## 浏览器实验开关

新版 Chromium 系浏览器可以尝试开启这个实验功能：

```text
chrome://flags/#browser-initiated-automatic-picture-in-picture
```

有些浏览器会使用自己的地址协议，例如 Helium 可以试试：

```text
helium://flags/#browser-initiated-automatic-picture-in-picture
```

## 快捷键

默认快捷键是 `Alt + P`。如果和你的浏览器或系统快捷键冲突，可以在“自动画中画设置”里重新录入。

## English

# Auto Picture-in-Picture Toggle

A small userscript for Chromium-based browsers that tries to enter Picture-in-Picture automatically when you leave a video tab, with a simple manual toggle hotkey as a fallback.

It is useful for browsers where automatic Picture-in-Picture only works on some sites, such as YouTube, but not consistently on Bilibili or smaller video sites.

## Features

- Automatically tries to enter Picture-in-Picture when the current tab becomes hidden.
- Picks the most likely active video on the page.
- Provides a Chinese settings panel for recording the manual Picture-in-Picture hotkey.
- Can automatically exit Picture-in-Picture when returning to the original video tab.
- Ignores text fields and editable areas so normal typing is not interrupted.
- Fails silently when Chromium blocks automatic Picture-in-Picture.

## Install

1. Install a userscript manager such as Tampermonkey or Violentmonkey.
2. Create a new userscript.
3. Paste the contents of `auto-picture-in-picture.user.js`.
4. Save the script and keep it enabled.

## Usage

- Leave a video tab while a video is playing: the script will try to enter Picture-in-Picture automatically.
- Return to the original video tab: the script exits Picture-in-Picture by default.
- Press `Alt + P`: toggle Picture-in-Picture manually.

If Picture-in-Picture is already open, `Alt + P` exits it. If it is not open, `Alt + P` opens it for the best available video.

## Settings Panel

Open “自动画中画设置” from your userscript manager menu.

The settings panel lets you record a new hotkey, restore the default `Alt + P`, and toggle whether Picture-in-Picture exits when you return to the original tab.


## YouTube And Browser Auto PiP

When the browser's own automatic Picture-in-Picture already works on YouTube, this script avoids closing Picture-in-Picture windows that it did not open itself. This prevents YouTube from getting stuck in a state where the page still thinks Picture-in-Picture is active after the window disappears.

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

The default hotkey is `Alt + P`. You can change it from the settings panel if your browser or operating system already uses that shortcut.
