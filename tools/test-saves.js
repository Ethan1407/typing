// 存檔保護測試：每次更新網站前執行，確認使用者的舊資料不會遺失
//   node tools/test-saves.js
// 會用 Chrome（無頭模式）載入真正的網頁，放入各種舊格式／壞掉／未來版本的存檔，檢查讀取、存檔之後資料都還在。
// Chrome 路徑可用環境變數 CHROME_PATH 指定。
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const chrome = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(p => fs.existsSync(p));
if (!chrome) { console.error('找不到 Chrome，請用 CHROME_PATH 指定'); process.exit(1); }

// 每個情境：seed = 載入前放進 localStorage 的內容；check = 載入並觸發存檔後，在頁面裡執行的檢查（回傳錯誤訊息陣列）
const OLD_V1 = { xp: 1234, chars: 300, total: 320, sec: 50, best: 42, coins: 77, owned: ['tree', 'car'], theme: 'car',
  tests: [{ ts: 1, min: 1, speed: 20, acc: 95 }], days: { '2026-11-01': { chars: 10, total: 12, sec: 30 } } };
const CURRENT = { schema: 2, xp: 50000, chars: 9000, total: 9500, sec: 7200, best: 80, coins: 3000, owned: ['tree', 'bike', 'planet'],
  theme: 'planet', tests: [], days: {}, trophies: [{ theme: 'tree', date: '2026-11-20' }], goal: 150,
  charStats: { 倉: [5, 1, 4000] }, splitBook: { 讀: [2, 1, 111], 明: [0, 0, 222] }, course: { 1: 111, 2: 222 }, futureField: { keep: 'me' } };
const SETTINGS = { cj: '3', set: 'hard', drillHint: false, drillKbHint: true, splitMode: 'type', splitView: 'rules', scheme: 'mix', level: 'mid', testCustom: '自訂文章內容', zgPanel: true,
  searchHist: ['讀', '倉'], futureSetting: 123 };

