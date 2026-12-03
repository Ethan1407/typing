'use strict';

/* =========================================================
 * 資料
 * ========================================================= */
const RADICAL = {
  a: '日', b: '月', c: '金', d: '木', e: '水', f: '火', g: '土',
  h: '竹', i: '戈', j: '十', k: '大', l: '中', m: '一', n: '弓',
  o: '人', p: '心', q: '手', r: '口', s: '尸', t: '廿', u: '山',
  v: '女', w: '田', x: '難', y: '卜', z: '重',
};
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const BLANK_KEYS = ['[]', ';\'', ',./']; // 右手沒用到的鍵，只畫空白鍵帽

/* =========================================================
 * 設定（存在瀏覽器）
 * ========================================================= */
const settings = Object.assign(
  { letters: false, drillHint: true, testHint: false, set: 'common300', min: 3, src: 'passage', custom: '', cj: '5' },
  (() => {
    // 設定讀不懂時保留原文（不覆蓋），改用預設值；欄位只能新增，不要改名
    let raw = null;
    const parse = r => { const o = JSON.parse(r); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; };
    try { raw = localStorage.getItem('cj-settings'); const o = raw && parse(raw); if (o) return o; if (!raw) return {}; throw 0; }
    catch {
      try { if (raw) localStorage.setItem('cj-settings-broken-' + Date.now(), raw); } catch { /* 忽略 */ }
      try { return parse(localStorage.getItem('cj-settings-backup')) || {}; } catch { return {}; } // 讀不懂就改用每日備份
    }
  })()
);
// 新欄位：鍵盤提示（原本和字碼提示綁在一起，舊使用者沿用原本的選擇）
if (typeof settings.drillKbHint !== 'boolean') settings.drillKbHint = settings.drillHint !== false;
// 存設定前先合併目前存的設定：別的分頁或新版程式加的欄位都會保留
const saveSettings = () => {
  try {
    const stored = JSON.parse(localStorage.getItem('cj-settings') || '{}');
    if (stored && typeof stored === 'object') for (const k of Object.keys(stored)) if (!(k in settings)) settings[k] = stored[k];
    localStorage.setItem('cj-settings', JSON.stringify(settings));
  } catch { /* 忽略 */ }
};
// 別的分頁改了設定（例如查詢紀錄），這個分頁也跟著更新，避免互相蓋掉
window.addEventListener('storage', e => {
  if (e.key !== 'cj-settings' || !e.newValue) return;
  try { const o = JSON.parse(e.newValue); if (o && typeof o === 'object') Object.assign(settings, o); } catch { /* 忽略 */ }
});

/* ---------- 碼表：倉頡五代 / 三代 可切換 ---------- */
const DICT = new Map();      // 字 -> [字碼...]
const CODE2CH = new Map();   // 字碼 -> [字...]
// 三代碼表比較大，只有選三代的人才下載（不會改動使用者的設定）
let cj3Loading = null;
function ensureCj3() {
  if (window.CJ3_RAW) return Promise.resolve();
  if (!cj3Loading) cj3Loading = new Promise((ok, fail) => {
    const own = [...document.scripts].find(s => /app\.js/.test(s.src));
    const v = own && own.src.includes('?') ? own.src.slice(own.src.indexOf('?')) : '';
    const s = document.createElement('script');
    s.src = 'data/cangjie3-dict.js' + v;
    s.onload = ok; s.onerror = () => { cj3Loading = null; fail(); };
    document.head.appendChild(s);
  });
  return cj3Loading;
}
function loadDict() {
  DICT.clear(); CODE2CH.clear();
  // 三代碼表還沒下載完時先用五代顯示，下載完會自動換過來；settings.cj 保持使用者的選擇
  const raw = settings.cj === '3' && window.CJ3_RAW ? window.CJ3_RAW : window.CJ_RAW;
  for (const line of raw.split('\n')) {
    const ch = String.fromCodePoint(line.codePointAt(0));
    const codes = line.slice(ch.length).split(',');
    DICT.set(ch, codes);
    for (const c of codes) {
      if (!CODE2CH.has(c)) CODE2CH.set(c, []);
      CODE2CH.get(c).push(ch);
    }
  }
}
loadDict();
const COMMON = [...new Set([...window.COMMON_CHARS])].filter(c => DICT.has(c));
const COMMON_RANK = new Map(COMMON.map((c, i) => [c, i]));
const rank = ch => COMMON_RANK.has(ch) ? COMMON_RANK.get(ch)
  : 10000 + (ch.codePointAt(0) >= 0x4e00 ? 0 : 50000) + ch.codePointAt(0) / 1e6;

const codesOf = ch => DICT.get(ch) || [];
// 速成（簡易）：取完整倉頡碼的第一碼和最後一碼；以 X（難）開頭的另一種打法不算
const scOf = ch => {
  const all = codesOf(ch), main = all.filter(c => c[0] !== 'x');
  return [...new Set((main.length ? main : all).map(c => c.length > 1 ? c[0] + c.at(-1) : c))];
};
window.codeLenOf = ch => (codesOf(ch)[0] || '').length; // 練習報表用
const scheme = () => (settings.scheme === 'sc' || settings.scheme === 'mix' ? settings.scheme : 'cj');
const SCHEME_NAME = { cj: '倉頡', sc: '速成', mix: '混合' };
// 文章測驗接受的碼：倉頡＝完整碼；速成＝速成碼；混合＝兩種都可以
const testCodes = ch => scheme() === 'cj' ? codesOf(ch) : scheme() === 'sc' ? scOf(ch) : [...new Set([...scOf(ch), ...codesOf(ch)])];
const toRadicals = code => [...code].map(l => RADICAL[l] || l).join(''); // 按到標點等非字根鍵時直接顯示該符號
const RADICAL_KEY = Object.fromEntries(Object.entries(RADICAL).map(([l, r]) => [r, l])); // 字根 → 按鍵
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// 在多個字碼中，挑出跟目前已輸入部分相符的那一個（沒有就用第一個）
const codeFor = (ch, buf) => testCodes(ch).find(c => c.startsWith(buf)) || testCodes(ch)[0] || '';

/* =========================================================
 * 螢幕鍵盤
 * ========================================================= */
const kb = {
  keys: {},
  build() {
    const root = $('keyboard');
    ROWS.forEach((row, ri) => {
      const r = document.createElement('div');
      r.className = 'kb-row';
      for (const l of row) {
        const k = document.createElement('div');
        k.className = 'k' + (l === 'f' || l === 'j' ? ' home' : '');
        k.dataset.l = l;
        k.innerHTML = `<small>${l}</small>${RADICAL[l]}`;
        r.appendChild(k);
        this.keys[l] = k;
      }
      for (const l of BLANK_KEYS[ri]) {
        const k = document.createElement('div');
        k.className = 'k blank';
        k.dataset.bad = l;
        k.innerHTML = `<small>${esc(l)}</small>`;
        r.appendChild(k);
        this.keys[l] = k;
      }
      root.appendChild(r);
    });
    const r = document.createElement('div');
    r.className = 'kb-row';
    const sp = document.createElement('div');
    sp.className = 'k space';
    sp.dataset.l = ' ';
    sp.textContent = '空白鍵（送出）';
    r.appendChild(sp);
    this.keys[' '] = sp;
    root.appendChild(r);
    // 點螢幕上的鍵也能輸入（手機用）
    root.addEventListener('pointerdown', e => {
      const k = e.target.closest('.k');
      if (k && k.dataset.l) { e.preventDefault(); onInput(k.dataset.l === ' ' ? 'space' : k.dataset.l); }
      else if (k && k.dataset.bad) { e.preventDefault(); onInput('bad:' + k.dataset.bad); }
    });
  },
  setNext(l) {
    for (const k of Object.values(this.keys)) k.classList.remove('next');
    if (l && this.keys[l]) this.keys[l].classList.add('next');
  },
  flash(l, ok = true) {
    sfx(ok ? 'key' : 'bad');
    const k = this.keys[l];
    if (!k) return;
    k.classList.add('press');
    if (!ok) k.classList.add('wrong');
    setTimeout(() => k.classList.remove('press', 'wrong'), ok ? 110 : 260);
  },
};

// 倉頡用不到、按到要算錯的鍵
const BAD_KEYS = { Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '|' };
const DRILL_MSG = '直接按鍵盤輸入字碼 · <kbd>空白鍵</kbd> 開關字碼提示 · <kbd>Esc</kbd> 跳過';

/* =========================================================
 * 打字音效（設定裡可開關）
 * ========================================================= */
let audioCtx = null;
function sfx(type) {
  if (!settings.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime, o = audioCtx.createOscillator(), g = audioCtx.createGain();
    const cfg = { key: [1700, 0.035, 'square', 0.03], bad: [180, 0.12, 'sawtooth', 0.05], ok: [880, 0.09, 'sine', 0.06] }[type];
    if (!cfg) return;
    o.type = cfg[2]; o.frequency.value = cfg[0];
    g.gain.setValueAtTime(cfg[3], t); g.gain.exponentialRampToValueAtTime(0.0001, t + cfg[1]);
    o.connect(g).connect(audioCtx.destination); o.start(t); o.stop(t + cfg[1]);
  } catch { /* 瀏覽器不支援就算了 */ }
}

/* =========================================================
 * 單字練習
 * ========================================================= */
