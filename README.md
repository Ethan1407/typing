# 倉頡打字練習

專門練習倉頡輸入法的網頁，純 HTML / CSS / JavaScript，不需要安裝任何東西，直接打開 `index.html` 就能用。

## 功能

- **單字練習**：字根、常用字、自訂字，「難拆字」，以及依練習紀錄自動挑出的「弱字」；螢幕鍵盤只顯示倉頡字根並提示下一個鍵
- **文章測驗**：1 / 3 / 5 分鐘限時，計算速度（字/分）、正確率與錯字，並保留所有成績畫出進步曲線
- **倉頡五代／三代切換、每日目標、盲打模式、打字音效**：都在右上角「設定」裡
- **字碼查詢**：用注音打出中文字查倉頡碼，並列出同碼、差一碼、字形相近的字
- **個人中心**：經驗值與無上限等級（每 20 級換一輪新造型）、金幣、收藏櫃、主題商店（成長樹、自行車、文字的旅程、手機、車子、航海之路、夢想之家、神鳥養成、傳說之劍、城市發展、星際探險）與練習紀錄

所有紀錄都存在使用者自己的瀏覽器（localStorage）。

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

## 碼表來源

- 倉頡五代：[Rime cangjie5](https://github.com/rime/rime-cangjie)（GPL）
- 倉頡三代：[Cangjie3-Plus 倉頡三代補完計畫](https://github.com/Arthurmcarthur/Cangjie3-Plus)（MIT），使用 `cj3-30000.txt`
