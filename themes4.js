'use strict';
/* =========================================================
 * 成長主題：星球演化（2000 金幣）
 * 從宇宙塵埃、小隕石，一路長成行星、恆星，最後變成傳說黃金銀河
 * 共用 themes.js 的繪圖工具（window.THEME_KIT）
 * ========================================================= */
(function () {
  const { rng, f, shade, star, effects, wrap } = window.THEME_KIT;
  const THEMES = window.THEMES;
  let uid = 0;

  THEMES.planet = {
    name: '星球演化', icon: '🪐', price: 2000,
    desc: '從一粒宇宙塵埃開始，變成隕石、行星、恆星，最後成為閃耀的傳說黃金銀河。',
    levels: [null,
      ['宇宙塵埃', '漂浮在太空中的微小塵埃，一切從這裡開始。'],
      ['小石子', '塵埃聚在一起，變成一顆小石子。'],
      ['小隕石', '坑坑洞洞的小隕石，在太空中慢慢旋轉。'],
      ['流星', '衝進大氣層，拖著一道發亮的尾巴。'],
      ['小行星', '布滿隕石坑的小行星，越長越大。'],
      ['彗星', '冰和塵埃組成的彗星，拖著長長的藍色尾巴。'],
      ['衛星', '繞著行星轉的灰色衛星，表面滿是坑洞。'],
      ['岩石行星', '紅色的岩石行星，有峽谷和高山。'],
      ['火山行星', '地底的岩漿從裂縫湧出，整顆星球在發光。'],
      ['海洋行星', '星球冷卻下來，表面被大海覆蓋。'],
      ['生命星球', '有陸地、海洋和雲朵，生命在這裡誕生。'],
      ['環狀行星', '美麗的光環圍繞著行星。'],
      ['氣體巨行星', '巨大的氣體行星，表面有條紋和大紅斑。'],
      ['冰巨星', '寒冷的藍色冰巨星，帶著淡淡的光環。'],
      ['紅矮星', '一顆小小的恆星，發出溫暖的紅光。'],
      ['太陽', '照亮整個星系的恆星。'],
      ['藍巨星', '比太陽大好幾倍的藍色巨星，開始散發金光。'],
      ['星雲', '五彩的氣體雲，新的星星在這裡誕生。'],
      ['銀河', '上千億顆星星組成的螺旋銀河。'],
      ['傳說黃金銀河', '全宇宙最閃耀的傳說黃金銀河！'],
    ],
    draw(L, size = 200, fit = false) {
      const id = 'pl' + uid++;
      const rnd = rng(L * 37 + 11);
      const fx = effects(L, 120, 112, rnd);
      let defs = fx.defs, s = '', n = 0;
      const gid = () => `${id}-${n++}`;
      // 立體球：左上亮、右下暗
      const ball = (cx, cy, r, c) => {
        const g = gid();
        defs += `<radialGradient id="${g}" cx="35%" cy="32%" r="75%"><stop offset="0" stop-color="${shade(c, 55)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -70)}"/></radialGradient>`;
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${g})"/>`;
      };
      // 發光（越外面越透明）
      const glow = (cx, cy, r, c, o = 0.8) => {
        const g = gid();
        defs += `<radialGradient id="${g}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${g})"/>`;
      };
      // 只畫在球裡面的東西（條紋、陸地、裂縫）
      const clip = (cx, cy, r, inner) => {
        const g = gid();
        defs += `<clipPath id="${g}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`;
        return `<g clip-path="url(#${g})">${inner}</g>`;
      };
      const crater = (x, y, r, c) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${shade(c, -35)}"/><circle cx="${f(x - r * 0.25)}" cy="${f(y - r * 0.25)}" r="${f(r * 0.7)}" fill="${shade(c, -15)}"/>`;
      const rock = (cx, cy, r, c, k) => {
        // 凹凸不平的石頭外形
        let d = '';
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2, rr = r * (0.82 + rnd() * 0.3);
          d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ' ' + f(cy + Math.sin(a) * rr * 0.9);
        }
        const g = gid();
        defs += `<radialGradient id="${g}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${shade(c, 45)}"/><stop offset="1" stop-color="${shade(c, -55)}"/></radialGradient>`;
        let t = `<path d="${d}Z" fill="url(#${g})" stroke="${shade(c, -60)}" stroke-width="1.5" stroke-linejoin="round"/>`;
        for (let i = 0; i < k; i++) t += crater(cx + (rnd() - 0.5) * r, cy + (rnd() - 0.5) * r * 0.8, r * (0.1 + rnd() * 0.12), c);
        return t;
      };

      // 背景：深色宇宙，等級越高星星越多
      s += `<rect x="0" y="0" width="240" height="230" rx="12" fill="${L >= 18 ? '#0a0624' : '#0b132b'}"/>`;
      for (let i = 0; i < 18 + L * 2; i++) s += `<circle cx="${f(rnd() * 240)}" cy="${f(rnd() * 230)}" r="${f(0.4 + rnd() * 1.1)}" fill="#fff" opacity="${f(0.35 + rnd() * 0.6)}"/>`;
      s += fx.back;

      const cx = 120, cy = 112;
      switch (L) {
        case 1:
          for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, d = rnd() * 34; s += `<circle cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d)}" r="${f(1 + rnd() * 2.4)}" fill="#c9b79c" opacity="${f(0.5 + rnd() * 0.5)}"/>`; }
          s += glow(cx, cy, 40, '#e9d8a6', 0.25);
          break;
        case 2: s += rock(cx, cy, 22, '#8d7b68', 1); break;
        case 3: s += rock(cx, cy, 38, '#7f6a58', 4); break;
        case 4: {
          const g = gid();
          defs += `<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd166" stop-opacity="0"/><stop offset="1" stop-color="#ff9f1c"/></linearGradient>`;
          s += `<path d="M30 30L134 106L120 122Z" fill="url(#${g})"/>` + glow(140, 120, 34, '#ffb703', 0.7) + rock(140, 120, 20, '#9c6644', 2);
          break;
        }
        case 5: s += rock(cx, cy, 54, '#6c757d', 7); break;
        case 6: {
          const g = gid();
          defs += `<linearGradient id="${g}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#90e0ef"/><stop offset="1" stop-color="#90e0ef" stop-opacity="0"/></linearGradient>`;
          s += `<path d="M150 90Q90 120 20 210L60 210Q110 140 160 104Z" fill="url(#${g})" opacity=".85"/><path d="M146 84Q100 130 70 210L90 210Q118 140 158 98Z" fill="#e0fbfc" opacity=".35"/>`;
          s += glow(156, 92, 36, '#caf0f8', 0.8) + ball(156, 92, 18, '#a8dadc');
          break;
        }
        case 7: {
          s += ball(cx, cy, 58, '#adb5bd');
          let t = '';
          for (let i = 0; i < 8; i++) t += crater(cx - 40 + rnd() * 80, cy - 40 + rnd() * 80, 5 + rnd() * 9, '#adb5bd');
          s += clip(cx, cy, 58, t);
          break;
        }
        case 8: {
          s += ball(cx, cy, 62, '#c1440e');
          s += clip(cx, cy, 62, `<path d="M58 100Q100 92 130 112T190 104" stroke="#7f2704" stroke-width="5" fill="none" opacity=".7"/><path d="M70 140Q110 130 150 146" stroke="#7f2704" stroke-width="3" fill="none" opacity=".6"/>` + crater(150, 80, 8, '#c1440e') + crater(96, 132, 6, '#c1440e') + `<ellipse cx="120" cy="54" rx="22" ry="6" fill="#fff" opacity=".7"/>`);
          break;
        }
        case 9: {
          s += glow(cx, cy, 92, '#ff5400', 0.45) + ball(cx, cy, 64, '#3d2b1f');
          let t = '';
          for (let i = 0; i < 7; i++) { const y = 62 + i * 15; t += `<path d="M${f(50 + rnd() * 20)} ${y}Q${f(100 + rnd() * 30)} ${f(y + (rnd() - 0.5) * 20)} ${f(180 + rnd() * 20)} ${f(y + (rnd() - 0.5) * 14)}" stroke="#ff7b00" stroke-width="${f(2 + rnd() * 2.5)}" fill="none" stroke-linecap="round"/>`; }
          s += clip(cx, cy, 64, t + `<circle cx="96" cy="88" r="7" fill="#ffba08"/><circle cx="146" cy="134" r="5" fill="#ffba08"/>`);
          break;
        }
        case 10: {
          s += glow(cx, cy, 84, '#4cc9f0', 0.35) + ball(cx, cy, 64, '#1d6fb8');
          s += clip(cx, cy, 64, `<path d="M60 96q30 -8 60 0t60 0" stroke="#fff" stroke-width="6" fill="none" opacity=".45" stroke-linecap="round"/><path d="M80 140q30 -6 70 2" stroke="#fff" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>`);
          break;
        }
        case 11: {
          s += glow(cx, cy, 86, '#4cc9f0', 0.4) + ball(cx, cy, 66, '#1e6fbf');
          s += clip(cx, cy, 66, `<path d="M70 70Q96 60 112 80T104 120Q86 130 72 112T70 70Z" fill="#52b788"/><path d="M130 116Q160 104 178 124T160 168Q138 172 128 150T130 116Z" fill="#40916c"/><path d="M146 62q14 -4 22 6t-8 14q-12 2 -14 -20Z" fill="#74c69d"/>` +
            `<path d="M56 96q34 -10 70 -2" stroke="#fff" stroke-width="7" fill="none" opacity=".75" stroke-linecap="round"/><path d="M100 150q30 -8 70 0" stroke="#fff" stroke-width="6" fill="none" opacity=".7" stroke-linecap="round"/>`);
          break;
        }
        case 12: {
          const ring = (front) => `<ellipse cx="${cx}" cy="${cy}" rx="104" ry="26" fill="none" stroke="#e9c46a" stroke-width="10" opacity=".9" ${front ? `clip-path="url(#${id}-front)"` : ''}/><ellipse cx="${cx}" cy="${cy}" rx="88" ry="20" fill="none" stroke="#f4e3b1" stroke-width="4" opacity=".8" ${front ? `clip-path="url(#${id}-front)"` : ''}/>`;
          defs += `<clipPath id="${id}-front"><rect x="0" y="${cy}" width="240" height="120"/></clipPath>`;
          s += ring(false) + ball(cx, cy, 50, '#d4a373') + clip(cx, cy, 50, `<rect x="60" y="92" width="120" height="8" fill="#bc8a5f" opacity=".6"/><rect x="60" y="120" width="120" height="6" fill="#bc8a5f" opacity=".5"/>`) + ring(true);
          break;
        }
        case 13: {
          s += ball(cx, cy, 72, '#d9a066');
          let t = '';
          const cols = ['#b5793d', '#f1d3a5', '#c98b52', '#e9c08a', '#a8642c', '#f3dcb5'];
          for (let i = 0; i < 9; i++) t += `<rect x="40" y="${44 + i * 16}" width="160" height="${f(7 + rnd() * 6)}" fill="${cols[i % 6]}" opacity=".75"/>`;
          s += clip(cx, cy, 72, t + `<ellipse cx="148" cy="134" rx="16" ry="9" fill="#c0392b"/><ellipse cx="148" cy="134" rx="9" ry="5" fill="#e76f51"/>`);
          break;
        }
        case 14: {
          s += `<ellipse cx="${cx}" cy="${cy}" rx="96" ry="14" fill="none" stroke="#bde0fe" stroke-width="2" opacity=".6" transform="rotate(-18 ${cx} ${cy})"/>`;
          s += glow(cx, cy, 86, '#90e0ef', 0.35) + ball(cx, cy, 60, '#4895ef');
          s += clip(cx, cy, 60, `<rect x="50" y="96" width="140" height="10" fill="#bde0fe" opacity=".35"/><rect x="50" y="128" width="140" height="6" fill="#bde0fe" opacity=".3"/><ellipse cx="96" cy="130" rx="10" ry="6" fill="#023e8a" opacity=".5"/>`);
          break;
        }
        case 15: s += glow(cx, cy, 90, '#ff4d6d', 0.6) + ball(cx, cy, 44, '#e5383b'); break;
        case 16: case 17: {
          const sun = L === 16, c = sun ? '#ffb703' : '#4cc9f0', core = sun ? '#ffd60a' : '#caf0f8';
          for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2, r1 = sun ? 60 : 70, r2 = r1 + (i % 2 ? 16 : 26);
            s += `<line x1="${f(cx + Math.cos(a) * r1)}" y1="${f(cy + Math.sin(a) * r1)}" x2="${f(cx + Math.cos(a) * r2)}" y2="${f(cy + Math.sin(a) * r2)}" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
          }
          s += glow(cx, cy, sun ? 100 : 112, c, 0.7) + ball(cx, cy, sun ? 54 : 64, core);
          break;
        }
        case 18: {
          const cs = ['#f72585', '#7209b7', '#4361ee', '#4cc9f0', '#ff9e00'];
          for (let i = 0; i < 9; i++) s += glow(f(50 + rnd() * 140), f(50 + rnd() * 130), f(40 + rnd() * 36), cs[i % 5], 0.55);
          for (let i = 0; i < 6; i++) s += star(50 + rnd() * 140, 50 + rnd() * 130, 3 + rnd() * 4, '#fff');
          break;
        }
        case 19: case 20: {
          const gold = L === 20;
          const arm = gold ? '#ffd95a' : '#a2d2ff', arm2 = gold ? '#fff3b0' : '#e0aaff';
          s += glow(cx, cy, 104, gold ? '#ffd95a' : '#7b2cbf', 0.45);
          // 螺旋手臂：用很多小星點排成兩條螺旋
          for (let k = 0; k < 2; k++) {
            for (let i = 0; i < 70; i++) {
              const t = i / 70, a = t * 4.2 + k * Math.PI, r = 8 + t * 92;
              const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.62;
              s += `<circle cx="${f(x + (rnd() - 0.5) * 8)}" cy="${f(y + (rnd() - 0.5) * 6)}" r="${f(1 + (1 - t) * 2.6 + rnd())}" fill="${i % 3 ? arm : arm2}" opacity="${f(0.45 + (1 - t) * 0.5)}"/>`;
            }
          }
          s += glow(cx, cy, 34, gold ? '#fff7d6' : '#ffffff', 0.95);
          break;
        }
      }
      s += fx.front;
      return wrap(L, this.levels[L][0], size, fit ? '10 10 220 205' : '0 0 240 230', defs, s);
    },
  };
})();