const drill = {
  queue: [], cur: '', buf: '', charErr: 0, revealed: false, t0: 0, lock: false,
  done: 0, keysOk: 0, keysAll: 0, times: [], streak: 0,

  pool() {
    switch (settings.set) {
      case 'radical': return [...window.RADICAL_CHARS];
      case 'common300': return byLevel(COMMON.slice(0, 300));
      case 'common': return byLevel(COMMON);
      case 'custom': {
        const list = [...new Set([...settings.custom])].filter(c => DICT.has(c));
        return list.length ? list : COMMON.slice(0, 300);
      }
      case 'hard': { // 難拆字
        const list = [...new Set([...window.HARD_CHARS])].filter(c => DICT.has(c));
        return list.length ? list : COMMON.slice(0, 300);
      }
      case 'weak': { // 依照練習紀錄，挑錯最多、打最慢的字
        const list = XP.weakChars(30);
        return list.length >= 3 ? list : COMMON.slice(0, 300);
      }
    }
    return COMMON;
  },
  reset() {
    Object.assign(this, { queue: [], done: 0, keysOk: 0, keysAll: 0, times: [], streak: 0 });
    this.next();
  },
  fill() {
    const pool = this.pool();
    while (this.queue.length < 8) {
      let c = pick(pool);
      if (pool.length > 3) while (c === this.queue[this.queue.length - 1] || c === this.cur) c = pick(pool);
      this.queue.push(c);
    }
  },
  next() {
    this.fill();
    this.cur = this.queue.shift();
    this.fill();
    Object.assign(this, { buf: '', charErr: 0, revealed: false, t0: 0, lock: false, mixFull: false });
    $('drillChar').classList.remove('ok');
    this.render();
  },
  // 這個字可以接受的字碼：字根練習時，每個字根就是一個按鍵（包含 難=X、重=Z）
  codes(ch = this.cur) {
    if (settings.set === 'radical' && RADICAL_KEY[ch]) return [RADICAL_KEY[ch]];
    // 混合模式：先打速成碼，打錯之後改成完整倉頡碼
    if (scheme() === 'sc' || (scheme() === 'mix' && !this.mixFull)) return scOf(ch);
    return codesOf(ch);
  },
  render() {
    $('drillChar').innerHTML = settings.colorGlyph && settings.set !== 'radical' ? cgSpan(this.cur) : this.cur;
    hydrateColorGlyphs($('drillChar'));
    $('drillQueue').innerHTML = this.queue.slice(0, 6).map(c => `<span>${c}</span>`).join('');
    const code = this.codes().find(c => c.startsWith(this.buf)) || this.codes()[0] || '';
    const special = settings.set === 'radical' && { '難': '「難」（X）是難字鍵：用在一些特別難拆、或要和同碼字區分的字前面', '重': '「重」（Z）是重碼／符號鍵：用來打標點符號和特殊符號' }[this.cur];
    $('drillMsg').innerHTML = special || (this.mixFull ? '速成碼打錯了，改用<b>完整倉頡碼</b>打打看' : scheme() === 'sc' ? '速成：只要打倉頡碼的<b>第一碼和最後一碼</b>' : scheme() === 'mix' ? '混合模式：先試<b>速成碼</b>（第一碼＋最後一碼），打錯會改成完整倉頡碼' : DRILL_MSG);
    const showAll = settings.drillHint || this.revealed;
    let html = '';
    const cc = settings.set !== 'radical' && code === codesOf(this.cur)[0] ? codeColors(this.cur, code) : null; // 字形分色：格子用部件的顏色
    for (let i = 0; i < code.length; i++) {
      const l = code[i];
      const pc = cc ? ` style="--pc:${cc[i]}" data-pc` : '';
      if (i < this.buf.length) html += `<div class="slot done"${pc}>${RADICAL[l]}<small>${l}</small></div>`;
      else if (showAll || i < this.buf.length + (this.charErr >= 2 ? 1 : 0))
        html += `<div class="slot hint${i === this.buf.length ? ' next' : ''}"${pc}>${RADICAL[l]}</div>`;
      else html += `<div class="slot${i === this.buf.length ? ' next' : ''}"></div>`;
    }
    $('drillSlots').innerHTML = html;
    const nextL = code[this.buf.length];
    kb.setNext(settings.drillKbHint || this.revealed || this.charErr >= 2 ? nextL : null);

    const acc = this.keysAll ? Math.round(this.keysOk / this.keysAll * 100) : 100;
    const avg = this.times.length ? this.times.reduce((a, b) => a + b, 0) / this.times.length / 1000 : 0;
    $('dDone').textContent = this.done;
    $('dAcc').textContent = acc + '%';
    $('dSpeed').textContent = avg.toFixed(1);
    $('dStreak').textContent = this.streak;
  },
  key(k) {
    if (k === 'enter') return;
    // 剛打對、還在顯示綠色的短暫時間內又按了鍵：直接換下一個字，這個鍵算在下一個字上，不會被吃掉
    if (this.lock) { clearTimeout(this.nextTimer); this.next(); if (k === 'escape') return; }
    if (k.startsWith('bad:')) k = k.slice(4); // 標點等非字根鍵：一定算錯
    if (k === 'escape') { this.streak = 0; this.next(); return; }
    if (k === 'space') { // 空白鍵：開關「提示字碼」（和上方的勾選框同步）
      settings.drillHint = !settings.drillHint; saveSettings();
      $('drillHint').checked = settings.drillHint;
      this.render(); return;
    }
    if (k === 'backspace') { this.buf = this.buf.slice(0, -1); this.render(); return; }
    if (!this.t0) this.t0 = performance.now();
    const nb = this.buf + k;
    const codes = this.codes();
    this.keysAll++;
    if (codes.some(c => c.startsWith(nb))) {
      this.keysOk++;
      this.buf = nb;
      kb.flash(k, true);
      if (codes.includes(nb)) {
        this.done++;
        this.times.push(performance.now() - this.t0);
        if (this.times.length > 30) this.times.shift();
        this.streak = this.charErr === 0 && !this.revealed ? this.streak + 1 : 0;
        // 一次就打對才算「正確」；看過答案的不給經驗
        XP.record(this.charErr === 0 && !this.revealed, this.revealed ? 0 : nb.length);
        if (!(settings.set === 'radical' && (this.cur === '難' || this.cur === '重'))) // 難、重是按鍵練習，不列入弱字
          XP.charStat(this.cur, this.charErr === 0 && !this.revealed, performance.now() - this.t0);
        sfx('ok');
        this.lock = true;
        this.render();
        kb.setNext(null);
        $('drillChar').classList.add('ok');
        this.nextTimer = setTimeout(() => this.next(), 220);
        return;
      }
    } else {
      this.charErr++;
      this.streak = 0;
      kb.flash(k, false);
      if (scheme() === 'mix' && !this.mixFull && settings.set !== 'radical') {
        // 混合模式：速成打錯，改用完整倉頡碼，並把字碼提示打開
        this.mixFull = true; this.buf = ''; this.revealed = true;
      }
      const el = $('drillChar');
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    }
    this.render();
  },
};

/* =========================================================
 * 文章測驗
 * ========================================================= */
