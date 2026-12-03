// 產生「拆字教學」資料：把字拆成字首＋字身，並標出每個部件取了哪幾碼
//   node tools/build-split.js <cjkvi-ids 的 ids.txt> [makemeahanzi 的 dictionary.txt]   → data/split.js
// 第二個檔案可省略；有的話會把 Make Me a Hanzi 的拆法也拿來比對，能拆的字更多。
// 部件拆法來自 cjkvi-ids（CHISE IDS，GPL-2.0），只保留「依倉頡規則算出來的字碼 = 碼表字碼」的結果，對不上的字不顯示拆法。
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const idsFile = process.argv[2];
if (!idsFile) { console.error('usage: node tools/build-split.js <ids.txt>'); process.exit(1); }
const root = path.join(__dirname, '..');
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['data/cangjie-dict.js', 'data/cangjie3-dict.js', 'data/texts.js'])
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const W = ctx.window;
const loadDict = raw => {
  const m = new Map();
  for (const l of raw.split('\n')) { const [c, ...r] = [...l]; m.set(c, r.join('').split(',')); }
  return m;
};

// 不是獨立字、但常當部件用的偏旁 → 字碼
const COMP_TXT = '亻o 氵e 辶y 宀j 艹t 彳ho 衤l 扌q 忄p 灬f 冖b 囗w 冂b 刂ln 犭kh 礻if 疒k 广i 厂m 勹p 匚s 凵u 丶i 丿h 乛n 亅n 丨l 亠y 爫b ⺈n 𠂇k 癶no 冫im 耂jk ⺊y 厶i 卩sl 彡hhh 夂he 飠oi 𧾷rm 𤣩mg 牜hq 訁yr ⺼b 釒c 糹vf 阝nl 罒wl ⺌f ⺗p 龷t 丷c 𠂉o 覀mw ⺮h 䒑t 龶qm 肀l 𦍌tq';
const COMP = Object.fromEntries(COMP_TXT.split(' ').map(t => { const a = [...t]; return [a[0], a.slice(1).join('')]; }));

const ids = new Map();
for (const l of fs.readFileSync(idsFile, 'utf8').split('\n')) {
  const p = l.split('\t');
  if (p.length >= 3) ids.set(p[1], p.slice(2).map(s => s.replace(/\[[^\]]*\]/g, '')));
}
// Make Me a Hanzi 的拆法（優先使用：它和字形分色的筆畫對應是同一套，上色最準確）
const mmahFile = process.argv[3];
if (mmahFile) {
  for (const l of fs.readFileSync(mmahFile, 'utf8').split('\n')) {
    if (!l.trim()) continue;
    const o = JSON.parse(l);
    if (!o.decomposition || o.decomposition.includes('？')) continue;
    ids.set(o.character, [o.decomposition, ...(ids.get(o.character) || [])]);
  }
}
const ARITY = { '⿰': 2, '⿱': 2, '⿲': 3, '⿳': 3, '⿴': 2, '⿵': 2, '⿶': 2, '⿷': 2, '⿸': 2, '⿹': 2, '⿺': 2 };
function parse(a, i) {
  const t = a[i];
  if (ARITY[t]) { const kids = []; let j = i + 1; for (let k = 0; k < ARITY[t]; k++) { const [n, nj] = parse(a, j); if (!n) return [null, j]; kids.push(n); j = nj; } return [{ kids }, j]; }
  if (!t || t === '⿻') return [null, i + 1];
  return [{ ch: t }, i + 1];
}
const leaves = n => n.ch ? [n.ch] : n.kids.flatMap(leaves);

