// 產生「每個字一頁」的倉頡碼查詢頁、常用字碼表頁，以及 sitemap.xml
// 用法：node tools/build-pages.js
// 碼表或常用字清單更新後，重新執行一次即可。
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SITE = 'https://typing-rosy-two.vercel.app';
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'zi');
const TODAY = new Date().toISOString().slice(0, 10);

// 讀入網頁用的資料檔（它們是給瀏覽器用的 window.XXX = ...）
const sandbox = { window: {} };
for (const f of ['data/cangjie-dict.js', 'data/cangjie3-dict.js', 'data/texts.js', 'data/split.js', 'data/zigen.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), sandbox);
}
const W = sandbox.window;
const parse = raw => {
  const dict = new Map(), byCode = new Map();
  for (const line of raw.split('\n')) {
    const ch = String.fromCodePoint(line.codePointAt(0));
    const codes = line.slice(ch.length).split(',');
    dict.set(ch, codes);
    for (const c of codes) { if (!byCode.has(c)) byCode.set(c, []); byCode.get(c).push(ch); }
  }
  return { dict, byCode };
};
const CJ5 = parse(W.CJ_RAW), CJ3 = parse(W.CJ3_RAW);

const RADICAL = {
  a: '日', b: '月', c: '金', d: '木', e: '水', f: '火', g: '土', h: '竹', i: '戈', j: '十', k: '大', l: '中', m: '一',
  n: '弓', o: '人', p: '心', q: '手', r: '口', s: '尸', t: '廿', u: '山', v: '女', w: '田', x: '難', y: '卜', z: '重',
};
const rad = code => [...code].map(l => RADICAL[l]).join('');

// 拆字圖解（字首＋字身），資料來自 data/split.js；字碼對不上就不顯示
const SPLIT5 = new Map((W.CJ_SPLIT && W.CJ_SPLIT['5'] || '').split('\n').filter(Boolean).map(l => {
  const [c, s] = l.split('\t');
  return [c, s.split(';').map(p => { const [part, code, mark, g] = p.split(','); return { part, code, mark: [...mark].map(Number), g: +g }; })];
}));
const SPECIAL = new Map((W.CJ_RULES || []).flatMap(r => (r.special || []).map(s => [s.ch, { ...s, rule: r.title }])));
const radSpan = (l, cls) => `<span class="sp-r ${cls}">${RADICAL[l]}<small>${l.toUpperCase()}</small></span>`;
function splitSection(ch, main) {
  const parts = SPLIT5.get(ch);
  const sp = SPECIAL.get(ch);
  const ok = parts && parts.map(p => [...p.code].filter((_, i) => p.mark[i]).join('')).join('') === main;
  let html = '';
  if (ok) {
    const groups = [0, 1].map(g => parts.filter(p => p.g === g));
    const box = p => `<div class="sp-part g${p.g}"><div class="sp-box">${p.part}</div><div class="sp-rads">${[...p.code].map((l, i) => radSpan(l, p.mark[i] ? 'on' : 'off')).join('')}</div></div>`;
    const eq = groups.filter(g => g.length).map(g => g.map(box).join('<span class="sp-op">+</span>')).join('<span class="sp-op">+</span>');
    const taken = g => groups[g].flatMap(p => [...p.code].filter((_, i) => p.mark[i]));
    const name = g => groups[g].map(p => p.part).join('');
    const omitted = parts.filter(p => p.mark.includes(0));
    html += `<div class="sp"><div class="sp-eq"><div class="sp-box sp-whole">${ch}</div><span class="sp-op">=</span>${eq}</div>
      <div class="sp-final">${[0, 1].filter(g => taken(g).length).map(g => `<div class="sp-grp g${g}"><b class="sp-lab">${g ? '字身' : '字首'}</b>${taken(g).map(l => radSpan(l, 'on')).join('')}</div>`).join('')}</div></div>
      <p class="zi-note">「${ch}」可以拆成字首「${name(0)}」和字身「${name(1)}」。字首取首、尾碼：${taken(0).map(l => RADICAL[l]).join('')}；字身取首、次、尾碼：${taken(1).map(l => RADICAL[l]).join('')}。${omitted.length ? `中間的字根（劃掉的部分）省略不打，` : ''}合起來就是 ${up(main)}。</p>`;
  } else if (!sp) {
    html += `<p class="zi-note">「${ch}」依字形順序拆成 ${[...main].map(l => RADICAL[l]).join('、')}，共 ${main.length} 碼。</p>`;
  }
  if (sp) {
    html += `<div class="sp-note"><b>特殊拆法：${sp.rule}</b><div class="sp-special"><div class="sp-box sp-whole">${ch}</div><div class="sp-cmp">
      <div class="sp-wrong"><b>✗</b>${[...sp.wrong].map(l => radSpan(l, 'off')).join('')}</div>
      <div class="sp-right"><b>✓</b>${[...main].map(l => radSpan(l, 'on')).join('')}</div><p>${sp.why}</p></div></div></div>`;
  }
  return `<h2>「${ch}」怎麼拆</h2>${html}<p class="zi-note">想了解更多拆字規則，可以到網站的 <a href="/?tab=split">拆字練習</a> 看「拆字規則」和「字根表」。</p>`;
}
const up = code => code.toUpperCase();

// 要產生頁面的字：常用字 + 練習文章裡的字 + 難拆字（兩版碼表都要有）
const isHan = c => /[㐀-鿿]/.test(c);
const COMMON = [...new Set([...W.COMMON_CHARS])];
const pageChars = [...new Set([...COMMON, ...W.PASSAGES.join(''), ...W.HARD_CHARS])]
  .filter(c => isHan(c) && CJ5.dict.has(c));
const hasPage = new Set(pageChars);
const rankMap = new Map(COMMON.map((c, i) => [c, i]));
const rank = c => (rankMap.has(c) ? rankMap.get(c) : 10000 + c.codePointAt(0) / 1e6);

const url = ch => `/zi/${encodeURIComponent(ch)}`;
const link = ch => (hasPage.has(ch) ? `<a href="${url(ch)}">${ch}</a>` : `<span>${ch}</span>`);
const keycaps = code => [...code].map(l => `<span class="keycap">${RADICAL[l]}<small>${l}</small></span>`).join('');

// 相似字：同碼字、只差一碼
function similar(ch) {
  const mine = CJ5.dict.get(ch) || [];
  const seen = new Set([ch]);
  const take = list => list.filter(([c]) => !seen.has(c) && seen.add(c)).sort((a, b) => rank(a[0]) - rank(b[0])).slice(0, 12);
  const same = [], one = [];
  for (const code of mine) for (const c of CJ5.byCode.get(code) || []) same.push([c, code]);
  const letters = 'abcdefghijklmnopqrstuvwxy';
  for (const code of mine) {
    const vars = new Set();
    for (let i = 0; i < code.length; i++) {
      for (const l of letters) if (l !== code[i]) vars.add(code.slice(0, i) + l + code.slice(i + 1));
      if (code.length > 1) vars.add(code.slice(0, i) + code.slice(i + 1));
    }
    if (code.length < 5) for (let i = 0; i <= code.length; i++) for (const l of letters) vars.add(code.slice(0, i) + l + code.slice(i));
    for (const v of vars) for (const c of CJ5.byCode.get(v) || []) if (rank(c) < 10000 || hasPage.has(c)) one.push([c, v]);
  }
  return { same: take(same), one: take(one) };
}

const head = ({ title, desc, canonical, jsonld }) => `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="倉頡打字練習">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${SITE}/icons/og-image.png">
  <meta property="og:locale" content="zh_TW">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/icons/favicon-96.png" sizes="96x96" type="image/png">
  <link rel="icon" href="/icons/icon.svg" type="image/svg+xml">
  <link rel="icon" href="/icons/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
  <meta name="theme-color" content="#c2410c">
  <link rel="stylesheet" href="/style.css">
  <script type="application/ld+json">${JSON.stringify(jsonld)}</script>
  <script>try{if(JSON.parse(localStorage.getItem('cj-settings')||'{}').dark)document.documentElement.dataset.theme='dark'}catch(e){}</script>
  <script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
  <script defer src="/_vercel/insights/script.js"></script>
</head>`;

const topbar = `<header class="topbar" data-nosnippet>
    <a class="brand" href="/"><span class="brand-mark">倉</span>倉頡打字練習</a>
    <nav class="tabs">
      <a class="tab" href="/">開始練習</a>
      <a class="tab" href="/zi">常用字倉頡碼表</a>
    </nav>
  </header>`;

const foot = `<footer class="foot" data-nosnippet>
    <div class="foot-inner">
      <p class="foot-cj"><span class="foot-tag">碼表</span><span>倉頡五代：Rime cangjie5（LGPL-3.0）；倉頡三代：Cangjie3-Plus（MIT）。</span></p>
      <div class="foot-bottom">
        <span class="foot-copy">© 2026 Ethan1407</span>
        <nav class="foot-links">
          <a href="https://github.com/Ethan1407/typing" target="_blank" rel="noopener">原始碼（MIT 授權）</a>
          <a href="https://github.com/Ethan1407/typing/blob/main/THIRD_PARTY_NOTICES.md" target="_blank" rel="noopener">碼表與字型授權</a>
          <a href="/">開始練習</a>
        </nav>
      </div>
    </div>
  </footer>`;

function charPage(ch, i) {
  const c5 = CJ5.dict.get(ch), c3 = CJ3.dict.get(ch) || [];
  const main = c5[0];
  const same3 = c3.length && c3[0] === main;
  const title = `「${ch}」的倉頡碼是什麼？倉頡五代 ${up(main)}（${rad(main)}）｜倉頡打字練習`;
  const desc = `「${ch}」的倉頡五代輸入碼是 ${up(main)}（${rad(main)}）${c3.length ? `，倉頡三代是 ${c3.map(up).join(' 或 ')}（${c3.map(rad).join('／')}）` : ''}。查看拆字字根、相似字比較，並線上練習用倉頡打出「${ch}」。`;
  const canonical = SITE + url(ch);
  const sim = similar(ch);
  const prev = pageChars[i - 1], next = pageChars[i + 1];
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '倉頡打字練習', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: '常用字倉頡碼表', item: SITE + '/zi' },
      { '@type': 'ListItem', position: 3, name: `「${ch}」的倉頡碼`, item: canonical },
    ],
  };
  const simList = (list, ref) => list.map(([c, code]) =>
    `<li>${link(c)}<span class="zi-code">${up(code)}　${[...code].map((l, k) => (ref && ref.length === code.length && ref[k] !== l ? `<em>${RADICAL[l]}</em>` : RADICAL[l])).join('')}</span></li>`).join('');
  return `${head({ title, desc, canonical, jsonld })}
<body>
  ${topbar}
  <main class="zi-main">
    <nav class="zi-crumb"><a href="/">首頁</a> › <a href="/zi">常用字倉頡碼表</a> › 「${ch}」</nav>
    <article class="card zi-card">
      <div class="zi-head">
        <div class="big-char">${ch}</div>
        <div>
          <h1>「${ch}」的倉頡碼</h1>
          <p class="zi-lead">倉頡五代：<b>${c5.map(up).join(' 或 ')}</b>（${c5.map(rad).join('／')}）${c3.length ? `<br>倉頡三代：<b>${c3.map(up).join(' 或 ')}</b>（${c3.map(rad).join('／')}）${same3 ? '，和五代相同' : ''}` : ''}</p>
        </div>
      </div>

      <h2>怎麼用倉頡打「${ch}」</h2>
      <div class="code-line">${keycaps(main)}<span class="code-alt">${up(main)}</span></div>
      <ol class="zi-steps">
        ${[...main].map((l, k) => `<li>第 ${k + 1} 碼按 <kbd>${up(l)}</kbd>（字根「${RADICAL[l]}」）</li>`).join('')}
        <li>按空白鍵送出，就會打出「${ch}」。</li>
      </ol>
      ${splitSection(ch, main)}
      ${c5.length > 1 ? `<p class="zi-note">「${ch}」在倉頡五代還可以打成：${c5.slice(1).map(c => `${up(c)}（${rad(c)}）`).join('、')}。</p>` : ''}
      ${c3.length && !same3 ? `<p class="zi-note">如果你用的是倉頡三代（例如部分 Windows 內建倉頡），請打 ${c3.map(c => `${up(c)}（${rad(c)}）`).join(' 或 ')}。</p>` : ''}

      <div class="zi-actions">
        <a class="btn primary" href="/?practice=${encodeURIComponent(ch)}">線上練習打「${ch}」</a>
        <a class="btn" href="/?q=${encodeURIComponent(ch)}">在網站上查詢其他字</a>
      </div>

      ${sim.same.length ? `<h2>和「${ch}」同碼的字</h2><p class="zi-note">這些字打的字碼一樣，打完要選字。</p><ul class="zi-sim">${simList(sim.same)}</ul>` : ''}
      ${sim.one.length ? `<h2>和「${ch}」只差一碼的字</h2><p class="zi-note">字碼只差一個字根，容易打錯，橘色是不一樣的字根。</p><ul class="zi-sim">${simList(sim.one, main)}</ul>` : ''}
    </article>
    <nav class="zi-pager">
      ${prev ? `<a href="${url(prev)}">← 「${prev}」的倉頡碼</a>` : '<span></span>'}
      ${next ? `<a href="${url(next)}">「${next}」的倉頡碼 →</a>` : '<span></span>'}
    </nav>
  </main>
  ${foot}
</body>
</html>
`;
}

