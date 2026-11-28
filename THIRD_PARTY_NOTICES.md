# 第三方授權說明 Third-Party Notices

本專案自己撰寫的程式碼與圖案以 [MIT 授權](LICENSE) 釋出。
下列第三方資料**不適用** MIT 授權，仍依照各自原本的授權條款使用與散布：

| 項目 | 本專案中的檔案 | 來源 | 授權 | 授權全文 |
| --- | --- | --- | --- | --- |
| 倉頡五代碼表（《五倉世紀》） | `data/cangjie-dict.js` | [rime/rime-cangjie](https://github.com/rime/rime-cangjie) 的 `cangjie5.base.dict.yaml` | GNU LGPL-3.0（碼表檔頭標示 GPL） | [licenses/LGPL-3.0.txt](licenses/LGPL-3.0.txt)、[licenses/GPL-3.0.txt](licenses/GPL-3.0.txt) |
| 倉頡三代碼表 | `data/cangjie3-dict.js` | [Arthurmcarthur/Cangjie3-Plus](https://github.com/Arthurmcarthur/Cangjie3-Plus)（倉頡三代補完計畫）的 `cj3-30000.txt` | MIT | [licenses/Cangjie3-Plus-MIT.txt](licenses/Cangjie3-Plus-MIT.txt) |
| 「倉」字字形（網站圖示） | `icons/icon.svg` 及由它產生的 PNG／ICO | [Noto Serif TC](https://github.com/notofonts/noto-cjk)（Bold） | SIL Open Font License 1.1 | [licenses/OFL-1.1-NotoSerifTC.txt](licenses/OFL-1.1-NotoSerifTC.txt) |

## 碼表的取得方式與修改說明

- 兩份碼表都是用 [`tools/build-dict.js`](tools/build-dict.js) 從上方來源檔轉換而來，只做了格式轉換與篩選
  （保留 CJK 基本區與擴充 A 區的字、移除非正式的快捷碼），沒有修改任何字的編碼。
- 轉換後的資料以純文字形式放在 `data/` 資料夾，任何人都可以直接取得、修改，或用原始來源檔重新產生：

  ```
  node tools/build-dict.js <cangjie5.base.dict.yaml>
  node tools/build-dict.js --cj3 <cj3-30000.txt>
  ```

## 其他

- Vercel Web Analytics 的程式由 Vercel 在部署時提供，不包含在本專案中。
- 以上整理僅供參考，不構成法律意見。