function build(dict) {
  // 雨在字頭時寫成「⻗」（沒有四點），只取一中月
  const ALT = { '雨': ['mlb'] };
  const codesOf = ch => COMP[ch] ? [COMP[ch]] : [...(ALT[ch] || []), ...(dict.get(ch) || [])];
  // 把一組部件依序接起來，回傳每種可能 [{ch, code}...]
  const combos = list => {
    let out = [[]];
    for (const ch of list) { const cs = codesOf(ch).slice(0, 2); if (!cs.length) return []; out = out.flatMap(o => cs.map(c => [...o, { ch, code: c }])); }
    return out;
  };
  // 在一串部件上依「取碼位置」標記：idx 是把各部件字碼接起來之後要取的位置
  const mark = (parts, idx) => {
    let off = 0;
    return parts.map(p => { const m = [...p.code].map((_, i) => idx.includes(off + i) ? 1 : 0); off += p.code.length; return m; });
  };
  const pick = (len, kind) => {
    if (kind === 'head') return len <= 1 ? [0] : [0, len - 1];          // 字首：首、尾
    if (kind === 'head2') return len <= 2 ? [...Array(len).keys()] : [0, 1]; // 字首是包圍形（如鹵）：首、次
    return len <= 3 ? [...Array(len).keys()] : [0, 1, len - 1];       // 字身：首、次、尾
  };
  const codeOf = (parts, marks) => parts.map((p, i) => [...p.code].filter((_, j) => marks[i][j]).join('')).join('');

  const result = new Map();
  const chars = [...new Set([...W.COMMON_CHARS, ...W.HARD_CHARS, ...W.PASSAGES.join('')])].filter(c => dict.has(c));
  for (const c of chars) {
    const target = dict.get(c)[0];
    let found = null;
    // 部件可以再往下拆一層（例如「意」的「音」→ 立＋日）
    const expand = ch => {
      for (const d of ids.get(ch) || []) { const a = [...d]; if (!ARITY[a[0]]) continue; const [t] = parse(a, 0); if (t && t.kids) return t; }
      return null;
    };
    const cands = [];
    for (const d of ids.get(c) || []) {
      const a = [...d];
      if (!ARITY[a[0]]) continue;
      const [n] = parse(a, 0);
      if (!n || !n.kids) continue;
      const k0 = n.kids[0], rest = n.kids.slice(1).flatMap(leaves);
      cands.push([leaves(k0), rest]);
      // 字首本身還能拆：第一塊當字首，其餘併到字身（例：意＝立＋日心、當＝⺌＋冋田）
      const k0t = k0.kids ? k0 : expand(k0.ch);
      if (k0t) cands.push([leaves(k0t.kids[0]), [...k0t.kids.slice(1).flatMap(leaves), ...rest]]);
      // 字身的部件再拆一層
      const restExp = rest.flatMap(ch => { const t = expand(ch); return t ? leaves(t) : [ch]; });
      if (restExp.join('') !== rest.join('')) {
        cands.push([leaves(k0), restExp]);
        if (k0t) cands.push([leaves(k0t.kids[0]), [...k0t.kids.slice(1).flatMap(leaves), ...restExp]]);
      }
    }
    for (const [headLeaves, bodyLeaves] of cands) {
      if (!headLeaves.length || !bodyLeaves.length) continue;
      // 字首當作一個整體（多個部件時接起來）
      const headCombos = combos(headLeaves);
      const bodyCombos = combos(bodyLeaves);
      for (const hp of headCombos) {
        const hlen = hp.reduce((s, p) => s + p.code.length, 0);
        for (const hk of ['head', 'head2']) {
          const hm = mark(hp, pick(hlen, hk));
          const hc = codeOf(hp, hm);
          if (!target.startsWith(hc)) continue;
          for (const bp of bodyCombos) {
            // 字身取法一：全部接起來取首、次、尾
            const blen = bp.reduce((s, p) => s + p.code.length, 0);
            let bm = mark(bp, pick(blen, 'body'));
            let ok = hc + codeOf(bp, bm) === target;
            // 字身取法二：字身再分成「字首＋字身」（如霸的革＋月）
            if (!ok && bp.length >= 2) {
              const sub = mark([bp[0]], pick(bp[0].code.length, 'head'));
              const rest = bp.slice(1);
              const restLen = rest.reduce((s, p) => s + p.code.length, 0);
              const rm = mark(rest, pick(restLen, 'body'));
              bm = [...sub, ...rm];
              ok = hc + codeOf(bp, bm) === target && codeOf(bp, bm).length <= 3;
            }
            if (ok) { found = [...hp.map((p, i) => [p.ch, p.code, hm[i].join(''), 0]), ...bp.map((p, i) => [p.ch, p.code, bm[i].join(''), 1])]; break; }
          }
          if (found) break;
        }
        if (found) break;
      }
      if (found) break;
    }
    // 對不上時的補救：部件在字裡的取碼常和單獨成字時不同（例：見的「儿」是竹山、化的「匕」是心）。
    // 只要字首或字身其中一邊確實對上，另一邊（只有一個部件時）就用字碼剩下的部分
    if (!found) {
      for (const [headLeaves, bodyLeaves] of cands) {
        if (found) break;
        // 把剩下的碼分給一組部件：一個部件就全給它；碼數剛好等於部件數就一個一碼；否則整組當成一個部件
        const assign = (leafs, rem, g) => leafs.length === 1 ? [[leafs[0], rem, '1'.repeat(rem.length), g]]
          : rem.length === leafs.length ? leafs.map((ch, i) => [ch, rem[i], '1', g])
            : [[leafs.join(''), rem, '1'.repeat(rem.length), g]];
        for (const hp of combos(headLeaves)) {
          const hlen = hp.reduce((s, p) => s + p.code.length, 0);
          const hm = mark(hp, pick(hlen, 'head')), hc = codeOf(hp, hm);
          const rem = target.slice(hc.length);
          if (hc && target.startsWith(hc) && rem.length >= 1 && rem.length <= 3) {
            found = [...hp.map((p, i) => [p.ch, p.code, hm[i].join(''), 0]), ...assign(bodyLeaves, rem, 1)];
            break;
          }
        }
        if (!found) {
          for (const bp of combos(bodyLeaves)) {
            const blen = bp.reduce((s, p) => s + p.code.length, 0);
            const bm = mark(bp, pick(blen, 'body')), bc = codeOf(bp, bm);
            const rem = target.slice(0, target.length - bc.length);
            if (bc && target.endsWith(bc) && rem.length >= 1 && rem.length <= 2) {
              found = [...assign(headLeaves, rem, 0), ...bp.map((p, i) => [p.ch, p.code, bm[i].join(''), 1])];
              break;
            }
          }
        }
      }
    }
    if (found) result.set(c, found.map(p => p.join(',')).join(';'));
  }
  return { result, total: chars.length };
}

const out = {};
for (const [v, raw] of [['5', W.CJ_RAW], ['3', W.CJ3_RAW]]) {
  const { result, total } = build(loadDict(raw));
  out[v] = [...result].map(([c, s]) => c + '\t' + s).join('\n');
  console.log(`倉頡${v}代：${result.size} / ${total} 字有拆法`);
}
const js = `// 拆字教學資料（字首＋字身，每個部件的字碼與取碼位置），由 tools/build-split.js 產生\n// 部件拆法來源：cjkvi-ids（CHISE IDS Database，GPL-2.0，見 licenses/GPL-2.0.txt）與 Make Me a Hanzi dictionary.txt（LGPL-3.0，見 licenses/LGPL-3.0.txt）\n// 格式：字<Tab>部件,字碼,取碼標記(1=取 0=省略),組別(0=字首 1=字身);...\nwindow.CJ_SPLIT = ${JSON.stringify(out)};\n`;
fs.writeFileSync(path.join(root, 'data', 'split.js'), js);
console.log('data/split.js bytes:', Buffer.byteLength(js));
