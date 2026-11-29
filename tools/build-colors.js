// 產生「字形分色」資料：每一筆畫屬於拆字的哪一個部件（對應 data/split.js 的部件順序）
//   node tools/build-colors.js <makemeahanzi 的 dictionary.txt>   → data/colors.js
// 筆畫和部件的對應來自 Make Me a Hanzi 的 dictionary.txt（matches 欄位），授權 LGPL-3.0（見 licenses/LGPL-3.0.txt）。
// 筆畫本身的形狀在網頁上才從 hanzi-writer-data 下載（同一個來源，筆畫順序一致）。
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dictFile = process.argv[2];
if (!dictFile) { console.error('usage: node tools/build-colors.js <dictionary.txt>'); process.exit(1); }
const root = path.join(__dirname, '..');
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data/split.js'), 'utf8'), ctx);

const mmah = new Map();
for (const line of fs.readFileSync(dictFile, 'utf8').split('\n')) {
  if (!line.trim()) continue;
  const o = JSON.parse(line);
  mmah.set(o.character, o);
}
const ARITY = { '⿰': 2, '⿱': 2, '⿲': 3, '⿳': 3, '⿴': 2, '⿵': 2, '⿶': 2, '⿷': 2, '⿸': 2, '⿹': 2, '⿺': 2, '⿻': 2 };
function parse(a, i) {
  const t = a[i];
  if (ARITY[t]) { const kids = []; let j = i + 1; for (let k = 0; k < ARITY[t]; k++) { const [n, nj] = parse(a, j); kids.push(n); j = nj; } return [{ kids }, j]; }
  return [{ ch: t }, i + 1];
}
const nodeAt = (n, p) => { for (const i of p) { if (!n || !n.kids) return null; n = n.kids[i]; } return n; };

const out = {};
for (const v of ['5', '3']) {
  const lines = [];
  let total = 0, ok = 0;
  for (const l of (ctx.window.CJ_SPLIT[v] || '').split('\n').filter(Boolean)) {
    const [ch, s] = l.split('\t');
    total++;
    const parts = s.split(';').map(p => { const [part, , , g] = p.split(','); return { part, g: +g }; });
    const m = mmah.get(ch);
    if (!m || !m.matches || !m.decomposition) continue;
    const [tree] = parse([...m.decomposition], 0);
    if (!tree.kids) continue;
    const head = parts.map((p, i) => [p, i]).filter(([p]) => p.g === 0).map(([, i]) => i);
    const body = parts.map((p, i) => [p, i]).filter(([p]) => p.g === 1).map(([, i]) => i);
    if (!head.length || !body.length) continue;
    // 最上層：第一個是字首，其餘是字身
    const pick = (group, sub, p, depth) => {
      if (group.length === 1) return group[0];
      // 組內有好幾個部件：如果 Make Me a Hanzi 在這一層也剛好分成同樣多塊，就照順序對應
      if (sub && sub.kids && sub.kids.length === group.length && p.length > depth) return group[p[depth]];
      return -1;
    };
    let bad = false;
    const idx = m.matches.map(p => {
      if (!p || !p.length) return -1;
      if (tree.kids.length === 2) {
        return p[0] === 0 ? pick(head, tree.kids[0], p, 1) : pick(body, tree.kids[1], p, 1);
      }
      // 三塊（⿲⿳）：第一塊是字首，後兩塊是字身
      if (p[0] === 0) return pick(head, tree.kids[0], p, 1);
      return body.length === tree.kids.length - 1 ? body[p[0] - 1] : body.length === 1 ? body[0] : -1;
    });
    // 每個部件至少要分到一筆，而且不能有對不到的筆畫，否則寧可不顯示
    if (idx.includes(-1) || parts.some((_, i) => !idx.includes(i))) bad = true;
    if (bad || idx.some(x => x > 9)) continue;
    ok++;
    lines.push(ch + idx.join(''));
  }
  out[v] = lines.join('\n');
  console.log(`倉頡${v}代：${ok} / ${total} 個有拆法的字可以分色`);
}
const js = `// 字形分色資料：每一筆畫屬於第幾個部件（部件順序同 data/split.js），由 tools/build-colors.js 產生\n// 對應資料來源：Make Me a Hanzi dictionary.txt（matches），授權 LGPL-3.0（見 licenses/LGPL-3.0.txt）\n// 格式：字 + 每一筆的部件編號（0–9）\nwindow.CJ_COLORS = ${JSON.stringify(out)};\n`;
fs.writeFileSync(path.join(root, 'data', 'colors.js'), js);
console.log('data/colors.js bytes:', Buffer.byteLength(js));
