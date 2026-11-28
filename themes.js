'use strict';
/* =========================================================
 * 成長主題：每個主題有 20 個等級的造型（全部用 SVG 程式繪製）
 * 新增主題：在 THEMES 裡加一個物件 { name, icon, price, desc, levels, draw }
 * ========================================================= */
(function () {
  const THEMES = (window.THEMES = {});
  let uid = 0;

  /* ---------- 共用小工具 ---------- */
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const f = n => (+n).toFixed(1);
  function shade(hex, amt) {
    if (hex.length === 4) hex = '#' + [...hex.slice(1)].map(c => c + c).join(''); // #fff → #ffffff
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v + amt))));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  const star = (x, y, r, c) =>
    `<path d="M${f(x)} ${f(y - r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y + r)}Q${f(x)} ${f(y)} ${f(x - r)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y - r)}Z" fill="${c}"/>`;
  const rr = (x, y, w, h, r, fill, extra = '') =>
    `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}" ${extra}/>`;

  // 17 級以上的金光、星星；20 級的光芒
  function effects(L, cx, cy, rnd) {
    const id = 'fx' + uid++;
    let defs = '', back = '', front = '';
    if (L >= 17) {
      defs += `<radialGradient id="${id}"><stop offset="0" stop-color="#ffe9a0" stop-opacity="${0.35 + (L - 17) * 0.15}"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>`;
      back += `<circle cx="${cx}" cy="${cy}" r="118" fill="url(#${id})"/>`;
      for (let i = 0; i < 3 + (L - 17) * 2; i++) front += star(cx + (rnd() - 0.5) * 210, 18 + rnd() * 150, 4 + rnd() * 4, '#ffd95a');
    }
    if (L >= 20) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        back += `<line x1="${f(cx + Math.cos(a) * 72)}" y1="${f(cy + Math.sin(a) * 72)}" x2="${f(cx + Math.cos(a) * 114)}" y2="${f(cy + Math.sin(a) * 114)}" stroke="#ffd95a" stroke-width="3" stroke-linecap="round" opacity=".45"/>`;
      }
    }
    return { defs, back, front };
  }
  function wrap(L, name, size, vb, defs, body) {
    const [, , vw, vh] = vb.split(' ').map(Number);
    return `<svg viewBox="${vb}" width="${size}" height="${f(size * vh / vw)}" xmlns="http://www.w3.org/2000/svg" aria-label="Lv.${L} ${name}"><defs>${defs}</defs>${body}</svg>`;
  }
  const shadow = (cx, y, rx) => `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="7" fill="#000" opacity=".12"/>`;

  /* =========================================================
   * 1. 成長樹（免費）
   * ========================================================= */
  THEMES.tree = {
    name: '成長樹', icon: '🌳', price: 0,
    desc: '從一顆種子開始，長成閃耀金光的神木。',
    levels: [null,
      ['種子', '一顆小小的種子，靜靜躺在土裡，等待發芽。'],
      ['破土', '種子裂開了，冒出第一點綠意。'],
      ['嫩芽', '兩片嫩葉張開，努力向著陽光。'],
      ['幼苗', '莖長高了，葉子也多了幾片。'],
      ['樹苗', '已經是一棵像樣的小樹苗了。'],
      ['小樹', '長出樹幹和第一叢樹冠。'],
      ['青青小樹', '枝葉越來越濃密，綠意盎然。'],
      ['枝繁葉茂', '樹枝向四周伸展，可以遮一小片陰涼。'],
      ['春花滿枝', '第一次開花了，粉色的花點綴在枝頭。'],
      ['碩果累累', '花謝之後結出了果實。'],
      ['大樹', '樹幹粗壯，已經是一棵大樹。'],
      ['盤根大樹', '樹根深深抓住大地，風雨也吹不倒。'],
      ['古樹', '樹皮刻滿歲月的紋路。'],
      ['參天大樹', '樹冠高聳入雲，鳥兒在這裡築巢。'],
      ['百年古木', '青苔爬上樹幹，見證了百年時光。'],
      ['千年老樹', '深綠的樹冠像一片小森林。'],
      ['神木', '散發著淡淡金光，被人們視為神木。'],
      ['森林之靈', '螢光在枝葉間飛舞，整座森林都因它而生。'],
      ['世界之樹', '葉子開始泛著金色，連接天與地。'],
      ['傳說金色神木', '全身閃耀金光的傳說之樹，倉頡大師的象徵！'],
    ],
    draw(L, size = 200, fit = false) {
      const cx = 120, G = 206;
      const rnd = rng(L * 977 + 31);
      const pal = L >= 20 ? { back: '#c98d1e', front: '#f0b92e', hi: '#ffe68a', trunk: '#7a4f1e' }
        : L >= 19 ? { back: '#6f9a2e', front: '#b5c93c', hi: '#f2e27a', trunk: '#5a3a20' }
        : L >= 15 ? { back: '#2c6e34', front: '#3f8f3a', hi: '#6fb85a', trunk: L >= 17 ? '#5a3a20' : '#6e4524' }
        : L >= 9 ? { back: '#3f8f3a', front: '#5fb04a', hi: '#8fd06c', trunk: L >= 12 ? '#6e4524' : '#8b5a2b' }
        : { back: '#5aa63c', front: '#7cc451', hi: '#a5dc78', trunk: '#8b5a2b' };
      const fx = effects(L, cx, 105, rnd);
      let s = fx.back;

      s += `<ellipse cx="${cx}" cy="${G + 4}" rx="${46 + L * 3}" ry="${f(9 + L * 0.3)}" fill="#8b6b4a" opacity=".22"/>`;
      if (L >= 2) {
        for (let i = 0; i < Math.min(3 + L, 14); i++) {
          const gx = cx + (rnd() - 0.5) * (70 + L * 5), gh = 4 + rnd() * 5;
          s += `<path d="M${f(gx)} ${G + 3}l-2 -${f(gh)}M${f(gx)} ${G + 3}l2 -${f(gh * 0.8)}" stroke="#6fae45" stroke-width="1.6" stroke-linecap="round"/>`;
        }
      }
      if (L === 1) {
        s += `<path d="M${cx - 34} ${G + 2}Q${cx} ${G - 18} ${cx + 34} ${G + 2}Z" fill="#9b7653"/>`;
        s += `<ellipse cx="${cx}" cy="${G - 8}" rx="9" ry="6.5" fill="#6b4423" transform="rotate(-20 ${cx} ${G - 8})"/>`;
        s += `<path d="M${cx - 3} ${G - 12}q3 3 6 0" stroke="#c9a27a" stroke-width="1.4" fill="none"/>`;
      } else if (L <= 5) {
        const hs = [0, 0, 20, 36, 54, 74][L];
        s += `<path d="M${cx - 30} ${G + 2}Q${cx} ${G - 12} ${cx + 30} ${G + 2}Z" fill="#9b7653"/>`;
        s += `<path d="M${cx} ${G - 4}Q${cx - 5} ${G - hs / 2} ${cx} ${G - hs}" stroke="#4d8b31" stroke-width="${f(2 + L * 0.7)}" fill="none" stroke-linecap="round"/>`;
        const pairs = L - 1;
        for (let i = 0; i < pairs; i++) {
          const t = pairs === 1 ? 1 : 0.35 + (i / (pairs - 1)) * 0.65;
          const y = G - hs * t, x = cx - 2 * Math.sin(t * Math.PI);
          const rx = 8 + L * 1.8 - (pairs - 1 - i) * 0.6, ry = rx * 0.45;
          for (const dir of [-1, 1]) {
            const ang = dir * (L >= 4 && i < pairs - 1 ? 25 : 35);
            const ex = x + dir * rx * 0.9;
            s += `<ellipse cx="${f(ex)}" cy="${f(y - 3)}" rx="${f(rx)}" ry="${f(ry)}" fill="${dir < 0 ? pal.front : pal.back}" transform="rotate(${ang} ${f(ex)} ${f(y - 3)})"/>`;
          }
        }
        if (L >= 3) s += `<ellipse cx="${cx}" cy="${G - hs - 4}" rx="3.5" ry="6" fill="${pal.hi}"/>`;
      } else {
        const t = L - 6;
        const h = 46 + t * 3.8, w = 8 + t * 1.6, R = 30 + t * 2.4;
        const top = G - h, cyc = top - R * 0.3;
        if (L >= 12) {
          for (let i = 0; i < 4; i++) {
            const dir = i % 2 ? 1 : -1, len = w * (0.9 + i * 0.25);
            s += `<path d="M${f(cx + dir * w * 0.3)} ${G - 4}Q${f(cx + dir * (w * 0.6 + len * 0.4))} ${G - 2} ${f(cx + dir * (w * 0.5 + len))} ${G + 4}" stroke="${pal.trunk}" stroke-width="${f(3 + t * 0.3)}" fill="none" stroke-linecap="round"/>`;
          }
        }
        const fl = L >= 12 ? w * 0.35 : w * 0.12;
        s += `<path d="M${f(cx - w / 2 - fl)} ${G + 2}C${f(cx - w * 0.35)} ${f(G - h * 0.35)} ${f(cx - w * 0.3)} ${f(G - h * 0.7)} ${f(cx - w * 0.28)} ${f(top)}L${f(cx + w * 0.28)} ${f(top)}C${f(cx + w * 0.3)} ${f(G - h * 0.7)} ${f(cx + w * 0.35)} ${f(G - h * 0.35)} ${f(cx + w / 2 + fl)} ${G + 2}Z" fill="${pal.trunk}"/>`;
        if (L >= 13) {
          for (let i = 0; i < 2 + (L - 13); i++) {
            const bx = cx + (rnd() - 0.5) * w * 0.5, by = G - 10 - rnd() * h * 0.5;
            s += `<path d="M${f(bx)} ${f(by)}q${f((rnd() - 0.5) * 4)} -${f(8 + rnd() * 10)} 0 -${f(16 + rnd() * 10)}" stroke="#000" stroke-opacity=".22" stroke-width="1.5" fill="none"/>`;
          }
        }
        if (L >= 20) s += `<path d="M${cx - 2} ${G - 6}Q${cx + 3} ${f(G - h * 0.5)} ${cx - 1} ${f(top + 4)}" stroke="#ffd95a" stroke-width="2.5" fill="none" opacity=".8"/>`;
        if (L >= 15 && L < 19) {
          for (let i = 0; i < 3; i++) s += `<ellipse cx="${f(cx + (i - 1) * w * 0.3)}" cy="${G - 12 - i * 9}" rx="${f(3 + rnd() * 3)}" ry="2.5" fill="#7fae4a" opacity=".85"/>`;
        }
        if (L >= 8) {
          const nb = Math.min(2 + Math.floor(t / 3), 6);
          for (let i = 0; i < nb; i++) {
            const dir = i % 2 ? 1 : -1, by = top + 4 + i * 5;
            s += `<path d="M${cx} ${f(by)}Q${f(cx + dir * R * 0.3)} ${f(by - 6)} ${f(cx + dir * R * (0.55 + rnd() * 0.25))} ${f(by - R * (0.25 + rnd() * 0.2))}" stroke="${pal.trunk}" stroke-width="${f(2 + t * 0.25)}" fill="none" stroke-linecap="round"/>`;
          }
        }
        const blobs = [[cx, cyc, R * 0.72]];
        const n = 5 + Math.floor(t * 0.8);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + rnd() * 0.4, d = 0.55 + rnd() * 0.25;
          blobs.push([cx + Math.cos(a) * R * 0.85 * d, cyc + Math.sin(a) * R * 0.55 * d, R * (0.38 + rnd() * 0.14)]);
        }
        for (const [x, y, r] of blobs) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${pal.back}"/>`;
        for (const [x, y, r] of blobs) s += `<circle cx="${f(x - r * 0.12)}" cy="${f(y - r * 0.16)}" r="${f(r * 0.8)}" fill="${pal.front}"/>`;
        for (const [x, y, r] of blobs.slice(0, 1 + Math.floor(n / 2))) s += `<circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.32)}" fill="${pal.hi}" opacity=".8"/>`;
        const inCanopy = () => {
          const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 0.85;
          return [cx + Math.cos(a) * R * 0.95 * d, cyc + Math.sin(a) * R * 0.62 * d];
        };
        if (L >= 9) {
          const fc = L >= 19 ? '#fff6c8' : L >= 15 ? '#f9d3e3' : '#f7a1c4';
          for (let i = 0; i < Math.min(5 + t, 16); i++) {
            const [x, y] = inCanopy();
            s += `<circle cx="${f(x)}" cy="${f(y)}" r="2.6" fill="${fc}"/><circle cx="${f(x)}" cy="${f(y)}" r="1" fill="#f6d04d"/>`;
          }
        }
        if (L >= 10) {
          const c = L >= 19 ? '#fff2a8' : '#e8473c';
          for (let i = 0; i < Math.min(3 + Math.floor(t / 2), 9); i++) {
            const [x, y] = inCanopy();
            s += `<circle cx="${f(x)}" cy="${f(y)}" r="${L >= 19 ? 4 : 3.6}" fill="${c}" ${L >= 19 ? 'stroke="#ffd95a" stroke-width="1.5"' : ''}/>`;
          }
        }
        if (L >= 18) {
          for (let i = 0; i < 7; i++) {
            const x = cx + (rnd() - 0.5) * 200, y = 30 + rnd() * 160;
            s += `<circle cx="${f(x)}" cy="${f(y)}" r="4" fill="#fff7b0" opacity=".35"/><circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="#fffbe0"/>`;
          }
        }
        if (L >= 20) s += `<ellipse cx="${cx}" cy="${f(cyc - R * 0.8)}" rx="26" ry="6" fill="none" stroke="#ffd95a" stroke-width="3"/>`;
      }
      s += fx.front;
      const vb = !fit ? '0 0 240 230' : L <= 2 ? '80 160 80 76' : L <= 5 ? '65 115 110 105' : L <= 11 ? '35 55 170 162' : '10 15 220 210';
      return wrap(L, this.levels[L][0], size, vb, fx.defs, s);
    },
  };

  /* =========================================================
   * 2. 自行車（500 金幣）
   * ========================================================= */
  // [輪徑, 軸距, 車架樣式, 顏色, 胎寬, 把手, 配件...]
  const BIKE = [null,
    null, // 1 三輪車（特別畫法）
    [24, 70, 'diamond', '#4cc9f0', 4, 'riser', 'nopedal'],
    [26, 76, 'diamond', '#f72585', 4, 'riser', 'training'],
    [28, 82, 'diamond', '#43aa8b', 4, 'riser'],
    [33, 96, 'step', '#e5989b', 3.5, 'city'],
    [33, 96, 'step', '#90be6d', 3.5, 'city', 'basket', 'fender'],
    [21, 92, 'fold', '#f9844a', 3, 'flat'],
    [25, 94, 'diamond', '#577590', 3, 'flat'],
    [34, 100, 'diamond', '#277da1', 3.5, 'city', 'fender', 'rack'],
    [33, 100, 'mtb', '#f94144', 6, 'flat', 'fork'],
    [33, 102, 'mtb', '#ff7b00', 6.5, 'flat', 'fork', 'shock'],
    [25, 84, 'bmx', '#9b5de5', 5, 'riser', 'pegs'],
    [34, 104, 'diamond', '#606c38', 4, 'drop', 'rack', 'bags'],
    [35, 104, 'diamond', '#e63946', 2.5, 'drop'],
    [35, 104, 'diamond', '#1f1f1f', 2.5, 'drop', 'deep'],
    [35, 104, 'tt', '#00b4d8', 2.5, 'aero', 'disc', 'deep'],
    [34, 102, 'diamond', '#2ec4b6', 4, 'flat', 'battery'],
    [35, 104, 'diamond', '#ffd60a', 2.5, 'drop', 'deep'],
    [35, 104, 'hubless', '#c0c8d8', 3, 'aero', 'glow'],
    [35, 104, 'diamond', '#f0b92e', 2.5, 'drop', 'deep', 'gold'],
  ];
  THEMES.bike = {
    name: '自行車', icon: '🚲', price: 500,
    desc: '從三輪車一路騎到職業公路車，最後是黃金傳說單車。',
    levels: [null,
      ['三輪車', '人生的第一台車，踩得很開心。'],
      ['滑步車', '沒有踏板，用腳蹬著走，練平衡。'],
      ['輔助輪腳踏車', '有了踏板，兩邊還有輔助輪保護。'],
      ['兒童腳踏車', '拆掉輔助輪，終於能自己騎了！'],
      ['淑女車', '低跨點設計，上下車都方便。'],
      ['菜籃車', '前面加了菜籃，可以載東西去市場。'],
      ['折疊車', '小小的輪子，摺起來就能帶上捷運。'],
      ['小徑車', '輕巧靈活，在城市裡穿梭自如。'],
      ['城市車', '擋泥板、貨架一應俱全的通勤好夥伴。'],
      ['登山車', '粗胎加上前避震，山路也不怕。'],
      ['全避震越野車', '前後都有避震器，越野下坡無所畏懼。'],
      ['BMX 特技車', '可以跳台、轉把，玩各種特技。'],
      ['長途旅行車', '掛上行李袋，準備環島去！'],
      ['公路車', '細胎和彎把，速度感大幅提升。'],
      ['碳纖維公路車', '黑色碳纖維車架，輕到一手就能舉起。'],
      ['計時賽車', '封閉輪框和休息把，專為破風而生。'],
      ['電動輔助車', '有電池輔助，上坡也輕鬆，開始散發金光。'],
      ['環法冠軍車', '黃衫冠軍騎的頂級戰車。'],
      ['未來單車', '沒有輪軸的發光輪框，像從未來騎過來。'],
      ['黃金傳說單車', '全身黃金打造的傳說單車！'],
    ],
    draw(L, size = 200, fit = false) {
      const cx = 120, G = 190;
      const rnd = rng(L * 131 + 7);
      const fx = effects(L, cx, 120, rnd);
      let s = fx.back + shadow(cx, G + 2, 80);
      const line = (a, b, c, w) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
      const wheel = (x, y, r, tire, opt = {}) => {
        let w = '';
        if (opt.disc) w += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r - tire / 2)}" fill="${opt.gold ? '#f6d26b' : '#9aa4ae'}"/>`;
        else if (!opt.glow) {
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            w += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + Math.cos(a) * (r - tire))}" y2="${f(y + Math.sin(a) * (r - tire))}" stroke="${opt.gold ? '#e2b33c' : '#a9b1b9'}" stroke-width=".8"/>`;
          }
        }
        if (opt.glow) w += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="#29e0ff" stroke-width="7" opacity=".3"/>`;
        w += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="${opt.glow ? '#29e0ff' : '#222'}" stroke-width="${tire}"/>`;
        if (opt.deep) w += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r - tire - 3)}" fill="none" stroke="${opt.gold ? '#d9a21f' : '#333'}" stroke-width="6"/>`;
        else if (!opt.glow) w += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r - tire)}" fill="none" stroke="${opt.gold ? '#ffd95a' : '#c9d0d6'}" stroke-width="1.6"/>`;
        if (!opt.glow) w += `<circle cx="${f(x)}" cy="${f(y)}" r="2.5" fill="#666"/>`;
        return w;
      };

      if (L === 1) {
        const c = '#ff595e';
        s += wheel(cx - 44, G - 13, 13, 4) + wheel(cx + 30, G - 30, 30, 5);
        s += `<path d="M${cx - 44} ${G - 13}Q${cx - 10} ${G - 30} ${cx + 22} ${G - 62}" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
        s += line([cx + 30, G - 30], [cx + 20, G - 76], c, 5);
        s += line([cx + 8, G - 80], [cx + 30, G - 76], '#333', 4);
        s += rr(cx - 26, G - 46, 26, 8, 4, '#333');
        s += line([cx + 30, G - 30], [cx + 40, G - 38], '#555', 3) + line([cx + 30, G - 30], [cx + 20, G - 22], '#555', 3);
        s += wheel(cx - 56, G - 13, 13, 4);
      } else {
        const [r, wb, style, color, tire, bar, ...ex] = BIKE[L];
        const has = k => ex.includes(k);
        const gold = has('gold');
        const Rh = [cx - wb / 2, G - r], Fh = [cx + wb / 2, G - r];
        const BB = [cx - wb * 0.06, G - r + 3];
        let S = [BB[0] - r * 0.35, BB[1] - r * 1.25];
        let Ht = [Fh[0] - r * 0.34, BB[1] - r * 1.3];
        let Hb = [Fh[0] - r * 0.25, BB[1] - r * 0.85];
        if (style === 'fold') { S = [BB[0] - 8, BB[1] - 40]; Ht = [Fh[0] - 10, BB[1] - 58]; Hb = [Fh[0] - 6, BB[1] - 20]; }
        if (style === 'bmx') { S = [BB[0] - 12, BB[1] - 26]; Ht = [Fh[0] - 10, BB[1] - 44]; Hb = [Fh[0] - 7, BB[1] - 24]; }
        if (style === 'mtb') S = [BB[0] - r * 0.3, BB[1] - r * 1.05];
        if (style === 'tt') { S = [BB[0] - r * 0.2, BB[1] - r * 1.3]; }
        const fw = style === 'mtb' || L === 15 ? 5 : 4;

        if (has('fender')) {
          s += `<path d="M${f(Rh[0] - r - 2)} ${f(Rh[1])}A${r + 4} ${r + 4} 0 0 1 ${f(Rh[0] + r * 0.6)} ${f(Rh[1] - r * 0.85)}" stroke="#888" stroke-width="3" fill="none"/>`;
          s += `<path d="M${f(Fh[0] - r * 0.4)} ${f(Fh[1] - r * 0.95)}A${r + 4} ${r + 4} 0 0 1 ${f(Fh[0] + r + 2)} ${f(Fh[1])}" stroke="#888" stroke-width="3" fill="none"/>`;
        }
        const opt = { gold, deep: has('deep'), glow: has('glow') };
        s += wheel(...Rh, r, tire, { ...opt, disc: has('disc') }) + wheel(...Fh, r, tire, opt);
        if (has('training')) s += wheel(Rh[0] - 6, G - 9, 9, 3) + line([Rh[0] - 6, G - 9], Rh, '#888', 2);

        // 鏈條、車架
        s += line(Rh, BB, '#555', 1.5);
        const fc = color;
        if (has('glow')) s += line(Rh, BB, '#29e0ff', 8).replace('stroke-width', 'opacity=".25" stroke-width') + line(BB, Ht, '#29e0ff', 8).replace('stroke-width', 'opacity=".25" stroke-width');
        s += line(Rh, BB, fc, fw) + line(Rh, S, fc, fw - 1) + line(BB, S, fc, fw);
        if (style === 'step') {
          s += `<path d="M${f(Hb[0])} ${f(Hb[1])}Q${f(cx - 4)} ${f(BB[1] + 2)} ${f(BB[0])} ${f(BB[1])}" stroke="${fc}" stroke-width="${fw + 1}" fill="none" stroke-linecap="round"/>`;
        } else if (style === 'fold') {
          s += line(Hb, BB, fc, fw + 2);
        } else {
          s += line(S, Ht, fc, fw) + line(BB, Hb, fc, fw + 1);
        }
        s += line(Ht, Hb, fc, fw + 1);
        // 前叉
        s += line(Hb, Fh, has('fork') ? '#444' : fc, has('fork') ? 5 : fw - 1);
        if (has('fork')) s += rr(Hb[0] + (Fh[0] - Hb[0]) * 0.15 - 3, Hb[1] + (Fh[1] - Hb[1]) * 0.15, 6, 12, 2, '#c0c0c0');
        if (has('shock')) s += rr(S[0] + 6, S[1] + 10, 7, 16, 2, '#ffcc00', `transform="rotate(-50 ${f(S[0] + 9)} ${f(S[1] + 18)})"`);
        if (has('battery')) {
          const mx = (BB[0] + Hb[0]) / 2, my = (BB[1] + Hb[1]) / 2;
          s += rr(mx - 12, my - 5, 24, 10, 3, '#333', `transform="rotate(${f(Math.atan2(Hb[1] - BB[1], Hb[0] - BB[0]) * 180 / Math.PI)} ${f(mx)} ${f(my)})"`);
          s += `<circle cx="${f(mx)}" cy="${f(my)}" r="2" fill="#4cff9a"/>`;
        }
        if (has('rack')) {
          s += line([Rh[0] - 8, S[1] + 14], [S[0] + 2, S[1] + 14], '#666', 2.5) + line([Rh[0] - 4, S[1] + 14], Rh, '#666', 2);
          if (has('bags')) s += rr(Rh[0] - 22, S[1] + 14, 24, 26, 4, '#b5651d');
        }
        if (has('pegs')) s += rr(Rh[0] - 6, Rh[1] - 3, 12, 6, 2, '#aaa') + rr(Fh[0] - 6, Fh[1] - 3, 12, 6, 2, '#aaa');
        // 座墊
        const post = [S[0] - 3, S[1] - 10];
        s += line(S, post, '#555', 3);
        s += `<path d="M${f(post[0] - 12)} ${f(post[1] - 1)}Q${f(post[0])} ${f(post[1] - 7)} ${f(post[0] + 10)} ${f(post[1] - 1)}Z" fill="#222" stroke="#222" stroke-width="3" stroke-linejoin="round"/>`;
        // 把手
        const st = [Ht[0] + 2, Ht[1] - 6];
        s += line(Ht, st, '#555', 3);
        if (bar === 'flat') s += line([st[0] - 3, st[1]], [st[0] + 10, st[1]], '#333', 3.5);
        else if (bar === 'riser') s += `<path d="M${f(st[0] - 6)} ${f(st[1] - 8)}Q${f(st[0])} ${f(st[1] + 2)} ${f(st[0] + 8)} ${f(st[1] - 8)}" stroke="#333" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
        else if (bar === 'city') s += `<path d="M${f(st[0])} ${f(st[1])}Q${f(st[0] + 6)} ${f(st[1] - 6)} ${f(st[0] - 10)} ${f(st[1] - 5)}" stroke="#333" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
        else if (bar === 'drop') s += `<path d="M${f(st[0])} ${f(st[1])}L${f(st[0] + 8)} ${f(st[1])}Q${f(st[0] + 15)} ${f(st[1] + 4)} ${f(st[0] + 10)} ${f(st[1] + 12)}L${f(st[0] + 5)} ${f(st[1] + 12)}" stroke="${gold ? '#d9a21f' : '#333'}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
        else if (bar === 'aero') s += line(st, [st[0] + 22, st[1] + 1], '#333', 3.5);
        if (has('basket')) s += `<path d="M${f(st[0] + 4)} ${f(st[1] + 2)}l26 0l-4 22l-18 0z" fill="#d4a373" stroke="#a47148" stroke-width="2"/><path d="M${f(st[0] + 10)} ${f(st[1] + 2)}l1 22M${f(st[0] + 17)} ${f(st[1] + 2)}l0 22M${f(st[0] + 24)} ${f(st[1] + 2)}l-1 22" stroke="#a47148" stroke-width="1.2"/>`;
        // 曲柄與踏板
        if (!has('nopedal')) {
          s += `<circle cx="${f(BB[0])}" cy="${f(BB[1])}" r="7" fill="none" stroke="${gold ? '#d9a21f' : '#555'}" stroke-width="2.5"/>`;
          s += line(BB, [BB[0] + 9, BB[1] + 9], '#444', 3) + rr(BB[0] + 5, BB[1] + 8, 10, 4, 1, '#222');
        }
      }
      s += fx.front;
      const vb = fit ? '28 60 184 150' : '0 0 240 230';
      return wrap(L, this.levels[L][0], size, vb, fx.defs, s);
    },
  };

  /* =========================================================
   * 3. 手機（800 金幣）
   * ========================================================= */
  const ICON_COLORS = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#c77dff', '#ff9f1c', '#2ec4b6', '#f15bb5'];
  function iconGrid(x, y, w, h, cols, rows, alpha = 1) {
    let s = '';
    const gw = w / cols, gh = h / rows, sz = Math.min(gw, gh) * 0.62;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      s += rr(x + c * gw + (gw - sz) / 2, y + r * gh + (gh - sz) / 2, sz, sz, sz * 0.25, ICON_COLORS[(r * cols + c) % ICON_COLORS.length], alpha < 1 ? `opacity="${alpha}"` : '');
    }
    return s;
  }
  function keypad(x, y, w, h, cols = 3, rows = 4, color = '#ddd') {
    let s = '';
    const gw = w / cols, gh = h / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += rr(x + c * gw + 1.5, y + r * gh + 1.5, gw - 3, gh - 3, 2.5, color);
    return s;
  }
  function wallpaper(id, a, b) {
    return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  }
  function cameraModule(x, y, n, gold) {
    let s = rr(x, y, 26, n > 2 ? 34 : 26, 8, gold ? '#d9a21f' : '#2a2a2a');
    const pos = [[x + 8, y + 8], [x + 18, y + 8], [x + 8, y + 18], [x + 18, y + 18], [x + 13, y + 27]];
    for (let i = 0; i < n; i++) s += `<circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="4.5" fill="#111" stroke="#666" stroke-width="1.5"/><circle cx="${pos[i][0] - 1}" cy="${pos[i][1] - 1}" r="1.2" fill="#6aa9ff"/>`;
    return s;
  }
  THEMES.phone = {
    name: '手機', icon: '📱', price: 800,
    desc: '從 BB Call、大哥大，一路進化到全像投影手機。',
    levels: [null,
      ['BB Call 呼叫器', '嗶嗶嗶～有人呼叫你，快去找公共電話！'],
      ['大哥大', '像磚頭一樣重，但是走到哪都能打電話。'],
      ['摺疊機', '「啪」一聲打開的感覺超帥。'],
      ['直立機', '經典的直立式手機，耐摔又耐用。'],
      ['滑蓋機', '往上一推就露出按鍵。'],
      ['彩色螢幕手機', '螢幕終於有顏色了！'],
      ['照相手機', '可以拍照了，雖然只有三十萬畫素。'],
      ['音樂手機', '可以聽 MP3，耳機一戴就是一整天。'],
      ['全鍵盤手機', '一整排實體鍵盤，打字超快。'],
      ['觸控手機', '用觸控筆點螢幕，科技感十足。'],
      ['第一代智慧型手機', '用手指滑動螢幕，App 時代來臨。'],
      ['大螢幕手機', '螢幕變大，看影片更過癮。'],
      ['雙鏡頭手機', '背後有兩顆鏡頭，可以拍出景深。'],
      ['全螢幕手機', '幾乎沒有邊框，整面都是螢幕。'],
      ['三鏡頭旗艦機', '廣角、望遠、超廣角，一次全包。'],
      ['摺疊螢幕手機', '打開就變成一台小平板。'],
      ['捲軸螢幕手機', '螢幕可以像卷軸一樣拉長，開始散發金光。'],
      ['透明手機', '整台都是透明的，零件看得一清二楚。'],
      ['全像投影手機', '畫面直接投影在空中，伸手就能操作。'],
      ['傳說黃金手機', '黃金機身鑲著鑽石的傳說手機！'],
    ],
    draw(L, size = 200, fit = false) {
      const cx = 120;
      const rnd = rng(L * 59 + 3);
      const fx = effects(L, cx, 110, rnd);
      const wid = 'wp' + uid++;
      let defs = fx.defs + wallpaper(wid, L >= 20 ? '#fff1b8' : '#7f7fd5', L >= 20 ? '#f0b92e' : '#91eae4');
      let s = fx.back + shadow(cx, 202, 50);
      const dev = (x, y, w, h, r, c, stroke) => rr(x, y, w, h, r, c, `stroke="${stroke || shade(c, -30)}" stroke-width="2"`);

      switch (L) {
        case 1:
          s += dev(70, 120, 100, 58, 12, '#3a3a3a') + rr(80, 130, 62, 24, 3, '#b7c9a5');
          s += `<text x="111" y="147" font-size="13" font-family="monospace" text-anchor="middle" fill="#2d3b22">520 1314</text>`;
          s += `<circle cx="155" cy="135" r="5" fill="#e63946"/><circle cx="155" cy="152" r="5" fill="#777"/>` + rr(80, 160, 62, 8, 3, '#555');
          s += rr(78, 112, 30, 8, 3, '#222');
          break;
        case 2:
          s += rr(128, 14, 7, 36, 3, '#222') + `<circle cx="131.5" cy="13" r="5" fill="#222"/>`;
          s += dev(96, 44, 48, 150, 9, '#2e2e2e') + rr(103, 58, 34, 18, 2, '#9db58a');
          s += keypad(103, 98, 34, 82, 3, 5, '#555');
          s += rr(110, 50, 20, 3, 1.5, '#555');
          break;
        case 3:
          s += dev(90, 26, 60, 80, 12, '#b8c0cc') + rr(97, 36, 46, 56, 4, '#9fc5e8');
          s += `<text x="120" y="68" font-size="11" text-anchor="middle" fill="#2c4a6b" font-family="monospace">12:30</text>`;
          s += rr(88, 104, 64, 8, 4, '#8c95a3');
          s += dev(90, 110, 60, 86, 12, '#b8c0cc') + keypad(98, 128, 44, 60, 3, 4, '#e8ecf1') + `<circle cx="120" cy="120" r="5" fill="#8c95a3"/>`;
          break;
        case 4:
          s += rr(132, 28, 8, 16, 3, '#333');
          s += dev(94, 36, 52, 158, 13, '#4a4e69') + rr(100, 50, 40, 40, 3, '#c7d8b6');
          s += `<path d="M104 84l0 -3m3 3l0 -6m3 6l0 -9m3 9l0 -12" stroke="#3a4a2a" stroke-width="2"/>`;
          s += `<circle cx="120" cy="104" r="8" fill="#6c6f8a"/>` + keypad(100, 118, 40, 68, 3, 4, '#9a8c98');
          break;
        case 5:
          s += dev(92, 108, 56, 88, 12, '#222') + keypad(99, 134, 42, 56, 3, 4, '#555');
          s += dev(92, 24, 56, 112, 12, '#c1121f') + rr(98, 34, 44, 66, 3, `url(#${wid})`);
          s += `<circle cx="120" cy="118" r="8" fill="#780000"/>`;
          break;
        case 6: case 7: case 8: {
          const body = L === 8 ? '#1d1d1d' : L === 7 ? '#6c757d' : '#3a86ff';
          s += dev(94, 26, 52, 168, 14, body) + rr(100, 40, 40, 50, 3, `url(#${wid})`);
          if (L === 6) s += iconGrid(100, 44, 40, 42, 3, 3);
          if (L === 7) s += `<path d="M100 90l12 -18l8 10l6 -6l14 14z" fill="#2d6a4f"/><circle cx="130" cy="52" r="5" fill="#ffd166"/><circle cx="133" cy="32" r="3" fill="#111" stroke="#888"/>`;
          if (L === 8) s += `<path d="M115 80a5 4 0 1 1 0 -.1l0 -24l14 -4l0 22a5 4 0 1 1 0 -.1l0 -14l-10 3z" fill="#fff"/>` + rr(146, 60, 3, 22, 1.5, '#ff7b00');
          s += `<circle cx="120" cy="104" r="8" fill="${shade(body, 30)}"/>` + keypad(100, 118, 40, 68, 3, 4, L === 8 ? '#ff7b00' : shade(body, 60));
          break;
        }
        case 9:
          s += dev(78, 40, 84, 150, 12, '#22223b') + rr(85, 50, 70, 60, 3, `url(#${wid})`) + iconGrid(87, 54, 66, 52, 4, 3);
          s += keypad(85, 122, 70, 60, 7, 4, '#4a4e69');
          break;
        case 10:
          s += line2(160, 50, 166, 170, '#888', 3);
          s += dev(90, 28, 62, 166, 10, '#444') + rr(96, 40, 50, 128, 3, `url(#${wid})`) + iconGrid(98, 44, 46, 110, 3, 5);
          s += rr(108, 176, 26, 8, 4, '#666');
          break;
        case 11: case 12: {
          const w = L === 11 ? 64 : 74, h = L === 11 ? 150 : 166, x = cx - w / 2, y = 196 - h;
          s += dev(x, y, w, h, 14, '#1a1a1a') + rr(x + 6, y + 20, w - 12, h - 44, 2, `url(#${wid})`) + iconGrid(x + 8, y + 24, w - 16, h - 64, 4, 5);
          s += `<circle cx="${cx}" cy="${y + h - 12}" r="7" fill="#333" stroke="#555"/>` + rr(cx - 9, y + 9, 18, 3, 1.5, '#444');
          break;
        }
        case 13: case 15: {
          // 背面（鏡頭）+ 正面
          s += dev(56, 36, 70, 156, 16, '#a7c5eb') + cameraModule(64, 46, L === 13 ? 2 : 3);
          s += dev(108, 30, 72, 164, 16, '#1a1a1a') + rr(112, 34, 64, 156, 12, `url(#${wid})`) + iconGrid(116, 50, 56, 110, 4, 5);
          if (L === 15) s += `<circle cx="144" cy="42" r="3" fill="#111"/>`;
          else s += rr(134, 38, 20, 4, 2, '#111');
          break;
        }
        case 14:
          s += dev(86, 22, 68, 172, 18, '#1a1a1a') + rr(89, 25, 62, 166, 15, `url(#${wid})`) + rr(106, 25, 28, 9, 4, '#1a1a1a');
          s += iconGrid(93, 44, 54, 120, 4, 6);
          break;
        case 16:
          s += dev(64, 42, 112, 146, 12, '#2b2d42') + rr(68, 46, 104, 138, 8, `url(#${wid})`);
          s += iconGrid(72, 54, 96, 120, 6, 6) + `<line x1="120" y1="46" x2="120" y2="184" stroke="#fff" stroke-opacity=".4" stroke-dasharray="4 3"/>`;
          break;
        case 17:
          s += dev(56, 42, 118, 146, 10, '#3d405b') + rr(60, 46, 110, 138, 6, `url(#${wid})`) + iconGrid(64, 54, 102, 120, 6, 6);
          s += `<rect x="170" y="38" width="14" height="154" rx="7" fill="#81838f"/><rect x="174" y="38" width="4" height="154" fill="#fff" opacity=".35"/>`;
          break;
        case 18:
          s += dev(86, 22, 68, 172, 18, 'rgba(180,230,255,.25)', '#4cc9f0') + rr(90, 26, 60, 164, 14, 'rgba(255,255,255,.15)', 'stroke="#90e0ef"');
          s += iconGrid(94, 46, 52, 110, 4, 5, 0.55) + rr(100, 164, 40, 14, 3, 'none', 'stroke="#4cc9f0" stroke-dasharray="3 2"');
          s += `<path d="M104 168h6m4 0h6m4 0h8M104 174h14m6 0h10" stroke="#4cc9f0" stroke-width="1.3"/>` + cameraModule(94, 30, 3).replace(/#2a2a2a/, 'rgba(76,201,240,.35)');
          break;
        case 19: {
          defs += `<linearGradient id="${wid}h" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#29e0ff" stop-opacity=".55"/><stop offset="1" stop-color="#29e0ff" stop-opacity="0"/></linearGradient>`;
          s += `<path d="M104 132L48 20L192 20L136 132Z" fill="url(#${wid}h)"/>`;
          s += `<circle cx="120" cy="66" r="26" fill="none" stroke="#29e0ff" stroke-width="2"/><ellipse cx="120" cy="66" rx="12" ry="26" fill="none" stroke="#29e0ff" stroke-width="1.5"/><line x1="94" y1="66" x2="146" y2="66" stroke="#29e0ff" stroke-width="1.5"/>`;
          s += iconGrid(70, 30, 30, 70, 1, 3, 0.7) + iconGrid(140, 30, 30, 70, 1, 3, 0.7);
          s += dev(94, 128, 52, 70, 12, '#14213d') + rr(98, 132, 44, 62, 8, '#1f3b70') + `<circle cx="120" cy="134" r="3" fill="#29e0ff"/>`;
          break;
        }
        default: // 20
          s += dev(84, 20, 72, 176, 18, '#f0b92e', '#c98d1e') + rr(89, 25, 62, 166, 14, `url(#${wid})`) + iconGrid(93, 44, 54, 120, 4, 6);
          for (let i = 0; i < 6; i++) s += `<path d="M${f(86 + (i % 2) * 70)} ${32 + Math.floor(i / 2) * 64}l3 -4l3 4l-3 5z" fill="#e0fbfc" stroke="#9bf6ff" stroke-width=".8"/>`;
      }
      s += fx.front;
      const vb = fit ? '30 15 180 190' : '0 0 240 230';
      return wrap(L, this.levels[L][0], size, vb, defs, s);
    },
  };
  function line2(x1, y1, x2, y2, c, w) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  }

  /* =========================================================
   * 4. 車子（1000 金幣）
   * ========================================================= */
  // [樣式, 車長, 車身高, 車頂高, 車艙起, 車艙迄, 後斜, 前斜, 車頭斜, 輪徑, 顏色]
  const CAR = [null,
    ['toy', 96, 28, 28, .18, .78, 6, 8, 8, 17, '#e84a4a'],
    ['kart', 112, 14, 0, 0, 0, 0, 0, 14, 13, '#f2a93b'],
    ['classic', 150, 32, 30, .22, .68, 6, 8, 6, 18, '#3c7a6b'],
    ['small', 130, 30, 30, .14, .76, 10, 18, 14, 16, '#7fb3e0'],
    ['hatch', 150, 30, 30, .06, .7, 6, 24, 16, 17, '#f0c419'],
    ['sedan', 176, 28, 28, .2, .7, 18, 26, 22, 17, '#4a6fd1'],
    ['suv', 176, 40, 34, .06, .72, 6, 18, 18, 20, '#5f6b7a'],
    ['jeep', 166, 42, 34, .08, .64, 2, 6, 6, 23, '#5b7a3a'],
    ['convertible', 176, 28, 0, .25, .62, 0, 0, 22, 18, '#d64545'],
    ['crossover', 182, 34, 30, .08, .72, 12, 24, 20, 20, '#2a9d8f'],
    ['limo', 216, 28, 26, .14, .8, 14, 22, 20, 16, '#2b2b2b'],
    ['muscle', 186, 30, 24, .3, .7, 22, 26, 24, 19, '#f28c28'],
    ['gt', 186, 26, 24, .3, .72, 24, 30, 28, 18, '#1f6feb'],
    ['sports', 190, 24, 22, .32, .7, 28, 36, 34, 18, '#e63946'],
    ['super', 200, 22, 20, .34, .68, 34, 44, 40, 18, '#ffc300'],
    ['f1', 206, 14, 0, 0, 0, 0, 0, 44, 20, '#d62828'],
    ['hyper', 206, 20, 18, .36, .66, 40, 48, 46, 18, '#7b2ff7'],
    ['ev', 206, 20, 18, .36, .66, 40, 48, 46, 18, '#eef3f7'],
    ['flying', 200, 22, 20, .34, .68, 34, 44, 40, 16, '#c0c8d8'],
    ['gold', 206, 20, 18, .36, .66, 40, 48, 46, 18, '#f0b92e'],
  ];
  THEMES.car = {
    name: '車子', icon: '🚗', price: 1000,
    desc: '從玩具車開始，升級到超跑、F1，最後是會飛的傳說超跑。',
    levels: [null,
      ['發條玩具車', '轉一轉發條，就會往前衝。'],
      ['卡丁車', '第一次自己握方向盤！'],
      ['老爺車', '復古的造型，很有味道。'],
      ['小型車', '小巧好停車的代步車。'],
      ['掀背車', '後車廂可以整片掀開，載物方便。'],
      ['轎車', '舒適穩重的家庭房車。'],
      ['休旅車', '空間寬敞，全家出遊沒問題。'],
      ['吉普車', '高底盤加大輪胎，泥巴路也能開。'],
      ['敞篷車', '打開車頂，享受迎面而來的風。'],
      ['跨界休旅', '兼具轎車的舒適和休旅的空間。'],
      ['豪華禮車', '加長車身，有專屬司機的那種。'],
      ['美式肌肉車', '大馬力引擎，車身還有賽車條紋。'],
      ['GT 賽車', '貼上號碼、加上尾翼，準備上賽道。'],
      ['跑車', '低矮的車身，一踩油門就推背。'],
      ['超級跑車', '排氣管會噴火的超跑！'],
      ['F1 方程式賽車', '世界最高等級的賽車。'],
      ['極速超跑', '極限的空力造型，開始散發金光。'],
      ['未來電動超跑', '無聲又極速，車身的燈條閃閃發亮。'],
      ['飛天車', '輪子收起來，直接飛上天空！'],
      ['傳說金色超跑', '全身黃金打造，倉頡大師的座駕！'],
    ],
    draw(L, size = 200, fit = false) {
      const [type, len, belt, roof, c0, c1, slB, slF, nose, wr, color] = CAR[L];
      const cx = 120, G = 182;
      const rnd = rng(L * 313 + 11);
      const fx = effects(L, cx, 120, rnd);
      const dark = shade(color, -45);
      const x0 = cx - len / 2, x1 = cx + len / 2;
      const fly = type === 'flying';
      const yb = fly ? G - 34 : G - wr * 0.75;
      const yt = yb - belt;
      let s = fx.back + shadow(cx, G + 2, len * 0.48);

      // 速度線
      if (L >= 14) for (let i = 0; i < 4; i++) s += line2(f(x0 - 12 - i * 6), f(yt + 4 + i * 7), f(x0 - 40 - i * 10), f(yt + 4 + i * 7), '#9aa4ae', 2);
      // 飛天車：機翼
      if (fly) s += `<path d="M${cx - 10} ${f(yt + 6)}L${f(x0 + 10)} ${f(yt - 30)}L${f(x0 + 34)} ${f(yt - 30)}L${cx + 30} ${f(yt + 6)}Z" fill="#9aa5b8"/>`;
      // 噴火
      if (L >= 15 && L !== 16) s += `<path d="M${f(x0 + 2)} ${f(yb - 9)}l-22 4l22 4z" fill="#ff9f1c"/><path d="M${f(x0 + 2)} ${f(yb - 8)}l-12 3l12 3z" fill="#ffe066"/>`;
      // 尾翼
      if ((L >= 12 && L <= 15) || L === 17 || L === 20) s += rr(x0 + 2, yt - 13, 30, 5, 2, dark) + line2(f(x0 + 10), f(yt - 9), f(x0 + 12), f(yt + 2), dark, 3) + line2(f(x0 + 24), f(yt - 9), f(x0 + 24), f(yt + 2), dark, 3);
      if (type === 'f1') s += rr(x0 - 4, yt - 20, 26, 6, 2, '#222') + line2(f(x0 + 8), f(yt - 14), f(x0 + 12), f(yt + 4), '#222', 3);
      // 吉普車的備胎
      if (type === 'jeep') s += `<circle cx="${f(x0 - 4)}" cy="${f(yt + belt * 0.45)}" r="${f(wr * 0.75)}" fill="#222"/><circle cx="${f(x0 - 4)}" cy="${f(yt + belt * 0.45)}" r="${f(wr * 0.35)}" fill="#777"/>`;

      // 車艙
      if (roof > 0) {
        const xa = x0 + len * c0, xb = x0 + len * c1, yr = yt - roof;
        s += `<path d="M${f(xa)} ${f(yt + 1)}L${f(xa + slB)} ${f(yr + 4)}Q${f(xa + slB + 2)} ${f(yr)} ${f(xa + slB + 8)} ${f(yr)}L${f(xb - slF - 6)} ${f(yr)}Q${f(xb - slF)} ${f(yr)} ${f(xb - slF + 3)} ${f(yr + 4)}L${f(xb)} ${f(yt + 1)}Z" fill="${color}" stroke="${dark}" stroke-width="2"/>`;
        const glass = type === 'hyper' || type === 'gold' ? '#2b2d42' : type === 'ev' ? '#7ee8fa' : '#bfe3f5';
        const gy0 = yr + 5, gy1 = yt - 1;
        s += `<path d="M${f(xa + 6)} ${f(gy1)}L${f(xa + slB + 4)} ${f(gy0)}L${f(xb - slF - 2)} ${f(gy0)}L${f(xb - 6)} ${f(gy1)}Z" fill="${glass}"/>`;
        const pillars = type === 'limo' ? [0.38, 0.62] : [0.52];
        for (const p of pillars) {
          const px = xa + (xb - xa) * p;
          s += line2(f(px), f(gy0), f(px), f(gy1), color, 4);
        }
      }
      if (type === 'convertible') {
        const xb = x0 + len * c1;
        s += line2(f(xb), f(yt), f(xb - 12), f(yt - 18), '#bfe3f5', 4) + rr(x0 + len * 0.3, yt - 9, 22, 11, 5, '#5c2a2a') + rr(x0 + len * 0.48, yt - 9, 22, 11, 5, '#5c2a2a');
      }
      if (type === 'kart') {
        s += rr(cx - 20, yt - 20, 16, 22, 5, '#333') + line2(cx + 18, f(yt), cx + 8, f(yt - 16), '#333', 3) + `<circle cx="${cx + 6}" cy="${f(yt - 17)}" r="5" fill="none" stroke="#333" stroke-width="3"/>`;
        s += `<circle cx="${cx - 6}" cy="${f(yt - 30)}" r="11" fill="#ffd166" stroke="#333" stroke-width="2"/><rect x="${cx - 2}" y="${f(yt - 33)}" width="10" height="5" rx="2" fill="#333"/>`;
      }
      if (type === 'f1') {
        s += `<path d="M${cx - 18} ${f(yt + 1)}Q${cx - 6} ${f(yt - 18)} ${cx + 16} ${f(yt + 1)}Z" fill="#222"/><circle cx="${cx - 2}" cy="${f(yt - 8)}" r="8" fill="#ffd166" stroke="#333" stroke-width="2"/>`;
      }

      // 車身
      const r = Math.min(10, belt / 2);
      s += `<path d="M${f(x0 + 4)} ${f(yb)}L${f(x0)} ${f(yb - 4)}L${f(x0)} ${f(yt + r)}Q${f(x0)} ${f(yt)} ${f(x0 + r)} ${f(yt)}L${f(x1 - nose)} ${f(yt)}Q${f(x1)} ${f(yt + belt * 0.25)} ${f(x1)} ${f(yt + belt * 0.62)}L${f(x1)} ${f(yb - 4)}L${f(x1 - 4)} ${f(yb)}Z" fill="${color}" stroke="${dark}" stroke-width="2"/>`;
      if (type === 'f1') s += rr(x1 - 14, yb - 4, 22, 5, 2, '#222');
      // 細節
      s += rr(x1 - 7, yt + belt * 0.3, 6, 5, 2, '#fff3b0') + rr(x0 + 1, yt + 5, 4, 6, 1.5, '#e53935');
      if (roof > 0) {
        const dx = x0 + len * ((c0 + c1) / 2);
        s += line2(f(dx), f(yt + 3), f(dx), f(yb - 3), dark, 1.5) + rr(dx + 5, yt + 6, 8, 3, 1.5, dark);
      }
      if (type === 'muscle') s += rr(x0 + 4, yt + belt * 0.42, len - 8, 4, 2, '#fff') + rr(x0 + 4, yt + belt * 0.42 + 7, len - 8, 2.5, 1, '#fff');
      if (type === 'gt') s += `<circle cx="${cx}" cy="${f(yt + belt * 0.5)}" r="9" fill="#fff"/><text x="${cx}" y="${f(yt + belt * 0.5 + 4)}" font-size="11" font-weight="700" text-anchor="middle" fill="#111" font-family="sans-serif">7</text>`;
      if (type === 'ev') s += `<line x1="${f(x0 + 6)}" y1="${f(yt + belt * 0.5)}" x2="${f(x1 - 6)}" y2="${f(yt + belt * 0.5)}" stroke="#29e0ff" stroke-width="6" opacity=".35"/>` + line2(f(x0 + 6), f(yt + belt * 0.5), f(x1 - 6), f(yt + belt * 0.5), '#29e0ff', 2.5);
      if (type === 'toy') s += line2(cx, f(yt - roof), cx, f(yt - roof - 10), '#888', 3) + `<circle cx="${cx - 6}" cy="${f(yt - roof - 12)}" r="5" fill="none" stroke="#888" stroke-width="3"/><circle cx="${cx + 6}" cy="${f(yt - roof - 12)}" r="5" fill="none" stroke="#888" stroke-width="3"/>`;
      if (type === 'suv' || type === 'crossover' || type === 'jeep') s += rr(x0 + len * c0 + 6, yt - roof - 5, len * (c1 - c0) - 14, 3, 1.5, '#444');
      if (type === 'gold') s += line2(f(x0 + 8), f(yt + belt * 0.5), f(x1 - 8), f(yt + belt * 0.5), '#fff6c8', 2);

      // 輪子 / 噴射器
      const wx = [x0 + len * (type === 'f1' ? 0.14 : 0.2), x1 - len * (type === 'f1' ? 0.12 : 0.2)];
      for (const x of wx) {
        if (fly) {
          s += `<ellipse cx="${f(x)}" cy="${f(yb + 4)}" rx="16" ry="6" fill="#555"/><path d="M${f(x - 10)} ${f(yb + 8)}L${f(x)} ${f(yb + 30)}L${f(x + 10)} ${f(yb + 8)}Z" fill="#29e0ff" opacity=".6"/>`;
          continue;
        }
        const rim = L >= 20 ? '#ffd95a' : L >= 13 ? '#e6e9ee' : L === 1 ? '#fff' : '#cfd6de';
        s += `<circle cx="${f(x)}" cy="${f(G - wr)}" r="${wr}" fill="#222"/><circle cx="${f(x)}" cy="${f(G - wr)}" r="${f(wr * 0.55)}" fill="${rim}"/>`;
        if (L >= 11) for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          s += line2(f(x), f(G - wr), f(x + Math.cos(a) * wr * 0.5), f(G - wr + Math.sin(a) * wr * 0.5), '#777', 1.6);
        }
        s += `<circle cx="${f(x)}" cy="${f(G - wr)}" r="2.5" fill="#555"/>`;
      }
      s += fx.front;
      const vb = fit ? '5 50 230 150' : '0 0 240 230';
      return wrap(L, this.levels[L][0], size, vb, fx.defs, s);
    },
  };

  /* =========================================================
   * 5. 夢想之家（1500 金幣）
   * ========================================================= */
  function house(x, base, w, h, wall, roof, roofType, opt = {}) {
    let s = rr(x, base - h, w, h, 1, wall, `stroke="${shade(wall, -35)}" stroke-width="1.5"`);
    const top = base - h;
    if (roofType === 'gable') s += `<path d="M${f(x - 8)} ${f(top + 1)}L${f(x + w / 2)} ${f(top - w * 0.38)}L${f(x + w + 8)} ${f(top + 1)}Z" fill="${roof}" stroke="${shade(roof, -30)}" stroke-width="1.5"/>`;
    if (roofType === 'flat') s += rr(x - 3, top - 5, w + 6, 6, 1, roof);
    if (roofType === 'hip') s += `<path d="M${f(x - 8)} ${f(top + 1)}L${f(x + w * 0.2)} ${f(top - 22)}L${f(x + w * 0.8)} ${f(top - 22)}L${f(x + w + 8)} ${f(top + 1)}Z" fill="${roof}" stroke="${shade(roof, -30)}" stroke-width="1.5"/>`;
    if (roofType === 'crenel') for (let i = 0; i < Math.floor(w / 10); i++) s += rr(x + i * 10 + 1, top - 7, 6, 8, 0, wall, `stroke="${shade(wall, -35)}" stroke-width="1"`);
    const cols = opt.cols || 0, rows = opt.rows || 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const gw = w / cols, wx = x + c * gw + gw * 0.28, wy = top + 8 + r * ((h - 22) / rows);
      if (opt.door && r === rows - 1 && c === Math.floor(cols / 2)) continue;
      s += rr(wx, wy, gw * 0.44, Math.min(14, (h - 22) / rows - 5), opt.arch ? 5 : 1.5, opt.glass || '#bde0fe', `stroke="${shade(wall, -45)}" stroke-width="1"`);
    }
    if (opt.door) s += rr(x + w / 2 - 7, base - 20, 14, 20, opt.arch ? 7 : 1.5, opt.doorColor || '#8b5a2b');
    return s;
  }
  function tower(x, base, w, h, wall, roof, cone = true, flag) {
    let s = rr(x, base - h, w, h, 1, wall, `stroke="${shade(wall, -35)}" stroke-width="1.5"`);
    if (cone) s += `<path d="M${f(x - 4)} ${f(base - h + 1)}L${f(x + w / 2)} ${f(base - h - w * 1.2)}L${f(x + w + 4)} ${f(base - h + 1)}Z" fill="${roof}"/>`;
    else for (let i = 0; i < 3; i++) s += rr(x + i * (w / 3) + 1, base - h - 6, w / 3 - 3, 7, 0, wall);
    s += rr(x + w / 2 - 3, base - h + 10, 6, 10, 3, '#3d405b');
    if (flag) {
      const fy = base - h - (cone ? w * 1.2 : 6);
      s += line2(f(x + w / 2), f(fy), f(x + w / 2), f(fy - 16), '#555', 1.5) + `<path d="M${f(x + w / 2)} ${f(fy - 16)}l12 4l-12 4z" fill="${flag}"/>`;
    }
    return s;
  }
  function island(cx, top, w, rnd, waterfall) {
    let s = `<path d="M${f(cx - w / 2)} ${top}Q${cx} ${top - 6} ${f(cx + w / 2)} ${top}L${f(cx + w * 0.3)} ${top + 24}L${f(cx + w * 0.1)} ${top + 50}L${cx} ${top + 62}L${f(cx - w * 0.15)} ${top + 44}L${f(cx - w * 0.35)} ${top + 22}Z" fill="#8d6e63"/>`;
    s += `<path d="M${f(cx - w / 2)} ${top}Q${cx} ${top - 6} ${f(cx + w / 2)} ${top}L${f(cx + w / 2 - 4)} ${top + 6}Q${cx} ${top + 2} ${f(cx - w / 2 + 4)} ${top + 6}Z" fill="#6ab04c"/>`;
    if (waterfall) s += rr(cx + w * 0.22, top + 2, 6, 54, 3, '#a0e7ff', 'opacity=".85"');
    for (let i = 0; i < 3; i++) s += `<ellipse cx="${f(cx + (rnd() - 0.5) * w * 1.3)}" cy="${f(top + 30 + rnd() * 40)}" rx="${f(16 + rnd() * 10)}" ry="7" fill="#fff" opacity=".85"/>`;
    return s;
  }
  THEMES.home = {
    name: '夢想之家', icon: '🏰', price: 1500,
    desc: '從紙箱屋蓋到城堡，最後是漂浮在天空的黃金城。',
    levels: [null,
      ['紙箱屋', '用紙箱搭的秘密基地。'],
      ['帳篷', '可以在野外過夜了。'],
      ['茅草屋', '用稻草蓋的小屋，遮風避雨。'],
      ['小木屋', '原木搭建，冬天也很溫暖。'],
      ['磚造小屋', '紅磚牆加上煙囪，大野狼也吹不倒。'],
      ['平房', '寬敞的一層樓房子，有自己的小院子。'],
      ['透天厝', '三層樓的透天，一家人住剛剛好。'],
      ['洋房', '有門廊和白色圍籬的漂亮洋房。'],
      ['別墅', '附帶游泳池的度假別墅。'],
      ['豪宅', '氣派的大宅，門口有羅馬柱。'],
      ['莊園', '有花園、大門和林蔭步道的莊園。'],
      ['城堡門樓', '兩座塔樓守護著大門。'],
      ['小城堡', '升起旗幟，屬於你的城堡。'],
      ['石造城堡', '四座塔樓和高聳的城牆。'],
      ['王城', '藍色尖塔林立的王國首都。'],
      ['皇宮', '金色圓頂閃閃發亮的宮殿。'],
      ['天空神殿', '建在雲上的神殿，開始散發金光。'],
      ['浮空城', '整座城堡飄浮在空中的島嶼上。'],
      ['天空之城', '瀑布從空中島嶼流下，壯觀無比。'],
      ['傳說黃金城', '全部用黃金打造的天空之城！'],
    ],
    draw(L, size = 200, fit = false) {
      const cx = 120, G = 196;
      const rnd = rng(L * 71 + 5);
      const fx = effects(L, cx, 110, rnd);
      let s = fx.back;
      const ground = (w, c = '#8bc34a') => `<ellipse cx="${cx}" cy="${G + 2}" rx="${w}" ry="9" fill="${c}" opacity=".55"/>`;
      const fence = (x0, x1) => { let t = ''; for (let x = x0; x <= x1; x += 7) t += rr(x, G - 12, 3, 12, 1, '#fff', 'stroke="#ccc" stroke-width=".8"'); return t + rr(x0, G - 9, x1 - x0 + 3, 2, 1, '#fff'); };
      const treeS = (x, h) => `<rect x="${x - 2}" y="${G - h * 0.45}" width="4" height="${h * 0.45}" fill="#8b5a2b"/><circle cx="${x}" cy="${G - h * 0.6}" r="${h * 0.3}" fill="#4caf50"/>`;
      switch (L) {
        case 1:
          s += ground(60) + `<path d="M84 196L84 140L156 140L156 196Z" fill="#c8a165" stroke="#a07c46" stroke-width="2"/><path d="M84 140L70 122L120 122L120 140Z" fill="#d8b47a"/><path d="M156 140L170 122L120 122L120 140Z" fill="#b88d55"/>`;
          s += rr(108, 160, 24, 36, 10, '#7a5a30') + `<text x="120" y="155" font-size="9" text-anchor="middle" fill="#7a5a30">FRAGILE</text>`;
          break;
        case 2:
          s += ground(70) + `<path d="M60 196L120 110L180 196Z" fill="#ff9f1c"/><path d="M120 110L104 196L136 196Z" fill="#cc7a00"/>` + line2(120, 110, 120, 100, '#555', 2) + line2(60, 196, 44, 198, '#999', 1);
          break;
        case 3:
          s += ground(70) + rr(80, 150, 80, 46, 4, '#d4a373') + rr(110, 166, 20, 30, 10, '#6b4423');
          s += `<path d="M66 156Q120 84 174 156Z" fill="#e9c46a" stroke="#c9a227" stroke-width="2"/>`;
          for (let i = 0; i < 8; i++) s += line2(80 + i * 12, 150, 90 + i * 8, 112, '#c9a227', 1);
          break;
        case 4: {
          s += ground(80);
          for (let i = 0; i < 6; i++) s += rr(74, 146 + i * 8.5, 92, 8, 4, i % 2 ? '#a0522d' : '#b5651d');
          s += `<path d="M66 147L120 108L174 147Z" fill="#6d4c41"/>` + rr(110, 168, 20, 28, 1.5, '#5d4037') + rr(82, 160, 18, 14, 1.5, '#bde0fe', 'stroke="#5d4037" stroke-width="2"');
          break;
        }
        case 5:
          s += ground(85) + rr(142, 100, 12, 30, 0, '#9e2a2b') + house(78, 196, 84, 56, '#c1543a', '#7b2d26', 'gable', { cols: 2, rows: 1, door: true });
          for (let i = 0; i < 6; i++) s += line2(78, 146 + i * 8, 162, 146 + i * 8, '#a8432e', 0.8);
          break;
        case 6:
          s += ground(100) + house(56, 196, 128, 56, '#f1e3d3', '#bc4749', 'hip', { cols: 4, rows: 1, door: true }) + fence(30, 50) + fence(190, 210);
          break;
        case 7:
          s += ground(80);
          s += house(88, 196, 64, 120, '#e9ecef', '#adb5bd', 'flat', { cols: 2, rows: 3, door: true, glass: '#a2d2ff' });
          for (let i = 0; i < 2; i++) s += rr(84, 104 + i * 32, 72, 4, 1, '#6c757d');
          s += rr(96, 174, 48, 22, 1, '#6c757d') + rr(98, 176, 44, 20, 0, '#adb5bd', 'stroke="#868e96" stroke-dasharray="2 3"');
          break;
        case 8:
          s += ground(105) + house(68, 196, 104, 84, '#fefae0', '#588157', 'gable', { cols: 3, rows: 2, door: true }) + rr(100, 160, 40, 4, 1, '#dda15e') + fence(24, 62) + fence(178, 216);
          s += line2(104, 164, 104, 196, '#dda15e', 3) + line2(136, 164, 136, 196, '#dda15e', 3);
          break;
        case 9:
          s += ground(110) + rr(140, 186, 76, 12, 4, '#4cc9f0') + house(36, 196, 110, 70, '#ffffff', '#e76f51', 'hip', { cols: 4, rows: 2, door: true, glass: '#90e0ef' });
          s += house(146, 186, 40, 46, '#fff', '#e76f51', 'flat', { cols: 1, rows: 1 }) + treeS(208, 60);
          break;
        case 10: case 11: {
          s += ground(115) + house(60, 196, 120, 94, '#f8f9fa', '#495057', 'hip', { cols: 5, rows: 3, door: true, arch: true });
          s += `<path d="M100 120L120 98L140 120Z" fill="#dee2e6" stroke="#adb5bd"/>`;
          for (let i = 0; i < 4; i++) s += rr(102 + i * 11, 150, 4, 46, 1, '#e9ecef', 'stroke="#ced4da"');
          if (L === 11) s += treeS(30, 70) + treeS(48, 56) + treeS(192, 56) + treeS(210, 70) + rr(16, 186, 4, 12, 0, '#333') + rr(220, 186, 4, 12, 0, '#333');
          break;
        }
        case 12:
          s += ground(110) + tower(62, 196, 34, 110, '#adb5bd', '#6a4c93', true, '#e63946') + tower(144, 196, 34, 110, '#adb5bd', '#6a4c93', true, '#e63946');
          s += house(94, 196, 52, 70, '#ced4da', '#6c757d', 'crenel', {}) + rr(108, 160, 24, 36, 12, '#5c3d2e');
          break;
        case 13:
          s += ground(110) + tower(52, 196, 30, 96, '#d6ccc2', '#3a86ff', true, '#ffbe0b') + tower(158, 196, 30, 96, '#d6ccc2', '#3a86ff', true, '#ffbe0b');
          s += house(82, 196, 76, 76, '#e3d5ca', '#3a86ff', 'crenel', { cols: 3, rows: 1, door: true, arch: true }) + tower(104, 120, 32, 40, '#e3d5ca', '#3a86ff', true, '#e63946');
          break;
        case 14:
          s += ground(118, '#7cb342') + house(40, 196, 160, 50, '#a8a29e', '#666', 'crenel', { door: true, arch: true });
          s += tower(26, 196, 28, 92, '#8d8680', '', false, '#e63946') + tower(186, 196, 28, 92, '#8d8680', '', false, '#e63946');
          s += tower(84, 146, 26, 50, '#a8a29e', '', false) + tower(130, 146, 26, 50, '#a8a29e', '', false) + tower(104, 146, 32, 80, '#bcb6b0', '#7b2cbf', true, '#ffbe0b');
          break;
        case 15: case 16: {
          const gold = L === 16;
          const wall = gold ? '#fff8e7' : '#e5e5e5', roof = gold ? '#e9b949' : '#1d4ed8';
          s += ground(118) + house(36, 196, 168, 60, wall, roof, 'crenel', { cols: 6, rows: 1, door: true, arch: true, doorColor: gold ? '#b8860b' : '#5c3d2e' });
          s += tower(22, 196, 26, 110, wall, roof, true, '#e63946') + tower(192, 196, 26, 110, wall, roof, true, '#e63946');
          s += tower(66, 136, 26, 50, wall, roof, true) + tower(148, 136, 26, 50, wall, roof, true);
          if (gold) s += `<path d="M94 116Q120 60 146 116Z" fill="#e9b949"/>` + rr(94, 116, 52, 24, 1, wall) + line2(120, 74, 120, 58, '#e9b949', 3) + `<circle cx="120" cy="56" r="4" fill="#e9b949"/>`;
          else s += tower(102, 136, 36, 74, wall, roof, true, '#ffbe0b');
          break;
        }
        case 17:
          s += `<circle cx="120" cy="120" r="96" fill="#dbeafe"/><ellipse cx="120" cy="190" rx="100" ry="16" fill="#fff" stroke="#c7d7ea"/><ellipse cx="70" cy="184" rx="40" ry="14" fill="#fff"/><ellipse cx="170" cy="184" rx="44" ry="14" fill="#fff"/>`;
          s += rr(56, 170, 128, 10, 1, '#f1f3f5') + rr(64, 162, 112, 8, 1, '#e9ecef') + rr(60, 92, 120, 10, 1, '#f1f3f5', 'stroke="#c9d1d9"') + `<path d="M56 92L120 62L184 92Z" fill="#fff" stroke="#c9d1d9" stroke-width="2"/><circle cx="120" cy="80" r="5" fill="#ffd95a"/>`;
          for (let i = 0; i < 6; i++) s += rr(66 + i * 20, 102, 9, 60, 2, '#fff', 'stroke="#b8c2cc"');
          break;
        default: { // 18–20：浮空城
          const gold = L === 20;
          const wall = gold ? '#ffe9a8' : '#e5e5e5', roof = gold ? '#f0b92e' : L === 19 ? '#2a9d8f' : '#5e60ce';
          const w = L === 18 ? 150 : 190;
          s += island(cx, 150, w, rnd, L >= 19);
          s += house(cx - 40, 148, 80, 44, wall, roof, 'crenel', { cols: 3, rows: 1, door: true, arch: true });
          s += tower(cx - 62, 148, 24, 80, wall, roof, true, '#e63946') + tower(cx + 38, 148, 24, 80, wall, roof, true, '#e63946') + tower(cx - 15, 104, 30, 40, wall, roof, true, '#ffbe0b');
          if (L >= 19) s += treeS(cx - 80, 40).replace(/196/g, '148') + treeS(cx + 80, 36).replace(/196/g, '148');
        }
      }
      s += fx.front;
      const vb = fit ? '10 50 220 160' : '0 0 240 230';
      return wrap(L, this.levels[L][0], size, vb, fx.defs, s);
    },
  };

  // 給其他主題檔（themes2.js）共用的繪圖工具
  window.THEME_KIT = { rng, f, shade, star, rr, effects, wrap, shadow, line2 };
})();