const test = {
  items: [], spans: [], pos: 0, buf: '', started: false, ended: false, startAt: 0, timer: 0, text: '',

  generate() {
    let text = '';
    const custom = (settings.testCustom || '').trim();
    if (settings.src === 'custom' && [...custom].some(c => DICT.has(c))) {
      text = custom.replace(/\s+/g, ''); // 自訂文章：照原文順序，不打亂
    } else if (settings.src === 'passage' || settings.src === 'custom') {
      while (text.length < 700) text += shuffle(window.PASSAGES).join('');
    } else {
      const pool = COMMON.slice(0, 500);
      for (let i = 0; i < 600; i++) text += pick(pool) + (i % 6 === 5 ? '　' : '');
    }
    this.text = text;
    this.reset();
  },
  reset() {
    clearInterval(this.timer);
    Object.assign(this, { pos: 0, buf: '', started: false, ended: false, startAt: 0, usedHint: false, lastCommit: 0 });
    this.items = [...this.text].map(ch => ({ ch, punct: !DICT.has(ch), typed: null, ok: false }));
    const box = $('testText');
    box.innerHTML = '';
    box.scrollTop = 0;
    this.spans = this.items.map(it => {
      const s = document.createElement('span');
      s.textContent = it.ch;
      s.className = it.punct ? 'punct' : 'todo';
      box.appendChild(s);
      return s;
    });
    this.skipPunct(1);
    $('testResult').hidden = true;
    $('testResult').innerHTML = '';
    this.update();
  },
  skipPunct(dir) {
    while (this.pos >= 0 && this.pos < this.items.length && this.items[this.pos].punct) this.pos += dir;
  },
  elapsed() { return this.started ? (performance.now() - this.startAt) / 1000 : 0; },
  stats() {
    const typed = this.items.filter(it => it.typed !== null);
    const ok = typed.filter(it => it.ok).length;
    const sec = Math.max(this.elapsed(), 1);
    return {
      typed: typed.length, ok, bad: typed.length - ok,
      acc: typed.length ? ok / typed.length : 1,
      speed: ok / (sec / 60), sec,
    };
  },
  start() {
    this.started = true;
    this.startAt = performance.now();
    this.timer = setInterval(() => this.tick(), 200);
  },
  tick() {
    const left = settings.min * 60 - this.elapsed();
    if (left <= 0) { this.end(); return; }
    this.updateStats();
  },
  updateStats() {
    const s = this.stats();
    const left = this.started ? Math.max(0, settings.min * 60 - this.elapsed()) : settings.min * 60;
    const m = Math.floor(left / 60), sec = Math.floor(left % 60);
    $('tTime').textContent = `${m}:${String(sec).padStart(2, '0')}`;
    $('tSpeed').textContent = this.started ? Math.round(s.speed) : 0;
    $('tAcc').textContent = Math.round(s.acc * 100) + '%';
    $('tCount').textContent = s.typed;
  },
  update() {
    this.spans.forEach((s, i) => s.classList.toggle('cur', i === this.pos && !this.ended));
    const cur = this.spans[this.pos];
    if (cur) {
      const box = $('testText');
      const lineH = parseFloat(getComputedStyle(box).lineHeight) || 48;
      box.scrollTop = Math.max(0, cur.offsetTop - lineH - (parseFloat(getComputedStyle(box).paddingTop) || 0));
    }
    $('testBuf').textContent = toRadicals(this.buf);
    const it = this.items[this.pos];
    if (settings.testHint && it && !this.ended) {
      // 顯示目前這個字的字碼（字根鍵帽），已經打對的部分變綠色
      const code = codeFor(it.ch, this.buf);
      const okLen = code.startsWith(this.buf) ? this.buf.length : 0;
      const caps = [...code].map((l, i) =>
        `<span class="hint-cap${i < okLen ? ' done' : i === okLen ? ' next' : ''}">${RADICAL[l]}<small>${l}</small></span>`).join('');
      const alt = testCodes(it.ch).length > 1 ? `<span class="hint-alt">另有：${testCodes(it.ch).filter(c => c !== code).map(toRadicals).join('、')}</span>` : '';
      $('testHintText').innerHTML = `<span class="hint-char">${it.ch}</span>${caps}${alt}`;
      kb.setNext(code.startsWith(this.buf) ? (code[this.buf.length] || ' ') : null);
    } else {
      $('testHintText').textContent = '';
      kb.setNext(null);
    }
    this.updateStats();
  },
  key(k) {
    if (this.ended || this.pos >= this.items.length) return;
    if (k === 'escape') return;
    if (k === 'backspace') {
      if (this.buf) this.buf = this.buf.slice(0, -1);
      else if (this.started) {
        let p = this.pos - 1;
        while (p >= 0 && this.items[p].punct) p--;
        if (p >= 0) {
          this.items[p].typed = null;
          this.spans[p].className = 'todo';
          this.pos = p;
        }
      }
      this.update();
      return;
    }
    if (k === 'space' || k === 'enter') {
      if (!this.buf) return;
      kb.flash(' ');
      const it = this.items[this.pos];
      it.typed = this.buf;
      it.ok = testCodes(it.ch).includes(this.buf);
      if (settings.testHint) this.usedHint = true;
      if (!it.recorded) { // 只算第一次送出，倒回去重打不重複計分
        it.recorded = true;
        XP.record(it.ok, it.ok ? this.buf.length : 0);
        const now = performance.now();
        XP.charStat(it.ch, it.ok, now - (this.lastCommit || this.startAt));
        this.lastCommit = now;
      }
      this.spans[this.pos].className = it.ok ? 'ok' : 'bad';
      this.spans[this.pos].title = it.ok ? '' : `你打：${toRadicals(this.buf)}　正確：${testCodes(it.ch).map(toRadicals).join(' / ')}`;
      this.buf = '';
      this.pos++;
      this.skipPunct(1);
      if (this.pos >= this.items.length) { this.end(); return; }
      this.update();
      return;
    }
    // 字母（標點等非字根鍵也會放進輸入中，送出時一定算錯）
    const bad = k.startsWith('bad:');
    if (bad) k = k.slice(4);
    if (!this.started) this.start();
    if (this.buf.length >= 5) { kb.flash(k, false); return; }
    this.buf += k;
    kb.flash(k, !bad);
    this.update();
  },
  end() {
    if (this.ended) return;
    this.ended = true;
    clearInterval(this.timer);
    this.update();
    const s = this.stats();
    const isBest = s.typed > 0 && XP.testDone({
      min: settings.min, speed: Math.round(s.speed), acc: +(s.acc * 100).toFixed(1), ok: s.ok, bad: s.bad,
      hint: this.usedHint, // 這次測驗有沒有開「顯示字碼」
    });
    const wrong = new Map();
    for (const it of this.items) if (it.typed !== null && !it.ok && !wrong.has(it.ch)) wrong.set(it.ch, it.typed);
    const wrongHtml = [...wrong].map(([ch, typed]) => `
      <div class="wrong-item"><span class="wc">${ch}</span>
        <span><span class="yours">${toRadicals(typed)}</span><br><span class="right">${testCodes(ch).map(toRadicals).join(' / ')}</span></span>
      </div>`).join('');
    const m = Math.floor(s.sec / 60), sec = Math.round(s.sec % 60);
    $('testResult').innerHTML = `
      <h2>測驗結束${isBest ? '　<span class="new-best">🏆 新的最佳紀錄！</span>' : ''}</h2>
      <div class="result-big">
        <div><b>${Math.round(s.speed)}</b><small>字 / 分</small></div>
        <div><b>${(s.acc * 100).toFixed(1)}%</b><small>正確率</small></div>
        <div><b>${s.ok}</b><small>正確字數</small></div>
        <div><b>${s.bad}</b><small>錯誤字數</small></div>
        <div><b>${m}:${String(sec).padStart(2, '0')}</b><small>用時</small></div>
      </div>
      ${wrong.size ? `<div><strong>打錯的字</strong>（紅色是你打的，綠色是正確字碼）</div><div class="wrong-list">${wrongHtml}</div>` : '<p>全部正確，太厲害了！</p>'}
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${s.typed > 0 ? '<button class="btn primary" id="resShare">📸 產生分享圖</button>' : ''}
        <button class="btn${s.typed > 0 ? '' : ' primary'}" id="resAgain">同一篇再來一次</button>
        <button class="btn" id="resNew">換一篇</button>
        ${wrong.size ? '<button class="btn" id="resDrill">把錯字拿去單字練習</button>' : ''}
      </div>`;
    $('testResult').hidden = false;
    XP.renderHistory();
    $('resAgain').onclick = () => this.reset();
    if (s.typed > 0) $('resShare').onclick = () => {
      const b = XP.badge(), d = new Date();
      openShare({
        speed: Math.round(s.speed), acc: (s.acc * 100).toFixed(1), ok: s.ok, min: settings.min, cj: settings.cj, best: isBest,
        lv: b.abs, lvName: b.name, badgeSvg: b.svg, badgeTitle: `Lv.${b.abs} ${b.name}`, badgeSub: `${b.theme} · 已練習 ${b.chars.toLocaleString()} 字`,
        date: `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`,
      });
    };
    $('resNew').onclick = () => this.generate();
    if (wrong.size) $('resDrill').onclick = () => {
      settings.custom = [...wrong.keys()].join('');
      settings.set = 'custom';
      saveSettings();
      syncDrillUI();
      drill.reset();
      switchTab('drill');
    };
    $('testResult').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
};

/* =========================================================
 * 字碼查詢
 * ========================================================= */
function keycaps(code) {
  return [...code].map(l => `<span class="keycap">${RADICAL[l]}<small>${l}</small></span>`).join('');
}
function simItem(ch, code, ref) {
  // 同長度時，把跟目標字碼不同的位置標出來
  const parts = [...code].map((l, i) =>
    ref && ref.length === code.length && ref[i] !== l ? `<em>${RADICAL[l]}</em>` : RADICAL[l]).join('');
  return `<button class="sim" data-ch="${ch}" title="${code}"><b>${ch}</b><span>${parts}</span></button>`;
}
function similarOf(ch) {
  const myCodes = codesOf(ch);
  const seen = new Set([ch]);
  const take = list => {
    const out = [];
    for (const [c, code, ref] of list.sort((a, b) => rank(a[0]) - rank(b[0]))) {
      if (seen.has(c)) continue;
      seen.add(c);
      out.push([c, code, ref]);
    }
    return out.slice(0, 18);
  };
  // 1. 同碼字（重碼）
  const same = [];
  for (const code of myCodes) for (const c of CODE2CH.get(code) || []) same.push([c, code, code]);
  // 2. 只差一碼（改一碼／多一碼／少一碼）
  const one = [];
  const letters = 'abcdefghijklmnopqrstuvwxy';
  for (const code of myCodes) {
    const variants = new Set();
    for (let i = 0; i < code.length; i++) {
      for (const l of letters) if (l !== code[i]) variants.add(code.slice(0, i) + l + code.slice(i + 1));
      if (code.length > 1) variants.add(code.slice(0, i) + code.slice(i + 1));
    }
    if (code.length < 5) for (let i = 0; i <= code.length; i++) for (const l of letters) variants.add(code.slice(0, i) + l + code.slice(i));
    for (const v of variants) for (const c of CODE2CH.get(v) || []) one.push([c, v, code]);
  }
  // 3. 首碼、尾碼相同（字形結構常常相近）
  const shape = [];
  for (const code of myCodes) {
    if (code.length < 2) continue;
    for (const [c, codes] of DICT) for (const cc of codes)
      if (cc.length === code.length && cc[0] === code[0] && cc[cc.length - 1] === code[code.length - 1] && rank(c) < 10000)
        shape.push([c, cc, code]);
  }
  return { same: take(same), one: take(one), shape: take(shape) };
}
function renderCard(ch) {
  const codes = codesOf(ch);
  const sim = similarOf(ch);
  const group = (title, list, note) => list.length ? `
    <div class="sim-group"><h4>${title}${note ? `　<span style="font-weight:400">${note}</span>` : ''}</h4>
    <div class="sim-list">${list.map(([c, code, ref]) => simItem(c, code, ref)).join('')}</div></div>` : '';
  return `
    <div class="card">
      <div class="card-head">
        <div class="big-char">${cgSpan(ch)}</div>
        <div>
          ${codes.map((c, i) => `<div class="code-line">${keycaps(c)}<span class="code-alt">${i ? '另一種打法 · ' : ''}${c.toUpperCase()}</span></div>`).join('')}
          <div class="code-alt" style="margin:8px 0 0">字根：${codes.map(toRadicals).join(' ／ ')}　·　速成：<b>${scOf(ch).map(c => c.toUpperCase() + '（' + toRadicals(c) + '）').join(' ／ ')}</b></div>
        </div>
        <div class="card-actions"><button class="btn" data-drill="${ch}">加入自訂練習</button>${XP.bookHas(ch)
          ? `<button class="btn" disabled>✓ 在拆字筆記本</button>` : `<button class="btn" data-book-add="${ch}">📒 加入拆字筆記本</button>`}</div>
      </div>
      <div class="sim-group"><h4>怎麼拆</h4>${renderSplit(ch)}</div>
      ${group('同碼字', sim.same, '打一樣的碼，要選字')}
      ${group('只差一碼', sim.one, '橘色是不一樣的字根')}
      ${group('首尾碼相同', sim.shape, '字形結構相近，容易搞混')}
    </div>`;
}
// 查詢紀錄（存在設定裡，最多 30 筆）
function searchHistoryHtml() {
  const h = settings.searchHist || [];
  if (!h.length) return '';
  return `<div class="search-hist"><div class="sh-head"><b>最近查過</b><button class="sh-clear" id="shClear">清除紀錄</button></div>
    <div class="sh-list">${h.map(q => `<button class="sh-item" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`;
}
function rememberSearch(q) {
  const h = (settings.searchHist || []).filter(x => x !== q);
  h.unshift(q);
  settings.searchHist = h.slice(0, 30);
  saveSettings();
}
// 進入查詢頁、還沒輸入時：先顯示上一次查詢的結果和查詢紀錄
function showLastSearch() {
  const h = settings.searchHist || [];
  if ($('searchInput').value.trim() || !h.length) { if (!$('searchInput').value.trim()) $('searchResult').innerHTML = ''; return; }
  $('searchInput').value = h[0];
  doSearch(true);
  $('searchInput').select();
}
// 反查卡片：這個字碼打出哪些字、再多打一碼有哪些字
function reverseCard(code, title) {
  const exact = (CODE2CH.get(code) || []).slice().sort((a, b) => rank(a) - rank(b));
  const more = [];
  for (const l of 'abcdefghijklmnopqrstuvwxy') for (const c of CODE2CH.get(code + l) || []) more.push([c, code + l]);
  more.sort((a, b) => rank(a[0]) - rank(b[0]));
  const scHits = code.length === 2 ? COMMON.filter(c => scOf(c).includes(code)).slice(0, 40) : [];
  return `<div class="card">
    ${title ? `<h4 class="rev-title">${title}</h4>` : ''}
    <div class="code-line">${keycaps(code)}<span class="code-alt">${code.toUpperCase()}</span></div>
    <div class="sim-group"><h4>這個字碼打出的字</h4><div class="sim-list">${exact.length ? exact.map(c => simItem(c, code)).join('') : '<span class="code-alt">沒有字</span>'}</div></div>
    ${scHits.length ? `<div class="sim-group"><h4>速成打 ${code.toUpperCase()} 的常用字</h4><div class="sim-list">${scHits.map(c => simItem(c, codesOf(c)[0])).join('')}</div></div>` : ''}
    ${more.length ? `<div class="sim-group"><h4>再多打一碼</h4><div class="sim-list">${more.slice(0, 30).map(([c, cc]) => simItem(c, cc)).join('')}</div></div>` : ''}
  </div>`;
}
// 整段文字的字碼表
let lastTableText = '';
function codeTable(text) {
  lastTableText = text;
  const seen = new Set(), rows = [];
  for (const c of text) if (DICT.has(c) && !seen.has(c)) { seen.add(c); rows.push(c); }
  const shown = rows.slice(0, 3000);
  return `<div class="card code-table-card">
    <div class="ct-head"><div><h4>整段文字的倉頡碼</h4><p class="code-alt">共 ${[...text].filter(c => DICT.has(c)).length} 個字、${rows.length} 個不同的字${rows.length > shown.length ? `（只列出前 ${shown.length} 個）` : ''}。點字可以看拆法。</p></div>
      <div class="ct-actions">
        <button class="btn primary" id="ctTest">拿這段文字做文章測驗</button>
        <button class="btn" id="ctDrill">全部加入自訂練習</button>
        <button class="btn" id="ctCopy">複製字碼表</button>
      </div></div>
    <div class="ct-grid">${shown.map(c => `<button class="ct-item sim" data-ch="${c}"><b>${c}</b><span>${codesOf(c)[0].toUpperCase()}</span><small>${toRadicals(codesOf(c)[0])}</small><em>速成 ${scOf(c)[0].toUpperCase()}</em></button>`).join('')}</div>
  </div>`;
}
function doSearch(noSave) {
  const q = $('searchInput').value.trim();
  const out = $('searchResult');
  if (noSave !== true && q) rememberSearch(q);
  $('searchHist').innerHTML = searchHistoryHtml(); // 最近查過放在結果上面
  if (!q) { out.innerHTML = ''; return; }
  // 反查：英文字碼（例如 hqi）
  if (/^[a-zA-Z]{1,5}$/.test(q)) { out.innerHTML = reverseCard(q.toLowerCase()); return; }
  const chars = [...new Set([...q])].filter(c => /\S/.test(c));
  // 貼上一整段文字：列出每個字的字碼
  if ([...q].filter(c => DICT.has(c)).length > 8) { out.innerHTML = codeTable(q); return; }
  // 反查：直接打字根（例如 手竹戈），同時也照一般方式查這幾個字
  const radOnly = chars.length >= 2 && chars.length <= 5 && [...q].every(c => RADICAL_KEY[c]);
  if (radOnly) { out.innerHTML = reverseCard([...q].map(c => RADICAL_KEY[c]).join(''), `把「${esc(q)}」當成字根反查`) + chars.filter(c => DICT.has(c)).map(renderCard).join(''); return; }
  const found = chars.filter(c => DICT.has(c)).slice(0, 12);
  const missing = chars.filter(c => !DICT.has(c));
  setTimeout(() => hydrateColorGlyphs(out));
  out.innerHTML = found.map(renderCard).join('') +
    (missing.length ? `<p class="empty">查不到：${esc(missing.join(' '))}（標點符號或碼表沒有的字）</p>` : '');
}

/* =========================================================
 * 拆字：字首＋字身的拆字教學、拆字練習、字根表
 * ========================================================= */
const SPLIT_CACHE = {};
function splitOf(ch) {
  const v = settings.cj === '3' ? '3' : '5';
  if (!SPLIT_CACHE[v]) {
    const raw = (window.CJ_SPLIT || {})[v] || '';
    SPLIT_CACHE[v] = new Map(raw.split('\n').filter(Boolean).map(l => {
      const [c, s] = l.split('\t');
      return [c, s.split(';').map(p => { const [part, code, mark, g] = p.split(','); return { part, code, mark: [...mark].map(Number), g: +g }; })];
    }));
  }
  const parts = SPLIT_CACHE[v].get(ch);
  // 碼表換了版本或字碼對不上時不顯示拆法
  if (!parts) return null;
  const code = parts.map(p => [...p.code].filter((_, i) => p.mark[i]).join('')).join('');
  return codesOf(ch).includes(code) ? parts : null;
}
const radSpan = (l, cls = '') => `<span class="sp-r ${cls}">${RADICAL[l] || l}<small>${l.toUpperCase()}</small></span>`;
function renderSplit(ch, compact) {
  const parts = splitOf(ch);
  const code = codesOf(ch)[0] || '';
  if (!parts && compact) { // 拆字規則頁的小範例：整字＝字根
    return `<div class="sp"><div class="sp-eq sp-single"><div class="sp-box sp-whole">${ch}</div><span class="sp-op">=</span><div class="sp-part g0"><div class="sp-rads">${[...code].map(l => radSpan(l, 'on')).join('')}</div></div></div></div>`;
  }
  if (!parts) {
    return `<div class="sp">
      <div class="sp-final"><div class="sp-grp g0"><b class="sp-lab">字根</b>${[...code].map(l => radSpan(l, 'on')).join('')}</div></div>
      ${specialNote(ch) || `<p class="sp-rule">這個字還沒有「字首＋字身」的拆解資料。單一個字（獨體字）依字形順序取 首、次、三、尾 碼，字根不夠時全部都要打。可以對照「字根表」看每個字根代表的字形。</p>`}
    </div>`;
  }
  const groups = [0, 1].map(g => parts.filter(p => p.g === g));
  const pcols = partColors(parts);
  const partHtml = p => `<div class="sp-part g${p.g}"${settings.colorGlyph ? ` style="--pc:${pcols[parts.indexOf(p)]}" data-pc` : ''}>
      <div class="sp-box">${p.part}</div>
      <div class="sp-rads">${[...p.code].map((l, i) => radSpan(l, p.mark[i] ? 'on' : 'off')).join('')}</div>
    </div>`;
  const eq = groups.filter(g => g.length).map(g => g.map(partHtml).join('<span class="sp-op">+</span>')).join('<span class="sp-op">+</span>');
  const taken = g => groups[g].flatMap(p => [...p.code].filter((_, i) => p.mark[i]));
  const fin = [0, 1].filter(g => taken(g).length).map(g =>
    `<div class="sp-grp g${g}"><b class="sp-lab">${g ? '字身' : '字首'}</b>${taken(g).map(l => radSpan(l, 'on')).join('')}</div>`).join('');
  const omitted = parts.some(p => p.mark.includes(0));
  return `<div class="sp">
    <div class="sp-eq"><div class="sp-box sp-whole">${cgSpan(ch)}</div><span class="sp-op">=</span>${eq}</div>
    <div class="sp-final">${fin}</div>
    ${compact ? '' : `<p class="sp-rule">字首取 首、尾 碼；字身取 首、次、尾 碼${omitted ? '，劃掉的字根是省略的部分' : ''}。部件的字根不夠時，原本可以省略的也要打。</p>`}
    ${compact ? '' : specialNote(ch)}
  </div>`;
}


// 特殊拆法：常見錯誤 vs 正確拆法，以及為什麼
const SPECIAL = new Map((window.CJ_RULES || []).flatMap(r => (r.special || []).map(s => [s.ch, { ...s, rule: r.title }])));
function specialHtml(s) {
  const right = codesOf(s.ch)[0] || '';
  return `<div class="sp-special">
    <div class="sp-box sp-whole">${s.ch}</div>
    <div class="sp-cmp">
      <div class="sp-wrong"><b>✗</b>${[...s.wrong].map(l => radSpan(l, 'off')).join('')}</div>
      <div class="sp-right"><b>✓</b>${[...right].map(l => radSpan(l, 'on')).join('')}</div>
      <p>${s.why}</p>
    </div>
  </div>`;
}
function specialNote(ch) {
  const s = SPECIAL.get(ch);
  return s ? `<div class="sp-note"><b>特殊拆法：${s.rule}</b>${specialHtml(s)}</div>` : '';
}
function renderRules() {
  loadZigenStrokes();
  setTimeout(() => hydrateColorGlyphs($('splitRules')));
  const look = c => `<button class="zg-ex" data-look="${c}" title="查詢「${c}」">${c}<small>${toRadicals(codesOf(c)[0] || '')}</small></button>`;
  const nav = `<nav class="rule-nav" aria-label="拆字規則目錄"><b>目錄</b>${window.CJ_RULES.map((r, i) =>
    `<a href="#rule-${i + 1}" data-rule="${i + 1}"><span>${i + 1}</span>${r.title.replace(/（.*?）|：.*$/g, '')}</a>`).join('')}</nav>`;
  $('splitRules').classList.add('with-nav');
  $('splitRules').innerHTML = nav + '<div class="rule-list">' + window.CJ_RULES.map((r, i) => `
    <section class="rule-card" id="rule-${i + 1}">
      <h3><span class="rule-no">${i + 1}</span>${r.title}</h3>
      <p class="rule-text">${r.text}</p>
      ${r.demo ? `<div class="rule-demos">${[...r.demo].filter(c => DICT.has(c)).map(c => `<div class="rule-demo">${renderSplit(c, true)}</div>`).join('')}</div>` : ''}
      ${r.special ? r.special.filter(s => DICT.has(s.ch)).map(specialHtml).join('') : ''}
      ${r.nan ? `<div class="rule-fixed">${[...r.nan].filter(c => DICT.has(c)).map(c => {
        const code = codesOf(c).find(x => x.includes('x')) || codesOf(c)[0];
        return `<button class="fx fx-btn" data-look="${c}"><div class="sp-box">${c}</div><div class="fx-code">${[...code].map(l => radSpan(l, l === 'x' ? 'on nan' : 'on')).join('')}</div></button>`;
      }).join('')}</div>` : ''}
      ${r.fixed ? `<div class="rule-fixed">${r.fixed.map(([shape, code, ex, note, ver]) => `
        <div class="fx${ver && ver !== (settings.cj === '3' ? '3' : '5') ? ' fx-off' : ''}">
          ${ver ? `<span class="fx-ver">只有${ver === '3' ? '三' : '五'}代</span>` : ''}
          ${(window.ZIGEN_HL || {})['fx|' + shape] ? `<div class="fx-pic">${shapePic(...window.ZIGEN_HL['fx|' + shape])}<small class="fx-shape">${shape}</small></div>` : `<div class="sp-box">${shape}</div>`}
          <div class="fx-code">${[...code].map(l => radSpan(l, 'on')).join('')}</div>
          <div class="fx-ex">${[...ex].filter(c => DICT.has(c)).map(look).join('')}</div>
          ${note ? `<small class="fx-note">${note}</small>` : ''}
        </div>`).join('')}</div>` : ''}
    </section>`).join('') +
    '</div>' + '<p class="zg-src">規則整理自倉頡輸入法的取碼原則與維基教科書〈倉頡輸入法／例外字〉；例字的字碼依你目前選的碼表（五代／三代）顯示，灰色的卡片是另一個版本才有的規定。點例字可以查看完整拆法。</p>';
}

const CONFUSE = { a: 'bw', b: 'au', c: 'f', d: 'jq', e: 'k', f: 'c', g: 'jm', h: 'o', i: 'y', j: 'kt', k: 'je', l: 'n', m: 'g', n: 'sv', o: 'h', p: 'v', q: 'd', r: 'w', s: 'n', t: 'j', u: 'w', v: 'n', w: 'r', y: 'i' };
const splitQuiz = {
  cur: '', opts: [], answer: 0, chosen: -1, typed: '', answered: false, right: false, total: 0, ok: 0, streak: 0, recent: [],
  mode() { return settings.splitMode === 'type' ? 'type' : 'choice'; },
  pool() {
    const s = settings.splitSet || 'common300';
    if (s === 'book') { const b = XP.bookList().map(e => e.ch).filter(c => DICT.has(c)); if (b.length) return b; }
    const list = s === 'hard' ? [...window.HARD_CHARS] : s === 'common' ? COMMON : COMMON.slice(0, 300);
    return byLevel([...new Set(list)].filter(c => DICT.has(c)));
  },
  options(ch) {
    const valid = new Set(codesOf(ch));
    const right = codesOf(ch)[0];
    const cand = new Set();
    [...right].forEach((l, i) => {
      for (const x of CONFUSE[l] || '') cand.add(right.slice(0, i) + x + right.slice(i + 1));
      if (i && right[i] !== right[i - 1]) cand.add(right.slice(0, i - 1) + right[i] + right[i - 1] + right.slice(i + 1));
      if (right.length > 1) cand.add(right.slice(0, i) + right.slice(i + 1));
    });
    if (right.length < 5) for (const x of CONFUSE[right.at(-1)] || '') cand.add(right + x);
    let wrong = shuffle([...cand].filter(c => c && !valid.has(c)));
    while (wrong.length < 3) { const c = codesOf(pick(COMMON))[0]; if (c && !valid.has(c) && !wrong.includes(c)) wrong.push(c); }
    const opts = shuffle([right, ...wrong.slice(0, 3)]);
    return { opts, answer: opts.indexOf(right) };
  },
  next() {
    const pool = this.pool();
    let c = pick(pool);
    for (let i = 0; i < 20 && this.recent.includes(c); i++) c = pick(pool);
    this.recent = [...this.recent, c].slice(-Math.min(30, Math.floor(pool.length / 2)));
    Object.assign(this, { cur: c, chosen: -1, typed: '', answered: false, right: false }, this.options(c));
    this.render();
  },
  finish(right) {
    this.answered = true;
    this.right = right;
    this.total++;
    this.bookMsg = '';
    if (right) {
      this.ok++; this.streak++; XP.bonus(this.mode() === 'type' ? 2 : 1); sfx('ok');
      if (XP.bookHas(this.cur)) this.bookMsg = XP.bookHit(this.cur) ? '🎉 連續答對 3 次，已經熟練，移出拆字筆記本' : '筆記本裡的字：再連續答對幾次就會移出';
    } else {
      this.streak = 0; sfx('bad');
      XP.bookMiss(this.cur);
      this.bookMsg = '📒 拆錯的字已自動加入拆字筆記本，之後可以重點練習';
    }
    this.render();
  },
  choose(i) {
    if (this.answered || !this.opts[i]) return;
    this.chosen = i;
    this.finish(i === this.answer);
  },
  // 自己輸入：不顯示有幾碼、不限制長度，按空白鍵（或 Enter）才判斷，和倉頡選字一樣
  key(k) {
    if (this.mode() !== 'type') return;
    if (k === 'enter' || k === 'space') {
      if (this.answered) this.next();
      else if (this.typed) this.finish(codesOf(this.cur).includes(this.typed));
      return;
    }
    if (this.answered) return;
    if (k === 'escape') { this.finish(false); return; }
    if (k === 'backspace') { this.typed = this.typed.slice(0, -1); this.render(); return; }
    if (k.startsWith('bad:')) return;
    if (/^[a-z]$/.test(k)) { this.typed += k; kb.flash(k, true); sfx('key'); this.render(); }
  },
  render() {
    const type = this.mode() === 'type';
    const right = codesOf(this.cur)[0] || '';
    $('splitChar').textContent = this.cur;
    $('splitOpts').hidden = type;
    $('splitInput').hidden = !type;
    if (type) {
      const cls = this.answered ? (this.right ? ' right' : ' wrong') : '';
      $('splitInput').className = 'split-input' + cls;
      $('splitInput').innerHTML = this.typed
        ? [...this.typed].map(l => `<span class="si-r">${RADICAL[l] || l}<small>${l.toUpperCase()}</small></span>`).join('') + (this.answered ? '' : '<span class="si-caret"></span>')
        : `<span class="si-ph">${this.answered ? '（沒有作答）' : '直接按鍵盤打出字根，打完按空白鍵送出'}</span><span class="si-caret"></span>`;
    } else {
      $('splitOpts').innerHTML = this.opts.map((code, i) => {
        let cls = '';
        if (this.answered) cls = i === this.answer ? ' right' : i === this.chosen ? ' wrong' : ' dim';
        return `<button class="split-opt${cls}" data-opt="${i}"><kbd>${i + 1}</kbd><span>${[...code].map(l => RADICAL[l]).join(' ')}</span></button>`;
      }).join('');
    }
    $('splitTeach').hidden = !this.answered;
    setTimeout(() => hydrateColorGlyphs($('splitTeach')));
    $('splitTeach').innerHTML = this.answered ? `<div class="split-verdict ${this.right ? 'ok' : 'bad'}">${this.right ? '答對了！' : '答錯了，正確答案是 ' + toRadicals(right)}<span class="code-alt">${right.toUpperCase()}</span></div>${this.bookMsg ? `<p class="split-book-msg">${this.bookMsg}</p>` : ''}${renderSplit(this.cur)}<div class="split-book-act">${XP.bookHas(this.cur)
      ? `<button class="btn" data-book="del">✓ 已在拆字筆記本（點一下移除）</button>`
      : `<button class="btn" data-book="add">📒 加入拆字筆記本</button>`}</div>` : '';
    const emptyBook = settings.splitSet === 'book' && !XP.bookList().some(e => DICT.has(e.ch));
    $('splitAsk').textContent = emptyBook && !this.answered ? '拆字筆記本目前是空的，先用常用 300 字練習；答錯的字會自動加進筆記本'
      : this.answered ? '按空白鍵看下一個字'
      : type ? '這個字由哪些字根組成？用鍵盤打出來，按空白鍵送出（Backspace 刪除、Esc 看答案）' : '這個字由哪些字根組成？按 1–4 或點選答案';
    $('splitNext').textContent = this.answered ? '下一個字 →' : '跳過 →';
    $('sTotal').textContent = this.total;
    $('sAcc').textContent = (this.total ? Math.round(this.ok / this.total * 100) : 100) + '%';
    $('sStreak').textContent = this.streak;
  },
};

// 例字筆畫圖：灰色是整個字，橘色是這個輔助字形的筆畫
function shapePic(ch, hl) {
  const strokes = (window.ZIGEN_STROKES || {})[ch];
  if (!strokes) return '';
  return `<svg class="zg-pic" viewBox="0 0 1024 1024" role="img" aria-label="${ch}（橘色是這個字形）"><g transform="translate(0,900) scale(1,-1)">${
    strokes.map((d, i) => `<path d="${d}" class="${hl.includes(i) ? 'hl' : ''}"/>`).join('')}</g></svg>`;
}
let zigenStrokesLoading = false;
function loadZigenStrokes() {
  if (window.ZIGEN_STROKES || zigenStrokesLoading) return;
  zigenStrokesLoading = true;
  const own = [...document.scripts].find(s => /app\.js/.test(s.src));
  const v = own && own.src.includes('?') ? own.src.slice(own.src.indexOf('?')) : '';
  const s = document.createElement('script');
  s.src = 'data/zigen-strokes.js' + v;
  s.onload = () => {
    if (activeTab !== 'split') return;
    if (settings.splitView === 'table') renderZigen();
    if (settings.splitView === 'rules') { const y = window.scrollY; renderRules(); ruleNavInit(); window.scrollTo(0, y); }
  };
  document.head.appendChild(s);
}
function renderBook() {
  setTimeout(() => hydrateColorGlyphs($('splitBook')));
  const list = XP.bookList().filter(e => DICT.has(e.ch));
  $('splitBook').innerHTML = `
    <div class="book-head">
      <div><h3>📒 拆字筆記本（${list.length} 字）</h3><p>拆錯的字會自動存在這裡，答完題目也可以按「加入拆字筆記本」把想多練的字收進來。在重點練習中<b>連續答對 3 次</b>就算熟練，會自動移出；也可以手動移除。</p></div>
      <button class="btn primary" id="bookPractice" ${list.length ? '' : 'disabled'}>開始重點練習 →</button>
    </div>
    ${list.length ? `<div class="book-grid">${list.map(e => `
      <div class="book-card">
        <button class="book-del" data-del="${e.ch}" title="從筆記本移除" aria-label="移除「${e.ch}」">✕</button>
        ${renderSplit(e.ch, true)}
        <div class="book-meta"><span>${e.miss ? `拆錯 ${e.miss} 次` : '自己加入'}</span><span class="book-dots" title="連續答對 ${e.streak} / 3">${[0, 1, 2].map(i => `<i class="${i < e.streak ? 'on' : ''}"></i>`).join('')}</span></div>
      </div>`).join('')}</div>` : '<p class="empty">筆記本還是空的。拆錯的字會自動加進來，也可以在答完題目後按「加入拆字筆記本」。</p>'}`;
}
function renderZigen() {
  loadZigenStrokes();
  const HL = window.ZIGEN_HL || {};
  const ex = s => [...s].filter(c => DICT.has(c)).map(c =>
    `<button class="zg-ex" data-look="${c}" title="查詢「${c}」">${c}<small>${toRadicals(codesOf(c)[0])}</small></button>`).join('');
  $('splitTable').innerHTML = `<p class="zg-intro">倉頡有 24 個字根，每個字根除了本身的字形，還代表幾個相似的「輔助字形」。看到字裡有這些形狀，就打對應的字根。圖裡<b class="zg-hl-word">橘色</b>的筆畫就是那個字形；點例字可以查看完整拆法。</p>
    <div class="zg-grid">${window.ZIGEN.map(z => `
      <div class="zg-card">
        <div class="zg-head"><span class="zg-key">${z.k.toUpperCase()}</span><b>${z.r}</b><small>${z.cat}</small></div>
        <ul>${z.shapes.map(([s, d, e]) => `<li><span class="zg-shape${HL[z.k + '|' + s] ? ' has-pic' : [...s.replace(/ /g, '')].length > 2 ? ' long' : ''}">${HL[z.k + '|' + s] ? shapePic(...HL[z.k + '|' + s]) + `<small>${s}</small>` : s}</span><span class="zg-desc">${d}</span><span class="zg-exs">${ex(e)}</span></li>`).join('')}</ul>
      </div>`).join('')}</div>
    <p class="zg-src">資料整理自 hkcards 倉頡輸入法教學、gholk〈倉頡拆字取碼原理〉與維基百科；輔助字形在三代、五代之間有少數差異，例字的字碼依你目前選的碼表顯示。</p>`;
}
function ruleNavInit() {
  const links = [...document.querySelectorAll('.rule-nav a')];
  const mark = n => links.forEach(a => a.classList.toggle('on', a.dataset.rule === String(n)));
  mark(1);
  links.forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    document.getElementById('rule-' + a.dataset.rule).scrollIntoView({ behavior: 'smooth', block: 'start' });
    mark(a.dataset.rule);
  }));
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => {
    const vis = es.filter(x => x.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (vis) mark(vis.target.id.slice(5));
  }, { rootMargin: '-80px 0px -60% 0px' });
  document.querySelectorAll('.rule-card').forEach(c => io.observe(c));
}
const setHdrH = () => document.documentElement.style.setProperty('--hdr-h', document.querySelector('.topbar').offsetHeight + 'px');
window.addEventListener('resize', setHdrH);
setHdrH();
function splitKb() {
  if (activeTab !== 'split') return;
  $('keyboard').hidden = !!settings.blind || (settings.splitView || 'quiz') !== 'quiz' || splitQuiz.mode() !== 'type';
  kb.setNext(null);
}
function splitView(v) {
  settings.splitView = v; saveSettings();
  segSelect('splitViewSeg', 'view', v);
  $('splitQuiz').hidden = v !== 'quiz';
  $('splitTable').hidden = v !== 'table';
  $('splitRules').hidden = v !== 'rules';
  $('splitBook').hidden = v !== 'book';
  if (v === 'book') renderBook();
  $('splitSet').hidden = v !== 'quiz';
  $('splitModeSeg').hidden = v !== 'quiz';
  $('splitLevel').hidden = v !== 'quiz';
  splitKb();
  if (v === 'table') renderZigen();
  if (v === 'rules') { renderRules(); ruleNavInit(); }
}

/* =========================================================
 * 測驗分享圖：「我的倉頡速度 XX 字/分」（1080×1350，適合 IG／Threads）
 * ========================================================= */
const SITE_URL = 'typing-rosy-two.vercel.app';
const svgToImg = svg => new Promise(ok => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = () => ok(null);
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"\s+xmlns=/, 'xmlns='));
});
async function makeShareImage(r) {
  const W = 1080, H = 1350, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei","Heiti TC",sans-serif';
  const SERIF = '"Noto Serif TC","Songti TC","PMingLiU",serif';
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  // 背景：暖色漸層 + 淡淡的倉頡字根
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#fff7ed'); bg.addColorStop(1, '#ffe4cc');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.save();
  g.fillStyle = 'rgba(194,65,12,.06)'; g.font = `700 120px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const rads = '日月金木水火土竹戈十大中一弓人心手口尸廿山女田卜';
  for (let i = 0; i < 24; i++) g.fillText(rads[i], 90 + (i % 6) * 180, 110 + Math.floor(i / 6) * 330 + (i % 2) * 120);
  g.restore();
  // 白色卡片
  g.save(); g.shadowColor = 'rgba(120,53,15,.18)'; g.shadowBlur = 50; g.shadowOffsetY = 16;
  rr(70, 90, W - 140, H - 180, 48); g.fillStyle = '#fff'; g.fill(); g.restore();
  g.lineWidth = 3; g.strokeStyle = '#fed7aa'; rr(70, 90, W - 140, H - 180, 48); g.stroke();
  // 品牌
  rr(130, 150, 92, 92, 22); g.fillStyle = '#c2410c'; g.fill();
  g.fillStyle = '#fff'; g.font = `700 60px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('倉', 176, 199);
  g.textAlign = 'left'; g.fillStyle = '#1c1917'; g.font = `700 46px ${FONT}`; g.fillText('倉頡打字練習', 246, 184);
  g.fillStyle = '#a8a29e'; g.font = `500 28px ${FONT}`; g.fillText(`${r.min} 分鐘文章測驗 · 倉頡${r.cj === '3' ? '三' : '五'}代`, 248, 228);
  // 主要數字
  g.textAlign = 'center';
  g.fillStyle = '#78716c'; g.font = `600 44px ${FONT}`; g.fillText('我的倉頡速度', W / 2, 360);
  const big = String(r.speed);
  g.font = `800 300px ${FONT}`;
  const bw = g.measureText(big).width;
  const grad = g.createLinearGradient(W / 2 - bw / 2, 0, W / 2 + bw / 2, 0);
  grad.addColorStop(0, '#ea580c'); grad.addColorStop(1, '#b91c1c');
  g.fillStyle = grad; g.fillText(big, W / 2 - 60, 545);
  g.fillStyle = '#c2410c'; g.font = `700 64px ${FONT}`; g.textAlign = 'left'; g.fillText('字/分', W / 2 - 60 + bw / 2 + 18, 600);
  g.textAlign = 'center';
  // 三個小數據
  const stats = [[r.acc + '%', '正確率'], [String(r.ok), '正確字數'], [r.best ? '🏆' : `Lv.${r.lv}`, r.best ? '新的最佳紀錄' : r.lvName]];
  stats.forEach(([v, t], i) => {
    const x = 150 + i * 260;
    rr(x, 700, 240, 170, 28); g.fillStyle = '#fff7ed'; g.fill();
    g.fillStyle = '#1c1917'; g.font = `800 64px ${FONT}`; g.fillText(v, x + 120, 780);
    g.fillStyle = '#a8a29e'; g.font = `500 28px ${FONT}`; g.fillText(t, x + 120, 836);
  });
  // 目前的成長造型
  if (r.badgeSvg) {
    const img = await svgToImg(r.badgeSvg);
    if (img) {
      g.save(); rr(150, 910, 180, 180, 36); g.clip(); g.fillStyle = '#fff7ed'; g.fillRect(150, 910, 180, 180);
      const s = Math.min(150 / img.width, 150 / img.height);
      g.drawImage(img, 240 - img.width * s / 2, 1000 - img.height * s / 2, img.width * s, img.height * s); g.restore();
    }
  }
  g.textAlign = 'left';
  g.fillStyle = '#1c1917'; g.font = `700 40px ${FONT}`; g.fillText(r.badgeTitle, 362, 975);
  g.fillStyle = '#78716c'; g.font = `500 30px ${FONT}`; g.fillText(r.badgeSub, 362, 1025);
  // 底部
  g.strokeStyle = '#fde3cf'; g.lineWidth = 2; g.beginPath(); g.moveTo(130, 1135); g.lineTo(W - 130, 1135); g.stroke();
  g.fillStyle = '#c2410c'; g.font = `700 36px ${FONT}`; g.fillText('一起來挑戰 →', 130, 1192);
  g.fillStyle = '#1c1917'; g.font = `600 34px ${FONT}`; g.fillText(SITE_URL, 130, 1240);
  g.textAlign = 'right'; g.fillStyle = '#a8a29e'; g.font = `500 28px ${FONT}`; g.fillText(r.date, W - 130, 1240);
  return c;
}
async function openShare(r) {
  const box = $('shareView');
  box.hidden = false;
  $('shareImg').removeAttribute('src');
  $('shareImg').alt = '產生中…';
  const canvas = await makeShareImage(r);
  const blob = await new Promise(ok => canvas.toBlob(ok, 'image/png'));
  const url = URL.createObjectURL(blob);
  $('shareImg').src = url;
  $('shareImg').alt = `我的倉頡速度 ${r.speed} 字/分`;
  const text = `我的倉頡速度是 ${r.speed} 字/分（正確率 ${r.acc}%）！來挑戰看看 👉 https://${SITE_URL}/`;
  const file = new File([blob], `倉頡速度-${r.speed}字每分.png`, { type: 'image/png' });
  const canShareFile = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  $('shareNative').hidden = !canShareFile;
  $('shareNative').onclick = () => navigator.share({ files: [file], text, title: '我的倉頡速度' }).catch(() => {});
  $('shareDownload').onclick = () => { const a = Object.assign(document.createElement('a'), { href: url, download: file.name }); document.body.appendChild(a); a.click(); a.remove(); };
  $('shareCopy').onclick = async () => {
    try { await navigator.clipboard.writeText(text); $('shareCopy').textContent = '✓ 已複製'; } catch { prompt('複製這段文字：', text); }
    setTimeout(() => { $('shareCopy').textContent = '📋 複製文字和網址'; }, 1600);
  };
}
$('shareClose').addEventListener('click', () => { $('shareView').hidden = true; });
$('shareView').addEventListener('click', e => { if (e.target.id === 'shareView') $('shareView').hidden = true; });

/* =========================================================
 * 難度分級（依字碼長度）
 * ========================================================= */
const levelOf = ch => {
  const cs = codesOf(ch); if (!cs.length) return 'hard';
  const len = cs.filter(c => c[0] !== 'x').concat(cs)[0].length;
  return cs.every(c => c.includes('x')) || len >= 4 ? 'hard' : len === 3 ? 'mid' : 'easy';
};
// 依目前選的難度篩選題庫；篩完太少（少於 5 個字）就不篩
const byLevel = list => {
  const lv = settings.level || 'all';
  if (lv === 'all') return list;
  const f = list.filter(c => levelOf(c) === lv);
  return f.length >= 5 ? f : list;
};

/* =========================================================
 * 新手 14 天學習路線
 * ========================================================= */
function courseGo(g) {
  if (g.scheme && g.scheme !== scheme()) { settings.scheme = g.scheme; $('optScheme').value = g.scheme; showCjVersion(); }
  if (g.tab === 'drill') {
    if (g.custom) settings.custom = g.custom;
    if (g.set) settings.set = g.set;
    settings.level = 'all'; $('drillLevel').value = 'all'; $('splitLevel').value = 'all';
    saveSettings(); syncDrillUI(); drill.reset(); switchTab('drill');
  } else if (g.tab === 'split') {
    if (g.mode) settings.splitMode = g.mode;
    if (g.sset) settings.splitSet = g.sset;
    saveSettings(); segSelect('splitModeSeg', 'mode', splitQuiz.mode()); segSelect('splitSet', 'sset', settings.splitSet || 'common300');
    switchTab('split'); splitView(g.view || 'quiz');
    if ((g.view || 'quiz') === 'quiz') { splitQuiz.recent = []; splitQuiz.next(); splitKb(); }
  } else if (g.tab === 'test') {
    if (g.min) settings.min = g.min;
    if (g.src) settings.src = g.src;
    saveSettings(); segSelect('testTime', 'min', settings.min); segSelect('testSource', 'src', settings.src);
    $('testCustomBox').hidden = settings.src !== 'custom';
    switchTab('test'); test.generate();
  }
  window.scrollTo(0, 0);
}
function renderCourse() {
  const done = XP.courseState();
  const n = Object.keys(done).length;
  const cur = (window.COURSE.find(d => !done[d.day]) || {}).day;
  $('courseBox').innerHTML = `
    <div class="course-head">
      <div><h2>新手 14 天學習路線</h2><p>從認識字根開始，先學速成，再進階到完整倉頡和拆字。每天大約 10～15 分鐘，照著順序做就可以。</p></div>
      <div class="course-prog"><b>${n}</b> / 14 天<span class="xp-bar"><i style="width:${(n / 14 * 100).toFixed(1)}%"></i></span></div>
    </div>
    <div class="course-grid">${window.COURSE.map(d => `
      <article class="course-day${done[d.day] ? ' done' : ''}${d.day === cur ? ' current' : ''}">
        <div class="cd-head"><span class="cd-no">${done[d.day] ? '✓' : d.day}</span><div><small>第 ${d.day} 天${d.day === cur ? ' · 今天從這裡開始' : ''}</small><h3>${d.title}</h3></div></div>
        <p class="cd-goal">${d.goal}</p>
        <div class="cd-tasks">${d.tasks.map(([t], i) => `<button class="btn${d.day === cur && i === 0 ? ' primary' : ''}" data-cday="${d.day}" data-ctask="${i}">${t} →</button>`).join('')}</div>
        <label class="cd-done"><input type="checkbox" data-cdone="${d.day}" ${done[d.day] ? 'checked' : ''}> 這一天完成了</label>
      </article>`).join('')}</div>`;
}
$('courseBox').addEventListener('click', e => {
  const b = e.target.closest('[data-ctask]');
  if (b) {
    const d = window.COURSE.find(x => x.day === +b.dataset.cday);
    const from = { tab: 'course', view: null, y: window.scrollY };
    courseGo(d.tasks[+b.dataset.ctask][1]);
    // 從課程跳過去的：顯示「上一頁」可以回到課程
    backTo = from;
    try { history.pushState({ look: 'course' }, ''); } catch { /* 忽略 */ }
    $('backBtn').hidden = false;
  }
});
$('courseBox').addEventListener('change', e => {
  const c = e.target.closest('[data-cdone]');
  if (c) { XP.courseDone(+c.dataset.cdone, c.checked); renderCourse(); }
});

/* =========================================================
 * 常駐字根表
 * ========================================================= */
function renderZgPanel() {
  const glyphs = z => z.shapes.slice(1).map(s => s[0]).filter(s => [...s.replace(/ /g, '')].length <= 2).join(' ').split(' ').slice(0, 4).join(' ');
  const keys = window.ZIGEN.filter(z => z.k !== 'x' && z.k !== 'z');
  $('zgPanel').innerHTML = `<div class="zp-head"><b>字根表</b><button class="zp-close" id="zgPanelClose" title="關閉（可在設定再打開）">✕</button></div>
    <div class="zp-list">${keys.map(z => `<div class="zp-row"><span class="zp-key">${z.k.toUpperCase()}</span><b>${z.r}</b><span class="zp-aux">${glyphs(z)}</span></div>`).join('')}</div>
    <div class="zp-note"><div><span class="zp-key">X</span><b>難</b>難拆的部件、和重碼字區分</div><div><span class="zp-key">Z</span><b>重</b>打標點符號、特殊符號</div></div>`;
}
function syncZgPanel() {
  const show = !!settings.zgPanel && (activeTab === 'drill' || activeTab === 'test');
  $('zgPanel').hidden = !show;
  if (show && !$('zgPanel').innerHTML) renderZgPanel();
}

/* =========================================================
 * 字形分色：依拆字的部件替字上色（字首暖色、字身冷色），字碼格子也用同樣的顏色
 * ========================================================= */
const PART_COLORS = [['#d9480f', '#f08c00', '#c2255c'], ['#1c7ed6', '#7048e8', '#0ca678', '#5f3dc4']];
const COLOR_CACHE = {};
function colorIdxOf(ch) {
  const v = settings.cj === '3' && window.CJ3_RAW ? '3' : '5';
  if (!COLOR_CACHE[v]) COLOR_CACHE[v] = new Map(((window.CJ_COLORS || {})[v] || '').split('\n').filter(Boolean).map(l => { const a = [...l]; return [a[0], a.slice(1).map(Number)]; }));
  return COLOR_CACHE[v].get(ch) || null;
}
// 每個部件的顏色（同一組裡的第幾個部件用不同深淺）
function partColors(parts) {
  const k = [0, 0];
  return parts.map(p => PART_COLORS[p.g][k[p.g]++ % PART_COLORS[p.g].length]);
}
// 字碼的每一碼來自哪個部件 → 對應的顏色（給單字練習的格子用）
function codeColors(ch, code) {
  if (!settings.colorGlyph || !code) return null;
  const parts = splitOf(ch);
  if (!parts) return null;
  const cols = partColors(parts), out = [];
  parts.forEach((p, i) => [...p.code].forEach((l, j) => { if (p.mark[j]) out.push(cols[i]); }));
  return out.length === code.length ? out : null;
}
// 筆畫資料（hanzi-writer-data，用到才下載）
const STROKE_CACHE = new Map();
function loadStrokes(ch) {
  if (!STROKE_CACHE.has(ch)) STROKE_CACHE.set(ch, fetch('https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/' + encodeURIComponent(ch) + '.json')
    .then(r => r.ok ? r.json() : null).then(d => d && d.strokes).catch(() => null));
  return STROKE_CACHE.get(ch);
}
// 把畫面上的 <span class="cg" data-cg="字">字</span> 換成分色的字形（資料不完整就維持原本的字）
async function hydrateColorGlyphs(rootEl = document) {
  if (!settings.colorGlyph) return;
  for (const el of rootEl.querySelectorAll('.cg[data-cg]:not([data-done])')) {
    const ch = el.dataset.cg;
    el.dataset.done = '1';
    const idx = colorIdxOf(ch), parts = splitOf(ch);
    if (!idx || !parts) continue;
    const strokes = await loadStrokes(ch);
    if (!strokes || strokes.length !== idx.length || el.dataset.cg !== ch) continue;
    const cols = partColors(parts);
    el.innerHTML = `<svg viewBox="0 0 1024 1024" class="cg-svg" role="img" aria-label="${ch}（依部件分色）"><g transform="translate(0,900) scale(1,-1)">${
      strokes.map((d, i) => `<path d="${d}" fill="${cols[idx[i]]}"/>`).join('')}</g></svg>`;
    el.classList.add('cg-on');
  }
}
const cgSpan = ch => `<span class="cg" data-cg="${ch}">${ch}</span>`;

/* =========================================================
 * 介面串接
 * ========================================================= */
let activeTab = 'drill';
function switchTab(name) {
  activeTab = name;
  document.querySelectorAll('.tab').forEach(t => { t.classList.toggle('active', t.dataset.tab === name); t.setAttribute('aria-selected', t.dataset.tab === name ? 'true' : 'false'); });
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + name));
  $('keyboard').hidden = name === 'search' || name === 'me' || name === 'split' || name === 'course' || !!settings.blind;
  if (name === 'course') renderCourse();
  document.querySelector('main').classList.remove('wide');
  if (name === 'split') { if (!splitQuiz.cur) splitQuiz.next(); splitView(settings.splitView || 'quiz'); }
  if (name === 'me') XP.renderPanel();
  if (name === 'search') { kb.setNext(null); showLastSearch(); $('searchInput').focus(); }
  else { document.activeElement && document.activeElement.blur(); }
  if (name === 'drill') {
    const customChanged = $('customChars').value !== settings.custom;
    syncDrillUI();
    if (customChanged && settings.set === 'custom') drill.reset(); else drill.render();
  }
  $('testHistory').hidden = name !== 'test';
  syncZgPanel();
  document.querySelector('.about').hidden = name !== 'drill'; // 網站介紹只在單字練習頁顯示
  if (name === 'test') { test.update(); XP.renderHistory(); }
}
function segSelect(rootId, attr, value) {
  document.querySelectorAll(`#${rootId} button`).forEach(b => b.classList.toggle('on', b.dataset[attr] === String(value)));
}
function syncDrillUI() {
  segSelect('drillSet', 'set', settings.set);
  $('customBox').hidden = settings.set !== 'custom';
  $('customChars').value = settings.custom;
}