const scenarios = [
  {
    name: '最早的舊存檔（沒有 schema）能讀取，原本的欄位都保留',
    seed: { 'cj-xp': JSON.stringify(OLD_V1) },
    check: `const d = JSON.parse(localStorage.getItem('cj-xp')); const e = [];
      for (const [k, v] of Object.entries(${JSON.stringify(OLD_V1)})) if (JSON.stringify(d[k]) !== JSON.stringify(v) && k !== 'owned') e.push('欄位變了：' + k);
      if (!d.owned.includes('car')) e.push('已購買的主題不見了');
      if (typeof d.splitBook !== 'object') e.push('沒有補上新欄位 splitBook');
      if (d.schema !== 2) e.push('schema 沒有升級'); e;`,
  },
  {
    name: '目前格式的存檔：經驗、金幣、筆記本、未來版本的欄位都保留',
    seed: { 'cj-xp': JSON.stringify(CURRENT), 'cj-settings': JSON.stringify(SETTINGS) },
    check: `const d = JSON.parse(localStorage.getItem('cj-xp')); const s = JSON.parse(localStorage.getItem('cj-settings')); const e = [];
      if (d.xp < 50000) e.push('經驗變少'); if (d.coins < 3000) e.push('金幣變少');
      if (!d.splitBook || !d.splitBook['讀'] || !d.splitBook['明']) e.push('筆記本內容不見了');
      if (!d.charStats || !d.charStats['倉']) e.push('單字紀錄不見了');
      if (!d.course || !d.course['1'] || !d.course['2']) e.push('課程進度不見了');
      if (!d.futureField || d.futureField.keep !== 'me') e.push('未來版本的欄位被刪掉');
      if (!d.owned.includes('planet') || d.theme !== 'planet') e.push('主題不見了');
      if (s.cj !== '3') e.push('三代設定被改掉'); if (s.scheme !== 'mix' || s.level !== 'mid' || s.testCustom !== '自訂文章內容') e.push('輸入法／難度／自訂文章設定被改掉'); if (s.futureSetting !== 123) e.push('未來版本的設定被刪掉');
      if (JSON.stringify(s.searchHist.slice(-2)) !== JSON.stringify(['讀', '倉'])) e.push('查詢紀錄不見了'); e;`,
    act: `XP.record(true, 3); XP.bonus(1); XP.bookMiss('力'); saveSettings();`,
  },
  {
    name: '主存檔壞掉：改用每日備份，壞掉的原文另外保存',
    seed: { 'cj-xp': '{這不是 JSON', 'cj-xp-backup': JSON.stringify(CURRENT) },
    check: `const d = JSON.parse(localStorage.getItem('cj-xp')); const e = [];
      if (d.xp < 50000) e.push('沒有用備份還原經驗'); if (!d.splitBook || !d.splitBook['讀']) e.push('沒有用備份還原筆記本');
      if (!Object.keys(localStorage).some(k => k.startsWith('cj-xp-broken-'))) e.push('壞掉的原文沒有保存'); e;`,
  },
  {
    name: '設定壞掉：改用設定的每日備份',
    seed: { 'cj-settings': '{壞掉', 'cj-settings-backup': JSON.stringify(SETTINGS) },
    check: `const e = []; if (settings.cj !== '3' || settings.splitMode !== 'type') e.push('沒有用設定備份還原');
      if (!Object.keys(localStorage).some(k => k.startsWith('cj-settings-broken-'))) e.push('壞掉的設定原文沒有保存'); e;`,
  },
  {
    name: '同時開兩個分頁：另一個分頁存的筆記本不會被這個分頁蓋掉',
    seed: { 'cj-xp': JSON.stringify({ ...CURRENT, splitBook: {} }) },
    act: `const other = JSON.parse(localStorage.getItem('cj-xp')); other.splitBook = { 龜: [1, 0, 333] }; other.xp += 10;
      const nv = JSON.stringify(other); localStorage.setItem('cj-xp', nv);
      window.dispatchEvent(new StorageEvent('storage', { key: 'cj-xp', newValue: nv }));
      XP.record(true, 2); XP.bonus(1);`,
    check: `const d = JSON.parse(localStorage.getItem('cj-xp')); const e = [];
      if (!d.splitBook['龜']) e.push('另一個分頁加的筆記本被蓋掉'); if (d.xp < 50012) e.push('經驗沒有累加'); e;`,
  },
  {
    name: '舊分頁不認得的新欄位：存檔時也不會被刪掉',
    seed: { 'cj-xp': JSON.stringify(CURRENT) },
    act: `const st = JSON.parse(localStorage.getItem('cj-xp')); st.brandNewField = [1, 2, 3]; localStorage.setItem('cj-xp', JSON.stringify(st));
      XP.record(true, 2);`,
    check: `const d = JSON.parse(localStorage.getItem('cj-xp')); const e = [];
      if (JSON.stringify(d.brandNewField) !== '[1,2,3]') e.push('新欄位被刪掉'); e;`,
  },
];

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const tmpHtml = path.join(root, '.save-test.html');
let failed = 0;
try {
  for (const sc of scenarios) {
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cj-save-test-'));
    const seedJs = `localStorage.clear();${Object.entries(sc.seed).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join('')}
      window.onerror = m => { document.title = 'RESULT:ERR ' + m; };`;
    const runJs = `addEventListener('load', () => { try {
        ${sc.act || ''}
        setTimeout(() => { try { window.dispatchEvent(new Event('pagehide'));
          const errs = (function () { ${sc.check.replace(/; e;$/, '; return e;')} })();
          if (!document.title.startsWith('RESULT:ERR')) document.title = 'RESULT:' + (errs.length ? 'FAIL ' + errs.join('、') : 'PASS');
        } catch (x) { document.title = 'RESULT:ERR ' + x.message; } }, 700);
      } catch (x) { document.title = 'RESULT:ERR ' + x.message; } });`;
    const page = html.replace('<head>', `<head><script>${seedJs}</script>`).replace('</body>', `<script>${runJs}</script></body>`);
    fs.writeFileSync(tmpHtml, page);
    let out = '';
    try {
      out = execFileSync(chrome, ['--headless=new', '--disable-gpu', `--user-data-dir=${profile}`, '--virtual-time-budget=4000', '--dump-dom',
        'file:///' + tmpHtml.replace(/\\/g, '/')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 });
    } catch (x) { out = x.stdout || ''; }
    const m = /<title>RESULT:([^<]*)<\/title>/.exec(out);
    const res = m ? m[1].replace(/&amp;/g, '&') : 'ERR 沒有結果';
    const ok = res === 'PASS';
    if (!ok) failed++;
    console.log(`${ok ? '✅' : '❌'} ${sc.name}${ok ? '' : '\n   → ' + res}`);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* 忽略 */ }
  }
} finally {
  try { fs.unlinkSync(tmpHtml); } catch { /* 忽略 */ }
}
console.log(failed ? `\n${failed} 項失敗，請先修好再更新網站！` : '\n全部通過：使用者的資料不會因為這次更新遺失。');
process.exit(failed ? 1 : 0);
