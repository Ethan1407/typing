// 產生網頁用的倉頡碼表
//   五代：node tools/build-dict.js <cangjie5.base.dict.yaml>      → data/cangjie-dict.js   （Rime cangjie5，LGPL-3.0）
//   三代：node tools/build-dict.js --cj3 <cj3-30000.txt>          → data/cangjie3-dict.js  （Cangjie3-Plus，MIT）
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const cj3 = args[0] === '--cj3';
const src = cj3 ? args[1] : args[0];
if (!src) {
  console.error('usage: node tools/build-dict.js <cangjie5.base.dict.yaml>\n       node tools/build-dict.js --cj3 <cj3-30000.txt>');
  process.exit(1);
}

const lines = fs.readFileSync(src, 'utf8').split(/\r?\n/);
const map = new Map();
const add = (ch, code) => {
  if (!ch || !code || !/^[a-y]{1,5}$/.test(code)) return;
  if (!cj3 && code === 'x') return; // 'x' 是 Rime 的「的」快捷碼，不是正式字碼
  const cp = ch.codePointAt(0);
  if ([...ch].length !== 1 || cp < 0x3400 || cp > 0x9fff) return; // 只收 CJK 基本區 + 擴A
  if (!map.has(ch)) map.set(ch, []);
  if (!map.get(ch).includes(code)) map.get(ch).push(code);
};

let body = false;
for (const line of lines) {
  if (cj3) {
    // 格式：字碼<空白>字，資料從 [DATA] 之後開始
    if (line.trim() === '[DATA]') { body = true; continue; }
    if (!body) continue;
    const m = /^([a-z]+)\s+(\S+)/.exec(line);
    if (m) add(m[2], m[1]);
  } else {
    // 格式：字<Tab>字碼，資料從 ... 之後開始
    if (line === '...') { body = true; continue; }
    if (!body || !line || line.startsWith('#')) continue;
    const [ch, code] = line.split('\t');
    add(ch, code);
  }
}

const out = [...map].map(([c, codes]) => c + codes.join(',')).join('\n');
const name = cj3 ? 'CJ3_RAW' : 'CJ_RAW';
const note = cj3 ? '倉頡三代碼表，資料來源：Cangjie3-Plus 倉頡三代補完計畫 (https://github.com/Arthurmcarthur/Cangjie3-Plus)，授權 MIT（見 licenses/Cangjie3-Plus-MIT.txt）' : '倉頡五代碼表，資料來源：Rime cangjie5 (https://github.com/rime/rime-cangjie)，授權 LGPL-3.0（見 licenses/LGPL-3.0.txt）';
const js = `// ${note}，由 tools/build-dict.js 產生\nwindow.${name} = ${JSON.stringify(out)};\n`;
const file = path.join(__dirname, '..', 'data', cj3 ? 'cangjie3-dict.js' : 'cangjie-dict.js');
fs.writeFileSync(file, js);
console.log(path.basename(file), 'chars:', map.size, 'bytes:', Buffer.byteLength(js));
