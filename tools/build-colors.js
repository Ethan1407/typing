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

// 同一個部件的不同寫法（偏旁）視為相同
const SAME = [['言', '訁'], ['人', '亻'], ['水', '氵', '氺'], ['手', '扌'], ['心', '忄', '⺗'], ['火', '灬'], ['糸', '糹', '纟'], ['金', '釒', '钅'],
  ['食', '飠', '饣'], ['衣', '衤'], ['示', '礻'], ['犬', '犭'], ['玉', '王', '𤣩'], ['肉', '月', '⺼'], ['足', '𧾷'], ['艸', '艹', '䒑'], ['竹', '⺮'],
  ['阜', '邑', '阝'], ['刀', '刂'], ['辵', '辶'], ['雨', '⻗'], ['爪', '爫'], ['網', '罒'], ['老', '耂'], ['羊', '𦍌'], ['彐', '⺕'], ['小', '⺌'],
  ['己', '巳', '已'], ['手', '龵', '扌'], ['人', '入', '亻'], ['䒑', '丷一'], ['业', '业一']];
const SAME_OF = new Map(); SAME.forEach(g => g.forEach(c => SAME_OF.set(c, g)));
const same = (a, b) => a === b || (SAME_OF.has(a) && SAME_OF.get(a).includes(b));

// 把一個字展開成部件樹：每個節點記下它涵蓋哪幾筆（用 Make Me a Hanzi 的 matches，部件再用它自己的 matches 往下拆）
function strokeTree(ch, strokes, depth) {
  const node = { ch, strokes, kids: null };
  const m = mmah.get(ch);
  if (depth > 3 || !m || !m.matches || !m.decomposition || m.matches.length !== strokes.length) return node;
  const [t] = parse([...m.decomposition], 0);
  if (!t.kids) return node;
  const qCount = [...m.decomposition].filter(x => x === '？').length;
  const build = (tn, prefix) => {
    const mine = strokes.filter((_, i) => { const p = m.matches[i]; return p && prefix.every((x, j) => p[j] === x); });
    if (tn.ch) {
      // 只有一個不明部件（？）時，對不到任何部件的筆畫都屬於它
      if (tn.ch === '？') return { ch: '？', strokes: qCount === 1 ? [...mine, ...strokes.filter((_, i) => !m.matches[i])] : mine, kids: null };
      // 葉子部件：用它自己的拆法再往下展開（筆畫順序相同）
      return strokeTree(tn.ch, mine, depth + 1);
    }
    return { ch: null, strokes: mine, kids: tn.kids.map((k, i) => build(k, [...prefix, i])) };
  };
  const inner = build(t, []);
  node.kids = inner.kids;
  // 有筆畫對不到任何部件（matches 是 null）：這一層不能用
  const covered = new Set(node.kids.flatMap(function all(k) { return k.strokes; }));
  if (covered.size !== strokes.length) node.kids = null;
  return node;
}
// 用拆字的部件（依序）去「蓋」部件樹：每個部件必須剛好對到樹上的一個節點
// 節點底下的部件依序接起來（給「一組部件」用，例如「业羊」）
const leafStr = n => n.ch ? n.ch : (n.kids || []).map(leafStr).join('');
function cover(node, parts, i) {
  if (i < parts.length && node.strokes.length) {
    const p = parts[i].part;
    if ((node.ch && same(node.ch, p)) || ([...p].length > 1 && leafStr(node) === p) || (!node.ch && same(leafStr(node), p))) return [[node], i + 1];
    if (node.ch === '？') return [[node], i + 1]; // 不明部件：對應到拆字的這一個部件
  }
  if (!node.kids) return null;
  let acc = [], j = i;
  for (const k of node.kids) {
    if (!k.strokes.length) continue;
    const r = cover(k, parts, j);
    if (!r) return null;
    acc = acc.concat(r[0]); j = r[1];
  }
  return [acc, j];
}

const out = {};
for (const v of ['5', '3']) {
  const lines = [];
  let total = 0, ok = 0;
  for (const l of (ctx.window.CJ_SPLIT[v] || '').split('\n').filter(Boolean)) {
    const [ch, s] = l.split('\t');
    total++;
    const parts = s.split(';').map(p => { const [part, , , g] = p.split(','); return { part, g: +g }; });
    const m = mmah.get(ch);
    if (!m || !m.matches) continue;
    const tree = strokeTree(ch, m.matches.map((_, i) => i), 0);
    const r = cover(tree, parts, 0);
    if (!r || r[1] !== parts.length) continue;
    const idx = m.matches.map(() => -1);
    r[0].forEach((node, pi) => node.strokes.forEach(si => { idx[si] = pi; }));
    if (idx.includes(-1) || idx.some(x => x > 9)) continue;
    ok++;
    lines.push(ch + idx.join(''));
  }
  out[v] = lines.join('\n');
  console.log(`倉頡${v}代：${ok} / ${total} 個有拆法的字可以分色`);
}
const js = `// 字形分色資料：每一筆畫屬於第幾個部件（部件順序同 data/split.js），由 tools/build-colors.js 產生\n// 對應資料來源：Make Me a Hanzi dictionary.txt（matches），授權 LGPL-3.0（見 licenses/LGPL-3.0.txt）\n// 格式：字 + 每一筆的部件編號（0–9）\nwindow.CJ_COLORS = ${JSON.stringify(out)};\n`;
fs.writeFileSync(path.join(root, 'data', 'colors.js'), js);
console.log('data/colors.js bytes:', Buffer.byteLength(js));
