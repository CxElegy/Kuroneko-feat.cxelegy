<p align="center">
  <img src="assets/hero.png" alt="Kuroneko feat. cxelegy" width="100%">
</p>

<h1 align="center">Kuroneko <sub><sup>feat. cxelegy</sup></sub></h1>

<p align="center"><b>English</b> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a></p>

<p align="center">A 3D black cat that sits right on your desktop, with no window around it. You type, it types along; you move the mouse, it looks up.</p>

<p align="center">
  <a href="https://kuroneko.cxelegy.com/?lang=en"><b>Download</b></a>
  ·
  <a href="https://kuroneko.cxelegy.com/demo/?lang=en">Try it in your browser</a>
  ·
  <a href="#a-tribute-to-the-original">Tribute</a>
  ·
  <a href="#privacy">Privacy</a>
  ·
  <a href="#usage">Usage</a>
</p>

---

> ### A tribute to the original
>
> **Kuroneko is a non-commercial hobby project made purely for personal use**, built as a tribute to — and a way of learning from — the original desktop typing cat, **[LittleOne](https://xiaozhilittleone.com/)**. It is not for sale and is not used commercially in any way.
>
> The original LittleOne is a polished, actively maintained paid app (¥20, for Mac and Windows) with more features and a more mature experience.
>
> **If you like this little typing cat, please support the original → [xiaozhilittleone.com](https://xiaozhilittleone.com/)**

## About

Kuroneko is a desktop pet: a 3D black cat rendered in real time with [three.js](https://threejs.org). It sits right on your desktop, with no window around it, and reacts live to your keyboard and mouse.

## The story

I saw a typing black cat and loved it, so I made one to my own taste.<br>
I gave it a Super Saiyan effect. The faster you type, the stronger it gets.<br>
Making effects is too much fun, so now there are fireflies, metal letters and a deep sea too.<br>
Typing alone got a bit boring, so I added cat cards.<br>
People who love cats can share their own, and meet someone else's cat every day.<br>
It's all free.

## Features

- **Types along**: Listens to the keyboard system-wide; paws land on the matching keys and keycaps pop up their labels
- **Follows the mouse**: Its eyes track your pointer
- **Head pats**: Hover over its head and it squints
- **Five effects**: Original · Super Saiyan (the faster you type, the bigger the aura) · Fireflies · Metal ASCII (a chrome cat made of characters) · **Deep Sea** (new in 0.6: light from the surface, jellyfish, mantas and neon fish)
- **Customizable**: 11 coats, three sizes, outline, click-through, always on top, launch at login
- **Put it anywhere**: Drag it wherever you like, or let clicks pass through
- **Cat Corner**: Open one card pack a day to meet someone else's cat, collect them in your Cat Index, like the ones you draw or tap any of 16 moods (a mood counts as a like too), and add up to three of your own cats (from the desktop or by scanning a QR code with your phone). Cards level up as they collect likes. The Most Loved ranking shows the top five cats, and a backup code lets you get your own cats back on a new computer.
- **One-click update**: When a new version is out, one click downloads it, installs it and restarts the cat (Windows; on macOS it opens the download page)
- **Five languages**: English · 简体中文 · 繁體中文 · 日本語 · 한국어, following your system language (English for everything else)

## Privacy

Keyboard and mouse input is used **only to drive the animation**.

- **Nothing you type is recorded or saved.** The app only knows that "a key at this position was pressed", which decides where the paw lands.
- **It goes online for two things only, and both can be turned off in Settings.** Updates: once a day it asks GitHub for the latest version number, and downloads the new installer only when you click Update. Cat Corner: it talks to the author's server when you open the daily pack, like a card, or add your own cat; the only thing uploaded is the cat photo and details you choose to submit. Every other network request is blocked.
- Only a few preferences and the window position are stored locally.

## Download & install

**[Try it in your browser](https://kuroneko.cxelegy.com/demo/?lang=en)** first: no install, the same cat typing along with you (Original, Super Saiyan, Fireflies and Metal ASCII).

In mainland China, use the **[CNB mirror](https://cnb.cool/cxelegy/Kuroneko-feat.cxelegy/-/releases)** (Tencent Cloud, no login needed; the same installers).

**[Open the download page](https://kuroneko.cxelegy.com/?lang=en)** — or grab a file directly. Current version **v0.6.3** ([all releases](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases)):

- **Windows 10 / 11** (64-bit): [Windows-Kuroneko-0.6.3.exe](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.6.3/Windows-Kuroneko-0.6.3.exe)
- **macOS · Apple Silicon**: [macOS-AppleSilicon-Kuroneko-0.6.3.dmg](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.6.3/macOS-AppleSilicon-Kuroneko-0.6.3.dmg)
- **macOS · Intel**: [macOS-Intel-Kuroneko-0.6.3.dmg](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.6.3/macOS-Intel-Kuroneko-0.6.3.dmg)

On Windows, run the file and follow the installer. On macOS, open the dmg and drag the app into Applications.

> The app is not code-signed yet. Windows SmartScreen may warn about an "unknown publisher": click **More info → Run anyway**. On macOS, the first launch is blocked: click **Done**, then go to **System Settings → Privacy & Security**, scroll down, click **Open Anyway** and enter your Mac password.
>
> The Windows installer in v0.1.0 does not work. Please use the current version.

## Usage

- After installing, the cat appears in a corner of your screen, with its icon in the system tray.
- **Tray icon**: left-click opens settings, right-click opens the menu. A small green dot on the icon means today's card pack is still sealed.
- **Settings**: the Cat Corner sits at the top; then effect, coat, size, outline, click-through, always on top, key labels, launch at login.
- Press and hold its **head** to pat it; press and hold **anywhere else** to drag it.
- If you type in a program running as administrator (Task Manager, some games), the cat doesn't react: Windows does not let ordinary apps see those keys. It reacts again when you switch to another window.

## Built with

[three.js](https://threejs.org) · [Electron](https://www.electronjs.org) · [uiohook-napi](https://github.com/SnosMe/uiohook-napi)

<p align="center"><sub>A hobby project · personal use · non-commercial · a tribute to the original <a href="https://xiaozhilittleone.com/">LittleOne</a> — please support it · © 2026 cxelegy</sub></p>
