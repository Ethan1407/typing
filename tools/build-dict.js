// 由 Rime 倉頡五代碼表 (cangjie5.base.dict.yaml, GPL) 產生 data/cangjie-dict.js
// 用法: node tools/build-dict.js <path-to-cangjie5.base.dict.yaml>
const fs = require('fs');
const path = require('path');
const src = process.argv[2];
if (!src) { console.error('usage: node tools/build-dict.js cangjie5.base.dict.yaml'); process.exit(1); }
const lines = fs.readFileSync(src, 'utf8').split(/\r?\n/);
const map = new Map();
let body = false;
for (const line of lines) {
  if (line === '...') { body = true; continue; }
  if (!body || !line || line.startsWith('#')) continue;
  const [ch, code] = line.split('\t');
  if (!ch || !code || !/^[a-y]{1,5}$/.test(code) || code === 'x') continue; // 'x' 是 Rime 的「的」快捷碼，不是正式字碼
  const cp = ch.codePointAt(0);
  if ([...ch].length !== 1 || cp < 0x3400 || cp > 0x9fff) continue; // 只收 CJK 基本區 + 擴A
  if (!map.has(ch)) map.set(ch, []);
  if (!map.get(ch).includes(code)) map.get(ch).push(code);
}
const out = [...map].map(([c, codes]) => c + codes.join(',')).join('\n');
const js = '// 倉頡五代碼表，資料來源：Rime cangjie5 (GPL)，由 tools/build-dict.js 產生\n' +
  'window.CJ_RAW = ' + JSON.stringify(out) + ';\n';
fs.writeFileSync(path.join(__dirname, '..', 'data', 'cangjie-dict.js'), js);
console.log('chars:', map.size, 'bytes:', Buffer.byteLength(js));
