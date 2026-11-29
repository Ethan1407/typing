'use strict';
/* =========================================================
 * 進度系統：經驗值、等級、金幣、主題商店、個人紀錄
 * - 每打對一個字：經驗 + 字碼長度（例如 我 hqi = 3 點）；每累積 5 點經驗得 1 枚金幣
 * - 升級獎勵：每次升級 + 100 金幣；進入新的一輪再 + 500
 * - 全部存在使用者自己的瀏覽器（localStorage），不會上傳
 * ========================================================= */
(function () {
  const THEMES = window.THEMES;
  const MAX_LV = 20;
  // 第 L 級所需的累積經驗：升到 Lv.20 需要 40,000 經驗（越後面越難升）
  const LV20_XP = 40000;
  const needFor = L => Math.round(LV20_XP * Math.pow((L - 1) / (MAX_LV - 1), 2.2));
  const NEED = [];
  for (let L = 1; L <= MAX_LV; L++) NEED[L] = needFor(L);
  const LEVEL_BONUS = () => 100; // 每次升級送 100 金幣
  const XP_PER_COIN = 5;          // 每 5 點經驗得 1 枚金幣
  const GOAL_BONUS = 50;          // 每天第一次達成每日目標送 50 金幣
  // 等級沒有上限：每 20 級為一輪，Lv.21 起換上新一輪的造型（從第一階段重新開始）
  const CYCLE = needFor(MAX_LV + 1); // 一輪所需經驗（Lv.20 的經驗條也要填滿）
  const REBIRTH_BONUS = 500;
  const TIERS = [
    null,
    { name: '', color: '' },
    { name: '銅', color: '#cd7f32' },
    { name: '銀', color: '#9aa7b4' },
    { name: '金', color: '#e9b949' },
    { name: '白金', color: '#5ad1e6' },
    { name: '鑽石', color: '#a06cff' },
  ];
  const tierOf = cycle => (cycle >= 7 ? { name: '彩虹', color: 'rainbow' } : TIERS[cycle]);

  /* ---------- 存檔 ---------- */
  const blank = () => ({
    xp: 0, chars: 0, total: 0, sec: 0, best: 0, tests: [], days: {},
    coins: 0, owned: ['tree'], theme: 'tree',
    trophies: [], // 每完成一輪得到一個收藏品 { theme, date }
    goal: 100,     // 每日目標（打對的字數）
    charStats: {}, // 每個字的紀錄 { 字: [練習次數, 錯誤次數, 累計毫秒] }
    splitBook: {}, // 拆字筆記本（拆錯自動加入，也可以手動加入） { 字: [拆錯次數, 連續答對次數, 最後拆錯的時間] }
    course: {},    // 14 天學習路線：{ 第幾天: 完成時間 }
  });
  /* ---------- 存檔：網站更新時，絕對不能讓使用者的資料不見 ----------
   * 之後修改這個網站時請遵守：
   * 1. 不要改名或刪除 localStorage 的 key（cj-xp、cj-settings、cj-xp-backup）。
   * 2. 欄位只能「新增」，不要刪除或改變意義。新欄位寫進 blank()，舊存檔會自動補上預設值。
   * 3. 一定要改資料格式時：SCHEMA + 1，並在 MIGRATIONS 寫好從舊格式升級的步驟。
   * 4. 只存原始事實（經驗、金幣、紀錄），等級、輪數等都由公式算出來，改公式不影響存檔。
   * 5. 讀不懂的存檔絕不覆蓋：原文另存為 cj-xp-broken-時間，並改用每日自動備份。
   */
  const KEY = 'cj-xp', BACKUP_KEY = 'cj-xp-backup', SCHEMA = 2;
  const MIGRATIONS = {
    // 1 → 2：開始記錄 schema 版本（內容不需轉換）。之後要改格式，就在下面加 3: d => { ... }
    2: d => d,
  };
  const pad = n => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  };
  function parseSave(raw) {
    if (!raw) return null;
    try { const o = JSON.parse(raw); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; }
  }
  // 把存檔整理成目前程式需要的樣子：補上新欄位、修正型別錯誤的欄位（只修那一欄），並執行格式升級
  function normalize(saved) {
    const def = blank();
    const d = Object.assign(blank(), saved); // 不認得的欄位也會保留，不會被刪掉
    const kind = v => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);
    for (const k of Object.keys(def)) {
      if (kind(d[k]) === kind(def[k])) continue;
      if (kind(def[k]) === 'number' && Number.isFinite(Number(d[k]))) d[k] = Number(d[k]);
      else d[k] = def[k];
    }
    let v = Number(d.schema) || 1;
    while (v < SCHEMA) { v++; if (MIGRATIONS[v]) MIGRATIONS[v](d); }
    d.schema = Math.max(v, SCHEMA); // 如果存檔來自更新版的網站，也不要把版本號降回去
    if (!d.owned.includes('tree')) d.owned.unshift('tree');
    if (!THEMES[d.theme]) d.theme = 'tree';
    while (d.trophies.length < Math.floor(d.xp / CYCLE)) d.trophies.push({ theme: d.theme, date: '' });
    return d;
  }

  const rawMain = ls.get(KEY);
  let saved = parseSave(rawMain);
  if (rawMain && !saved) { // 主存檔讀不懂：保留原文，改用自動備份
    ls.set(`${KEY}-broken-${Date.now()}`, rawMain);
    saved = parseSave(ls.get(BACKUP_KEY));
  }
  let data = normalize(saved || {});

  // 每天自動備份一次（只會用「進度更多」的資料蓋掉舊備份，避免把好的備份蓋掉）
  function backup(force = false) {
    const old = parseSave(ls.get(BACKUP_KEY));
    if (!force && ls.get(BACKUP_KEY + '-day') === dayKey()) return;
    if (!force && old && (old.xp || 0) > data.xp && (old.total || 0) > data.total) return;
    if (data.xp > 0 || data.total > 0) {
      ls.set(BACKUP_KEY, JSON.stringify(data));
      ls.set(BACKUP_KEY + '-day', dayKey());
      const st = ls.get('cj-settings');
      if (parseSave(st)) ls.set('cj-settings-backup', st);
    }
  }
  backup();

  let saveTimer = 0, warnedFull = false, importing = false;
  // 寫入前先讀一次目前存的資料：存檔裡有、但這個分頁不認得的欄位（例如別的分頁用新版程式加的）一律保留，絕不刪掉
  const saveNow = () => {
    clearTimeout(saveTimer); saveTimer = 0;
    if (importing) return; // 正在匯入備份：不要把舊資料寫回去
    const stored = parseSave(ls.get(KEY));
    if (stored) for (const k of Object.keys(stored)) if (!(k in data)) data[k] = stored[k];
    if (!ls.set(KEY, JSON.stringify(data)) && !warnedFull) {
      warnedFull = true;
      alert('瀏覽器的儲存空間不足，練習紀錄可能沒有存到。請到「個人中心」按「匯出備份」把紀錄存下來。');
    }
  };
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); };
  // 關閉、重新整理、切到別的 App（手機）時立刻存檔
  window.addEventListener('beforeunload', saveNow);
  window.addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveNow(); });
  // 同時開好幾個分頁：別的分頁存檔時，這個分頁改用最新的資料，避免舊分頁把新資料蓋掉
  window.addEventListener('storage', e => {
    if (e.key !== KEY || !e.newValue) return;
    const fresh = parseSave(e.newValue);
    if (!fresh) return;
    clearTimeout(saveTimer); saveTimer = 0;
    data = normalize(fresh);
    renderChip(); renderGoal();
    $('xpChipCoins').textContent = data.coins.toLocaleString();
    if (panelOpen()) renderPanel();
  });
  function today() {
    const k = dayKey();
    if (!data.days[k]) {
      data.days[k] = { chars: 0, total: 0, sec: 0 };
      const keys = Object.keys(data.days).sort();
      while (keys.length > 120) delete data.days[keys.shift()];
    }
    return data.days[k];
  }
  function fmtTime(sec) {
    sec = Math.round(sec);
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return `${h} 小時 ${m} 分`;
    if (m) return `${m} 分 ${s} 秒`;
    return `${s} 秒`;
  }
  function streakDays() {
    let n = 0;
    const d = new Date();
    if (!(data.days[dayKey(d)] || {}).total) d.setDate(d.getDate() - 1); // 今天還沒練也不算斷
    while ((data.days[dayKey(d)] || {}).total) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  const levelOf = xp => { xp %= CYCLE; let L = 1; while (L < MAX_LV && xp >= NEED[L + 1]) L++; return L; };
  const cycleOf = xp => Math.floor(xp / CYCLE) + 1;
  const absLevel = xp => (cycleOf(xp) - 1) * MAX_LV + levelOf(xp); // 跨輪的總等級
  function progress(xp) {
    const local = xp % CYCLE, L = levelOf(xp), cycle = cycleOf(xp);
    const next = L >= MAX_LV ? CYCLE : NEED[L + 1];
    const cur = local - NEED[L], need = next - NEED[L];
    // L = 本輪造型階段（1–20，用來畫圖）；abs = 實際等級（20 之後繼續 21、22…）
    return { L, abs: (cycle - 1) * MAX_LV + L, cycle, cur, need, pct: cur / need, tier: tierOf(cycle) };
  }
  const starText = c => (c <= 1 ? '' : c <= 6 ? '★'.repeat(c - 1) : `★×${c - 1}`);
  const setTier = (el, tier) => {
    el.classList.remove('tier-on', 'tier-rainbow');
    el.style.removeProperty('--tier');
    if (!tier.color) return;
    el.classList.add('tier-on');
    if (tier.color === 'rainbow') el.classList.add('tier-rainbow');
    else el.style.setProperty('--tier', tier.color);
  };
  const theme = () => THEMES[data.theme];

  /* ---------- 介面 ---------- */
  const $ = id => document.getElementById(id);
  let shownLevel = absLevel(data.xp);

  function renderChip() {
    const p = progress(data.xp), th = theme();
    $('xpChipTree').innerHTML = th.draw(p.L, 40, true);
    $('xpChipLv').textContent = (p.cycle > 1 ? starText(p.cycle) + ' ' : '') + 'Lv.' + p.abs;
    setTier($('xpChipTree'), p.tier);
    setTier(document.body, p.tier);
    $('xpChipName').textContent = th.levels[p.L][0];
    $('xpChipBar').style.width = (p.pct * 100).toFixed(1) + '%';
    $('xpChipCoins').textContent = data.coins.toLocaleString();
    $('xpChip').title = `第 ${p.cycle} 輪 · 經驗 ${p.cur} / ${p.need}`;
    renderGoal();
  }

  function renderGoal() {
    const td = data.days[dayKey()] || { chars: 0 };
    const pctG = Math.min(1, td.chars / data.goal);
    $('goalNum').textContent = `${Math.min(td.chars, data.goal)} / ${data.goal}`;
    $('goalRing').style.setProperty('--p', (pctG * 100).toFixed(1));
    $('goalRing').classList.toggle('done', pctG >= 1);
    $('goalPill').title = pctG >= 1 ? '今天的目標已經達成了！' : `今日目標：再打對 ${data.goal - td.chars} 個字`;
  }

  // 弱字：錯誤率越高、平均打字時間越長，分數越高
  function weakList(n) {
    return Object.entries(data.charStats)
      .filter(([, s]) => s[0] >= 1 && (s[1] > 0 || s[2] / s[0] > 2500))
      .map(([ch, s]) => ({ ch, att: s[0], err: s[1], avg: s[2] / s[0], score: ((s[1] + 0.5) / (s[0] + 1)) * (1 + s[2] / s[0] / 2500) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, n);
  }

  function renderPanel() {
    renderReport();
    const p = progress(data.xp), th = theme();
    $('treeBig').innerHTML = th.draw(p.L, 320);
    setTier($('treeBig'), p.tier);
    $('treeLv').textContent = p.abs;
    $('treeStage').textContent = p.cycle > 1 ? `第 ${p.cycle} 輪造型 ${p.L} / 20` : `造型 ${p.L} / 20`;
    $('treeCycle').innerHTML = p.cycle > 1
      ? `<span class="cycle-badge" style="${p.tier.color === 'rainbow' ? '' : `--tier:${p.tier.color}`}" data-rainbow="${p.tier.color === 'rainbow'}">第 ${p.cycle} 輪 · ${p.tier.name}階 ${starText(p.cycle)}</span>`
      : '';
    $('treeName').textContent = th.levels[p.L][0];
    $('treeDesc').textContent = th.levels[p.L][1];
    $('treeBar').style.width = (p.pct * 100).toFixed(1) + '%';
    $('meCoins').textContent = data.coins.toLocaleString();
    if (p.L >= MAX_LV) {
      const left = p.need - p.cur;
      $('treeNums').textContent = `${p.cur} / ${p.need} 經驗　·　再 ${left} 點（約 ${Math.ceil(left / 3.4)} 個字）升到 Lv.${p.abs + 1}，換上第 ${p.cycle + 1} 輪的新造型「${th.levels[1][0]}」！`;
    } else {
      const left = p.need - p.cur;
      $('treeNums').textContent = `${p.cur} / ${p.need} 經驗　·　還差 ${left} 點（約 ${Math.ceil(left / 3.4)} 個字）升到 Lv.${p.abs + 1}「${th.levels[p.L + 1][0]}」`;
    }

    // 個人紀錄
    const td = data.days[dayKey()] || { chars: 0, total: 0, sec: 0 };
    const acc = (ok, all) => (all ? ((ok / all) * 100).toFixed(1) + '%' : '—');
    $('meTotal').textContent = data.total.toLocaleString();
    $('meCorrect').textContent = data.chars.toLocaleString();
    $('meAcc').textContent = acc(data.chars, data.total);
    $('meTime').textContent = fmtTime(data.sec);
    $('meXp').textContent = data.xp.toLocaleString();
    $('meBest').textContent = data.best ? data.best + ' 字/分' : '—';
    $('meToday').textContent = `${td.total.toLocaleString()} 字 · 正確率 ${acc(td.chars, td.total)} · 練習 ${fmtTime(td.sec)}`;
    $('meStreak').textContent = streakDays() + ' 天';
    $('meDays').textContent = Object.values(data.days).filter(d => d.total).length + ' 天';

    // 最近 14 天
    const days = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const maxT = Math.max(1, ...days.map(d => (data.days[dayKey(d)] || {}).total || 0));
    $('meChart').innerHTML = days.map(d => {
      const r = data.days[dayKey(d)] || { total: 0, chars: 0, sec: 0 };
      return `<div class="bar-col" title="${dayKey(d)}：${r.total} 字，正確率 ${acc(r.chars, r.total)}，練習 ${fmtTime(r.sec)}">
        <div class="bar-val">${r.total || ''}</div>
        <div class="bar" style="height:${((r.total / maxT) * 100).toFixed(1)}%"></div>
        <div class="bar-day">${d.getMonth() + 1}/${d.getDate()}</div></div>`;
    }).join('');

    // 測驗紀錄
    $('meTests').innerHTML = data.tests.length ? `<table>
      <thead><tr><th>時間</th><th>限時</th><th>速度</th><th>正確率</th><th>字數</th></tr></thead>
      <tbody>${data.tests.slice(0, 15).map(r => `<tr><td>${r.date}</td><td>${r.min} 分鐘</td><td><b>${r.speed}</b> 字/分</td><td>${r.acc}%</td><td>${r.ok} / ${r.ok + r.bad}</td></tr>`).join('')}</tbody>
    </table>` : '<p class="empty">還沒有測驗紀錄，去「文章測驗」試試看吧！</p>';

    renderShop(p);

    // 最需要加強的字
    const weak = weakList(16);
    $('meWeak').innerHTML = weak.length
      ? weak.map(w => `<button class="weak-item" data-weak="${w.ch}" title="練習 ${w.att} 次，錯 ${w.err} 次，平均 ${(w.avg / 1000).toFixed(1)} 秒">
          <b>${w.ch}</b><span>錯 ${Math.round((w.err / w.att) * 100)}%</span><span>${(w.avg / 1000).toFixed(1)} 秒</span></button>`).join('')
      : '<p class="empty">多練習一些字之後，這裡會列出你最常打錯、打最慢的字。</p>';
    $('weakDrill').disabled = weak.length < 3;

    // 收藏櫃
    $('trophies').innerHTML = data.trophies.length
      ? data.trophies.map((t, i) => {
          const tt = THEMES[t.theme] || THEMES.tree, tier = tierOf(i + 1);
          return `<div class="trophy" style="${tier.color && tier.color !== 'rainbow' ? `--tier:${tier.color}` : ''}">
            ${tt.draw(MAX_LV, 90, true)}<b>第 ${i + 1} 輪</b><small>${tt.levels[MAX_LV][0]}${t.date ? ' · ' + t.date : ''}</small></div>`;
        }).join('')
      : `<p class="empty">升滿 20 級（Lv.20 → Lv.21）時，會把傳說等級的造型收藏到這裡！</p>`;

    // 成長之路（目前主題）
    $('roadTitle').textContent = `成長之路 · ${th.icon} ${th.name}${p.cycle > 1 ? ` · 第 ${p.cycle} 輪` : ''}`;
    $('treeRoad').innerHTML = th.levels.slice(1).map((lv, i) => {
      const L = i + 1, info = stageInfo(L, p);
      return `<div class="road-item${info.locked ? ' locked' : ' unlocked'}${L === p.L ? ' current' : ''}"${info.locked ? '' : ` data-stage="${L}" role="button" tabindex="0" title="點一下看大圖"`}>
        ${th.draw(L, 84)}
        <b>Lv.${info.abs}</b><span>${info.locked ? '？？？' : lv[0]}</span>
        <small>${info.xp.toLocaleString()} 經驗</small>
      </div>`;
    }).join('');
  }

  // 造型階段 L 的狀態：第 2 輪以後，20 個造型都已經在前一輪解鎖過
  function stageInfo(L, p) {
    const thisRound = L <= p.L;
    const locked = !thisRound && p.cycle === 1;
    const round = thisRound ? p.cycle : p.cycle - 1; // 顯示最近一次解鎖這個造型的那一輪
    const show = locked ? p.cycle : round;
    return { locked, round, abs: (show - 1) * MAX_LV + L, xp: (show - 1) * CYCLE + NEED[L] };
  }

  /* ---------- 成長之路：點已解鎖的造型看大圖 ---------- */
  let viewStage = 0;
  function unlockedStages() {
    const p = progress(data.xp);
    return Array.from({ length: MAX_LV }, (_, i) => i + 1).filter(L => !stageInfo(L, p).locked);
  }
  let viewTheme = '';
  // 查看某個主題的造型（任何主題都能看，但只能看到目前最高等級）
  function openStage(L, themeId = viewTheme || data.theme) {
    const p = progress(data.xp), th = THEMES[themeId], info = stageInfo(L, p);
    if (info.locked) return;
    viewStage = L;
    viewTheme = themeId;
    const list = unlockedStages(), idx = list.indexOf(L);
    $('stageBody').innerHTML = `
      <div class="stage-pic">${th.draw(L, 300)}</div>
      <div class="stage-lv">Lv.${info.abs}　·　造型 ${L} / 20${p.cycle > 1 ? `　·　第 ${info.round} 輪解鎖` : ''}${L === p.L ? '　·　<b>目前等級</b>' : ''}</div>
      <h3>${th.icon} ${th.levels[L][0]}</h3>${themeId !== data.theme ? `<div class="stage-theme">「${th.name}」主題${data.owned.includes(themeId) ? '' : '（尚未購買）'}</div>` : ''}
      <p>${th.levels[L][1]}</p>
      <small>需要累積 ${info.xp.toLocaleString()} 經驗</small>`;
    $('stagePrev').disabled = idx <= 0;
    $('stageNext').disabled = idx >= list.length - 1;
    $('stageView').hidden = false;
  }
  function stepStage(d) {
    const list = unlockedStages(), idx = list.indexOf(viewStage) + d;
    if (idx >= 0 && idx < list.length) openStage(list[idx]);
  }
  const closeStage = () => { $('stageView').hidden = true; viewTheme = ''; };
  $('treeRoad').addEventListener('click', e => {
    const it = e.target.closest('[data-stage]');
    if (it) openStage(+it.dataset.stage, data.theme);
  });
  $('treeRoad').addEventListener('keydown', e => {
    const it = e.target.closest('[data-stage]');
    if (it && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openStage(+it.dataset.stage, data.theme); }
  });
  $('stagePrev').addEventListener('click', () => stepStage(-1));
  $('stageNext').addEventListener('click', () => stepStage(1));
  $('stageClose').addEventListener('click', closeStage);
  $('stageView').addEventListener('click', e => { if (e.target.id === 'stageView') closeStage(); });
  document.addEventListener('keydown', e => {
    if ($('stageView').hidden) return;
    if (e.key === 'Escape') closeStage();
    else if (e.key === 'ArrowLeft') stepStage(-1);
    else if (e.key === 'ArrowRight') stepStage(1);
  });

  function renderShop({ L, abs }) {
    $('shop').innerHTML = Object.entries(THEMES).sort((a, b) => a[1].price - b[1].price).map(([id, th]) => {
      const owned = data.owned.includes(id), active = data.theme === id;
      let btn;
      if (active) btn = '<button class="btn" disabled>使用中</button>';
      else if (owned) btn = `<button class="btn primary" data-act="use" data-id="${id}">使用</button>`;
      else if (data.coins >= th.price) btn = `<button class="btn primary" data-act="buy" data-id="${id}">🪙 ${th.price.toLocaleString()} 購買</button>`;
      else btn = `<button class="btn" disabled title="還差 ${(th.price - data.coins).toLocaleString()} 金幣">🪙 ${th.price.toLocaleString()}</button>`;
      const lack = !owned && data.coins < th.price ? `<small class="shop-lack">還差 ${(th.price - data.coins).toLocaleString()} 金幣</small>` : '';
      return `<div class="shop-item${active ? ' active' : ''}">
        <div class="shop-pics">
          <div class="shop-now">${th.draw(L, 130, true)}<small>你現在 Lv.${abs}：${th.levels[L][0]}</small></div>
          <div class="shop-max">${th.draw(MAX_LV, 70, true)}<small>Lv.20</small></div>
        </div>
        <h4>${th.icon} ${th.name}${owned ? ' <span class="owned">已擁有</span>' : ''}</h4>
        <p>${th.desc}</p>
        ${lack}<div class="shop-btns">${btn}<button class="btn" data-act="view" data-id="${id}">👀 檢視</button></div>
      </div>`;
    }).join('');
  }

  function floatText(text) {
    const f = document.createElement('span');
    f.className = 'xp-float';
    f.textContent = text;
    $('xpChip').appendChild(f);
    setTimeout(() => f.remove(), 900);
  }

  function toast(html) {
    const t = $('lvToast');
    t.innerHTML = html;
    t.hidden = false;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { t.hidden = true; }, 3800);
  }

  function levelUp(L, abs) {
    const th = theme(), bonus = LEVEL_BONUS(abs);
    data.coins += bonus;
    toast(`${th.draw(L, 72, true)}<div><small>升級！獎勵 🪙 +${bonus}</small><b>Lv.${abs} ${th.levels[L][0]}</b><span>${th.levels[L][1]}</span></div>`);
    $('xpChip').classList.remove('bump'); void $('xpChip').offsetWidth; $('xpChip').classList.add('bump');
  }

  function newCycle(cycle, abs) {
    const th = theme(), d = new Date();
    data.trophies.push({ theme: data.theme, date: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}` });
    const bonus = REBIRTH_BONUS + LEVEL_BONUS(abs);
    data.coins += bonus;
    const tier = tierOf(cycle);
    saveNow();
    toast(`${th.draw(1, 72, true)}<div><small>升級！進入第 ${cycle} 輪 ${starText(cycle)}　獎勵 🪙 +${bonus}</small><b>Lv.${abs} 新的${th.levels[1][0]}</b><span>「${th.levels[MAX_LV][0]}」已放進收藏櫃，${tier.name}階的新造型從頭開始！</span></div>`);
    $('xpChip').classList.remove('bump'); void $('xpChip').offsetWidth; $('xpChip').classList.add('bump');
  }

  const panelOpen = () => $('tab-me').classList.contains('active');
  let lastKey = 0;

  // 加經驗值（金幣、升級動畫一起處理）
  function addXp(xp) {
    const coinGain = Math.floor((data.xp + xp) / XP_PER_COIN) - Math.floor(data.xp / XP_PER_COIN); // 餘數會累積到下一個字
    data.xp += xp;
    data.coins += coinGain;
    floatText(`+${xp} 經驗${coinGain ? `  🪙+${coinGain}` : ''}`);
    const before = cycleOf(data.xp - xp);
    const abs = absLevel(data.xp);
    if (cycleOf(data.xp) > before) { shownLevel = abs; newCycle(cycleOf(data.xp), abs); }
    else if (abs > shownLevel) { shownLevel = abs; levelUp(levelOf(data.xp), abs); }
    renderChip();
  }

  window.XP = {
    // 打完一個字時呼叫：ok = 是否打對，xp = 獲得的經驗（字碼長度，0 表示這個字不給獎勵）
    record(ok, xp) {
      const d = today();
      data.total++; d.total++;
      if (ok) { data.chars++; d.chars++; }
      if (!d.goalDone && d.chars >= data.goal) {
        d.goalDone = true;
        data.coins += GOAL_BONUS;
        toast(`<div class="goal-ring done" style="--p:100;width:64px;height:64px"></div><div><small>達成今日目標！獎勵 🪙 +${GOAL_BONUS}</small><b>今天打對 ${d.chars} 個字</b><span>明天也要繼續保持喔！</span></div>`);
      }
      if (xp) addXp(xp);
      renderGoal();
      $('xpChipCoins').textContent = data.coins.toLocaleString();
      save();
      if (panelOpen()) renderPanel();
    },
    // 其他練習（如拆字練習）的經驗：不算進打字字數和正確率
    bonus(xp) {
      addXp(xp);
      $('xpChipCoins').textContent = data.coins.toLocaleString();
      save();
      if (panelOpen()) renderPanel();
    },
    // 每個字的練習紀錄（給弱字分析用）
    charStat(ch, ok, ms) {
      const s = data.charStats[ch] || (data.charStats[ch] = [0, 0, 0]);
      s[0]++;
      if (!ok) s[1]++;
      s[2] += Math.min(Math.max(ms, 0), 10000); // 超過 10 秒視為分心，只算 10 秒
      save();
    },
    weakChars: n => weakList(n).map(w => w.ch),
    // 分享圖用：目前的等級與成長造型
    badge() { const p = progress(data.xp), th = theme(); return { abs: p.abs, name: th.levels[p.L][0], theme: th.name, svg: th.draw(p.L, 300, true), chars: data.chars }; },
    // 拆字錯字筆記本：拆錯自動加入；在筆記本裡連續答對 3 次就算熟練，自動移出
    bookMiss(ch) { const e = data.splitBook[ch] || (data.splitBook[ch] = [0, 0, 0]); e[0]++; e[1] = 0; e[2] = Date.now(); saveNow(); },
    bookHit(ch) {
      const e = data.splitBook[ch];
      if (!e) return false;
      e[1]++;
      if (e[1] >= 3) { delete data.splitBook[ch]; saveNow(); return true; }
      saveNow(); return false;
    },
    courseDone(day, done) { if (done) data.course[day] = Date.now(); else delete data.course[day]; saveNow(); },
    courseState: () => ({ ...data.course }),
    bookAdd(ch) { if (!data.splitBook[ch]) { data.splitBook[ch] = [0, 0, Date.now()]; saveNow(); } },
    bookRemove(ch) { delete data.splitBook[ch]; saveNow(); },
    bookHas: ch => !!data.splitBook[ch],
    bookList: () => Object.entries(data.splitBook).map(([ch, [miss, streak, ts]]) => ({ ch, miss, streak, ts })).sort((a, b) => b.ts - a.ts),
    getGoal: () => data.goal,
    setGoal(v) { data.goal = v; saveNow(); renderGoal(); },
    // 每次按鍵呼叫：累計練習時間（停超過 20 秒視為休息，不計入）
    activity() {
      const now = performance.now();
      const gap = (now - lastKey) / 1000;
      lastKey = now;
      if (gap > 0 && gap < 20) { data.sec += gap; today().sec += gap; save(); }
    },
    // 文章測驗結束時呼叫，回傳是否破紀錄
    testDone(r) {
      const d = new Date();
      data.tests.unshift({ date: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`, ts: d.getTime(), ...r });
      data.tests = data.tests.slice(0, 1000); // 保留所有測驗紀錄（最多 1000 筆）
      const isBest = r.speed > data.best && r.ok > 0;
      if (isBest) data.best = r.speed;
      saveNow();
      return isBest;
    },
    renderPanel,
    renderHistory,
  };

  /* ---------- 測驗成績紀錄（顯示在文章測驗分頁） ---------- */
  let histFilter = 'all';
  /* ---------- 練習報表：7 天／30 天趨勢、字碼長度分析 ---------- */
  let reportRange = 7;
  function renderReport() {
    const box = $('meReport');
    if (!box) return;
    const days = [];
    for (let i = reportRange - 1; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = dayKey(d), v = data.days[k] || {};
      days.push({ k, label: `${d.getMonth() + 1}/${d.getDate()}`, chars: v.chars || 0, total: v.total || 0, sec: v.sec || 0 });
    }
    const sumChars = days.reduce((a, d) => a + d.chars, 0), sumTotal = days.reduce((a, d) => a + d.total, 0), sumSec = days.reduce((a, d) => a + d.sec, 0);
    const active = days.filter(d => d.total > 0).length;
    const W = Math.max(280, (box.clientWidth || 860) - 36), H = 150, pl = 38, pr = 10, pt = 10, pb = 24;
    const every = reportRange > 10 ? 5 : 1;
    const xAt = i => pl + (i + 0.5) * (W - pl - pr) / days.length;
    const axisX = days.map((d, i) => (i % every === 0 || i === days.length - 1) ? `<text class="chart-axis" x="${xAt(i).toFixed(1)}" y="${H - 6}" text-anchor="middle">${d.label}</text>` : '').join('');
    // 每日打對字數（長條）
    const maxC = Math.max(10, ...days.map(d => d.chars));
    const stepC = [5, 10, 20, 50, 100, 200, 500, 1000].find(v => maxC / v <= 4) || 1000, yMaxC = Math.ceil(maxC / stepC) * stepC;
    const yC = v => pt + (1 - v / yMaxC) * (H - pt - pb);
    let gC = '';
    for (let v = 0; v <= yMaxC; v += stepC) gC += `<line class="chart-grid" x1="${pl}" x2="${W - pr}" y1="${yC(v).toFixed(1)}" y2="${yC(v).toFixed(1)}"/><text class="chart-axis" x="${pl - 6}" y="${(yC(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`;
    const bw = Math.max(3, Math.min(26, (W - pl - pr) / days.length - 4));
    const bars = days.map((d, i) => d.chars ? `<rect class="rep-bar" x="${(xAt(i) - bw / 2).toFixed(1)}" y="${yC(d.chars).toFixed(1)}" width="${bw.toFixed(1)}" height="${(yC(0) - yC(d.chars)).toFixed(1)}" rx="3"><title>${d.label}：打對 ${d.chars} 字，練習 ${Math.round(d.sec / 60)} 分鐘</title></rect>` : '').join('');
    // 每日正確率（折線，只畫有練習的日子）
    const yA = v => pt + (1 - v / 100) * (H - pt - pb);
    let gA = '';
    for (const v of [0, 50, 100]) gA += `<line class="chart-grid" x1="${pl}" x2="${W - pr}" y1="${yA(v).toFixed(1)}" y2="${yA(v).toFixed(1)}"/><text class="chart-axis" x="${pl - 6}" y="${(yA(v) + 4).toFixed(1)}" text-anchor="end">${v}%</text>`;
    const accPts = days.map((d, i) => d.total ? [xAt(i), yA(d.chars / d.total * 100), d] : null).filter(Boolean);
    const accLine = accPts.length > 1 ? `<path class="chart-line" d="M${accPts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}"/>` : '';
    const accDots = accPts.map(([x, y, d]) => `<circle class="chart-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"><title>${d.label}：正確率 ${(d.chars / d.total * 100).toFixed(1)}%（${d.chars}/${d.total}）</title></circle>`).join('');
    // 字碼長度分析（依目前碼表）
    const lenOf = window.codeLenOf || (() => 0);
    const byLen = {};
    for (const [ch, [att, err, ms]] of Object.entries(data.charStats)) {
      const L = lenOf(ch); if (!L) continue;
      const b = byLen[L] || (byLen[L] = { att: 0, err: 0, ms: 0, n: 0 });
      b.att += att; b.err += err; b.ms += ms; b.n++;
    }
    const lens = [1, 2, 3, 4, 5].filter(L => byLen[L] && byLen[L].att >= 5);
    const worst = lens.length ? lens.reduce((a, L) => (byLen[L].err / byLen[L].att > byLen[a].err / byLen[a].att ? L : a), lens[0]) : 0;
    const NAME = ['', '一碼字', '二碼字', '三碼字', '四碼字', '五碼字'];
    const maxErr = Math.max(0.01, ...lens.map(L => byLen[L].err / byLen[L].att));
    const lenRows = lens.map(L => {
      const b = byLen[L], r = b.err / b.att;
      return `<div class="rep-len${L === worst ? ' worst' : ''}"><span class="rl-name">${NAME[L]}</span>
        <span class="rl-track"><i style="width:${(r / maxErr * 100).toFixed(1)}%"></i></span>
        <span class="rl-val">錯誤率 <b>${(r * 100).toFixed(1)}%</b></span><span class="rl-sub">${b.att} 次・平均 ${(b.ms / b.att / 1000).toFixed(1)} 秒</span></div>`;
    }).join('');
    const seg = [7, 30].map(v => `<button data-rr="${v}" class="${reportRange === v ? 'on' : ''}">${v} 天</button>`).join('');
    box.innerHTML = `<div class="history-head"><h3>練習報表</h3><div class="seg">${seg}</div></div>
      <div class="history-sum">
        <div><b>${sumChars.toLocaleString()}</b><small>打對的字</small></div>
        <div><b>${sumTotal ? (sumChars / sumTotal * 100).toFixed(1) + '%' : '—'}</b><small>平均正確率</small></div>
        <div><b>${Math.round(sumSec / 60)}</b><small>練習分鐘</small></div>
        <div><b>${active} / ${reportRange}</b><small>有練習的天數</small></div>
      </div>
      <p class="chart-title">每天打對的字數</p>
      <div class="chart-box"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="每天打對的字數">${gC}${bars}${axisX}</svg></div>
      <p class="chart-title">每天的正確率</p>
      <div class="chart-box"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="每天的正確率">${gA}${accLine}${accDots}${axisX}</svg></div>
      <p class="chart-title">字碼長度分析（全部紀錄）</p>
      ${lens.length ? `<div class="rep-lens">${lenRows}</div>${worst ? `<p class="rep-tip">💡 你在<b>${NAME[worst]}</b>的錯誤率最高，可以多練「常用 850 字」或「弱字」裡的${NAME[worst]}。</p>` : ''}`
        : '<p class="empty">再多練習一些字，這裡就會分析你在幾碼字最容易打錯。</p>'}`;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-rr]'); if (b) { reportRange = +b.dataset.rr; renderReport(); } });

  function renderHistory() {
    const box = $('testHistory');
    const chrono = data.tests.slice().reverse(); // 由舊到新
    const list = histFilter === 'all' ? chrono : chrono.filter(t => String(t.min) === histFilter);
    const seg = ['all', '1', '3', '5'].map(v =>
      `<button data-hf="${v}" class="${histFilter === v ? 'on' : ''}">${v === 'all' ? '全部' : v + ' 分鐘'}</button>`).join('');
    const head = `<div class="history-head"><h3>我的測驗成績（共 ${list.length} 次）</h3><div class="seg">${seg}</div></div>`;
    if (!list.length) {
      box.innerHTML = head + `<p class="empty">${chrono.length ? '這個時間長度還沒有測驗紀錄。' : '完成第一次測驗後，這裡會畫出你的進步曲線！'}</p>`;
      return;
    }
    const avg = arr => arr.reduce((a, t) => a + t.speed, 0) / arr.length;
    const first = list[0], last = list[list.length - 1];
    const best = list.reduce((a, t) => (t.speed > a.speed ? t : a), list[0]);
    let diff, diffLabel;
    if (list.length >= 6) { diff = avg(list.slice(-5)) - avg(list.slice(0, 5)); diffLabel = '近 5 次平均 vs 最初 5 次'; }
    else { diff = last.speed - first.speed; diffLabel = '最近一次 vs 第一次'; }
    const sign = v => (v > 0 ? '+' : '') + (Math.round(v * 10) / 10);
    const pct = first.speed ? ` (${sign((diff / (list.length >= 6 ? avg(list.slice(0, 5)) : first.speed)) * 100)}%)` : '';
    const sum = `<div class="history-sum">
      <div><b>${first.speed}</b><small>第一次（字/分）</small></div>
      <div><b>${last.speed}</b><small>最近一次（字/分）</small></div>
      <div><b>${best.speed}</b><small>最佳紀錄（字/分）</small></div>
      <div><b class="${diff > 0 ? 'up' : diff < 0 ? 'down' : ''}">${sign(diff)}${pct}</b><small>進步幅度：${diffLabel}</small></div>
    </div>`;

    // 速度折線圖
    const W = Math.max(300, (box.clientWidth || 900) - 40), H = 210, pl = 40, pr = 14, pt = 14, pb = 26;
    const max = Math.max(10, ...list.map(t => t.speed));
    const step = [5, 10, 20, 25, 50, 100].find(v => max * 1.15 / v <= 5) || 100;
    const yMax = Math.ceil((max * 1.15) / step) * step;
    const n = list.length;
    const x = i => (n === 1 ? pl + (W - pl - pr) / 2 : pl + (i / (n - 1)) * (W - pl - pr));
    const y = v => pt + (1 - v / yMax) * (H - pt - pb);
    let g = '';
    for (let v = 0; v <= yMax; v += step) g += `<line class="chart-grid" x1="${pl}" x2="${W - pr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="chart-axis" x="${pl - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`;
    const every = Math.ceil(n / 8);
    list.forEach((t, i) => { if (i % every === 0 || i === n - 1) g += `<text class="chart-axis" x="${x(i).toFixed(1)}" y="${H - 6}" text-anchor="middle">第${i + 1}次</text>`; });
    const pts = list.map((t, i) => [x(i), y(t.speed)]);
    const line = n > 1 ? `<path class="chart-line" d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}"/>` : '';
    const dots = pts.map((p, i) => `<circle class="chart-dot${list[i] === best ? ' best' : ''}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${n > 60 ? 3 : 4.5}"/>`).join('');
    const chart = `<p class="chart-title">打字速度（字/分），金色點是最佳紀錄</p>
      <div class="chart-box" id="histChart"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}${line}
        <line class="chart-cross" id="histCross" y1="${pt}" y2="${H - pb}" x1="0" x2="0" visibility="hidden"/>${dots}
        <rect x="${pl}" y="0" width="${W - pl - pr}" height="${H}" fill="transparent" id="histHit"/></svg>
        <div class="chart-tip" id="histTip" hidden></div></div>`;

    // 完整表格（新到舊）
    const rows = list.map((t, i) => {
      const prev = list[i - 1], d = prev ? t.speed - prev.speed : null;
      return `<tr><td>第 ${i + 1} 次</td><td>${t.date}</td><td>${t.min} 分鐘</td><td><b>${t.speed}</b> 字/分${t.hint ? ' <span class="hint-tag">有提示</span>' : ''}</td>
        <td class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d === null ? '—' : sign(d)}</td><td>${t.acc}%</td><td>${t.ok} / ${t.ok + t.bad}</td></tr>`;
    }).reverse().join('');
    const table = `<div class="history-table"><table><thead><tr><th>次數</th><th>時間</th><th>限時</th><th>速度</th><th>比上次</th><th>正確率</th><th>正確/總字數</th></tr></thead><tbody>${rows}</tbody></table></div>`;

    box.innerHTML = head + sum + chart + table;

    // 滑鼠移過去顯示該次成績
    const hit = $('histHit'), tip = $('histTip'), cross = $('histCross');
    hit.addEventListener('pointermove', e => {
      const r = hit.getBoundingClientRect();
      const mx = e.clientX - r.left + pl;
      let k = 0;
      pts.forEach((p, i) => { if (Math.abs(p[0] - mx) < Math.abs(pts[k][0] - mx)) k = i; });
      const t = list[k];
      cross.setAttribute('x1', pts[k][0]); cross.setAttribute('x2', pts[k][0]); cross.setAttribute('visibility', 'visible');
      tip.innerHTML = `第 ${k + 1} 次 · ${t.date}${t.hint ? '（有提示）' : ''}<br><b>${t.speed} 字/分</b>　正確率 ${t.acc}%　${t.min} 分鐘`;
      tip.style.left = pts[k][0] + 'px';
      tip.style.top = pts[k][1] + 'px';
      tip.hidden = false;
    });
    hit.addEventListener('pointerleave', () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); });
  }
  $('testHistory').addEventListener('click', e => {
    const b = e.target.closest('[data-hf]');
    if (b) { histFilter = b.dataset.hf; renderHistory(); }
  });
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if ($('tab-test').classList.contains('active')) renderHistory(); }, 200);
  });

  // 商店：購買 / 切換主題
  $('shop').addEventListener('click', e => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const id = b.dataset.id, th = THEMES[id];
    if (b.dataset.act === 'view') { openStage(progress(data.xp).L, id); return; }
    if (b.dataset.act === 'buy') {
      if (data.coins < th.price || data.owned.includes(id)) return;
      if (!confirm(`要花 ${th.price} 金幣購買「${th.name}」主題嗎？`)) return;
      data.coins -= th.price;
      data.owned.push(id);
      toast(`${th.draw(levelOf(data.xp), 72, true)}<div><small>購買成功！</small><b>${th.icon} ${th.name}</b><span>已經換成新主題，等級會沿用。</span></div>`);
    }
    data.theme = id;
    saveNow();
    renderChip();
    renderPanel();
  });

  // 弱字：點字查字碼、一鍵練習
  $('meWeak').addEventListener('click', e => {
    const b = e.target.closest('[data-weak]');
    if (!b) return;
    document.querySelector('.tab[data-tab="search"]').click();
    $('searchInput').value = b.dataset.weak;
    $('searchBtn').click();
  });
  $('weakDrill').addEventListener('click', () => {
    document.querySelector('.tab[data-tab="drill"]').click();
    document.querySelector('#drillSet [data-set="weak"]').click();
  });
  $('goalPill').addEventListener('click', () => document.querySelector('.tab[data-tab="me"]').click());

  /* ---------- 匯出 / 匯入備份（換電腦、換瀏覽器、網址改變時可以帶著走） ---------- */
  $('exportSave').addEventListener('click', () => {
    saveNow();
    const pack = {
      app: 'cangjie-typing', version: SCHEMA, exportedAt: new Date().toISOString(),
      data, settings: parseSave(ls.get('cj-settings')) || {},
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(pack, null, 1)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `倉頡打字練習-備份-${dayKey()}.json` });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('importSave').addEventListener('click', () => $('importFile').click());
  $('importFile').addEventListener('change', async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const pack = parseSave(await file.text());
    const incoming = pack && (pack.app === 'cangjie-typing' ? pack.data : pack);
    if (!incoming || typeof incoming !== 'object' || !('xp' in incoming)) { alert('這不是倉頡打字練習的備份檔。'); return; }
    if (!confirm(`要用這個備份取代目前的紀錄嗎？\n備份內容：${Number(incoming.xp) || 0} 經驗、${Number(incoming.coins) || 0} 金幣。\n（目前的紀錄會先自動備份一份）`)) return;
    backup(true);
    ls.set(KEY, JSON.stringify(normalize(incoming)));
    if (pack.settings && typeof pack.settings === 'object') ls.set('cj-settings', JSON.stringify(pack.settings));
    window.removeEventListener('beforeunload', saveNow); // 避免重新整理時把舊資料存回去
    window.removeEventListener('pagehide', saveNow);
    importing = true;
    location.reload();
  });

  $('treeReset').addEventListener('click', () => {
    if (!confirm('確定要清除所有紀錄嗎？經驗值、等級、收藏品、金幣、已購買的主題、打字數、練習時間都會歸零，而且無法復原。')) return;
    backup(true); // 清除前先備份一份
    data = normalize({});
    ls.set(KEY, JSON.stringify(data)); // 直接覆蓋（使用者確認要清除），不做欄位合併
    shownLevel = 1;
    setTier(document.body, tierOf(1));
    saveNow(); renderChip(); renderPanel();
  });

  renderChip();
})();
