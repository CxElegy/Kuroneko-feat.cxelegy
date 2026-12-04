<p align="center">
  <img src="assets/hero-tw.png" alt="Kuroneko feat. cxelegy" width="100%">
</p>

<h1 align="center">Kuroneko <sub><sup>feat. cxelegy</sup></sub></h1>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <b>繁體中文</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a></p>

<p align="center">透明懸浮在桌面上的 3D 小黑貓。你打字，它跟著敲；你動滑鼠，它抬眼看。</p>

<p align="center">
  <a href="https://cxelegy.github.io/Kuroneko-feat.cxelegy/?lang=tw"><b>下載</b></a>
  ·
  <a href="https://elegy.tailc8cfff.ts.net:8443/demos/typing-cat.html?lang=zh">線上試玩</a>
  ·
  <a href="#致敬原版">致敬原版</a>
  ·
  <a href="#隱私">隱私</a>
  ·
  <a href="#使用">使用</a>
</p>

---

> ### 致敬原版
>
> **Kuroneko 是純粹出於愛好開發、供個人自用的非商業專案**，是對原版桌面打字貓 **[LittleOne（小隻）](https://xiaozhilittleone.com/)** 的致敬與學習之作。不售賣、不用於任何商業用途。
>
> 原版 LittleOne 是一款完成度很高、持續維護的付費軟體（¥20，支援 Mac 與 Windows），功能更完整、體驗更成熟。
>
> **如果你喜歡這隻會打字的桌面貓，請支援原版 → [xiaozhilittleone.com](https://xiaozhilittleone.com/)**

## 介紹

Kuroneko 是一個桌面寵物：一隻用 [three.js](https://threejs.org) 實時渲染的 3D 小黑貓，透明懸浮在桌面上，跟隨你的鍵盤與滑鼠實時做出反應。

## 功能

| | |
|---|---|
| **跟隨打字** | 全域性鍵盤監聽，爪子落在對應鍵位，鍵帽彈出鍵名 |
| **跟隨滑鼠** | 視線隨指標移動 |
| **摸頭** | 指標移到頭上會眯眼 |
| **三種特效** | 原版 · 超級賽亞人（手速越快氣焰越盛）· 螢火蟲 |
| **可定製** | 11 種毛色、大小、描邊、滑鼠穿透、置頂、開機啟動 |
| **自由擺放** | 拖動至任意位置，可設為點選穿透 |
| **貓貓角** | 每天拆一個卡包，抽到別人家的貓，收進圖鑑，給抽到的貓按讚；也可以放上自己家的貓（最多 3 只，電腦上傳或手機掃碼）。卡片收到的讚多了會升檔 |
| **一鍵更新** | 有新版本時點一下：下載、安裝、重新啟動全自動（Windows；macOS 會開啟下載頁） |
| **五種語言** | 繁體中文 · 简体中文 · 日本語 · English · 한국어，跟隨系統語言（其他語言顯示英文） |

## 隱私

鍵盤與滑鼠輸入**僅用於驅動動畫**。

- **不記錄、不儲存**任何鍵入內容——程式只知道「某個鍵位被按下」，用於決定爪子落點。
- **只為兩件事聯網，都可以在設定裡關**——更新：每天向 GitHub 問一次最新版本號，點了「更新」才下載新安裝包。貓貓角：拆每天的卡包、按讚、投稿自己家的貓時連到作者的伺服器；會上傳的只有你自己選擇投稿的那張貓照片和填的資料。其餘網路請求全部禁止。
- 僅在本地儲存少量偏好設定與視窗位置。

## 下載與安裝

可以先 **[在瀏覽器裡試玩](https://elegy.tailc8cfff.ts.net:8443/demos/typing-cat.html?lang=zh)**：不用安裝，同一隻小貓陪你打字（原版、超級賽亞人、螢火蟲三種特效）。

在中國大陸 GitHub 打不開或者下載失敗時，用大陸鏡像：**[CNB（騰訊雲原生構建）](https://cnb.cool/cxelegy/Kuroneko-feat.cxelegy/-/releases)**，免登入直接下載，和 GitHub 上是同一個安裝包。下載頁切到「简」（簡體）時，也有這條線路的按鈕。

**[開啟下載頁](https://cxelegy.github.io/Kuroneko-feat.cxelegy/?lang=tw)**，或直接下載下面的檔案。當前版本 **v0.3.13**（[全部版本](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases)）：

| 系統 | 下載 |
|---|---|
| **Windows 10 / 11**（64 位） | [Windows-Kuroneko-0.3.13.exe](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.3.13/Windows-Kuroneko-0.3.13.exe) |
| **macOS · Apple 晶片** | [macOS-AppleSilicon-Kuroneko-0.3.13.dmg](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.3.13/macOS-AppleSilicon-Kuroneko-0.3.13.dmg) |
| **macOS · Intel 晶片** | [macOS-Intel-Kuroneko-0.3.13.dmg](https://github.com/CxElegy/Kuroneko-feat.cxelegy/releases/download/v0.3.13/macOS-Intel-Kuroneko-0.3.13.dmg) |

Windows 版雙擊後按安裝器提示安裝；macOS 版開啟 dmg 後拖入「應用程式」。

> 當前版本尚未進行程式碼簽名。Windows SmartScreen 可能提示「未知釋出者」，點選<b>「更多資訊」→「仍要執行」</b>即可繼續；macOS 首次開啟會被攔：先點「完成」，再到<b>「系統設定 → 隱私與安全性」</b>，拉到下面點<b>「仍要開啟」</b>，輸入開機密碼。
>
> v0.1.0 的 Windows 安裝器存在無法正常安裝的問題，請使用 v0.3.13。

## 使用

- 安裝後小貓出現在螢幕一角，系統托盤中可見其圖示。
- **托盤圖示**：左鍵開啟設定，右鍵開啟選單。圖示上有一個綠色小圓點時，表示今天的卡包還沒拆。
- **設定**：最上面是貓貓角；另有特效、毛色、大小、描邊、滑鼠穿透、置頂、鍵名標籤、開機啟動。
- 按住**頭部**為摸頭，按住**其他位置**可拖動。
- 在「以管理員身份執行」的程式裡（比如工作管理員、部分遊戲）打字時，小貓沒有反應：Windows 不讓普通程式看到這些按鍵。切回別的視窗就恢復。

## 技術

[three.js](https://threejs.org) · [Electron](https://www.electronjs.org) · [uiohook-napi](https://github.com/SnosMe/uiohook-napi)

<p align="center"><sub>純愛好開發 · 個人自用 · 非商業 · 致敬並請支援原版 <a href="https://xiaozhilittleone.com/">LittleOne（小隻）</a> · © 2026 cxelegy</sub></p>
