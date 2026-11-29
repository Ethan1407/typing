# 倉頡打字練習

專門練習倉頡輸入法的網頁，純 HTML / CSS / JavaScript，不需要安裝任何東西，直接打開 `index.html` 就能用。

👉 線上版：<https://typing-rosy-two.vercel.app>

## 功能

- **單字練習**：字根、常用字、自訂字，「難拆字」，以及依練習紀錄自動挑出的「弱字」；螢幕鍵盤只顯示倉頡字根並提示下一個鍵
- **拆字練習**：看到一個字，從四個選項判斷它由哪些字根組成；答完會用「字首＋字身」圖解每個部件取了哪幾碼、省略了哪些。另有「拆字規則」（取碼原則、字根取大、固定兩碼字形、難字碼等特殊情況）與「字根表」（24 個字根與輔助字形）
- **速成／混合模式**：設定裡可選倉頡、速成（取第一碼和最後一碼）或混合（先試速成，打錯改成完整倉頡碼）
- **字形分色**：依拆字的部件替字上色，字碼格子也用同樣的顏色，幫助記住字形和字碼的對應
- **新手 14 天課程**：從字根、速成到完整倉頡和拆字，每天的任務按鈕會直接打開對應的練習
- **難度分級**：常用字依字碼長度分成容易（1–2 碼）、中等（3 碼）、困難（4–5 碼）
- **常駐字根表**：練習時在旁邊一直顯示字根和輔助字形，並說明難（X）、重（Z）兩個特別鍵
- **練習報表**：個人中心有 7 天／30 天的打字數和正確率趨勢，以及「幾碼字最容易打錯」的分析
- **自訂文章**：文章測驗可以貼上自己的文章；字碼查詢貼上整段文字，會列出每個字的字碼，並可直接拿去測驗或練習
- **文章測驗**：1 / 3 / 5 分鐘限時，計算速度（字/分）、正確率與錯字，並保留所有成績畫出進步曲線；測驗結束可產生「我的倉頡速度 XX 字/分」分享圖（1080×1350），方便發到 IG、Threads
- **倉頡五代／三代切換、每日目標、盲打模式、打字音效**：都在右上角「設定」裡
- **字碼查詢**：用注音打出中文字查倉頡碼，並列出同碼、差一碼、字形相近的字
- **個人中心**：經驗值與無上限等級（每 20 級換一輪新造型）、金幣、收藏櫃、主題商店（成長樹、自行車、文字的旅程、手機、車子、航海之路、夢想之家、神鳥養成、傳說之劍、城市發展、星際探險、星球演化）與練習紀錄

- **PWA**：可以安裝到手機／電腦桌面（設定裡的「安裝到桌面」），離線也能打開；`sw.js` 對網頁採「先用網路」，確保更新後拿到最新版

所有紀錄都存在使用者自己的瀏覽器（localStorage），Service Worker 不會碰到這些資料。

## 檔案

| 檔案 | 說明 |
| --- | --- |
| `index.html` / `style.css` | 頁面與樣式 |
| `app.js` | 練習、測驗、查詢 |
| `progress.js` | 經驗值、等級、金幣、商店、個人紀錄 |
| `themes.js` / `themes2.js` / `themes3.js` | 各主題 20 個等級的 SVG 造型 |
| `data/cangjie-dict.js` | 倉頡五代碼表（由 `tools/build-dict.js` 產生） |
| `data/cangjie3-dict.js` | 倉頡三代碼表（由 `tools/build-dict.js --cj3` 產生） |
| `data/texts.js` | 練習文章與常用字表 |
| `data/zigen.js` | 字根與輔助字形表、拆字規則與特殊例子（手動整理） |
| `data/zigen-strokes.js` | 字根表的例字筆畫圖（hanzi-writer-data，Arphic Public License） |
| `data/course.js` | 新手 14 天課程內容 |
| `data/colors.js` | 字形分色資料（由 `tools/build-colors.js` 從 Make Me a Hanzi 產生） |
| `data/split.js` | 拆字教學資料（由 `tools/build-split.js` 從 cjkvi-ids 產生） |
| `zi/` | 每個常用字的倉頡碼查詢頁（約 1000 頁）與常用字碼表，由 `tools/build-pages.js` 產生 |
| `sitemap.xml` | 網站地圖，也由 `tools/build-pages.js` 產生 |

