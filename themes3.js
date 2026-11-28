'use strict';
/* =========================================================
 * 更多成長主題：傳說之劍、城市發展、星際探險
 * 共用 themes.js 的繪圖工具（window.THEME_KIT）
 * ========================================================= */
(function () {
  const { rng, f, shade, star, rr, effects, wrap, shadow, line2 } = window.THEME_KIT;
  const THEMES = window.THEMES;
  let uid = 0;

  /* =========================================================
   * 傳說之劍（2000 金幣）
   * ========================================================= */
  // [刃長, 刃寬, 刃色, 刃緣色, 護手樣式, 護手色, 握柄色, 光暈色, 特效, 彎刀]
  const SWORD = [null,
    null, // 1 樹枝
    [96, 16, '#c8a165', '#a47c48', 'bar', '#8b5a2b', '#6b4423', '', ''],
    [104, 14, '#d8c27a', '#b59f50', 'disc', '#5c3d2e', '#7a2e2e', '', 'bamboo'],
    [70, 26, '#8d8f94', '#6c6e73', 'none', '', '#b08d57', '', 'stone'],
    [92, 18, '#c8995a', '#9a6f36', 'bar', '#9a6f36', '#5c3d2e', '', ''],
    [108, 18, '#a7b0b9', '#7d8791', 'bar', '#5f6b75', '#3d2b1f', '', 'fuller'],
    [116, 18, '#d6dde4', '#9aa6b2', 'cross', '#8a939c', '#2b2d42', '', 'fuller'],
    [120, 12, '#e9eef2', '#9aa6b2', 'disc', '#2b2b2b', '#1d3557', '', 'katana'],
    [128, 16, '#e3e9ee', '#9aa6b2', 'cross', '#c9a227', '#6b2d2d', '', 'fuller'],
    [134, 26, '#cfd7de', '#8d99a4', 'wide', '#6c757d', '#3d2b1f', '', 'fuller'],
    [128, 18, '#bde0fe', '#4cc9f0', 'cross', '#3a0ca3', '#240046', '#4cc9f0', 'runes'],
    [128, 18, '#ffb703', '#e85d04', 'wing', '#9d0208', '#370617', '#ff7b00', 'fire'],
    [128, 18, '#e0fbfc', '#90e0ef', 'cross', '#48cae4', '#023e8a', '#90e0ef', 'ice'],
    [130, 18, '#e0c3fc', '#9d4edd', 'cross', '#5a189a', '#240046', '#c77dff', 'thunder'],
    [134, 20, '#fffdf3', '#e9c46a', 'wing', '#e9b949', '#f8f9fa', '#fff3b0', 'holy'],
    [136, 22, '#2b2d42', '#7b2cbf', 'spike', '#3c096c', '#10002b', '#9d4edd', 'dark'],
    [138, 22, '#d8f3dc', '#52b788', 'dragon', '#2d6a4f', '#081c15', '#95d5b2', 'dragon'],
    [140, 14, '#ffffff', '#80ffdb', 'disc', '#adb5bd', '#343a40', '#80ffdb', 'light'],
    [140, 20, '#1d3557', '#4cc9f0', 'wing', '#e0e1dd', '#0d1b2a', '#a2d2ff', 'stars'],
    [142, 22, '#ffe68a', '#f0b92e', 'wing', '#f0b92e', '#7a4f1e', '#ffd95a', 'gold'],
  ];
  THEMES.sword = {
    name: '傳說之劍', icon: '⚔️', price: 2000,
    desc: '從一根樹枝開始，鍛造出魔法劍、聖劍，最後是傳說黃金神劍。',
    levels: [null,
      ['樹枝', '撿到一根很直的樹枝，揮起來咻咻作響。'],
      ['木劍', '用木頭削成的練習劍。'],
      ['竹劍', '劍道練習用的竹劍。'],
      ['石刀', '敲打石頭做成的原始刀具。'],
      ['青銅劍', '古代工匠鑄造的青銅寶劍。'],
      ['鐵劍', '堅固的鐵劍，冒險者的標準裝備。'],
      ['鋼劍', '千錘百鍊的鋼劍，閃著寒光。'],
      ['武士刀', '刀身微彎，削鐵如泥。'],
      ['騎士長劍', '金色十字護手的騎士之劍。'],
      ['雙手大劍', '要用雙手才揮得動的巨劍。'],
      ['魔法劍', '劍身刻著符文，散發藍色魔力。'],
      ['火焰劍', '劍刃燃燒著熊熊烈火。'],
      ['冰霜劍', '揮動時會凝結冰晶。'],
      ['雷電劍', '劍身纏繞著紫色雷光。'],
      ['聖劍', '帶著羽翼護手的神聖之劍。'],
      ['暗黑魔劍', '蘊含黑暗力量的魔劍。'],
      ['龍之劍', '以龍鱗鍛造的寶劍，開始散發金光。'],
      ['光之劍', '劍身由純粹的光構成。'],
      ['星辰之劍', '劍身映照著整片星空。'],
      ['傳說黃金神劍', '只有倉頡大師才能拔起的傳說神劍！'],
    ],
    draw(L, size = 200, fit = false) {
      const cx = 120, G = 156; // G：護手位置
      const rnd = rng(L * 61 + 19);
      const fx = effects(L, cx, 110, rnd);
      let defs = fx.defs, s = fx.back + shadow(cx, 214, 46);
      if (L === 1) {
        s += `<path d="M110 206Q104 150 118 96Q124 70 132 40" stroke="#8b5a2b" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M116 120Q100 108 96 92" stroke="#8b5a2b" stroke-width="5" fill="none" stroke-linecap="round"/>`;
        s += `<ellipse cx="94" cy="88" rx="10" ry="5" fill="#6ab04c" transform="rotate(-40 94 88)"/><ellipse cx="136" cy="38" rx="9" ry="4.5" fill="#6ab04c" transform="rotate(-60 136 38)"/>`;
        s += fx.front;
        return wrap(L, this.levels[L][0], size, fit ? '50 20 140 200' : '0 0 240 230', defs, s);
      }
      const [len, w, blade, edge, guard, gc, grip, glow, effect] = SWORD[L];
      const tip = G - len;
      let g = '';
      // 光暈
      if (glow) g += `<path d="M${cx - w / 2} ${G}L${cx - w / 2} ${tip + w}L${cx} ${tip}L${cx + w / 2} ${tip + w}L${cx + w / 2} ${G}Z" fill="none" stroke="${glow}" stroke-width="${effect === 'light' ? 16 : 10}" stroke-linejoin="round" opacity=".35"/>`;
      // 刀身
      if (effect === 'katana') {
        g += `<path d="M${cx - w / 2} ${G}Q${cx - w / 2 - 4} ${G - len * 0.5} ${cx + 8} ${tip}Q${cx + w / 2 + 2} ${G - len * 0.5} ${cx + w / 2} ${G}Z" fill="${blade}" stroke="${edge}" stroke-width="1.5"/>`;
        g += `<path d="M${cx + w / 2 - 3} ${G - 4}Q${cx + w / 2} ${G - len * 0.5} ${cx + 7} ${tip + 6}" stroke="#adb5bd" stroke-width="1.2" fill="none" stroke-dasharray="3 2"/>`;
      } else if (effect === 'stone') {
        g += `<path d="M${cx - w / 2} ${G}L${cx - w / 2 + 3} ${G - len * 0.6}L${cx - 4} ${tip + 6}L${cx + 3} ${tip}L${cx + w / 2 - 2} ${G - len * 0.5}L${cx + w / 2} ${G}Z" fill="${blade}" stroke="${edge}" stroke-width="2"/>`;
        g += `<path d="M${cx - 6} ${G - 20}l6 -8M${cx + 2} ${G - 40}l5 -6" stroke="${edge}" stroke-width="1.5"/>`;
      } else {
        g += `<path d="M${cx - w / 2} ${G}L${cx - w / 2} ${tip + w}L${cx} ${tip}L${cx + w / 2} ${tip + w}L${cx + w / 2} ${G}Z" fill="${blade}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/>`;
        g += `<path d="M${cx} ${G}L${cx} ${tip + 4}L${cx + w / 2} ${tip + w}L${cx + w / 2} ${G}Z" fill="#fff" opacity=".18"/>`;
        if (effect === 'bamboo') for (let i = 1; i < 4; i++) g += line2(cx - w / 2, G - (len / 4) * i, cx + w / 2, G - (len / 4) * i, edge, 2);
        if (effect === 'fuller' || effect === 'runes' || effect === 'holy' || effect === 'gold') g += line2(cx, G - 6, cx, tip + w + 6, edge, 2.5);
        if (effect === 'runes') for (let i = 0; i < 4; i++) g += `<text x="${cx + 0.5}" y="${G - 18 - i * 22}" font-size="9" text-anchor="middle" fill="#3a0ca3">${'日月金木'[i]}</text>`;
        if (effect === 'stars') for (let i = 0; i < 7; i++) g += `<circle cx="${f(cx - w / 2 + 3 + rnd() * (w - 6))}" cy="${f(G - 10 - rnd() * (len - 30))}" r="${f(0.8 + rnd() * 1.2)}" fill="#fff"/>`;
        if (effect === 'dark') g += `<path d="M${cx - 2} ${G - 10}L${cx - 4} ${G - 40}L${cx} ${G - 70}L${cx + 3} ${G - 100}" stroke="#e63946" stroke-width="2" fill="none"/>`;
      }
      // 護手
      if (guard === 'bar') g += rr(cx - 22, G - 2, 44, 8, 3, gc);
      if (guard === 'disc') g += `<ellipse cx="${cx}" cy="${G + 2}" rx="18" ry="6" fill="${gc}"/>`;
      if (guard === 'cross') g += rr(cx - 32, G - 3, 64, 9, 4, gc) + `<circle cx="${cx - 32}" cy="${G + 1.5}" r="5" fill="${gc}"/><circle cx="${cx + 32}" cy="${G + 1.5}" r="5" fill="${gc}"/>`;
      if (guard === 'wide') g += rr(cx - 38, G - 4, 76, 11, 3, gc);
      if (guard === 'wing') g += `<path d="M${cx} ${G + 4}Q${cx - 26} ${G - 2} ${cx - 44} ${G - 22}Q${cx - 30} ${G + 8} ${cx} ${G + 10}Z" fill="${gc}"/><path d="M${cx} ${G + 4}Q${cx + 26} ${G - 2} ${cx + 44} ${G - 22}Q${cx + 30} ${G + 8} ${cx} ${G + 10}Z" fill="${gc}"/>`;
      if (guard === 'spike') g += `<path d="M${cx - 34} ${G - 14}L${cx - 10} ${G}L${cx} ${G + 8}L${cx + 10} ${G}L${cx + 34} ${G - 14}L${cx + 14} ${G + 8}L${cx - 14} ${G + 8}Z" fill="${gc}"/>`;
      if (guard === 'dragon') g += `<path d="M${cx - 38} ${G - 10}Q${cx - 20} ${G + 10} ${cx} ${G + 2}Q${cx + 20} ${G + 10} ${cx + 38} ${G - 10}Q${cx + 26} ${G + 14} ${cx} ${G + 12}Q${cx - 26} ${G + 14} ${cx - 38} ${G - 10}Z" fill="${gc}"/><circle cx="${cx - 34}" cy="${G - 8}" r="2" fill="#ffd60a"/><circle cx="${cx + 34}" cy="${G - 8}" r="2" fill="#ffd60a"/>`;
      if (['cross', 'wing', 'spike', 'dragon'].includes(guard) && L >= 11) g += `<circle cx="${cx}" cy="${G + 3}" r="5" fill="${L === 16 ? '#e63946' : L === 20 ? '#fff6c8' : glow || '#e63946'}" stroke="#fff" stroke-width="1"/>`;
      // 握柄與柄頭
      g += rr(cx - 5, G + 6, 10, 34, 3, grip);
      for (let i = 0; i < 4; i++) g += line2(cx - 5, G + 12 + i * 8, cx + 5, G + 8 + i * 8, shade(grip, 40), 1.5);
      g += `<circle cx="${cx}" cy="${G + 44}" r="${L >= 9 ? 7 : 5}" fill="${guard === 'none' ? grip : gc || grip}"/>`;
      // 特效
      if (effect === 'fire') for (let i = 0; i < 6; i++) { const y = G - 14 - i * 18, x = cx + (i % 2 ? 1 : -1) * (w / 2 + 2); g += `<path d="M${x} ${y}q${i % 2 ? 10 : -10} -8 ${i % 2 ? 2 : -2} -20q${i % 2 ? -2 : 2} 10 ${i % 2 ? -6 : 6} 12z" fill="#ff9f1c"/>`; }
      if (effect === 'ice') for (let i = 0; i < 5; i++) { const y = G - 20 - i * 22, x = cx + (i % 2 ? 1 : -1) * (w / 2 + 6); g += `<path d="M${x} ${y - 7}L${x + 4} ${y}L${x} ${y + 7}L${x - 4} ${y}Z" fill="#caf0f8" stroke="#48cae4"/>`; }
      if (effect === 'thunder') for (let i = 0; i < 3; i++) { const x = cx + (i - 1) * 30, y = 40 + i * 30; g += `<path d="M${x} ${y}l-6 14l6 0l-4 14l12 -18l-6 0l4 -10z" fill="#ffd60a"/>`; }
      if (effect === 'dark') for (let i = 0; i < 6; i++) g += `<circle cx="${f(cx + (rnd() - 0.5) * 70)}" cy="${f(G - rnd() * len)}" r="${f(4 + rnd() * 6)}" fill="#5a189a" opacity=".3"/>`;
      if (effect === 'holy' || effect === 'gold') g += `<ellipse cx="${cx}" cy="${tip - 14}" rx="16" ry="4" fill="none" stroke="#ffd95a" stroke-width="2.5"/>`;
      // 整把劍稍微傾斜
      s += `<g transform="rotate(-18 ${cx} ${G})">${g}</g>` + fx.front;
      return wrap(L, this.levels[L][0], size, fit ? '30 10 180 210' : '0 0 240 230', defs, s);
    },
  };

  /* =========================================================
   * 城市發展（2000 金幣）
   * ========================================================= */
  THEMES.city = {
    name: '城市發展', icon: '🏙️', price: 2000,
    desc: '從一堆營火開始，建立村莊、小鎮、大都市，最後是黃金之城。',
    levels: [null,
      ['營火', '在荒野中升起第一堆營火。'],
      ['帳篷營地', '幾頂帳篷圍著營火，有了第一批居民。'],
      ['小村莊', '蓋起茅草屋，形成小小的村落。'],
      ['農村', '開墾農田，風車慢慢轉動。'],
      ['小鎮', '有了教堂和磚造房屋的小鎮。'],
      ['市集鎮', '熱鬧的市集吸引了更多人。'],
      ['港口城鎮', '船隻來來往往，貿易興盛。'],
      ['城市', '樓房越蓋越高，街道四通八達。'],
      ['繁華城市', '商店林立，人潮絡繹不絕。'],
      ['大城市', '第一棟高樓拔地而起。'],
      ['摩天大樓群', '一棟棟摩天大樓直衝雲霄。'],
      ['大都會', '高樓林立的國際大都會。'],
      ['跨海都市', '一座大橋連接兩岸。'],
      ['不夜城', '夜晚燈火通明，城市從不休息。'],
      ['超級都市', '超高的地標大樓成為城市象徵。'],
      ['智慧綠城', '屋頂種滿植物，太陽能板閃閃發亮。'],
      ['未來城市', '透明穹頂和磁浮列車，開始散發金光。'],
      ['空中城市', '飛行車在大樓之間穿梭。'],
      ['星際都市', '天空中可以看到其他星球。'],
      ['黃金之城', '整座城市閃耀著金色光芒！'],
    ],
    draw(L, size = 200, fit = false) {
      const cx = 120, G = 196;
      const rnd = rng(L * 37 + 23);
      const fx = effects(L, cx, 110, rnd);
      const night = L === 14 || L === 18 || L === 19;
      const gold = L === 20;
      let s = '';
      if (night) s += `<rect x="0" y="0" width="240" height="${G}" fill="#14213d" rx="10"/>` + Array.from({ length: 14 }, () => `<circle cx="${f(rnd() * 240)}" cy="${f(rnd() * 90)}" r="${f(0.6 + rnd())}" fill="#fff"/>`).join('');
      s += fx.back;
      if (L === 19) s += `<circle cx="190" cy="40" r="18" fill="#f4a261"/><ellipse cx="190" cy="40" rx="30" ry="6" fill="none" stroke="#e9c46a" stroke-width="2"/>`;
      s += `<rect x="0" y="${G}" width="240" height="${230 - G}" fill="${L <= 4 ? '#8bc34a' : '#adb5bd'}" opacity=".5"/>`;
      const fire = (x, y, k = 1) => `<path d="M${x - 10 * k} ${y}l20 ${-4 * k}M${x - 10 * k} ${y - 4 * k}l20 ${4 * k}" stroke="#6b4423" stroke-width="${4 * k}" stroke-linecap="round"/><path d="M${x - 7 * k} ${y - 4 * k}Q${x - 6 * k} ${y - 18 * k} ${x} ${y - 26 * k}Q${x + 6 * k} ${y - 18 * k} ${x + 7 * k} ${y - 4 * k}Z" fill="#ff9f1c"/><path d="M${x - 3 * k} ${y - 4 * k}Q${x} ${y - 14 * k} ${x} ${y - 16 * k}Q${x + 3 * k} ${y - 10 * k} ${x + 3 * k} ${y - 4 * k}Z" fill="#ffe066"/>`;
      const tent = (x, w, c) => `<path d="M${x - w / 2} ${G}L${x} ${G - w * 0.8}L${x + w / 2} ${G}Z" fill="${c}"/><path d="M${x} ${G - w * 0.8}L${x - 4} ${G}L${x + 4} ${G}Z" fill="${shade(c, -40)}"/>`;
      const hut = (x, w, wall = '#d4a373', roof = '#bc6c25') => rr(x - w / 2, G - w * 0.6, w, w * 0.6, 1, wall) + `<path d="M${x - w / 2 - 5} ${G - w * 0.6 + 1}L${x} ${G - w * 1.05}L${x + w / 2 + 5} ${G - w * 0.6 + 1}Z" fill="${roof}"/>` + rr(x - 3, G - 10, 6, 10, 1, '#6b4423');
      // 樓房：根據等級決定數量與高度
      const building = (x, w, h, color, lit) => {
        let b = rr(x, G - h, w, h, 1, color, `stroke="${shade(color, -30)}" stroke-width="1"`);
        const cols = Math.max(1, Math.floor(w / 9)), rows = Math.max(1, Math.floor((h - 8) / 12));
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const on = lit ? rnd() > 0.3 : true;
          b += rr(x + 3 + c * ((w - 6) / cols), G - h + 5 + r * 12, (w - 6) / cols - 3, 6, 1, on ? (lit ? '#ffd166' : '#cfe8ff') : shade(color, -20));
        }
        return b;
      };
      const skyline = (n, minH, maxH, palette, lit) => {
        let t = '';
        const wTot = 220, bw = wTot / n;
        for (let i = 0; i < n; i++) {
          const h = minH + rnd() * (maxH - minH);
          t += building(10 + i * bw + 1, bw - 3, h, palette[i % palette.length], lit);
        }
        return t;
      };
      switch (true) {
        case L === 1: s += fire(120, G - 2, 1.6); break;
        case L === 2: s += tent(70, 50, '#e76f51') + tent(170, 50, '#2a9d8f') + fire(120, G - 2, 1.1); break;
        case L === 3: s += hut(60, 40) + hut(120, 48) + hut(180, 40) + fire(150, G - 2, 0.6); break;
        case L === 4:
          s += `<path d="M10 ${G}L230 ${G}L230 ${G - 14}L10 ${G - 14}Z" fill="#e9c46a" opacity=".6"/>` + hut(70, 40) + hut(120, 40);
          s += rr(168, G - 70, 14, 70, 2, '#fefae0', 'stroke="#ccc"');
          for (let i = 0; i < 4; i++) s += `<rect x="173" y="${G - 100}" width="4" height="30" fill="#8b5a2b" transform="rotate(${i * 90 + 20} 175 ${G - 70})"/>`;
          break;
        case L <= 6: {
          s += hut(40, 36, '#e9edc9', '#9b2226') + hut(84, 40, '#f4a261', '#6d4c41') + rr(110, G - 70, 30, 70, 1, '#f1faee', 'stroke="#ccc"') + `<path d="M106 ${G - 70}L125 ${G - 100}L144 ${G - 70}Z" fill="#457b9d"/>` + line2(125, G - 100, 125, G - 112, '#555', 2) + line2(120, G - 108, 130, G - 108, '#555', 2);
          s += hut(168, 40, '#e9edc9', '#9b2226') + hut(208, 34, '#f4a261', '#6d4c41');
          if (L === 6) for (let i = 0; i < 4; i++) s += `<path d="M${30 + i * 50} ${G - 2}l14 -12l14 12z" fill="${['#e63946', '#ffb703', '#2a9d8f', '#8338ec'][i]}"/>` + rr(32 + i * 50, G - 2, 24, 2, 0, '#555');
          break;
        }
        case L === 7:
          s += `<rect x="0" y="${G - 4}" width="240" height="40" fill="#4cc9f0" opacity=".7"/>` + skyline(6, 30, 60, ['#e9edc9', '#f4a261', '#e5989b'], false);
          s += `<path d="M150 ${G + 10}L200 ${G + 10}L192 ${G + 20}L158 ${G + 20}Z" fill="#8b5a2b"/>` + line2(175, G + 10, 175, G - 20, '#6b4423', 2) + `<path d="M176 ${G - 18}L176 ${G + 6}L196 ${G + 6}Z" fill="#fff"/>`;
          break;
        case L <= 9: s += skyline(L === 8 ? 7 : 9, 40, L === 8 ? 80 : 100, ['#e9ecef', '#ced4da', '#f8edeb', '#dee2e6'], false); break;
        case L <= 12: {
          s += skyline(10, 50, 110 + (L - 10) * 14, ['#adb5bd', '#90a4ae', '#cfd8dc', '#b0bec5'], false);
          s += building(100, 30, 150 + (L - 10) * 8, '#78909c', false);
          if (L === 12) s += building(150, 24, 140, '#607d8b', false);
          break;
        }
        case L === 13:
          s += `<rect x="0" y="${G - 6}" width="240" height="40" fill="#4cc9f0" opacity=".6"/>` + [0, 1, 2, 3].map(i => building(8 + i * 24, 21, 60 + rnd() * 80, ['#90a4ae', '#b0bec5'][i % 2], false)).join('');
          s += `<path d="M110 ${G - 20}Q170 ${G - 60} 230 ${G - 20}" stroke="#e63946" stroke-width="3" fill="none"/>` + line2(110, G - 20, 230, G - 20, '#e63946', 4) + line2(150, G - 56, 150, G - 6, '#e63946', 4) + line2(200, G - 56, 200, G - 6, '#e63946', 4);
          break;
        case L === 14: s += skyline(10, 50, 150, ['#22223b', '#2b2d42', '#3d405b'], true); break;
        case L === 15:
          s += skyline(10, 50, 120, ['#adb5bd', '#90a4ae', '#cfd8dc'], false);
          for (let i = 0; i < 6; i++) s += `<path d="M${104 + i * 2} ${G - i * 28}L${136 - i * 2} ${G - i * 28}L${132 - i * 2} ${G - i * 28 - 28}L${108 + i * 2} ${G - i * 28 - 28}Z" fill="#2a9d8f" stroke="#1b5e57"/>`;
          s += line2(120, G - 168, 120, G - 186, '#555', 2);
          break;
        case L === 16:
          s += skyline(8, 50, 130, ['#e9f5db', '#cfe1b9', '#b5c99a'], false);
          for (let i = 0; i < 8; i++) s += rr(12 + i * 27.5, G - 60 - (i * 37 % 70), 20, 6, 3, '#52b788');
          for (let i = 0; i < 3; i++) s += `<path d="M${30 + i * 80} ${G - 4}l18 -10l0 6l-18 10z" fill="#1d3557" stroke="#4cc9f0"/>`;
          break;
        default: { // 17–20：未來城市
          const pal = gold ? ['#f0b92e', '#ffd95a', '#e9b949'] : ['#cfe8ff', '#e0fbfc', '#bde0fe'];
          s += skyline(9, 60, 150, pal, night);
          s += `<path d="M30 ${G}A90 90 0 0 1 210 ${G}" fill="${gold ? '#fff3b0' : '#a2d2ff'}" opacity=".25" stroke="${gold ? '#f0b92e' : '#4cc9f0'}" stroke-width="2"/>`;
          if (L >= 17) s += line2(10, G - 40, 230, G - 40, gold ? '#c98d1e' : '#457b9d', 3) + rr(60, G - 50, 40, 9, 4, gold ? '#fff6c8' : '#ffffff', 'stroke="#457b9d"');
          if (L >= 18) for (let i = 0; i < 4; i++) { const x = 30 + i * 55, y = 50 + (i % 2) * 20; s += `<ellipse cx="${x}" cy="${y}" rx="11" ry="4" fill="${gold ? '#fff1b8' : '#ff4d6d'}"/><ellipse cx="${x}" cy="${y - 3}" rx="5" ry="3" fill="#bde0fe"/>`; }
        }
      }
      s += fx.front;
      return wrap(L, this.levels[L][0], size, fit ? '0 30 240 175' : '0 0 240 230', fx.defs, s);
    },
  };

  /* =========================================================
   * 星際探險（2500 金幣）
   * ========================================================= */
  THEMES.space = {
    name: '星際探險', icon: '🚀', price: 2500,
    desc: '從紙飛機、熱氣球、噴射機，一路飛向太空，駕駛傳說黃金星艦。',
    levels: [null,
      ['紙飛機', '摺一架紙飛機，射向天空。'],
      ['風箏', '迎著風，風箏越飛越高。'],
      ['竹蜻蜓', '雙手一搓，就能飛上天。'],
      ['熱氣球', '乘著熱氣球，從高處看世界。'],
      ['飛艇', '巨大的飛艇緩緩飄過城市上空。'],
      ['滑翔機', '沒有引擎，乘著上升氣流翱翔。'],
      ['雙翼機', '人類最早的飛機之一。'],
      ['螺旋槳飛機', '螺旋槳轉動，飛得更遠。'],
      ['直升機', '可以在空中停留，原地起降。'],
      ['客機', '載著數百名乘客環遊世界。'],
      ['噴射戰鬥機', '突破音障，速度驚人。'],
      ['超音速客機', '從倫敦到紐約只要三個多小時。'],
      ['火箭', '點火升空，衝出大氣層！'],
      ['太空梭', '可以重複使用的太空交通工具。'],
      ['人造衛星', '在軌道上繞著地球運轉。'],
      ['登月艇', '人類在月球上留下腳印。'],
      ['太空站', '在太空中生活和工作，開始散發金光。'],
      ['星際飛船', '飛向遙遠的星系。'],
      ['曲速星艦', '超越光速，一瞬間穿越銀河。'],
      ['傳說黃金星艦', '全宇宙最強的傳說星艦！'],
    ],
    draw(L, size = 200, fit = false) {
      const cx = 120;
      const rnd = rng(L * 29 + 31);
      const fx = effects(L, cx, 110, rnd);
      const space = L >= 13;
      let s = '';
      if (space) {
        s += `<rect x="0" y="0" width="240" height="230" rx="12" fill="#0b132b"/>`;
        for (let i = 0; i < 26; i++) s += `<circle cx="${f(rnd() * 240)}" cy="${f(rnd() * 230)}" r="${f(0.5 + rnd() * 1.2)}" fill="#fff" opacity="${f(0.5 + rnd() * 0.5)}"/>`;
      } else {
        s += `<circle cx="120" cy="115" r="100" fill="#dbeafe"/><ellipse cx="60" cy="70" rx="24" ry="9" fill="#fff"/><ellipse cx="180" cy="160" rx="28" ry="10" fill="#fff"/>`;
      }
      s += fx.back;
      const window_ = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#90e0ef" stroke="#adb5bd"/>`;
      const plane = (body, wing, tail, len, jet) => {
        let t = `<path d="M${cx - len / 2} 116Q${cx - len / 2} 104 ${cx - len / 2 + 14} 104L${cx + len / 2 - 14} 106Q${cx + len / 2 + 8} 110 ${cx + len / 2 - 6} 120L${cx - len / 2 + 8} 124Q${cx - len / 2} 124 ${cx - len / 2} 116Z" fill="${body}" stroke="${shade(body, -40)}" stroke-width="1.5"/>`;
        t += `<path d="M${cx - 12} 116L${cx - 34} 150L${cx - 20} 150L${cx + 14} 118Z" fill="${wing}"/><path d="M${cx - len / 2 + 6} 106L${cx - len / 2 - 4} 80L${cx - len / 2 + 10} 80L${cx - len / 2 + 22} 106Z" fill="${tail}"/>`;
        if (jet) t += `<path d="M${cx - len / 2} 114l-18 3l18 3z" fill="#ff9f1c"/>`;
        return t;
      };
      switch (L) {
        case 1: s += `<path d="M70 140L180 96L110 132Z" fill="#fff" stroke="#adb5bd" stroke-width="2"/><path d="M110 132L180 96L118 150Z" fill="#e9ecef" stroke="#adb5bd" stroke-width="2"/><path d="M40 160q20 -10 40 -6" stroke="#adb5bd" stroke-dasharray="4 4" fill="none"/>`; break;
        case 2: s += `<path d="M150 50L180 90L150 140L120 90Z" fill="#e63946"/><path d="M150 50L150 140M120 90L180 90" stroke="#fff" stroke-width="2"/><path d="M150 140q-10 20 0 30t-6 30" stroke="#555" fill="none" stroke-width="1.5"/>` + [0, 1, 2].map(i => `<path d="M${150 - 4} ${158 + i * 12}l8 4l-8 4z" fill="#ffb703"/>`).join('') + line2(150, 140, 60, 200, '#888', 1); break;
        case 3: s += `<ellipse cx="120" cy="90" rx="60" ry="8" fill="#f4a261" transform="rotate(-8 120 90)"/>` + line2(120, 92, 120, 170, '#bc6c25', 6) + `<ellipse cx="120" cy="92" rx="7" ry="4" fill="#bc6c25"/>`; break;
        case 4:
          s += `<path d="M120 30C80 30 70 70 82 96Q100 126 108 140L132 140Q140 126 158 96C170 70 160 30 120 30Z" fill="#e63946"/><path d="M120 30C104 30 100 70 104 96Q110 126 112 140L128 140Q130 126 136 96C140 70 136 30 120 30Z" fill="#ffb703"/>`;
          s += line2(110, 140, 112, 160, '#6b4423', 1.5) + line2(130, 140, 128, 160, '#6b4423', 1.5) + rr(108, 158, 24, 18, 3, '#a47148');
          break;
        case 5: s += `<ellipse cx="120" cy="100" rx="84" ry="30" fill="#adb5bd" stroke="#6c757d" stroke-width="2"/><path d="M40 100L24 82L24 118Z" fill="#6c757d"/>` + rr(100, 128, 40, 14, 4, '#495057') + [0, 1, 2].map(i => window_(108 + i * 12, 135, 3)).join('') + `<path d="M60 100h120" stroke="#6c757d"/>`; break;
        case 6: s += `<path d="M30 110L210 104L214 110L34 116Z" fill="#f8f9fa" stroke="#adb5bd"/><path d="M96 112Q120 98 150 108L150 120Q120 126 92 118Z" fill="#fff" stroke="#adb5bd"/><path d="M96 114L80 100L88 100L104 112Z" fill="#e63946"/>` + window_(134, 112, 4); break;
        case 7:
          s += plane('#d4a373', '#bc6c25', '#bc6c25', 120, false) + rr(cx - 24, 84, 52, 6, 2, '#bc6c25') + line2(cx - 16, 90, cx - 14, 106, '#6b4423', 2) + line2(cx + 20, 90, cx + 18, 106, '#6b4423', 2);
          s += `<ellipse cx="${cx + 62}" cy="113" rx="3" ry="18" fill="#555"/>`;
          break;
        case 8: s += plane('#f1faee', '#e63946', '#e63946', 140, false) + `<ellipse cx="${cx + 72}" cy="113" rx="3" ry="22" fill="#555" opacity=".7"/>` + window_(cx + 40, 112, 5); break;
        case 9:
          s += `<path d="M70 110Q70 90 100 90L140 92Q164 100 160 116L150 126L96 126Q70 124 70 110Z" fill="#2a9d8f" stroke="#1b5e57" stroke-width="2"/><path d="M120 94Q150 94 156 112L128 112Z" fill="#90e0ef"/>`;
          s += line2(70, 108, 30, 100, '#1b5e57', 5) + rr(24, 92, 8, 18, 2, '#1b5e57') + line2(116, 90, 116, 78, '#333', 3) + line2(50, 76, 186, 80, '#333', 3) + line2(96, 126, 92, 140, '#333', 2) + line2(140, 126, 144, 140, '#333', 2) + line2(84, 140, 156, 140, '#333', 3);
          break;
        case 10: s += plane('#ffffff', '#adb5bd', '#1d4ed8', 180, false) + Array.from({ length: 9 }, (_, i) => window_(cx - 60 + i * 13, 111, 2.6)).join('') + rr(cx - 30, 140, 16, 7, 3, '#868e96'); break;
        case 11: s += `<path d="M40 116L150 110L200 116L150 122Z" fill="#6c757d" stroke="#495057" stroke-width="1.5"/><path d="M100 114L60 150L84 150L130 118Z" fill="#495057"/><path d="M100 114L60 80L84 80L130 112Z" fill="#495057"/><path d="M150 112Q166 108 176 114L150 116Z" fill="#90e0ef"/><path d="M40 114l-22 2l22 4z" fill="#ff9f1c"/>`; break;
        case 12: s += `<path d="M30 118L170 112L222 118L170 124Z" fill="#f8f9fa" stroke="#adb5bd" stroke-width="1.5"/><path d="M80 118L56 150L150 124Z" fill="#dee2e6" stroke="#adb5bd"/><path d="M40 114L28 90L44 90L56 114Z" fill="#1d3557"/><path d="M30 116l-18 2l18 4z" fill="#ff9f1c"/>` + Array.from({ length: 8 }, (_, i) => window_(70 + i * 12, 116, 2)).join(''); break;
        case 13:
          s += `<path d="M120 26Q138 50 138 100L138 160L102 160L102 100Q102 50 120 26Z" fill="#f8f9fa" stroke="#adb5bd" stroke-width="2"/><path d="M120 26Q130 38 134 56L106 56Q110 38 120 26Z" fill="#e63946"/>` + window_(120, 84, 8);
          s += `<path d="M102 130L82 170L102 160Z" fill="#e63946"/><path d="M138 130L158 170L138 160Z" fill="#e63946"/><path d="M108 162Q120 210 132 162Z" fill="#ff9f1c"/><path d="M114 162Q120 190 126 162Z" fill="#ffe066"/>`;
          break;
        case 14:
          s += `<path d="M60 130L150 124Q190 126 200 134Q190 142 150 144L60 140Z" fill="#f8f9fa" stroke="#adb5bd" stroke-width="2"/><path d="M90 140L70 170L150 144Z" fill="#212529"/><path d="M70 128L56 96L76 96L96 126Z" fill="#dee2e6" stroke="#adb5bd"/><path d="M60 134l-26 0l26 6z" fill="#ff9f1c"/>` + window_(178, 132, 4);
          s += `<circle cx="40" cy="210" r="70" fill="#4361ee" opacity=".8"/><path d="M0 190q30 -10 60 4t50 -2" stroke="#52b788" stroke-width="10" fill="none" opacity=".7"/>`;
          break;
        case 15:
          s += `<circle cx="70" cy="190" r="70" fill="#4361ee"/><path d="M20 170q30 -10 60 4t50 -2" stroke="#52b788" stroke-width="12" fill="none"/>`;
          s += rr(130, 80, 28, 28, 3, '#e9c46a', 'stroke="#c98d1e"') + rr(80, 86, 44, 16, 2, '#1d3557', 'stroke="#4cc9f0"') + rr(164, 86, 44, 16, 2, '#1d3557', 'stroke="#4cc9f0"') + line2(124, 94, 130, 94, '#999', 2) + line2(158, 94, 164, 94, '#999', 2) + line2(144, 80, 144, 62, '#999', 2) + `<circle cx="144" cy="60" r="4" fill="#e63946"/>`;
          break;
        case 16:
          s += `<ellipse cx="120" cy="215" rx="150" ry="50" fill="#adb5bd"/><circle cx="60" cy="200" r="8" fill="#868e96"/><circle cx="190" cy="208" r="11" fill="#868e96"/>`;
          s += `<path d="M90 140L150 140L160 116L80 116Z" fill="#e9c46a" stroke="#c98d1e" stroke-width="2"/><path d="M96 116L104 86L136 86L144 116Z" fill="#dee2e6" stroke="#adb5bd" stroke-width="2"/>` + window_(120, 100, 6);
          s += line2(90, 140, 70, 176, '#adb5bd', 3) + line2(150, 140, 170, 176, '#adb5bd', 3) + rr(60, 174, 20, 4, 2, '#adb5bd') + rr(160, 174, 20, 4, 2, '#adb5bd') + line2(200, 150, 200, 120, '#999', 2) + `<path d="M200 120l18 5l-18 5z" fill="#e63946"/>`;
          break;
        case 17:
          s += rr(104, 96, 32, 36, 6, '#dee2e6', 'stroke="#adb5bd" stroke-width="2"') + rr(40, 106, 60, 16, 2, '#1d3557', 'stroke="#4cc9f0"') + rr(140, 106, 60, 16, 2, '#1d3557', 'stroke="#4cc9f0"') + rr(20, 100, 18, 28, 2, '#1d3557', 'stroke="#4cc9f0"') + rr(202, 100, 18, 28, 2, '#1d3557', 'stroke="#4cc9f0"');
          s += rr(112, 60, 16, 36, 4, '#f8f9fa', 'stroke="#adb5bd"') + rr(112, 132, 16, 36, 4, '#f8f9fa', 'stroke="#adb5bd"') + window_(120, 114, 5);
          break;
        case 18: case 19: case 20: {
          const body = L === 20 ? '#f0b92e' : L === 19 ? '#e0e1dd' : '#adb5bd', trim = L === 20 ? '#fff6c8' : L === 19 ? '#7b2ff7' : '#4361ee';
          if (L >= 19) for (let i = 0; i < 8; i++) s += line2(f(10 + rnd() * 60), f(60 + i * 14), f(70 + rnd() * 30), f(60 + i * 14), L === 20 ? '#ffd95a' : '#a2d2ff', 1.5);
          s += `<path d="M60 116L180 100Q222 110 222 116Q222 122 180 132L60 116Z" fill="${body}" stroke="${shade(body, -40)}" stroke-width="2"/><path d="M100 112L70 70L96 70L140 108Z" fill="${shade(body, -20)}"/><path d="M100 120L70 162L96 162L140 124Z" fill="${shade(body, -20)}"/>`;
          s += line2(120, 116, 210, 116, trim, 2.5) + `<path d="M182 106Q200 110 206 116L182 116Z" fill="#90e0ef"/>`;
          s += `<path d="M60 108l-30 8l30 8z" fill="${L >= 19 ? '#4cc9f0' : '#ff9f1c'}"/><path d="M60 112l-16 4l16 4z" fill="#fff"/>`;
          if (L === 20) s += `<ellipse cx="160" cy="92" rx="14" ry="3.5" fill="none" stroke="#ffd95a" stroke-width="2"/>`;
        }
      }
      s += fx.front;
      return wrap(L, this.levels[L][0], size, fit ? '10 20 220 190' : '0 0 240 230', fx.defs, s);
    },
  };
})();
