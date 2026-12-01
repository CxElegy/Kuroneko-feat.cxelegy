<p align="center">
  <img src="assets/hero.png" alt="Kuroneko feat. cxelegy" width="100%">
</p>

<h1 align="center">Kuroneko <sub>feat. cxelegy</sub></h1>

<p align="center"><a href="README.md">English</a> · <b>简体中文</b></p>

<p align="center">透明悬浮在桌面上的 3D 小黑猫。你打字，它跟着敲；你动鼠标，它抬眼看。</p>

<p align="center">
  <a href="https://cxelegy.github.io/Kuroneko-feat.cxelegy/?lang=zh"><b>下载</b></a>
  ·
  <a href="#致敬原版">致敬原版</a>
  ·
  <a href="#隐私">隐私</a>
  ·
  <a href="#使用">使用</a>
</p>

---

> ### 致敬原版
>
> **Kuroneko 是纯粹出于爱好开发、供个人自用的非商业项目**，是对原版桌面打字猫 **[LittleOne（小只）](https://xiaozhilittleone.com/)** 的致敬与学习之作。不售卖、不用于任何商业用途。
>
> 原版 LittleOne 是一款完成度很高、持续维护的付费软件（¥20，支持 Mac 与 Windows），功能更完整、体验更成熟。
>
> **如果你喜欢这只会打字的桌面猫，请支持原版 → [xiaozhilittleone.com](https://xiaozhilittleone.com/)**

## 介绍

Kuroneko 是一个桌面宠物：一只用 [three.js](https://threejs.org) 实时渲染的 3D 小黑猫，透明悬浮在桌面上，跟随你的键盘与鼠标实时做出反应。

## 功能

| | |
|---|---|
| **跟随打字** | 全局键盘监听，爪子落在对应键位，键帽弹出键名 |
| **跟随鼠标** | 视线随指针移动 |
| **摸头** | 指针移到头上会眯眼 |
| **三种特效** | 原版 · 超级赛亚人（手速越快气焰越盛）· 萤火虫 |
| **可定制** | 11 种毛色、大小、描边、鼠标穿透、置顶、开机启动 |
| **自由摆放** | 拖动至任意位置，可设为点击穿透 |
| **四种语言** | 简体中文 · 日本語 · English · 한국어，跟随系统语言（其他语言显示英文） |

## 隐私

键盘与鼠标输入**仅用于驱动动画**。

- **不记录、不保存**任何键入内容——程序只知道「某个键位被按下」，用于决定爪子落点。
- **不联网**——应用内所有网络请求均被禁止，不与任何服务器通信。
- 仅在本地保存少量偏好设置与窗口位置。

## 下载与安装

**[打开下载页](https://cxelegy.github.io/Kuroneko-feat.cxelegy/?lang=zh)**，或直接下载下面的文件。当前版本 **v0.2.0**（[全部版本](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases)）：

| 系统 | 下载 |
|---|---|
| **Windows 10 / 11**（64 位） | [Windows-Kuroneko-0.2.0.exe](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.2.0/Windows-Kuroneko-0.2.0.exe) |
| **macOS · Apple 芯片** | [macOS-AppleSilicon-Kuroneko-0.2.0.dmg](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.2.0/macOS-AppleSilicon-Kuroneko-0.2.0.dmg) |
| **macOS · Intel 芯片** | [macOS-Intel-Kuroneko-0.2.0.dmg](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.2.0/macOS-Intel-Kuroneko-0.2.0.dmg) |

Windows 版双击后按安装器提示安装；macOS 版打开 dmg 后拖入「应用程序」。

> 当前版本尚未进行代码签名。Windows SmartScreen 可能提示「未知发布者」，点击**「更多信息」→「仍要运行」**即可继续；macOS 首次打开请在应用上点右键 →**「打开」**。
>
> v0.1.0 的 Windows 安装器存在无法正常安装的问题，请使用 v0.2.0。

## 使用

- 安装后小猫出现在屏幕一角，系统托盘中可见其图标。
- **托盘图标**：左键打开设置，右键打开菜单。
- **设置**：特效、毛色、大小、描边、鼠标穿透、置顶、键名标签、开机启动。
- 按住**头部**为摸头，按住**其他位置**可拖动。

## 技术

[three.js](https://threejs.org) · [Electron](https://www.electronjs.org) · [uiohook-napi](https://github.com/SnosMe/uiohook-napi)

<p align="center"><sub>纯爱好开发 · 个人自用 · 非商业 · 致敬并请支持原版 <a href="https://xiaozhilittleone.com/">LittleOne（小只）</a> · © 2026 cxelegy</sub></p>
