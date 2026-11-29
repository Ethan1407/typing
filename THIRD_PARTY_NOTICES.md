# 第三方授權說明 Third-Party Notices

本專案自己撰寫的程式碼與圖案以 [MIT 授權](LICENSE) 釋出。
下列第三方資料**不適用** MIT 授權，仍依照各自原本的授權條款使用與散布：

| 項目 | 本專案中的檔案 | 來源 | 授權 | 授權全文 |
| --- | --- | --- | --- | --- |
| 倉頡五代碼表（《五倉世紀》） | `data/cangjie-dict.js` | [rime/rime-cangjie](https://github.com/rime/rime-cangjie) 的 `cangjie5.base.dict.yaml` | GNU LGPL-3.0（碼表檔頭標示 GPL） | [licenses/LGPL-3.0.txt](licenses/LGPL-3.0.txt)、[licenses/GPL-3.0.txt](licenses/GPL-3.0.txt) |
| 倉頡三代碼表 | `data/cangjie3-dict.js` | [Arthurmcarthur/Cangjie3-Plus](https://github.com/Arthurmcarthur/Cangjie3-Plus)（倉頡三代補完計畫）的 `cj3-30000.txt` | MIT | [licenses/Cangjie3-Plus-MIT.txt](licenses/Cangjie3-Plus-MIT.txt) |
| 拆字部件資料（字首＋字身） | `data/split.js` | [cjkvi/cjkvi-ids](https://github.com/cjkvi/cjkvi-ids) 的 `ids.txt`（源自 [CHISE IDS Database](http://www.chise.org/)） | GNU GPL-2.0 | [licenses/GPL-2.0.txt](licenses/GPL-2.0.txt) |
| 字形分色的筆畫與部件對應 | `data/colors.js` | [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) 的 `dictionary.txt`（matches 欄位） | GNU LGPL-3.0 | [licenses/LGPL-3.0.txt](licenses/LGPL-3.0.txt) |
| 字形分色的筆畫形狀（網頁執行時從 jsDelivr 下載，不在本專案中） | — | [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) | Arphic Public License | [licenses/ARPHICPL.txt](licenses/ARPHICPL.txt) |
| 字根表的筆畫圖 | `data/zigen-strokes.js` | [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data)（[Make Me a Hanzi](https://github.com/skishore/makemeahanzi)，源自文鼎 AR PL 字型） | Arphic Public License | [licenses/ARPHICPL.txt](licenses/ARPHICPL.txt) |
| 「倉」字字形（網站圖示） | `icons/icon.svg` 及由它產生的 PNG／ICO | [Noto Serif TC](https://github.com/notofonts/noto-cjk)（Bold） | SIL Open Font License 1.1 | [licenses/OFL-1.1-NotoSerifTC.txt](licenses/OFL-1.1-NotoSerifTC.txt) |

## 碼表的取得方式與修改說明

- 兩份碼表都是用 [`tools/build-dict.js`](tools/build-dict.js) 從上方來源檔轉換而來，只做了格式轉換與篩選
  （保留 CJK 基本區與擴充 A 區的字、移除非正式的快捷碼），沒有修改任何字的編碼。
- 轉換後的資料以純文字形式放在 `data/` 資料夾，任何人都可以直接取得、修改，或用原始來源檔重新產生：

  ```
  node tools/build-dict.js <cangjie5.base.dict.yaml>
  node tools/build-dict.js --cj3 <cj3-30000.txt>
  ```

## 拆字資料的產生方式

- `data/split.js` 用 [`tools/build-split.js`](tools/build-split.js) 從 cjkvi-ids 的 `ids.txt` 產生：把字拆成部件，依倉頡「字首取首尾、字身取首次尾」的規則算出字碼，
  只保留和碼表字碼完全相同的結果。重新產生：`node tools/build-split.js <ids.txt>`
- `data/zigen.js`（字根與輔助字形表、拆字規則）是本專案自行整理撰寫，參考了 hkcards 倉頡輸入法教學、gholk〈倉頡拆字取碼原理〉與維基百科 Cangjie input method 條目，
  例字的字碼由網頁從上方碼表讀取。

## 其他

- Vercel Web Analytics 的程式由 Vercel 在部署時提供，不包含在本專案中。
- 以上整理僅供參考，不構成法律意見。