function onInput(k) {
  if (activeTab === 'drill' || activeTab === 'test') XP.activity();
  if (activeTab === 'drill') drill.key(k);
  else if (activeTab === 'test') test.key(k);
  else if (activeTab === 'split') splitQuiz.key(k);
}

document.addEventListener('keydown', e => {
  if (activeTab === 'search' || activeTab === 'me') return;
  const t = e.target;
  if (t && (t.tagName === 'INPUT' && t.type === 'text' || t.tagName === 'TEXTAREA')) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (activeTab === 'split') { // 拆字練習：1–4 選答案，Enter／空白鍵下一題
    if (settings.splitView && settings.splitView !== 'quiz') return;
    const isEnter = e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space';
    if (splitQuiz.mode() === 'choice') {
      const d = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
      if (d) { e.preventDefault(); splitQuiz.choose(+d[1] - 1); }
      else if (isEnter && splitQuiz.answered) { e.preventDefault(); splitQuiz.next(); }
      return;
    }
    $('imeWarn').hidden = e.key !== 'Process';
    const m = /^Key([A-Z])$/.exec(e.code);
    const k = m ? m[1].toLowerCase() : isEnter ? 'enter' : e.code === 'Backspace' ? 'backspace' : e.code === 'Escape' ? 'escape' : null;
    if (k) { e.preventDefault(); splitQuiz.key(k); }
    return;
  }
  if (e.code === 'Tab' && activeTab === 'test') { // Tab：同一篇重來；Shift+Tab：換一篇
    e.preventDefault();
    if (e.shiftKey) test.generate(); else test.reset();
    return;
  }
  $('imeWarn').hidden = e.key !== 'Process';
  let k = null;
  const m = /^Key([A-Z])$/.exec(e.code);
  if (m) k = m[1].toLowerCase();
  else if (e.code === 'Space') k = 'space';
  else if (e.code === 'Backspace') k = 'backspace';
  else if (e.code === 'Enter' || e.code === 'NumpadEnter') k = 'enter';
  else if (e.code === 'Escape') k = 'escape';
  else if (BAD_KEYS[e.code]) k = 'bad:' + BAD_KEYS[e.code]; // 倉頡用不到的鍵，按到算錯
  if (!k) return;
  e.preventDefault();
  onInput(k);
});

