<p align="center">
  <img src="assets/hero.png" alt="Kuroneko feat. cxelegy" width="100%">
</p>

<h1 align="center">Kuroneko <sub>feat. cxelegy</sub></h1>

<p align="center"><b>English</b> · <a href="README.zh-CN.md">简体中文</a></p>

<p align="center">A 3D black cat that floats transparently on your desktop. You type, it types along; you move the mouse, it looks up.</p>

<p align="center">
  <a href="https://cxelegy.github.io/Kuroneko-feat.cxelegy/?lang=en"><b>Download</b></a>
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

Kuroneko is a desktop pet: a 3D black cat rendered in real time with [three.js](https://threejs.org). It floats transparently on your desktop and reacts live to your keyboard and mouse.

## Features

| | |
|---|---|
| **Types along** | Listens to the keyboard system-wide; paws land on the matching keys and keycaps pop up their labels |
| **Follows the mouse** | Its eyes track your pointer |
| **Head pats** | Hover over its head and it squints |
| **Three effects** | Original · Super Saiyan (the faster you type, the bigger the aura) · Fireflies |
| **Customizable** | 11 coats, size, outline, click-through, always on top, launch at login |
| **Put it anywhere** | Drag it wherever you like, or let clicks pass through |
| **Four languages** | English · 简体中文 · 日本語 · 한국어, following your system language (English for everything else) |

## Privacy

Keyboard and mouse input is used **only to drive the animation**.

- **Nothing you type is recorded or saved.** The app only knows that "a key at this position was pressed", which decides where the paw lands.
- **It never goes online.** Every network request inside the app is blocked; it talks to no server.
- Only a few preferences and the window position are stored locally.

## Download & install

**[Open the download page](https://cxelegy.github.io/Kuroneko-feat.cxelegy/?lang=en)** — or grab a file directly. Current version **v0.2.0** ([all releases](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases)):

| System | Download |
|---|---|
| **Windows 10 / 11** (64-bit) | [Windows-Kuroneko-0.2.0.exe](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.2.0/Windows-Kuroneko-0.2.0.exe) |
| **macOS · Apple Silicon** | [macOS-AppleSilicon-Kuroneko-0.2.0.dmg](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.2.0/macOS-AppleSilicon-Kuroneko-0.2.0.dmg) |
| **macOS · Intel** | [macOS-Intel-Kuroneko-0.2.0.dmg](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.2.0/macOS-Intel-Kuroneko-0.2.0.dmg) |

On Windows, run the file and follow the installer. On macOS, open the dmg and drag the app into Applications.

> The app is not code-signed yet. Windows SmartScreen may warn about an "unknown publisher": click **More info → Run anyway**. On macOS, right-click the app and choose **Open** the first time.
>
> The Windows installer in v0.1.0 does not work. Please use v0.2.0.

## Usage

- After installing, the cat appears in a corner of your screen, with its icon in the system tray.
- **Tray icon**: left-click opens settings, right-click opens the menu.
- **Settings**: effect, coat, size, outline, click-through, always on top, key labels, launch at login.
- Press and hold its **head** to pat it; press and hold **anywhere else** to drag it.

## Built with

[three.js](https://threejs.org) · [Electron](https://www.electronjs.org) · [uiohook-napi](https://github.com/SnosMe/uiohook-napi)

<p align="center"><sub>A hobby project · personal use · non-commercial · a tribute to the original <a href="https://xiaozhilittleone.com/">LittleOne</a> — please support it · © 2026 cxelegy</sub></p>