function indexPage() {
  const title = '常用字倉頡碼表｜一千個常用字的倉頡五代、三代輸入碼｜倉頡打字練習';
  const desc = `收錄 ${pageChars.length} 個常用中文字的倉頡碼，依第一碼字根分類，點進每個字可以看拆字方式、倉頡三代與五代差異和相似字，並線上練習。`;
  const canonical = SITE + '/zi';
  const groups = new Map(Object.keys(RADICAL).map(l => [l, []]));
  for (const ch of [...pageChars].sort((a, b) => rank(a) - rank(b))) groups.get(CJ5.dict.get(ch)[0][0]).push(ch);
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: '常用字倉頡碼表', url: canonical, inLanguage: 'zh-Hant',
    isPartOf: { '@type': 'WebSite', name: '倉頡打字練習', url: SITE + '/' },
  };
  const sections = [...groups].filter(([, list]) => list.length).map(([l, list]) => `
      <section class="zi-group">
        <h2><span class="keycap">${RADICAL[l]}<small>${l}</small></span> 第一碼是「${RADICAL[l]}」（${up(l)}）的字</h2>
        <ul class="zi-grid">${list.map(ch => `<li><a href="${url(ch)}"><b>${ch}</b><span>${up(CJ5.dict.get(ch)[0])}</span></a></li>`).join('')}</ul>
      </section>`).join('');
  return `${head({ title, desc, canonical, jsonld })}
<body>
  ${topbar}
  <main class="zi-main">
    <nav class="zi-crumb"><a href="/">首頁</a> › 常用字倉頡碼表</nav>
    <h1>常用字倉頡碼表</h1>
    <p class="zi-lead">共 ${pageChars.length} 個常用字，依照倉頡第一碼的字根分組，字下方是倉頡五代的英文字碼。點任何一個字，可以看它怎麼拆、三代和五代的差別，以及容易混淆的相似字。</p>
    ${sections}
  </main>
  ${foot}
</body>
</html>
`;
}

// 產生檔案
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
pageChars.forEach((ch, i) => fs.writeFileSync(path.join(OUT, `${ch}.html`), charPage(ch, i)));
fs.writeFileSync(path.join(OUT, 'index.html'), indexPage());

const urls = [`${SITE}/`, `${SITE}/zi`, ...pageChars.map(ch => SITE + url(ch))];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u, i) => `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod><priority>${i === 0 ? '1.0' : i === 1 ? '0.9' : '0.6'}</priority></url>`).join('\n')}
</urlset>
`);
console.log(`pages: ${pageChars.length} + index, sitemap urls: ${urls.length}`);