// 分頁
document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => { backTo = null; $('backBtn').hidden = true; switchTab(t.dataset.tab); }));
$('xpChip').addEventListener('click', () => switchTab('me'));
$('splitTeach').addEventListener('click', e => {
  const b = e.target.closest('[data-book]'); if (!b) return;
  if (b.dataset.book === 'add') XP.bookAdd(splitQuiz.cur); else XP.bookRemove(splitQuiz.cur);
  splitQuiz.bookMsg = b.dataset.book === 'add' ? '📒 已加入拆字筆記本' : '已從拆字筆記本移除';
  splitQuiz.render();
});
$('splitOpts').addEventListener('click', e => { const b = e.target.closest('[data-opt]'); if (b) { splitQuiz.choose(+b.dataset.opt); b.blur(); } });
$('splitNext').addEventListener('click', e => { e.target.blur(); splitQuiz.next(); });
$('splitViewSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) splitView(b.dataset.view); });
$('splitSet').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; settings.splitSet = b.dataset.sset; saveSettings(); segSelect('splitSet', 'sset', b.dataset.sset); splitQuiz.recent = []; splitQuiz.next(); });
segSelect('splitSet', 'sset', settings.splitSet || 'common300');
$('splitModeSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  settings.splitMode = b.dataset.mode; saveSettings(); b.blur();
  segSelect('splitModeSeg', 'mode', b.dataset.mode);
  splitKb();
  // 切換作答方式時保留同一題，只清掉還沒送出的輸入
  if (!splitQuiz.cur) splitQuiz.next();
  else { if (!splitQuiz.answered) { splitQuiz.typed = ''; splitQuiz.chosen = -1; } splitQuiz.render(); }
});
segSelect('splitModeSeg', 'mode', splitQuiz.mode());
$('splitBook').addEventListener('click', e => {
  const del = e.target.closest('[data-del]');
  if (del) { XP.bookRemove(del.dataset.del); renderBook(); return; }
  if (e.target.closest('#bookPractice')) {
    settings.splitSet = 'book'; saveSettings(); segSelect('splitSet', 'sset', 'book');
    splitQuiz.recent = []; splitView('quiz'); splitQuiz.next();
  }
});
// 從拆字規則／字根表點字去查詢時，記住原本的位置，讓「上一頁」（或瀏覽器的返回鍵）可以回去
let backTo = null;
function goBack() {
  if (!backTo) return;
  const b = backTo; backTo = null;
  $('backBtn').hidden = true;
  switchTab(b.tab);
  if (b.tab === 'split') splitView(b.view);
  requestAnimationFrame(() => window.scrollTo(0, b.y));
}
['splitTable', 'splitRules'].forEach(id => $(id).addEventListener('click', e => {
  const b = e.target.closest('[data-look]'); if (!b) return;
  backTo = { tab: activeTab, view: settings.splitView, y: window.scrollY };
  try { history.pushState({ look: b.dataset.look }, ''); } catch { /* 忽略 */ }
  switchTab('search'); $('searchInput').value = b.dataset.look; doSearch();
  $('backBtn').hidden = false;
  window.scrollTo(0, 0);
}));
$('backBtn').addEventListener('click', () => { if (history.state && history.state.look) history.back(); else goBack(); });
window.addEventListener('popstate', () => goBack());