## 單字頁與網站地圖

`zi/` 底下的單字頁和 `sitemap.xml` 是程式產生的，請不要手動修改。碼表、常用字清單或網址改變後，執行：

```
node tools/build-pages.js
```

網站網址設定在 `tools/build-pages.js` 的 `SITE`。`vercel.json` 開啟了 `cleanUrls`，所以單字頁的網址是 `/zi/倉`（不需要 `.html`）。

## 更新網站後

修改任何 CSS／JS 之後，執行 `node tools/bump-version.js` 更新 `index.html` 裡的版本號，瀏覽器才會抓到新檔案，不會新舊檔案混用。

## 授權與資料來源

- 本專案自己撰寫的程式碼與圖案：[MIT 授權](LICENSE)
- 倉頡五代碼表：[Rime cangjie5](https://github.com/rime/rime-cangjie)（LGPL-3.0）
- 倉頡三代碼表：[Cangjie3-Plus 倉頡三代補完計畫](https://github.com/Arthurmcarthur/Cangjie3-Plus)（MIT），使用 `cj3-30000.txt`
- 字根表的筆畫圖：[hanzi-writer-data](https://github.com/chanind/hanzi-writer-data)（Arphic Public License）
- 拆字部件資料：[cjkvi-ids](https://github.com/cjkvi/cjkvi-ids)（源自 CHISE IDS，GPL-2.0）
- 網站圖示的「倉」字字形：[Noto Serif TC](https://github.com/notofonts/noto-cjk)（SIL OFL 1.1）

詳細說明與授權全文請見 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 與 [licenses/](licenses/)。

## 隱私

練習紀錄只存在使用者自己的瀏覽器（localStorage），不會上傳。網站使用 Vercel Web Analytics 收集匿名瀏覽統計，不使用 cookie、不追蹤個人。

## 資料保存（更新網站時請務必遵守）

使用者的紀錄存在瀏覽器的 localStorage，網站更新時不能讓這些資料消失：

1. **不要改名或刪除 key**：`cj-xp`（進度，含經驗、金幣、拆字筆記本 `splitBook`）、`cj-settings`（設定，含查詢紀錄）、`cj-xp-backup` 與 `cj-settings-backup`（每日自動備份）。
2. **欄位只能新增**：新欄位寫進 `progress.js` 的 `blank()`，舊存檔會自動補上預設值；不認得的欄位也會原樣保留。
3. **一定要改資料格式時**：把 `progress.js` 的 `SCHEMA` 加 1，並在 `MIGRATIONS` 寫好從舊格式升級的步驟。
4. **只存原始事實**（經驗、金幣、紀錄），等級、輪數、門檻都由公式計算，調整公式不會影響存檔。
5. **讀不懂的存檔不會被覆蓋**：原文另存為 `cj-xp-broken-時間`／`cj-settings-broken-時間`，並改用自動備份。
6. **存檔時會先合併**：寫入前先讀目前的存檔，這個分頁不認得的欄位一律保留；同時開多個分頁時，會自動改用其他分頁剛存的最新資料，不會互相蓋掉。
7. **關閉、重新整理、手機切到背景時立刻存檔**；儲存空間不足會提醒使用者匯出備份。

**每次更新網站前，請執行存檔保護測試，全部通過才上傳：**

```
node tools/test-saves.js
```

它會用 Chrome 載入真正的網頁，放入最早的舊存檔、壞掉的存檔、含未來欄位的存檔，以及多分頁同時存檔的情況，檢查經驗、金幣、拆字筆記本、設定都沒有遺失。新增資料欄位時，也請在 `tools/test-saves.js` 加上對應的檢查。

使用者也可以在「個人中心」下載／匯入備份檔。注意 localStorage 綁定網址，如果網站網址改變（例如換網域），舊網址的紀錄不會自動搬過去，需要用備份檔轉移。
