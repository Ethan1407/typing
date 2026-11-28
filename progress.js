'use strict';
/* =========================================================
 * 進度系統：經驗值、等級、金幣、主題商店、個人紀錄
 * - 每打對一個字：經驗 + 字碼長度（例如 我 hqi = 3 點）、金幣 + 1
 * - 升級獎勵：金幣 + 新等級 × 10
 * - 全部存在使用者自己的瀏覽器（localStorage），不會上傳
 * ========================================================= */
(function () {
  const THEMES = window.THEMES;
  const MAX_LV = 20;
  const NEED = []; // 第 L 級所需的累積經驗
  for (let L = 1; L <= MAX_LV; L++) NEED[L] = L === 1 ? 0 : Math.round(40 * Math.pow(L - 1, 2.2));
  const LEVEL_BONUS = L => L * 10;
  // 等級沒有上限：每 20 級為一輪，Lv.21 起換上新一輪的造型（從第一階段重新開始）
  const CYCLE = Math.round(40 * Math.pow(MAX_LV, 2.2)); // 一輪所需經驗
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
  });
  let data = blank();
  try { Object.assign(data, JSON.parse(localStorage.getItem('cj-xp')) || {}); } catch { /* 忽略 */ }
  if (!data.owned.includes('tree')) data.owned.unshift('tree');
  if (!THEMES[data.theme]) data.theme = 'tree';
  while (data.trophies.length < Math.floor(data.xp / CYCLE)) data.trophies.push({ theme: data.theme, date: '' });

  let saveTimer = 0;
  const saveNow = () => { try { localStorage.setItem('cj-xp', JSON.stringify(data)); } catch { /* 忽略 */ } };
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); };
  window.addEventListener('beforeunload', saveNow);

  const pad = n => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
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
  }

  function renderPanel() {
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
      <tbody>${data.tests.map(r => `<tr><td>${r.date}</td><td>${r.min} 分鐘</td><td><b>${r.speed}</b> 字/分</td><td>${r.acc}%</td><td>${r.ok} / ${r.ok + r.bad}</td></tr>`).join('')}</tbody>
    </table>` : '<p class="empty">還沒有測驗紀錄，去「文章測驗」試試看吧！</p>';

    renderShop(p);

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
      const L = i + 1, locked = L > p.L;
      return `<div class="road-item${locked ? ' locked' : ''}${L === p.L ? ' current' : ''}">
        ${th.draw(L, 84)}
        <b>Lv.${(p.cycle - 1) * MAX_LV + L}</b><span>${locked ? '？？？' : lv[0]}</span>
        <small>${((p.cycle - 1) * CYCLE + NEED[L]).toLocaleString()} 經驗</small>
      </div>`;
    }).join('');
  }

  function renderShop({ L, abs }) {
    $('shop').innerHTML = Object.entries(THEMES).map(([id, th]) => {
      const owned = data.owned.includes(id), active = data.theme === id;
      let btn;
      if (active) btn = '<button class="btn" disabled>使用中</button>';
      else if (owned) btn = `<button class="btn primary" data-act="use" data-id="${id}">使用這個主題</button>`;
      else if (data.coins >= th.price) btn = `<button class="btn primary" data-act="buy" data-id="${id}">🪙 ${th.price.toLocaleString()} 購買</button>`;
      else btn = `<button class="btn" disabled>🪙 ${th.price.toLocaleString()}（還差 ${(th.price - data.coins).toLocaleString()}）</button>`;
      return `<div class="shop-item${active ? ' active' : ''}">
        <div class="shop-pics">
          <div class="shop-now">${th.draw(L, 130, true)}<small>你現在 Lv.${abs}：${th.levels[L][0]}</small></div>
          <div class="shop-max">${th.draw(MAX_LV, 70, true)}<small>Lv.20</small></div>
        </div>
        <h4>${th.icon} ${th.name}${owned ? ' <span class="owned">已擁有</span>' : ''}</h4>
        <p>${th.desc}</p>
        ${btn}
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

  window.XP = {
    // 打完一個字時呼叫：ok = 是否打對，xp = 獲得的經驗（字碼長度，0 表示這個字不給獎勵）
    record(ok, xp) {
      const d = today();
      data.total++; d.total++;
      if (ok) { data.chars++; d.chars++; }
      if (xp) {
        data.xp += xp;
        data.coins += 1;
        floatText(`+${xp} 經驗  🪙+1`);
        const before = cycleOf(data.xp - xp);
        const abs = absLevel(data.xp);
        if (cycleOf(data.xp) > before) { shownLevel = abs; newCycle(cycleOf(data.xp), abs); }
        else if (abs > shownLevel) { shownLevel = abs; levelUp(levelOf(data.xp), abs); }
        renderChip();
      }
      save();
      if (panelOpen()) renderPanel();
    },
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
      data.tests.unshift({ date: `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`, ...r });
      data.tests = data.tests.slice(0, 15);
      const isBest = r.speed > data.best && r.ok > 0;
      if (isBest) data.best = r.speed;
      saveNow();
      return isBest;
    },
    renderPanel,
  };

  // 商店：購買 / 切換主題
  $('shop').addEventListener('click', e => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const id = b.dataset.id, th = THEMES[id];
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

  $('treeReset').addEventListener('click', () => {
    if (!confirm('確定要清除所有紀錄嗎？經驗值、等級、收藏品、金幣、已購買的主題、打字數、練習時間都會歸零，而且無法復原。')) return;
    data = blank();
    shownLevel = 1;
    setTier(document.body, tierOf(1));
    saveNow(); renderChip(); renderPanel();
  });

  renderChip();
})();