// 鍵盤字母開關
$('optLetters').checked = settings.letters;
$('keyboard').classList.toggle('show-letters', settings.letters);
$('optLetters').addEventListener('change', e => {
  settings.letters = e.target.checked; saveSettings();
  $('keyboard').classList.toggle('show-letters', settings.letters);
  e.target.blur();
});

// 設定選單
$('settingsBtn').addEventListener('click', e => {
  e.stopPropagation();
  const open = $('settingsMenu').hidden;
  $('settingsMenu').hidden = !open;
  $('settingsBtn').setAttribute('aria-expanded', String(open));
});
document.addEventListener('click', e => {
  if (!$('settingsMenu').hidden && !e.target.closest('.settings')) { $('settingsMenu').hidden = true; $('settingsBtn').setAttribute('aria-expanded', 'false'); }
});
$('optBlind').checked = !!settings.blind;
$('optBlind').addEventListener('change', e => {
  settings.blind = e.target.checked; saveSettings(); e.target.blur();
  $('keyboard').hidden = activeTab === 'search' || activeTab === 'me' || settings.blind;
});
$('optSound').checked = !!settings.sound;
$('optSound').addEventListener('change', e => { settings.sound = e.target.checked; saveSettings(); e.target.blur(); sfx('ok'); });
// 倉頡版本切換
const showCjVersion = () => {
  $('footNote').textContent = settings.cj === '3'
    ? '目前碼表：倉頡三代（Cangjie3-Plus 倉頡三代補完計畫，MIT 授權）。可在右上角「設定」切換成五代。'
    : '目前碼表：倉頡五代（Rime cangjie5，LGPL-3.0 授權）。可在右上角「設定」切換成三代。';
  $('cjBadge').textContent = (scheme() === 'cj' ? '' : SCHEME_NAME[scheme()] + '·') + (settings.cj === '3' ? '三代' : '五代');
};
// 難度選單（單字練習和拆字練習共用）
['drillLevel', 'splitLevel'].forEach(id => {
  $(id).value = settings.level || 'all';
  $(id).addEventListener('change', e => {
    settings.level = e.target.value; saveSettings(); e.target.blur();
    $('drillLevel').value = $('splitLevel').value = settings.level;
    if (id === 'drillLevel') drill.reset(); else { splitQuiz.recent = []; splitQuiz.next(); }
  });
});
// 常駐字根表
if (typeof settings.colorGlyph !== 'boolean') settings.colorGlyph = true;
$('optColor').checked = settings.colorGlyph;
$('optColor').addEventListener('change', e => { settings.colorGlyph = e.target.checked; saveSettings(); drill.render(); });
$('optZgPanel').checked = !!settings.zgPanel;
$('optZgPanel').addEventListener('change', e => { settings.zgPanel = e.target.checked; saveSettings(); syncZgPanel(); });
$('zgPanel').addEventListener('click', e => { if (e.target.closest('#zgPanelClose')) { settings.zgPanel = false; $('optZgPanel').checked = false; saveSettings(); syncZgPanel(); } });
$('optScheme').value = scheme();
$('optScheme').addEventListener('change', e => {
  settings.scheme = e.target.value; saveSettings(); e.target.blur();
  showCjVersion(); drill.next(); test.reset();
});
$('optCj').value = settings.cj;
showCjVersion();
function applyCj() {
  loadDict(); showCjVersion();
  drill.reset(); test.reset();
  if (splitQuiz.cur) splitQuiz.next();
  if (activeTab === 'split' && settings.splitView && settings.splitView !== 'quiz') splitView(settings.splitView);
  if ($('searchInput').value.trim()) doSearch(true);
}
$('optCj').addEventListener('change', e => {
  settings.cj = e.target.value; saveSettings(); e.target.blur();
  if (settings.cj === '3' && !window.CJ3_RAW) ensureCj3().then(applyCj, () => alert('三代碼表下載失敗，請檢查網路後再試一次'));
  else applyCj();
});
// 上次選的是三代：背景下載三代碼表，下載完再換過來
if (settings.cj === '3' && !window.CJ3_RAW) ensureCj3().then(applyCj, () => {});
$('optGoal').value = String(XP.getGoal());
$('optGoal').addEventListener('change', e => { XP.setGoal(Number(e.target.value)); e.target.blur(); });

