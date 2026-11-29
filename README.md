<p align="center">
  <img src="assets/hero.png" alt="Kuroneko feat. cxelegy" width="100%">
</p>

<h1 align="center">Kuroneko <sub>feat. cxelegy</sub></h1>

<p align="center">一只会跟着你打字的桌面小黑猫 · 透明悬浮在桌面上 · 不联网 · 不记录你打的内容</p>

<p align="center">
  <a href="https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/latest"><b>⬇️ 下载最新版</b></a>
</p>

---

## 这是什么

Kuroneko 是一只用 [three.js](https://threejs.org) 画的 3D 小黑猫，透明悬浮在你的桌面上。你在电脑上任何地方打字，它就跟着用爪子敲它面前的小键盘；你动鼠标，它的眼睛跟着看。像 Bongo Cat 那样陪着你，只是更软、更会动。

## 能做什么

- **跟着你打字**：全局监听键盘，你敲哪它的爪子落到对应键位，键帽上还会弹出键名。
- **跟着鼠标看**：眼睛和身体跟着指针转。
- **摸头**：鼠标移到它头上就是摸它，会舒服地眯眼。
- **特效**：原版 · 超级赛亚人（打得越快气焰越大）· 萤火虫（会攒萤火虫、猫会去扑）。
- **随手调**：托盘菜单和设置面板里换毛色（11 种）、换特效、调大小、开关描边、鼠标穿透、置顶、开机启动。
- **拖到哪都行**：按住身体拖走；开了鼠标穿透后点击会穿过它落到后面的窗口。

## 隐私（重要）

**键盘和鼠标只用来让小猫动。**
- **不记录、不保存**你打的任何内容——全局监听只知道「有键按下、是哪个键位」，用来决定爪子落在哪，按键的内容从不落盘、不打日志。
- **不联网**：应用内所有网络请求都被拦掉，它不和任何服务器通信。
- 本地只存几个开关和窗口位置。

## 下载 & 安装

到 [**Releases**](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/latest) 下载 `Kuroneko-Setup-x.x.x.exe`，双击安装。

> **关于「未知发布者」提示**：当前版本还没有购买代码签名证书，Windows 的 SmartScreen 可能会拦一下。点 **「更多信息」→「仍要运行」** 即可。安装包干净、无广告、不联网。

- **Windows 10 / 11**（64 位）
- **macOS**：即将支持。

## 怎么用

- 装好后小猫出现在屏幕右下角，托盘里有它的图标。
- **托盘图标**：左键开设置面板，右键出菜单。
- **设置面板**：特效、毛色、大小、描边、鼠标穿透、置顶、键名小标签、开机启动。
- 按住小猫的**头**是摸头，按住**别处**可以拖走。

## 鸣谢

- 3D 引擎：[three.js](https://threejs.org)（MIT）
- 桌面壳：[Electron](https://www.electronjs.org)
- 全局键鼠：[uiohook-napi](https://github.com/SnosMe/uiohook-napi)

made with 🖤 by **cxelegy** · 因为喜欢猫。
