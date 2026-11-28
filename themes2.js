'use strict';
/* =========================================================
 * 更多成長主題：文字的旅程、航海之路、神鳥養成
 * 共用 themes.js 的繪圖工具（window.THEME_KIT）
 * ========================================================= */
(function () {
  const { rng, f, shade, star, rr, effects, wrap, shadow, line2 } = window.THEME_KIT;
  const THEMES = window.THEMES;
  let uid = 0;
  const txt = (x, y, t, size, color, extra = '') =>
    `<text x="${f(x)}" y="${f(y)}" font-size="${size}" text-anchor="middle" fill="${color}" font-family="'Noto Serif TC','PMingLiU',serif" ${extra}>${t}</text>`;

  /* =========================================================
   * 文字的旅程（600 金幣）：書寫工具的演進
   * ========================================================= */
  THEMES.writing = {
    name: '文字的旅程', icon: '✍️', price: 600,
    desc: '從結繩記事、甲骨文、毛筆，一路演進到電腦和傳說黃金鍵盤。',
    levels: [null,
      ['結繩記事', '在繩子上打結，記下重要的事。'],
      ['甲骨文', '把文字刻在龜甲和獸骨上。'],
      ['竹簡', '一片片竹子用繩子串起來，就是一本書。'],
      ['毛筆與硯台', '磨好墨，提筆寫字。'],
      ['羽毛筆', '沾一下墨水，在羊皮紙上書寫。'],
      ['鉛筆', '寫錯了用橡皮擦擦掉就好。'],
      ['鋼筆', '流暢的墨水，寫出漂亮的字。'],
      ['活字印刷', '一個個排好的字模，可以印出一整本書。'],
      ['打字機', '喀噠喀噠，每一鍵都打在紙上。'],
      ['中文打字機', '一整盤的鉛字，要先找到字才能打。'],
      ['大型電腦', '一整個房間大的電腦，磁帶轉個不停。'],
      ['個人電腦', '映像管螢幕上閃著綠色的字。'],
      ['筆記型電腦', '輕薄的筆電，帶著到處都能打字。'],
      ['機械鍵盤', '清脆的按鍵聲加上 RGB 燈光。'],
      ['平板與觸控筆', '直接在螢幕上手寫和畫畫。'],
      ['電競桌機', '曲面螢幕配上發光主機，打字速度破表。'],
      ['全息投影鍵盤', '鍵盤直接投影在桌面上，開始散發金光。'],
      ['量子電腦', '金色的量子電腦，一瞬間算完所有字碼。'],
      ['腦機介面', '只要想一想，字就出現在螢幕上。'],
      ['傳說黃金鍵盤', '鍵帽刻著倉頡字根的黃金鍵盤！'],
    ],
    draw(L, size = 200, fit = false) {
      const cx = 120;
      const rnd = rng(L * 89 + 17);
      const fx = effects(L, cx, 110, rnd);
      let defs = fx.defs, s = fx.back + shadow(cx, 200, 80);
      const keys = (x, y, cols, rows, w, h, gap, color, colorFn) => {
        let t = '';
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          t += rr(x + c * (w + gap) + (r % 2) * 3, y + r * (h + gap), w, h, 2, colorFn ? colorFn(r, c) : color);
        }
        return t;
      };
      switch (L) {
        case 1:
          s += rr(50, 50, 140, 8, 4, '#8b5a2b');
          for (let i = 0; i < 5; i++) {
            const x = 66 + i * 27, len = 90 + (i % 3) * 25;
            s += line2(x, 56, x + (i % 2 ? 3 : -3), 56 + len, '#c9a227', 4);
            for (let k = 0; k < 1 + ((i * 7) % 4); k++) s += `<circle cx="${f(x + (i % 2 ? 1 : -1) * k * 0.7)}" cy="${f(80 + k * 24)}" r="6" fill="#a47c1b"/>`;
          }
          break;
        case 2:
          s += `<ellipse cx="120" cy="125" rx="72" ry="58" fill="#e8d5b0" stroke="#b59f72" stroke-width="3"/>`;
          s += `<path d="M120 70L120 180M60 110L180 110M66 145L174 145M85 78L85 170M155 78L155 170" stroke="#c9b386" stroke-width="2"/>`;
          for (const [x, y, t] of [[100, 100, '日'], [140, 100, '月'], [100, 136, '人'], [140, 136, '大'], [120, 165, '王']]) s += txt(x, y, t, 20, '#6b4f2a', 'font-weight="700"');
          break;
        case 3:
          for (let i = 0; i < 9; i++) {
            const x = 40 + i * 18;
            s += rr(x, 60, 15, 120, 2, i % 2 ? '#d8c27a' : '#e2cd86', 'stroke="#b59f50" stroke-width="1"');
            for (let k = 0; k < 4; k++) s += txt(x + 7.5, 82 + k * 25, '日月水火木金土人心'[(i + k) % 9], 11, '#3d2f12');
          }
          s += line2(36, 76, 206, 76, '#7a5a30', 2) + line2(36, 164, 206, 164, '#7a5a30', 2);
          break;
        case 4:
          s += rr(50, 140, 90, 50, 10, '#2b2b2b') + `<ellipse cx="95" cy="158" rx="30" ry="10" fill="#111"/>` + rr(150, 150, 50, 14, 4, '#3a3a3a');
          s += `<g transform="rotate(-40 150 110)">${rr(140, 30, 12, 110, 4, '#c8a165')}${rr(138, 128, 16, 10, 2, '#7a5a30')}<path d="M138 138Q146 172 154 138Z" fill="#111"/></g>`;
          s += txt(175, 120, '永', 30, '#111', 'font-weight="700"');
          break;
        case 5:
          s += rr(40, 150, 120, 44, 4, '#f3e3c3', 'stroke="#d4b98a"') + `<path d="M50 166q20 -6 40 0t40 0M50 178q20 -6 40 0t40 0" stroke="#7a5a30" fill="none" stroke-width="1.5"/>`;
          s += `<path d="M160 196L160 160Q160 150 170 150L186 150Q196 150 196 160L196 196Z" fill="#2b2d42"/>` + rr(170, 140, 16, 12, 2, '#555');
          s += `<path d="M178 145Q150 80 110 40Q150 70 168 100Q172 120 178 145Z" fill="#f8f9fa" stroke="#adb5bd" stroke-width="2"/><path d="M178 145Q150 90 112 42" stroke="#adb5bd" stroke-width="1.5" fill="none"/>`;
          break;
        case 6:
          s += `<g transform="rotate(-35 120 120)">${rr(40, 108, 150, 24, 3, '#ffc300')}${rr(30, 108, 14, 24, 3, '#e5989b')}${rr(42, 108, 10, 24, 0, '#adb5bd')}<path d="M190 108L222 120L190 132Z" fill="#f1d8b6"/><path d="M212 116L222 120L212 124Z" fill="#333"/><path d="M40 116h150M40 124h150" stroke="#e0a800" stroke-width="1"/></g>`;
          s += `<path d="M150 186q20 -14 40 0t40 0" stroke="#555" fill="none" stroke-width="2"/>`;
          break;
        case 7:
          s += `<path d="M40 180q30 -30 60 -10t60 -20" stroke="#1d3557" fill="none" stroke-width="3"/>`;
          s += `<g transform="rotate(-40 120 110)">${rr(50, 98, 120, 24, 10, '#1b1b1b')}${rr(90, 98, 8, 24, 0, '#e9b949')}<path d="M170 100L206 110L170 120Z" fill="#e9b949"/>${line2(172, 110, 204, 110, '#7a5a10', 1.2)}${rr(60, 96, 50, 4, 2, '#e9b949')}</g>`;
          break;
        case 8: {
          s += rr(40, 60, 160, 128, 6, '#8b5a2b');
          const chars = '倉頡練習打字日月金木水火土竹戈十';
          for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
            const x = 50 + c * 37, y = 68 + r * 29;
            s += rr(x, y, 33, 26, 3, '#c8a165', 'stroke="#7a5a30"') + txt(x + 16.5, y + 20, chars[r * 4 + c], 17, '#3d2f12', 'font-weight="700"');
          }
          break;
        }
        case 9:
          s += rr(70, 34, 100, 70, 2, '#fff', 'stroke="#ddd"') + `<path d="M82 52h70M82 64h60M82 76h66" stroke="#555" stroke-width="2"/>`;
          s += rr(56, 96, 128, 14, 7, '#333') + `<path d="M50 110L190 110L206 188L34 188Z" fill="#2f3e46"/>`;
          for (let r = 0; r < 3; r++) for (let c = 0; c < 9 - r; c++) s += `<circle cx="${f(62 + r * 9 + c * 15)}" cy="${f(130 + r * 18)}" r="6" fill="#f1faee" stroke="#111" stroke-width="2"/>`;
          s += rr(90, 178, 60, 6, 3, '#f1faee');
          break;
        case 10:
          s += rr(30, 120, 180, 70, 4, '#556b2f') + keys(36, 126, 24, 8, 5.5, 6, 1.4, '#e9e5d6');
          s += rr(60, 60, 120, 56, 2, '#fff', 'stroke="#ddd"') + txt(120, 92, '倉頡大師', 18, '#333') + rr(50, 108, 140, 10, 5, '#333');
          s += `<path d="M120 126L120 116" stroke="#333" stroke-width="3"/>`;
          break;
        case 11:
          for (let i = 0; i < 3; i++) {
            const x = 30 + i * 62;
            s += rr(x, 40, 56, 150, 3, '#d6d6d6', 'stroke="#999"');
            if (i !== 1) s += `<circle cx="${x + 28}" cy="72" r="16" fill="#555"/><circle cx="${x + 28}" cy="72" r="5" fill="#ccc"/><circle cx="${x + 28}" cy="112" r="16" fill="#555"/><circle cx="${x + 28}" cy="112" r="5" fill="#ccc"/>`;
            else for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) s += `<circle cx="${x + 12 + c * 11}" cy="${54 + r * 12}" r="3" fill="${['#ff595e', '#ffca3a', '#8ac926', '#1982c4'][(r + c) % 4]}"/>`;
            s += rr(x + 8, 150, 40, 30, 2, '#bbb');
          }
          break;
        case 12:
          s += rr(56, 30, 128, 104, 10, '#e8e0c8', 'stroke="#b8ae90" stroke-width="2"') + rr(68, 42, 104, 78, 6, '#0b2e13');
          for (let i = 0; i < 5; i++) s += rr(76, 50 + i * 13, 30 + ((i * 37) % 60), 5, 1, '#33ff66');
          s += rr(100, 134, 40, 12, 2, '#d8d0b8') + rr(46, 160, 148, 30, 4, '#e8e0c8', 'stroke="#b8ae90"') + keys(52, 165, 16, 3, 7, 5, 1.6, '#cfc6aa');
          break;
        case 13:
          s += `<path d="M64 40L176 40Q182 40 182 46L182 132L58 132L58 46Q58 40 64 40Z" fill="#adb5bd"/>` + rr(64, 46, 112, 80, 2, '#1e1e2e');
          for (let i = 0; i < 6; i++) s += rr(72 + (i % 3) * 8, 54 + i * 11, 30 + ((i * 29) % 50), 5, 2, ['#89b4fa', '#f38ba8', '#a6e3a1', '#f9e2af'][i % 4]);
          s += `<path d="M58 132L182 132L204 170L36 170Z" fill="#ced4da"/>` + keys(62, 138, 12, 3, 8, 6, 1.6, '#868e96') + rr(100, 160, 40, 6, 2, '#adb5bd');
          break;
        case 14: {
          s += rr(26, 96, 188, 80, 10, '#22223b');
          const rgb = ['#ff595e', '#ff924c', '#ffca3a', '#8ac926', '#52a675', '#1982c4', '#4267ac', '#6a4c93'];
          s += keys(34, 104, 13, 5, 11, 11, 2.2, '', (r, c) => rgb[(r + c) % rgb.length]);
          s += `<rect x="26" y="96" width="188" height="80" rx="10" fill="none" stroke="#ff4d6d" stroke-width="2" opacity=".7"/>`;
          break;
        }
        case 15:
          s += rr(50, 40, 140, 150, 12, '#1b1b1b') + rr(58, 48, 124, 134, 6, '#fefae0');
          s += `<path d="M76 150Q90 90 120 120T170 70" stroke="#e76f51" stroke-width="4" fill="none" stroke-linecap="round"/>` + txt(110, 90, '倉', 34, '#264653');
          s += `<g transform="rotate(35 176 80)">${rr(172, 30, 8, 96, 4, '#e9ecef', 'stroke="#adb5bd"')}<path d="M172 126L176 138L180 126Z" fill="#333"/></g>`;
          break;
        case 16: {
          const gid = 'g' + uid++;
          defs += `<linearGradient id="${gid}" x1="0" x2="1"><stop offset="0" stop-color="#7209b7"/><stop offset=".5" stop-color="#3a0ca3"/><stop offset="1" stop-color="#4cc9f0"/></linearGradient>`;
          s += `<path d="M24 50Q120 34 216 50L216 128Q120 116 24 128Z" fill="#111"/><path d="M30 56Q120 42 210 56L210 122Q120 110 30 122Z" fill="url(#${gid})"/>`;
          s += rr(112, 126, 16, 26, 2, '#333') + rr(84, 150, 72, 6, 3, '#333') + rr(40, 164, 130, 26, 5, '#1b1b1b') + keys(46, 168, 14, 2, 7, 8, 1.4, '', (r, c) => ['#ff4d6d', '#4cc9f0', '#80ffdb'][(r + c) % 3]);
          s += rr(180, 110, 34, 80, 4, '#1b1b1b', 'stroke="#4cc9f0" stroke-width="2"') + `<circle cx="197" cy="130" r="9" fill="none" stroke="#ff4d6d" stroke-width="3"/><circle cx="197" cy="158" r="9" fill="none" stroke="#80ffdb" stroke-width="3"/>`;
          break;
        }
        case 17:
          s += rr(104, 150, 32, 20, 6, '#2b2d42') + `<circle cx="120" cy="156" r="4" fill="#29e0ff"/><path d="M108 156L40 196L200 196L132 156Z" fill="#29e0ff" opacity=".18"/>`;
          for (let r = 0; r < 3; r++) for (let c = 0; c < 10 - r; c++) s += rr(54 + r * 6 + c * 13.5, 172 + r * 8, 11, 6, 1.5, 'none', 'stroke="#29e0ff" stroke-width="1.2"');
          s += rr(56, 40, 128, 90, 6, 'rgba(41,224,255,.12)', 'stroke="#29e0ff" stroke-width="2"') + txt(120, 96, '倉頡', 30, '#29e0ff');
          break;
        case 18:
          for (let i = 0; i < 5; i++) {
            const w = 130 - i * 22, y = 40 + i * 30;
            s += rr(120 - w / 2, y, w, 12, 3, '#e9b949', 'stroke="#c98d1e"');
            if (i < 4) for (let k = 0; k < 5 - i; k++) s += line2(f(120 - w / 2 + 10 + k * ((w - 20) / (4 - i || 1))), y + 12, f(120 - w / 2 + 14 + k * ((w - 28) / (4 - i || 1))), y + 30, '#d9a21f', 2.5);
          }
          s += `<path d="M110 160L130 160L124 186L116 186Z" fill="#c98d1e"/>` + line2(120, 20, 120, 40, '#999', 3);
          break;
        case 19:
          s += `<path d="M60 190L60 150Q40 140 44 110Q46 60 92 52Q140 46 148 96L158 116L148 120Q150 140 140 146L134 150L134 190Z" fill="#cdb4db"/>`;
          s += `<path d="M48 88Q90 40 146 86" stroke="#2b2d42" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="96" cy="58" r="7" fill="#29e0ff"/>`;
          for (let i = 0; i < 3; i++) s += `<path d="M${152 + i * 14} ${70 - i * 4}q8 14 0 28" stroke="#29e0ff" stroke-width="3" fill="none" opacity="${1 - i * 0.25}"/>`;
          s += rr(180, 60, 50, 40, 6, 'rgba(41,224,255,.15)', 'stroke="#29e0ff" stroke-width="2"') + txt(205, 88, '字', 22, '#29e0ff');
          break;
        default: { // 20
          s += rr(22, 100, 196, 80, 12, '#f0b92e', 'stroke="#c98d1e" stroke-width="3"');
          const rad = '手田水口廿卜山戈人心日尸木火土竹十大中重難金女月弓一';
          let k = 0;
          for (let r = 0; r < 3; r++) for (let c = 0; c < 9 - (r === 2 ? 2 : 0); c++) {
            const x = 32 + c * 20 + r * 6, y = 110 + r * 22;
            s += rr(x, y, 17, 18, 3, '#fff1b8', 'stroke="#d9a21f"') + txt(x + 8.5, y + 14, rad[k++ % rad.length], 11, '#7a4f1e', 'font-weight="700"');
          }
          for (let i = 0; i < 5; i++) s += star(40 + i * 40, 90 + (i % 2) * 6, 5, '#fff6c8');
        }
      }
      s += fx.front;
      return wrap(L, this.levels[L][0], size, fit ? '18 22 204 184' : '0 0 240 230', defs, s);
    },
  };

  /* =========================================================
   * 航海之路（1200 金幣）
   * ========================================================= */
  THEMES.ship = {
    name: '航海之路', icon: '⛵', price: 1200,
    desc: '從紙船、獨木舟出發，航向海盜船、郵輪、航空母艦，最後是黃金方舟。',
    levels: [null,
      ['紙船', '用紙摺的小船，放進水溝裡漂呀漂。'],
      ['木筏', '幾根木頭綁在一起，也能出海。'],
      ['獨木舟', '一支槳，划向遠方。'],
      ['小漁船', '每天早上出海捕魚。'],
      ['小帆船', '張開帆，讓風帶你前進。'],
      ['雙桅帆船', '兩根桅桿，航行得更快更穩。'],
      ['龍舟', '鼓聲咚咚，大家一起用力划！'],
      ['海盜船', '升起骷髏旗，尋找傳說中的寶藏。'],
      ['大帆船', '三根桅桿掛滿白帆，橫渡大洋。'],
      ['蒸汽輪船', '煙囪冒著煙，大輪子轉個不停。'],
      ['快艇', '乘風破浪，速度飛快。'],
      ['豪華遊艇', '在甲板上曬太陽，享受海風。'],
      ['渡輪', '載著上百位乘客來回兩岸。'],
      ['貨櫃輪', '堆滿貨櫃，把貨物送到世界各地。'],
      ['豪華郵輪', '像一座海上城市的超大郵輪。'],
      ['破冰船', '紅色的船身在冰海中開出航道。'],
      ['航空母艦', '甲板上停滿了飛機，開始散發金光。'],
      ['潛水艇', '潛入深海，探索未知的世界。'],
      ['未來水翼船', '船身浮在水面上飛馳，像在飛行。'],
      ['傳說黃金方舟', '全身黃金打造的傳說之船！'],
    ],
    draw(L, size = 200, fit = false) {
      const cx = 120, W = 172; // 水面高度
      const rnd = rng(L * 43 + 9);
      const fx = effects(L, cx, 105, rnd);
      let s = fx.back;
      const sub = L === 18;
      const waves = (front) => {
        const y = sub ? 40 : W;
        let p = `M0 ${y}`;
        for (let x = 0; x <= 240; x += 20) p += `q5 -5 10 0t10 0`;
        p += 'L240 230L0 230Z';
        return front
          ? `<path d="${p}" fill="#4895ef" opacity="${sub ? 0.35 : 0.75}" transform="translate(0 ${sub ? 0 : 8})"/>`
          : `<path d="${p}" fill="#90e0ef" opacity=".6" transform="translate(-8 0)"/>`;
      };
      const hull = (x0, x1, deck, depth, color, bow = 18, stripe) => {
        let t = `<path d="M${f(x0)} ${f(deck)}L${f(x1 + bow)} ${f(deck - 3)}L${f(x1)} ${f(deck + depth)}L${f(x0 + 6)} ${f(deck + depth)}Z" fill="${color}" stroke="${shade(color, -40)}" stroke-width="2"/>`;
        if (stripe) t += line2(f(x0 + 2), f(deck + depth * 0.62), f(x1 + bow * 0.4), f(deck + depth * 0.62), stripe, 3);
        return t;
      };
      const cabin = (x, y, w, h, color, wins = 0, winColor = '#bde0fe') => {
        let t = rr(x, y, w, h, 2, color, `stroke="${shade(color, -35)}" stroke-width="1.5"`);
        for (let i = 0; i < wins; i++) t += rr(x + 4 + i * ((w - 8) / wins), y + h * 0.3, (w - 8) / wins - 3, h * 0.38, 1.5, winColor);
        return t;
      };
      const mast = (x, top, base) => line2(x, top, x, base, '#6b4423', 3);
      const tri = (x, top, bottom, w, color) => `<path d="M${f(x + 2)} ${f(top)}L${f(x + 2)} ${f(bottom)}L${f(x + 2 + w)} ${f(bottom)}Z" fill="${color}" stroke="${shade(color, -30)}" stroke-width="1"/>`;
      const sq = (x, y, w, h, color) => `<path d="M${f(x - w / 2)} ${f(y)}Q${f(x)} ${f(y + 6)} ${f(x + w / 2)} ${f(y)}L${f(x + w / 2 + 3)} ${f(y + h)}Q${f(x)} ${f(y + h + 7)} ${f(x - w / 2 - 3)} ${f(y + h)}Z" fill="${color}" stroke="${shade(color, -30)}" stroke-width="1"/>`;
      const chimney = (x, top, w, h, color, band) => rr(x, top, w, h, 2, color) + (band ? rr(x, top + 4, w, 5, 0, band) : '');
      const smoke = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#ccc" opacity=".8"/><circle cx="${x - 9}" cy="${y - 10}" r="9" fill="#ddd" opacity=".7"/><circle cx="${x - 22}" cy="${y - 16}" r="11" fill="#eee" opacity=".6"/>`;

      s += waves(false);
      switch (L) {
        case 1:
          s += `<path d="M80 150L160 150L146 172L94 172Z" fill="#fff" stroke="#bbb" stroke-width="2"/><path d="M120 108L100 150L140 150Z" fill="#f8f9fa" stroke="#bbb" stroke-width="2"/><path d="M120 108L120 150" stroke="#ccc"/>`;
          break;
        case 2:
          for (let i = 0; i < 6; i++) s += rr(64 + i * 19, 158, 18, 14, 6, i % 2 ? '#a47148' : '#8b5a2b');
          s += line2(80, 162, 176, 162, '#5c3d2e', 2) + mast(120, 96, 160) + sq(120, 104, 40, 38, '#f1e3c4');
          break;
        case 3:
          s += `<path d="M50 162Q120 186 190 162Q186 172 178 176L62 176Q54 172 50 162Z" fill="#a0522d" stroke="#6b3a1f" stroke-width="2"/>`;
          s += `<circle cx="118" cy="146" r="9" fill="#f4c095"/>` + rr(110, 154, 16, 14, 4, '#e63946') + line2(98, 132, 146, 186, '#6b4423', 3) + `<ellipse cx="146" cy="188" rx="5" ry="9" fill="#6b4423" transform="rotate(-40 146 188)"/>`;
          break;
        case 4:
          s += hull(60, 168, 150, 26, '#f1faee', 16, '#1d4ed8') + cabin(116, 124, 40, 26, '#e63946', 2) + line2(84, 150, 60, 98, '#555', 2) + `<path d="M60 98Q48 130 52 170" stroke="#999" fill="none" stroke-width="1"/>`;
          break;
        case 5:
          s += hull(68, 166, 152, 22, '#ffffff', 16, '#e63946') + mast(116, 60, 152) + tri(116, 64, 146, 50, '#fefae0') + tri(114, 74, 146, -40, '#fefae0');
          break;
        case 6:
          s += hull(56, 176, 152, 24, '#2b2d42', 18, '#e9c46a') + mast(96, 60, 152) + mast(146, 46, 152) + tri(96, 66, 146, 40, '#fefae0') + tri(146, 52, 146, 44, '#fefae0') + tri(146, 60, 146, -42, '#f1e3c4');
          break;
        case 7:
          s += hull(30, 186, 156, 16, '#d62828', 10, '#ffd166');
          s += `<path d="M196 152Q214 132 208 116Q222 120 220 136Q228 132 226 146Q216 150 204 160Z" fill="#2a9d8f" stroke="#1b5e57" stroke-width="2"/><circle cx="214" cy="130" r="2.5" fill="#111"/><path d="M30 156Q16 140 24 128Q28 146 38 152Z" fill="#2a9d8f"/>`;
          for (let i = 0; i < 9; i++) s += `<circle cx="${48 + i * 16}" cy="146" r="6" fill="#f4c095"/>` + line2(48 + i * 16, 152, 40 + i * 16, 172, '#6b4423', 2);
          s += `<ellipse cx="120" cy="140" rx="10" ry="6" fill="#bc4749"/>`;
          break;
        case 8:
          s += hull(44, 172, 140, 36, '#5c3d2e', 22) + rr(44, 132, 50, 10, 1, '#4a2f22');
          for (let i = 0; i < 5; i++) s += rr(64 + i * 22, 152, 10, 8, 2, '#111');
          s += mast(92, 48, 140) + mast(144, 38, 140) + sq(92, 60, 50, 30, '#222') + sq(92, 96, 56, 32, '#222') + sq(144, 50, 46, 30, '#222') + sq(144, 86, 52, 34, '#222');
          s += rr(144, 26, 24, 15, 1, '#111') + txt(156, 38, '☠', 12, '#fff');
          break;
        case 9:
          s += hull(36, 178, 140, 34, '#8b5a2b', 22, '#e9c46a') + rr(36, 124, 46, 16, 2, '#7a4b25');
          for (let i = 0; i < 6; i++) s += rr(56 + i * 20, 150, 8, 7, 2, '#ffe8a3');
          for (const [x, top] of [[72, 52], [118, 34], [162, 56]]) s += mast(x, top, 140) + sq(x, top + 10, 38, 24, '#fff') + sq(x, top + 40, 44, 28, '#fff') + (top < 50 ? sq(x, top + 74, 48, 24, '#fff') : '');
          s += tri(162, 60, 136, 34, '#f8f9fa');
          break;
        case 10:
          s += hull(40, 178, 136, 38, '#1d1d1d', 20, '#d62828') + cabin(70, 112, 90, 24, '#f1faee', 5);
          s += chimney(90, 66, 14, 46, '#d62828', '#111') + chimney(128, 66, 14, 46, '#d62828', '#111') + smoke(96, 58) + smoke(134, 58);
          s += `<circle cx="112" cy="150" r="20" fill="#8b5a2b" stroke="#5c3d2e" stroke-width="3"/>`;
          for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s += line2(112, 150, f(112 + Math.cos(a) * 18), f(150 + Math.sin(a) * 18), '#5c3d2e', 2); }
          break;
        case 11:
          s += `<path d="M20 172Q60 166 80 176" stroke="#fff" stroke-width="4" fill="none"/><g transform="rotate(-6 120 150)">${hull(60, 170, 146, 22, '#ffffff', 26, '#e63946')}<path d="M118 146L132 126L160 126L170 146Z" fill="#2b2d42"/></g>`;
          break;
        case 12:
          s += hull(36, 184, 146, 26, '#ffffff', 22, '#1d3557') + `<path d="M64 146L72 122L176 122L196 146Z" fill="#f8f9fa" stroke="#adb5bd"/><path d="M88 122L96 104L156 104L170 122Z" fill="#f8f9fa" stroke="#adb5bd"/>`;
          s += rr(80, 128, 104, 8, 3, '#1d3557') + rr(100, 109, 58, 7, 3, '#1d3557') + line2(124, 104, 124, 84, '#adb5bd', 2);
          break;
        case 13:
          s += hull(28, 192, 140, 32, '#f1faee', 16, '#0077b6') + cabin(46, 112, 138, 28, '#ffffff', 9, '#90e0ef') + cabin(64, 88, 100, 24, '#ffffff', 6, '#90e0ef') + chimney(108, 62, 18, 26, '#ffb703', '#0077b6');
          break;
        case 14: {
          s += hull(20, 196, 140, 30, '#1d3557', 18, '#d62828') + cabin(26, 90, 28, 50, '#f1faee', 1);
          const cc = ['#e63946', '#2a9d8f', '#f4a261', '#457b9d', '#e9c46a'];
          for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) s += rr(60 + c * 19, 122 - r * 13, 18, 12, 1, cc[(r * 3 + c) % cc.length], 'stroke="#00000033"');
          break;
        }
        case 15:
          s += hull(18, 196, 140, 34, '#1d3557', 18, '#ffffff');
          for (let i = 0; i < 4; i++) s += cabin(30 + i * 8, 122 - i * 16, 160 - i * 22, 16, '#ffffff', 10 - i * 2, '#48cae4');
          s += chimney(140, 50, 20, 26, '#e63946', '#1d3557') + chimney(110, 54, 18, 22, '#e63946', '#1d3557');
          break;
        case 16:
          for (const [x, w] of [[12, 40], [190, 46], [60, 26]]) s += `<path d="M${x} 176L${x + 6} ${166}L${x + w - 6} ${164}L${x + w} 176Z" fill="#ffffff" stroke="#bde0fe"/>`;
          s += hull(40, 180, 140, 34, '#d62828', 20, '#111') + cabin(56, 98, 70, 42, '#ffffff', 3) + cabin(66, 80, 48, 18, '#ffffff', 2) + line2(90, 80, 90, 56, '#555', 2) + chimney(130, 104, 18, 36, '#ffb703', '#111');
          break;
        case 17:
          s += `<path d="M14 140L204 140L224 134L214 158L28 158Z" fill="#6c757d" stroke="#495057" stroke-width="2"/>` + `<path d="M14 140L204 140L224 134L214 158L28 158Z" fill="none"/>`;
          s += `<path d="M14 160L214 160L200 176L30 176Z" fill="#495057"/>` + line2(30, 137, 190, 137, '#fff', 1.5).replace('stroke-linecap="round"', 'stroke-dasharray="8 6"');
          s += cabin(150, 102, 24, 38, '#868e96', 1) + line2(162, 102, 162, 82, '#adb5bd', 2);
          for (const x of [40, 80, 110]) s += `<path d="M${x} 134L${x + 26} 130L${x + 30} 134L${x + 26} 138Z" fill="#adb5bd"/><path d="M${x + 12} 132L${x + 16} 124L${x + 20} 132Z" fill="#868e96"/>`;
          break;
        case 18:
          s += `<rect x="0" y="0" width="240" height="230" fill="#03045e" opacity=".85"/>`;
          s += `<ellipse cx="120" cy="130" rx="80" ry="24" fill="#ffd60a" stroke="#c99a00" stroke-width="2"/>` + rr(96, 92, 40, 22, 6, '#ffd60a', 'stroke="#c99a00" stroke-width="2"') + line2(120, 92, 120, 70, '#c99a00', 3) + line2(120, 70, 132, 70, '#c99a00', 3);
          for (let i = 0; i < 4; i++) s += `<circle cx="${80 + i * 22}" cy="130" r="6" fill="#90e0ef" stroke="#c99a00" stroke-width="2"/>`;
          s += `<path d="M40 130L26 116L26 144Z" fill="#c99a00"/>`;
          for (let i = 0; i < 6; i++) s += `<circle cx="${f(210 + rnd() * 20)}" cy="${f(70 + i * 18)}" r="${f(2 + rnd() * 3)}" fill="none" stroke="#90e0ef"/>`;
          break;
        case 19:
          s += line2(80, 132, 74, 168, '#adb5bd', 3) + line2(160, 132, 166, 168, '#adb5bd', 3) + rr(60, 166, 34, 4, 2, '#adb5bd') + rr(146, 166, 34, 4, 2, '#adb5bd');
          s += `<path d="M30 132L190 126Q222 124 222 112L170 100L60 104Q36 106 30 132Z" fill="#dee2e6" stroke="#868e96" stroke-width="2"/><path d="M110 104L150 102L176 112L118 114Z" fill="#29e0ff" opacity=".8"/>`;
          s += `<path d="M24 166q20 -8 40 0" stroke="#fff" stroke-width="3" fill="none"/>` + line2(40, 124, 200, 120, '#29e0ff', 2);
          break;
        default: // 20
          s += hull(36, 178, 140, 34, '#f0b92e', 22, '#fff6c8') + rr(36, 124, 46, 16, 2, '#d9a21f');
          for (const [x, top] of [[72, 52], [118, 34], [162, 56]]) s += mast(x, top, 140).replace('#6b4423', '#c98d1e') + sq(x, top + 10, 38, 24, '#ffe68a') + sq(x, top + 40, 44, 28, '#ffe68a');
          s += rr(110, 22, 22, 12, 1, '#e63946');
      }
      s += waves(true) + fx.front;
      return wrap(L, this.levels[L][0], size, fit ? '10 25 220 175' : '0 0 240 230', fx.defs, s);
    },
  };

  /* =========================================================
   * 神鳥養成（1800 金幣）
   * ========================================================= */
  // [縮放, 身體, 肚子, 翅膀, 尾巴, 嘴, 冠羽數, 冠羽色, 尾巴樣式, 尾長, 姿勢, 特效]
  const BIRD = [null, null, null, null,
    [1.0, '#ffd23f', '#fff1a8', '#ffc300', '#ffc300', '#ff9f1c', 1, '#ffd23f', 'none', 0, 'chick'],
    [1.05, '#f6bd60', '#fdf0d5', '#e09f3e', '#e09f3e', '#f28482', 0, '', 'short', 14, 'perch'],
    [1.12, '#a47148', '#ede0d4', '#7f5539', '#7f5539', '#555', 0, '', 'short', 18, 'perch'],
    [1.18, '#4895ef', '#cfe8ff', '#3a0ca3', '#3a0ca3', '#ffb703', 0, '', 'mid', 26, 'perch'],
    [1.25, '#38b000', '#ccff33', '#0077b6', '#d00000', '#333', 0, '', 'long', 40, 'perch'],
    [1.25, '#00b4d8', '#fb8500', '#0077b6', '#0077b6', '#222', 2, '#00b4d8', 'mid', 22, 'perch'],
    [1.3, '#222222', '#ffffff', '#1d3557', '#222222', '#222', 0, '', 'long', 48, 'perch'],
    [1.25, '#7f4f24', '#e6ccb2', '#582f0e', '#582f0e', '#ffb703', 0, '', 'fan', 26, 'fly', 'whitehead'],
    [1.3, '#1d4ed8', '#2563eb', '#1e3a8a', '#2a9d8f', '#666', 3, '#1d4ed8', 'peacock', 60, 'perch'],
    [1.38, '#a8dadc', '#f1faee', '#457b9d', '#90e0ef', '#adb5bd', 3, '#caf0f8', 'long', 46, 'perch', 'ice'],
    [1.42, '#5a189a', '#c77dff', '#3c096c', '#7b2cbf', '#ffd60a', 4, '#ffd60a', 'long', 50, 'perch', 'thunder'],
    [1.42, '#f77f00', '#fcbf49', '#d62828', '#d62828', '#ffba08', 3, '#ffba08', 'flame', 50, 'perch', 'fire'],
    [1.3, '#d00000', '#ffba08', '#9d0208', '#d00000', '#ffba08', 3, '#ffba08', 'flame', 60, 'fly', 'fire'],
    [1.38, '#e85d04', '#ffba08', '#dc2f02', '#f48c06', '#ffd60a', 4, '#ffd60a', 'flame', 70, 'fly', 'fire'],
    [1.45, '#dc2f02', '#ffd60a', '#ff9f1c', '#f48c06', '#ffd60a', 5, '#ffd60a', 'flame', 80, 'fly', 'bigfire'],
    [1.45, '#ffffff', '#fdf0d5', '#c77dff', 'rainbow', '#ffd60a', 5, '#ff4d6d', 'flame', 84, 'fly', 'rainbow'],
    [1.5, '#f0b92e', '#fff1b8', '#ffd95a', '#f0b92e', '#fff6c8', 5, '#fff1b8', 'flame', 88, 'fly', 'gold'],
  ];
  const RAINBOW = ['#ff4d6d', '#ff9f1c', '#ffd60a', '#3ddc97', '#4cc9f0', '#7b2ff7'];

  function flame(x, y, h, w, rot) {
    return `<g transform="rotate(${f(rot)} ${f(x)} ${f(y)})"><path d="M${f(x - w)} ${f(y)}Q${f(x - w)} ${f(y - h * 0.6)} ${f(x)} ${f(y - h)}Q${f(x + w)} ${f(y - h * 0.6)} ${f(x + w)} ${f(y)}Z" fill="#ff9f1c" opacity=".85"/><path d="M${f(x - w * 0.5)} ${f(y)}Q${f(x - w * 0.5)} ${f(y - h * 0.4)} ${f(x)} ${f(y - h * 0.65)}Q${f(x + w * 0.5)} ${f(y - h * 0.4)} ${f(x + w * 0.5)} ${f(y)}Z" fill="#ffe066"/></g>`;
  }

  THEMES.bird = {
    name: '神鳥養成', icon: '🐣', price: 1800,
    desc: '孵出一顆神秘的蛋，養成麻雀、老鷹、孔雀，最後浴火成為金鳳凰。',
    levels: [null,
      ['神秘的蛋', '一顆帶著斑點的蛋，好像在微微發熱。'],
      ['蛋殼裂開', '喀啦……裡面有東西在動！'],
      ['破殼而出', '小傢伙探出頭來看看這個世界。'],
      ['毛茸茸小雞', '圓滾滾的，跟著你跑來跑去。'],
      ['羽翼初成', '長出了第一批羽毛。'],
      ['麻雀', '在枝頭上吱吱喳喳。'],
      ['青鳥', '藍色的羽毛，帶來幸福的青鳥。'],
      ['鸚鵡', '會模仿你說話，還會唸倉頡字根。'],
      ['翠鳥', '一頭栽進水裡，抓魚超厲害。'],
      ['喜鵲', '長長的尾巴，帶來好消息。'],
      ['老鷹', '展開雙翼，翱翔天際。'],
      ['孔雀', '開屏了！滿滿的尾羽閃閃發亮。'],
      ['冰晶鳥', '羽毛像冰晶一樣透亮。'],
      ['雷鳴鳥', '振翅時會發出雷光。'],
      ['火焰雛鳳', '羽毛開始燃起小小的火焰。'],
      ['朱雀', '傳說中守護南方的神鳥。'],
      ['鳳凰', '浴火重生的鳳凰，開始散發金光。'],
      ['不死鳥', '連翅膀都燃燒著熊熊烈火。'],
      ['天空神鳳', '拖著彩虹般的尾羽劃過天際。'],
      ['傳說金鳳凰', '全身金光閃耀的傳說神鳥！'],
    ],
    draw(L, size = 200, fit = false) {
      const cx = 120, G = 180;
      const rnd = rng(L * 101 + 13);
      const fx = effects(L, cx, 105, rnd);
      let s = fx.back;
      const eggSpots = () => `<circle cx="112" cy="140" r="4" fill="#c8b6a6"/><circle cx="130" cy="128" r="3" fill="#c8b6a6"/><circle cx="124" cy="156" r="3.5" fill="#c8b6a6"/><circle cx="108" cy="122" r="2.5" fill="#c8b6a6"/>`;
      const nest = () => `<ellipse cx="120" cy="${G - 4}" rx="50" ry="14" fill="#8b5a2b"/><path d="M74 ${G - 8}q10 8 20 0t20 0t20 0t20 0t12 0" stroke="#5c3d2e" fill="none" stroke-width="2"/>`;

      if (L <= 3) {
        s += shadow(cx, G + 4, 56);
        if (L < 3) {
          s += `<ellipse cx="120" cy="138" rx="26" ry="34" fill="#f5ebe0" stroke="#d6ccc2" stroke-width="2"/>` + eggSpots();
          if (L === 2) s += `<path d="M98 132l8 -6l6 8l8 -9l6 8l8 -7l8 6" stroke="#6b4f2a" stroke-width="2" fill="none"/><path d="M140 112l6 -4l2 6z" fill="#f5ebe0" stroke="#d6ccc2"/>`;
        } else {
          s += `<circle cx="120" cy="124" r="18" fill="#ffd23f"/><circle cx="126" cy="120" r="2.6" fill="#111"/><path d="M134 124l8 2l-8 3z" fill="#ff9f1c"/>`;
          s += `<path d="M102 116l6 -10l6 6l6 -8l6 7l6 -6l6 9Q120 100 102 116Z" fill="#f5ebe0" stroke="#d6ccc2"/>`;
          s += `<path d="M94 140l7 -8l6 7l7 -8l6 7l7 -8l6 7l7 -8l6 8L146 160Q144 172 120 172Q96 172 94 160Z" fill="#f5ebe0" stroke="#d6ccc2" stroke-width="2"/>`;
        }
        s += nest() + fx.front;
        return wrap(L, this.levels[L][0], size, fit ? '60 80 120 110' : '0 0 240 230', fx.defs, s);
      }

      const [sc, body, belly, wing, tail, beak, crestN, crestC, tailStyle, tailLen0, pose, special] = BIRD[L];
      const flying = pose === 'fly';
      const k = flying ? sc * 0.85 : sc;              // 飛行姿勢縮小一點，翅膀才不會超出畫面
      const tailLen = flying ? tailLen0 * 0.7 : tailLen0;
      const tailColor = i => (tail === 'rainbow' ? RAINBOW[i % RAINBOW.length] : i % 2 ? shade(tail, 20) : tail);

      if (flying) {
        const by = 138, cx = 132;
        // 尾巴
        const n = tailStyle === 'fan' ? 5 : 6;
        for (let i = 0; i < n; i++) {
          const a = Math.PI + (i - (n - 1) / 2) * 0.16, len = tailLen * k * (tailStyle === 'fan' ? 1 : 1 + (i % 2) * 0.25);
          const tx = cx - 26 * k + Math.cos(a) * len, ty = by + 4 + Math.sin(a) * len * 0.5 + len * 0.25;
          s += `<path d="M${f(cx - 22 * k)} ${f(by + 2)}Q${f((cx - 22 * k + tx) / 2)} ${f(ty - 10)} ${f(tx)} ${f(ty)}" stroke="${tailColor(i)}" stroke-width="${f(6 * k)}" fill="none" stroke-linecap="round"/>`;
          if (tailStyle === 'flame') s += flame(tx, ty + 6, 16 * k, 6 * k, -90 + (i - 2.5) * 12);
        }
        // 後翼
        const wingPath = (dir, color, span) => `<path d="M${f(cx - 8 * k)} ${f(by - 4)}Q${f(cx + dir * 10 * k - 20 * k)} ${f(by - 60 * k)} ${f(cx - 10 * k + dir * span * k)} ${f(by - 72 * k)}Q${f(cx + dir * 16 * k)} ${f(by - 34 * k)} ${f(cx + 16 * k)} ${f(by - 2)}Z" fill="${color}" stroke="${shade(color, -30)}" stroke-width="1.5"/>`;
        s += wingPath(-1, shade(wing, -25), 56);
        if (special === 'bigfire' || special === 'fire' || special === 'gold' || special === 'rainbow') for (let i = 0; i < 4; i++) s += flame(cx - 10 * k - 48 * k + i * 10 * k, by - 58 * k + i * 8 * k, 16 * k, 5 * k, -30);
        // 身體與頭
        s += `<ellipse cx="${cx}" cy="${by}" rx="${f(30 * k)}" ry="${f(14 * k)}" fill="${body}" stroke="${shade(body, -30)}" stroke-width="1.5" transform="rotate(-10 ${cx} ${by})"/>`;
        s += `<ellipse cx="${f(cx + 4 * k)}" cy="${f(by + 5 * k)}" rx="${f(20 * k)}" ry="${f(7 * k)}" fill="${belly}" transform="rotate(-10 ${cx} ${by})"/>`;
        const hx = cx + 32 * k, hy = by - 14 * k, head = special === 'whitehead' ? '#ffffff' : body;
        for (let i = 0; i < crestN; i++) s += `<ellipse cx="${f(hx - 6 * k - i * 3 * k)}" cy="${f(hy - 12 * k)}" rx="${f(2.5 * k)}" ry="${f(10 * k)}" fill="${crestC}" transform="rotate(${-40 - i * 10} ${f(hx - 4 * k)} ${f(hy - 6 * k)})"/>`;
        s += `<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(11 * k)}" fill="${head}" stroke="${shade(head === '#ffffff' ? '#cccccc' : head, -30)}" stroke-width="1.5"/>`;
        s += `<path d="M${f(hx + 9 * k)} ${f(hy - 3 * k)}l${f(12 * k)} ${f(4 * k)}l${f(-12 * k)} ${f(5 * k)}z" fill="${beak}"/><circle cx="${f(hx + 4 * k)}" cy="${f(hy - 3 * k)}" r="${f(2.3 * k)}" fill="#111"/><circle cx="${f(hx + 4.8 * k)}" cy="${f(hy - 3.8 * k)}" r="${f(0.8 * k)}" fill="#fff"/>`;
        // 前翼
        s += wingPath(1, wing, 70);
        if (special === 'bigfire' || special === 'gold' || special === 'rainbow') for (let i = 0; i < 4; i++) s += flame(cx + 58 * k - i * 10 * k, by - 66 * k + i * 9 * k, 18 * k, 5 * k, 20);
      } else {
        // 停在樹枝上
        s += `<path d="M20 ${G + 4}Q120 ${G - 4} 224 ${G + 2}" stroke="#7f5539" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="206" cy="${G - 6}" rx="12" ry="5" fill="#6ab04c" transform="rotate(-20 206 ${G - 6})"/><ellipse cx="34" cy="${G - 4}" rx="10" ry="4" fill="#6ab04c" transform="rotate(20 34 ${G - 4})"/>`;
        const bx = cx - 4 * k, by = G - 30 * k;
        // 尾巴
        if (tailStyle === 'peacock') {
          for (let i = 0; i < 13; i++) {
            const a = Math.PI + (i / 12) * Math.PI, len = tailLen * k;
            const tx = bx - 6 + Math.cos(a) * len, ty = by - 6 + Math.sin(a) * len * 0.9;
            s += line2(f(bx - 6), f(by), f(tx), f(ty), '#2a9d8f', f(3 * k));
            s += `<ellipse cx="${f(tx)}" cy="${f(ty)}" rx="${f(8 * k)}" ry="${f(10 * k)}" fill="#2a9d8f"/><circle cx="${f(tx)}" cy="${f(ty)}" r="${f(5 * k)}" fill="#e9c46a"/><circle cx="${f(tx)}" cy="${f(ty)}" r="${f(2.6 * k)}" fill="#1d4ed8"/>`;
          }
        } else if (tailStyle !== 'none') {
          const n = tailStyle === 'short' ? 3 : 4;
          for (let i = 0; i < n; i++) {
            const len = tailLen * k * (1 + (i % 2) * 0.15);
            const a = Math.PI * (0.78 + i * 0.05);
            const tx = bx - 18 * k + Math.cos(a) * len, ty = by + 8 * k - Math.sin(a) * -len;
            s += `<path d="M${f(bx - 16 * k)} ${f(by + 6 * k)}L${f(tx)} ${f(ty)}" stroke="${tailColor(i)}" stroke-width="${f(6 * k)}" stroke-linecap="round"/>`;
            if (tailStyle === 'flame') s += flame(tx, ty + 4, 14 * k, 5 * k, -130);
          }
        }
        // 腳
        s += line2(f(bx - 2), f(by + 16 * k), f(bx - 4), G - 2, '#e09f3e', 2.5) + line2(f(bx + 8), f(by + 16 * k), f(bx + 8), G - 2, '#e09f3e', 2.5);
        // 身體
        const round = pose === 'chick';
        s += `<ellipse cx="${f(bx)}" cy="${f(by)}" rx="${f((round ? 24 : 26) * k)}" ry="${f((round ? 22 : 19) * k)}" fill="${body}" stroke="${shade(body, -30)}" stroke-width="1.5" transform="rotate(${round ? 0 : -18} ${f(bx)} ${f(by)})"/>`;
        s += `<ellipse cx="${f(bx + 8 * k)}" cy="${f(by + 5 * k)}" rx="${f(14 * k)}" ry="${f(12 * k)}" fill="${belly}"/>`;
        s += `<ellipse cx="${f(bx - 8 * k)}" cy="${f(by + 1 * k)}" rx="${f((round ? 10 : 18) * k)}" ry="${f((round ? 8 : 10) * k)}" fill="${wing}" stroke="${shade(wing, -30)}" stroke-width="1" transform="rotate(-20 ${f(bx - 8 * k)} ${f(by)})"/>`;
        if (special === 'fire') s += flame(bx - 14 * k, by - 4 * k, 18 * k, 6 * k, -60);
        // 頭
        const hx = round ? bx + 14 * k : bx + 20 * k, hy = round ? by - 18 * k : by - 22 * k;
        for (let i = 0; i < crestN; i++) s += `<ellipse cx="${f(hx - 4 * k - i * 3 * k)}" cy="${f(hy - 14 * k)}" rx="${f(2.5 * k)}" ry="${f(9 * k)}" fill="${crestC}" transform="rotate(${-25 - i * 14} ${f(hx - 2 * k)} ${f(hy - 8 * k)})"/>`;
        s += `<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(13 * k)}" fill="${body}" stroke="${shade(body, -30)}" stroke-width="1.5"/>`;
        const blen = L === 9 ? 18 : L === 8 ? 8 : 10;
        if (L === 8) s += `<path d="M${f(hx + 10 * k)} ${f(hy - 4 * k)}q${f(12 * k)} 0 ${f(8 * k)} ${f(12 * k)}l${f(-8 * k)} ${f(-4 * k)}z" fill="${beak}"/>`;
        else s += `<path d="M${f(hx + 11 * k)} ${f(hy - 3 * k)}l${f(blen * k)} ${f(3 * k)}l${f(-blen * k)} ${f(4 * k)}z" fill="${beak}"/>`;
        s += `<circle cx="${f(hx + 4 * k)}" cy="${f(hy - 3 * k)}" r="${f(2.6 * k)}" fill="#111"/><circle cx="${f(hx + 5 * k)}" cy="${f(hy - 4 * k)}" r="${f(0.9 * k)}" fill="#fff"/>`;
        if (round) s += `<circle cx="${f(hx + 2 * k)}" cy="${f(hy + 5 * k)}" r="${f(3 * k)}" fill="#ffadad" opacity=".7"/>`;
      }
      // 特效
      if (special === 'ice') for (let i = 0; i < 6; i++) s += star(30 + rnd() * 180, 30 + rnd() * 120, 4 + rnd() * 3, '#caf0f8');
      if (special === 'thunder') for (let i = 0; i < 3; i++) { const x = 40 + i * 70 + rnd() * 20, y = 30 + rnd() * 40; s += `<path d="M${f(x)} ${f(y)}l-8 18l8 0l-6 18l16 -24l-8 0l6 -12z" fill="#ffd60a"/>`; }
      if (special === 'fire' || special === 'bigfire') for (let i = 0; i < 5; i++) s += `<circle cx="${f(40 + rnd() * 160)}" cy="${f(30 + rnd() * 140)}" r="${f(1.5 + rnd() * 2)}" fill="#ffba08"/>`;
      s += fx.front;
      return wrap(L, this.levels[L][0], size, fit ? '15 20 210 180' : '0 0 240 230', fx.defs, s);
    },
  };
})();