// 深色模式開關（預設為淺色）
const applyTheme = () => { document.documentElement.dataset.theme = settings.dark ? 'dark' : 'light'; };
$('optDark').checked = !!settings.dark;
applyTheme();
$('optDark').addEventListener('change', e => {
  settings.dark = e.target.checked; saveSettings(); applyTheme(); e.target.blur();
});

// 單字練習設定
$('drillHint').checked = settings.drillHint;
$('drillHint').addEventListener('change', e => { settings.drillHint = e.target.checked; saveSettings(); e.target.blur(); drill.render(); });
$('drillKbHint').checked = settings.drillKbHint;
$('drillKbHint').addEventListener('change', e => { settings.drillKbHint = e.target.checked; saveSettings(); e.target.blur(); drill.render(); });
document.querySelectorAll('#drillSet button').forEach(b => b.addEventListener('click', () => {
  settings.set = b.dataset.set; saveSettings(); syncDrillUI(); b.blur(); drill.reset();
}));
$('customApply').addEventListener('click', e => {
  settings.custom = $('customChars').value; saveSettings(); e.target.blur(); drill.reset();
});

// 文章測驗設定
$('testHint').checked = settings.testHint;
$('testHint').addEventListener('change', e => { settings.testHint = e.target.checked; saveSettings(); e.target.blur(); test.update(); });
segSelect('testTime', 'min', settings.min);
segSelect('testSource', 'src', settings.src);
$('testCustomBox').hidden = settings.src !== 'custom';
$('testCustomText').value = settings.testCustom || '';
// 自訂文章（也給字碼查詢的「拿這段文字做文章測驗」用）
function useCustomArticle(text) {
  settings.testCustom = String(text).slice(0, 20000); settings.src = 'custom'; saveSettings();
  segSelect('testSource', 'src', 'custom'); $('testCustomBox').hidden = false; $('testCustomText').value = settings.testCustom;
  switchTab('test'); test.generate();
}
$('testCustomApply').addEventListener('click', e => {
  e.target.blur();
  const t = $('testCustomText').value;
  if (![...t].some(c => DICT.has(c))) { alert('文章裡沒有可以打的中文字，請貼上一段中文。'); return; }
  useCustomArticle(t);
});
document.querySelectorAll('#testTime button').forEach(b => b.addEventListener('click', () => {
  settings.min = Number(b.dataset.min); saveSettings(); segSelect('testTime', 'min', settings.min); b.blur(); test.reset();
}));
document.querySelectorAll('#testSource button').forEach(b => b.addEventListener('click', () => {
  settings.src = b.dataset.src; saveSettings(); segSelect('testSource', 'src', settings.src); b.blur();
  $('testCustomBox').hidden = settings.src !== 'custom';
  test.generate();
}));
$('testNew').addEventListener('click', e => { e.target.blur(); test.generate(); });

// 查詢：注音輸入法選字時按的 Enter 不算（isComposing）
$('searchInput').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); doSearch(); }
});
$('searchBtn').addEventListener('click', doSearch);
$('searchHist').addEventListener('click', e => {
  const it = e.target.closest('.sh-item');
  if (it) { $('searchInput').value = it.dataset.q; doSearch(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (e.target.closest('#shClear')) { settings.searchHist = []; saveSettings(); $('searchHist').innerHTML = ''; }
});
$('searchResult').addEventListener('click', e => {
  const sim = e.target.closest('.sim');
  if (sim) { $('searchInput').value = sim.dataset.ch; doSearch(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const bk = e.target.closest('[data-book-add]');
  if (bk) { XP.bookAdd(bk.dataset.bookAdd); bk.textContent = '✓ 已加入拆字筆記本'; bk.disabled = true; return; }
  if (e.target.closest('#ctCopy')) {
    const seen = new Set(), lines = [];
    for (const c of lastTableText) if (DICT.has(c) && !seen.has(c)) { seen.add(c); lines.push(`${c}\t${codesOf(c)[0].toUpperCase()}\t${toRadicals(codesOf(c)[0])}\t速成 ${scOf(c)[0].toUpperCase()}`); }
    const t = lines.join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { e.target.textContent = '✓ 已複製'; }, () => prompt('複製這段內容：', t));
    return;
  }
  if (e.target.closest('#ctDrill')) {
    settings.custom = [...new Set([...lastTableText].filter(c => DICT.has(c)))].join('').slice(0, 500);
    settings.set = 'custom'; saveSettings(); syncDrillUI(); drill.reset(); switchTab('drill'); return;
  }
  if (e.target.closest('#ctTest')) { useCustomArticle(lastTableText); return; }
  const add = e.target.closest('[data-drill]');
  if (add) {
    const ch = add.dataset.drill;
    if (!settings.custom.includes(ch)) settings.custom += ch;
    saveSettings();
    add.textContent = '已加入 ✓';
    add.disabled = true;
  }
});

// 網址參數：/?q=字 直接查詢，/?practice=字 直接練習這些字（給單字頁的按鈕用）
/* ---------- PWA：可以安裝到手機桌面 ---------- */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
let installEvt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('optInstall').hidden = false; });
addEventListener('appinstalled', () => { installEvt = null; $('optInstall').hidden = true; });
if (!standalone() && isIOS) { $('optInstall').hidden = false; }
$('optInstall').addEventListener('click', async () => {
  if (installEvt) { installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; $('optInstall').hidden = true; }
  else if (isIOS) alert(['在 iPhone／iPad 安裝：', '1. 用 Safari 打開這個網站', '2. 點下方的「分享」按鈕', '3. 選「加入主畫面」'].join(String.fromCharCode(10)));
});

function applyUrlParams() {
  const p = new URLSearchParams(location.search);
  const q = (p.get('q') || '').trim(), practice = (p.get('practice') || '').trim();
  if (practice && [...practice].some(c => DICT.has(c))) {
    settings.custom = [...new Set([...practice, ...settings.custom])].join('').slice(0, 200);
    settings.set = 'custom';
    saveSettings(); syncDrillUI(); drill.reset();
    switchTab('drill');
  } else if (q) {
    switchTab('search');
    $('searchInput').value = q;
    doSearch();
  } else if (['course', 'drill', 'test', 'split', 'search', 'me'].includes(p.get('tab'))) {
    switchTab(p.get('tab')); // 桌面捷徑：直接打開某個分頁
  }
}

// 啟動
kb.build();
syncDrillUI();
drill.reset();
test.generate();
switchTab('drill');
applyUrlParams();
