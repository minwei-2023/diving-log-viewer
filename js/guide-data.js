/**
 * guide-data.js — 潜水手册数据
 * 常用潜水手势（内联 SVG 插图，支持离线）
 *   分类：基础手势 / 气压与空气（询问·报数·状态·紧急）/ 海洋生物识别
 * + 潜伴检查（BWRAF）清单
 */

window.DIVE_GUIDE = (function () {
  const SKIN    = '#ffd4b0';   // 肤色
  const SKIN_D  = '#e9aa7d';   // 肤色阴影
  const INK     = '#3f2a1b';   // 描边
  const ACCENT  = '#00c8e8';   // 主题蓝
  const GREEN   = '#00e5a0';
  const RED     = '#ff4466';
  const AMBER   = '#ffd166';
  const PANEL   = '#0a1828';

  // 基础绘图助手
  const rect = (x, y, w, h, rx, fill, sw = 3) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
  const skinR = (x, y, w, h, rx) => rect(x, y, w, h, rx, SKIN);
  const line = (x1, y1, x2, y2, stroke = INK, w = 3, dash = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const cir = (cx, cy, r, fill = SKIN, sw = 3, stroke = INK) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const knuckle = (x1, x2, y) => line(x1, y, x2, y);
  const head = (cx, cy, r) => cir(cx, cy, r, SKIN);
  const svg = inner => `<svg viewBox="0 0 120 120" width="120" height="120" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">${inner}</svg>`;
  const badge = (x, y, w, txt, fill = ACCENT) => `
    <rect x="${x}" y="${y}" width="${w}" height="20" rx="10" fill="${fill}"/>
    <text x="${x + w / 2}" y="${y + 14}" text-anchor="middle" font-size="11" font-weight="700" fill="#050d1a" font-family="Inter,sans-serif">${txt}</text>`;

  const categories = [
    { id: 'basic',  icon: '✋', name: '基础手势' },
    { id: 'air',    icon: '🫧', name: '气压与空气' },
    { id: 'marine', icon: '🐠', name: '海洋生物识别' }
  ];

  const signs = [

    /* ═══════════ 基础手势 ═══════════ */
    {
      cat: 'basic',
      id: 'ok',
      name: 'OK / 一切正常',
      en: 'OK · I\'m fine',
      desc: '拇指与食指合成圆圈，其余三指自然伸出。回答"是否 OK"或表示状态良好。',
      svg: svg(`
        ${skinR(54, 22, 9, 36, 4.5)}
        ${skinR(65, 20, 9, 38, 4.5)}
        ${skinR(76, 28, 8, 30, 4)}
        ${skinR(34, 56, 48, 48, 12)}
        ${cir(42, 46, 10, 'none', 8, SKIN_D)}
        ${cir(42, 46, 10, 'none', 3, INK)}
        ${skinR(22, 52, 26, 12, 6)}
        ${knuckle(40, 78, 74)}
        ${knuckle(40, 78, 86)}`)
    },
    {
      cat: 'basic',
      id: 'ascend',
      name: '上升',
      en: 'Ascend · Up',
      desc: '握拳竖起大拇指，示意需要上升。不是"很棒"。',
      svg: svg(`
        ${skinR(34, 56, 52, 50, 15)}
        ${skinR(60, 12, 16, 48, 8)}
        ${knuckle(42, 78, 70)}
        ${knuckle(42, 78, 82)}
        ${knuckle(42, 78, 94)}
        <path d="M104 44 V20 M97 27 l7 -7 7 7" stroke="${ACCENT}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)
    },
    {
      cat: 'basic',
      id: 'descend',
      name: '下降',
      en: 'Descend · Down',
      desc: '握拳拇指朝下，示意准备或需要下潜。',
      svg: svg(`
        ${skinR(34, 48, 52, 50, 15)}
        ${skinR(60, 88, 16, 26, 8)}
        ${knuckle(42, 78, 62)}
        ${knuckle(42, 78, 74)}
        ${knuckle(42, 78, 86)}
        <path d="M104 22 V44 M97 37 l7 7 7-7" stroke="${ACCENT}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)
    },
    {
      cat: 'basic',
      id: 'stop',
      name: '停止',
      en: 'Stop',
      desc: '握紧拳头，表示立刻停止当前动作。',
      svg: svg(`
        ${skinR(32, 42, 56, 58, 16)}
        ${knuckle(40, 80, 56)}
        ${knuckle(40, 80, 68)}
        ${knuckle(40, 80, 80)}
        ${skinR(24, 56, 42, 14, 7)}
        <rect x="16" y="12" width="88" height="12" rx="6" fill="${RED}" stroke="${INK}" stroke-width="3"/>`)
    },
    {
      cat: 'basic',
      id: 'hold',
      name: '等一下 / 保持',
      en: 'Hold · Stay',
      desc: '手掌平伸面向对方，表示保持不动、原地等待。',
      svg: svg(`
        ${skinR(44, 18, 9, 36, 4.5)}
        ${skinR(56, 12, 9, 42, 4.5)}
        ${skinR(68, 12, 9, 42, 4.5)}
        ${skinR(79, 20, 8, 34, 4)}
        ${skinR(38, 52, 50, 50, 12)}
        ${skinR(22, 54, 22, 12, 6)}
        ${knuckle(44, 84, 70)}`)
    },
    {
      cat: 'basic',
      id: 'slow',
      name: '慢一点',
      en: 'Slow down',
      desc: '手掌平伸缓慢上下摆动，示意放慢速度。',
      svg: svg(`
        ${skinR(44, 18, 9, 36, 4.5)}
        ${skinR(56, 12, 9, 42, 4.5)}
        ${skinR(68, 12, 9, 42, 4.5)}
        ${skinR(79, 20, 8, 34, 4)}
        ${skinR(38, 52, 50, 50, 12)}
        ${skinR(22, 54, 22, 12, 6)}
        ${knuckle(44, 84, 70)}
        <path d="M22 90 q -8 8 0 16" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="3 6"/>
        <path d="M60 92 q -8 8 0 16" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="3 6"/>
        <path d="M98 90 q -8 8 0 16" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="3 6"/>`)
    },
    {
      cat: 'basic',
      id: 'look',
      name: '看',
      en: 'Look',
      desc: '食指与中指分开指向自己的眼睛，再指向目标物。',
      svg: svg(`
        <ellipse cx="96" cy="30" rx="7" ry="9" fill="#e8f6ff" stroke="${INK}" stroke-width="3"/>
        <circle cx="98" cy="30" r="3" fill="${PANEL}"/>
        <ellipse cx="96" cy="58" rx="7" ry="9" fill="#e8f6ff" stroke="${INK}" stroke-width="3"/>
        <circle cx="98" cy="58" r="3" fill="${PANEL}"/>
        ${skinR(34, 26, 52, 10, 5)}
        ${skinR(34, 54, 52, 10, 5)}
        ${skinR(22, 20, 16, 50, 8)}`)
    },
    {
      cat: 'basic',
      id: 'listen',
      name: '听',
      en: 'Listen',
      desc: '食指指向耳朵，提示注意听（如听瓶内气体）。',
      svg: svg(`
        <ellipse cx="100" cy="34" rx="9" ry="13" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <path d="M97 26 q 8 9 0 16" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="100" cy="34" r="4" fill="${SKIN_D}"/>
        ${skinR(34, 30, 54, 10, 5)}
        ${skinR(24, 24, 14, 22, 7)}`)
    },
    {
      cat: 'basic',
      id: 'direction',
      name: '前进 / 这个方向',
      en: 'Go this way',
      desc: '食指指向行进方向，示意往那个方向游。',
      svg: svg(`
        ${skinR(24, 44, 46, 54, 14)}
        <rect x="52" y="10" width="10" height="38" rx="5" transform="rotate(-30 57 29)" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        ${knuckle(30, 66, 58)}
        ${knuckle(30, 66, 70)}
        ${knuckle(30, 66, 82)}
        <path d="M102 40 V16 M95 23 l7 -7 7 7" stroke="${ACCENT}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)
    },
    {
      cat: 'basic',
      id: 'come',
      name: '过来',
      en: 'Come here',
      desc: '手掌朝上，四指内勾招呼，示意到我这里来。',
      svg: svg(`
        ${skinR(44, 16, 9, 38, 4.5)}
        ${skinR(56, 12, 9, 42, 4.5)}
        ${skinR(68, 12, 9, 42, 4.5)}
        ${skinR(79, 18, 8, 36, 4)}
        ${skinR(38, 52, 50, 50, 12)}
        ${skinR(22, 54, 22, 12, 6)}
        ${knuckle(44, 84, 70)}
        <path d="M30 6 q -10 8 0 16" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M58 4 q -10 8 0 16" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M86 6 q -10 8 0 16" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    },

    /* ═══════════ 气压与空气 ═══════════ */

    /* ① 询问 */
    {
      cat: 'air', sub: '询问',
      id: 'ask-air',
      name: '你还有多少气？',
      en: 'How much air?',
      desc: '用食指、中指轻敲另一只手掌，示意报告剩余气量（也可轻敲残压表/电脑表）。',
      svg: svg(`
        ${skinR(22, 72, 60, 20, 10)}
        ${knuckle(28, 78, 82)}
        ${skinR(46, 34, 10, 28, 5)}
        ${skinR(60, 34, 10, 28, 5)}
        ${skinR(38, 18, 40, 18, 9)}
        <path d="M48 64 v6 M62 64 v6" stroke="${RED}" stroke-width="4" stroke-linecap="round"/>`)
    },
    {
      cat: 'air', sub: '询问',
      id: 'tap-tank',
      name: '敲瓶引起注意',
      en: 'Tap your tank',
      desc: '用指关节或金属件敲击气瓶发出声响，引起潜伴注意后再询问/报告气量。',
      svg: svg(`
        <rect x="58" y="26" width="38" height="70" rx="14" fill="#0d1f35" stroke="${ACCENT}" stroke-width="3"/>
        <rect x="68" y="14" width="18" height="14" rx="4" fill="${PANEL}" stroke="${ACCENT}" stroke-width="3"/>
        <line x1="62" y1="50" x2="92" y2="50" stroke="${ACCENT}" stroke-width="3" stroke-dasharray="4 4"/>
        <line x1="62" y1="66" x2="92" y2="66" stroke="${ACCENT}" stroke-width="3" stroke-dasharray="4 4"/>
        ${skinR(14, 52, 36, 28, 12)}
        ${knuckle(20, 44, 62)}
        ${knuckle(20, 44, 70)}
        ${skinR(8, 58, 16, 10, 5)}
        <path d="M52 42 q -10 -4 -14 -14" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M58 56 q -12 -2 -18 -10" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    },
    {
      cat: 'air', sub: '询问',
      id: 'pressure',
      name: '检查气压',
      en: 'Check pressure',
      desc: '指向残压表，示意查看剩余气压；或直接把表举起展示给潜伴看。',
      svg: svg(`
        <circle cx="84" cy="56" r="26" fill="${PANEL}" stroke="${ACCENT}" stroke-width="3"/>
        <line x1="84" y1="56" x2="84" y2="38" stroke="${GREEN}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="84" cy="56" r="3.5" fill="${ACCENT}"/>
        <line x1="84" y1="30" x2="84" y2="35" stroke="${ACCENT}" stroke-width="3"/>
        <line x1="84" y1="77" x2="84" y2="82" stroke="${ACCENT}" stroke-width="3"/>
        <line x1="58" y1="56" x2="63" y2="56" stroke="${ACCENT}" stroke-width="3"/>
        <line x1="105" y1="56" x2="110" y2="56" stroke="${ACCENT}" stroke-width="3"/>
        ${skinR(22, 52, 44, 10, 5)}
        ${skinR(12, 46, 14, 22, 7)}`)
    },

    /* ② 报数表达 */
    {
      cat: 'air', sub: '报数',
      id: 'digits',
      name: '数字法 · 逐位报数',
      en: 'Digits method',
      desc: '逐个数字比划：手指竖放表示 1-5，横放表示 6-9。例如 140 bar = 1、4、0。',
      svg: svg(`
        ${skinR(16, 48, 40, 42, 10)}
        ${skinR(20, 18, 9, 32, 4.5)}
        ${skinR(31, 14, 9, 36, 4.5)}
        ${skinR(42, 16, 9, 34, 4.5)}
        ${knuckle(20, 52, 58)}
        ${knuckle(20, 52, 70)}
        <text x="36" y="104" text-anchor="middle" font-size="10" font-weight="600" fill="${ACCENT}" font-family="Inter,sans-serif">1-5 竖指</text>
        ${skinR(66, 36, 38, 44, 10)}
        ${skinR(104, 40, 16, 9, 4.5)}
        ${skinR(104, 53, 16, 9, 4.5)}
        ${skinR(104, 66, 14, 9, 4.5)}
        ${knuckle(70, 100, 56)}
        <text x="85" y="104" text-anchor="middle" font-size="10" font-weight="600" fill="${ACCENT}" font-family="Inter,sans-serif">6-9 横指</text>`)
    },
    {
      cat: 'air', sub: '报数',
      id: 'tens',
      name: '十位法 · 拳头+手指',
      en: '10 bar per finger',
      desc: '每根手指代表 10 bar，握拳代表 50 bar。如：拳头 + 3 指 = 80 bar。',
      svg: svg(`
        ${skinR(44, 18, 9, 36, 4.5)}
        ${skinR(55, 14, 9, 40, 4.5)}
        ${skinR(66, 18, 9, 36, 4.5)}
        ${skinR(30, 52, 48, 44, 14)}
        ${knuckle(36, 74, 64)}
        ${knuckle(36, 74, 76)}
        ${knuckle(36, 74, 88)}
        ${badge(86, 52, 32, '80')}`)
    },
    {
      cat: 'air', sub: '报数',
      id: 'half-tank',
      name: 'T 形 · 半瓶',
      en: 'T sign · half tank',
      desc: '两手掌心相对成 T 形，表示还剩半瓶（约 100 bar），常用于亚洲船宿。',
      svg: svg(`
        ${skinR(16, 44, 44, 18, 9)}
        ${skinR(58, 42, 12, 9, 4.5)}
        ${skinR(58, 55, 12, 9, 4.5)}
        ${skinR(14, 60, 12, 12, 6)}
        ${skinR(60, 14, 18, 46, 9)}
        ${skinR(58, 4, 9, 12, 4.5)}
        ${skinR(71, 4, 9, 12, 4.5)}
        ${skinR(78, 44, 14, 12, 6)}
        ${badge(30, 88, 60, 'T = 半瓶 100')}`)
    },
    {
      cat: 'air', sub: '报数',
      id: 'fist-50',
      name: '握拳 · 储备气压',
      en: 'Fist · reserve',
      desc: '握拳表示剩余 50 bar（安全储备），无论同伴气压如何，都该开始上升。',
      svg: svg(`
        ${skinR(30, 40, 56, 56, 16)}
        ${knuckle(36, 80, 54)}
        ${knuckle(36, 80, 66)}
        ${knuckle(36, 80, 78)}
        ${skinR(22, 54, 42, 14, 7)}
        ${badge(90, 62, 30, '50', AMBER)}`)
    },
    {
      cat: 'air', sub: '报数',
      id: 'full-200',
      name: 'V 形 · 满瓶 200',
      en: 'V sign · full tank',
      desc: '举起两指成 V 形，表示满瓶（约 200 bar）。',
      svg: svg(`
        ${skinR(30, 50, 54, 48, 12)}
        <rect x="40" y="16" width="9" height="38" rx="4.5" transform="rotate(-14 44 35)" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <rect x="66" y="16" width="9" height="38" rx="4.5" transform="rotate(14 70 35)" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        ${knuckle(36, 78, 62)}
        ${knuckle(36, 78, 76)}
        ${badge(86, 18, 34, '200')}`)
    },

    /* ③ 状态与警告 */
    {
      cat: 'air', sub: '状态',
      id: 'lowair',
      name: '空气不足',
      en: 'Low on air',
      desc: '握拳抵在胸口，表示已到约定的储备气量（约 50 bar），应开始计划上升。可反复数次表示紧急。',
      svg: svg(`
        <circle cx="60" cy="28" r="14" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <rect x="40" y="40" width="40" height="18" rx="9" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <rect x="46" y="56" width="28" height="40" rx="12" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        ${skinR(56, 64, 30, 28, 12)}
        ${knuckle(62, 82, 72)}
        ${knuckle(62, 82, 82)}
        <path d="M92 70 q 6 4 0 10" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M96 84 q 6 4 0 10" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    },

    /* ④ 紧急 */
    {
      cat: 'air', sub: '紧急',
      id: 'oog',
      name: '没气了 / 紧急',
      en: 'Out of air',
      desc: '手掌横切颈部，表示空气耗尽，需立即共享气源。',
      svg: svg(`
        <circle cx="70" cy="30" r="20" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        ${skinR(62, 48, 16, 14, 4)}
        <line x1="52" y1="60" x2="92" y2="48" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>
        ${skinR(14, 56, 38, 10, 5)}
        ${skinR(46, 52, 9, 7, 3.5)}
        ${skinR(46, 60, 9, 7, 3.5)}
        ${skinR(46, 68, 9, 7, 3.5)}`)
    },
    {
      cat: 'air', sub: '紧急',
      id: 'shareair',
      name: '共享气源',
      en: 'Share air',
      desc: '指向自己的嘴或备用二级头（章鱼式），示意共用呼吸器。',
      svg: svg(`
        <circle cx="72" cy="28" r="18" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        ${skinR(64, 44, 16, 12, 4)}
        <rect x="46" y="40" width="26" height="12" rx="6" fill="${ACCENT}" stroke="#0a5b6b" stroke-width="3"/>
        <path d="M72 46 q 16 6 14 -14" stroke="#0a5b6b" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${skinR(20, 50, 26, 9, 4.5)}
        ${skinR(12, 44, 12, 21, 6)}`)
    },

    /* ═══════════ 海洋生物识别 ═══════════ */
    {
      cat: 'marine',
      id: 'shark',
      name: '鲨鱼',
      en: 'Shark',
      desc: '手的一侧贴在前额，像竖起的背鳍。',
      svg: svg(`
        ${head(60, 52, 20)}
        <rect x="40" y="66" width="40" height="20" rx="10" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        ${skinR(53, 12, 14, 26, 7)}
        <line x1="56" y1="16" x2="64" y2="20" stroke="${INK}" stroke-width="2"/>`)
    },
    {
      cat: 'marine',
      id: 'hammerhead',
      name: '锤头鲨',
      en: 'Hammerhead',
      desc: '双拳放在头部两侧，模仿锤头鲨的脑袋。',
      svg: svg(`
        ${head(60, 50, 15)}
        ${skinR(20, 42, 20, 22, 9)}
        ${knuckle(24, 36, 50)}
        ${knuckle(24, 36, 58)}
        ${skinR(80, 42, 20, 22, 9)}
        ${knuckle(84, 96, 50)}
        ${knuckle(84, 96, 58)}`)
    },
    {
      cat: 'marine',
      id: 'turtle',
      name: '海龟',
      en: 'Sea turtle',
      desc: '一手叠在另一手上，拇指绕圈划动，模仿海龟游动。',
      svg: svg(`
        ${skinR(24, 22, 56, 16, 8)}
        ${skinR(16, 26, 14, 10, 5)}
        ${skinR(24, 50, 56, 16, 8)}
        ${skinR(16, 54, 14, 10, 5)}
        <path d="M8 22 a10 10 0 0 1 4 -9" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M12 30 a10 10 0 0 1 -4 9" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M8 54 a10 10 0 0 1 4 -9" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M12 62 a10 10 0 0 1 -4 9" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    },
    {
      cat: 'marine',
      id: 'manta',
      name: '蝠鲼 / 大型鳐鱼',
      en: 'Manta ray',
      desc: '双臂像翅膀一样上下扇动，模仿蝠鲼游泳。',
      svg: svg(`
        ${head(60, 66, 16)}
        <line x1="48" y1="58" x2="20" y2="30" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/>
        <line x1="72" y1="58" x2="100" y2="30" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/>
        ${skinR(12, 20, 16, 16, 8)}
        ${skinR(92, 20, 16, 16, 8)}
        <path d="M6 12 q -8 8 0 14" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M14 42 q 6 8 0 16" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M114 12 q 8 8 0 14" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M106 42 q -6 8 0 16" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    },
    {
      cat: 'marine',
      id: 'octopus',
      name: '章鱼',
      en: 'Octopus',
      desc: '手掌朝下，手指下垂像触手一样摆动。',
      svg: svg(`
        ${skinR(28, 26, 56, 20, 10)}
        <path d="M36 46 C 38 60, 30 64, 34 74" stroke="${SKIN}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M48 46 C 50 60, 42 66, 46 78" stroke="${SKIN}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M60 46 C 62 60, 54 66, 58 78" stroke="${SKIN}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M72 46 C 74 60, 66 64, 70 74" stroke="${SKIN}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M28 16 q -8 8 0 14" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M92 16 q 8 8 0 14" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    },
    {
      cat: 'marine',
      id: 'seahorse',
      name: '海马',
      en: 'Seahorse',
      desc: '双手像骑木马一样上下起伏。',
      svg: svg(`
        ${skinR(26, 24, 20, 52, 10)}
        ${skinR(74, 24, 20, 52, 10)}
        <path d="M60 30 v-10 M57 14 l3 -3 3 3" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M60 70 v10 M57 80 l3 3 3-3" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)
    },
    {
      cat: 'marine',
      id: 'moray',
      name: '海鳗',
      en: 'Moray eel',
      desc: '四指并拢与拇指反复开合，模仿海鳗张嘴。',
      svg: svg(`
        ${skinR(30, 34, 44, 40, 12)}
        ${skinR(62, 18, 12, 22, 6)}
        ${skinR(62, 72, 12, 22, 6)}
        <path d="M58 30 q 8 -6 14 0" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M58 82 q 8 6 14 0" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    },
    {
      cat: 'marine',
      id: 'crab',
      name: '螃蟹',
      en: 'Crab',
      desc: '双手侧置，拇指与手指开合像螃蟹钳子。',
      svg: svg(`
        ${skinR(14, 42, 34, 32, 10)}
        ${skinR(44, 36, 18, 10, 5)}
        ${skinR(44, 58, 18, 10, 5)}
        ${skinR(72, 42, 34, 32, 10)}
        ${skinR(58, 36, 18, 10, 5)}
        ${skinR(58, 58, 18, 10, 5)}
        <path d="M30 30 q -6 6 0 12" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M90 30 q 6 6 0 12" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    },
    {
      cat: 'marine',
      id: 'lobster',
      name: '龙虾',
      en: 'Lobster',
      desc: '双手食指、中指做剪刀状开合。',
      svg: svg(`
        ${skinR(14, 44, 34, 30, 10)}
        ${skinR(46, 38, 22, 9, 4.5)}
        ${skinR(46, 50, 22, 9, 4.5)}
        ${skinR(72, 44, 34, 30, 10)}
        <rect x="50" y="50" width="26" height="9" rx="4.5" transform="rotate(18 60 54)" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <rect x="52" y="40" width="26" height="9" rx="4.5" transform="rotate(-16 60 44)" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>`)
    },
    {
      cat: 'marine',
      id: 'lionfish',
      name: '狮子鱼',
      en: 'Lionfish',
      desc: '十指交叉张开，像狮子鱼的毒刺（也有"只看勿碰"的警告含义）。',
      svg: svg(`
        ${cir(60, 60, 15, SKIN)}
        <rect x="55" y="6" width="10" height="24" rx="5" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <rect x="55" y="90" width="10" height="24" rx="5" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <rect x="12" y="55" width="24" height="10" rx="5" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <rect x="84" y="55" width="24" height="10" rx="5" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <rect x="20" y="22" width="10" height="24" rx="5" transform="rotate(-45 25 34)" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <rect x="90" y="22" width="10" height="24" rx="5" transform="rotate(45 95 34)" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <rect x="20" y="74" width="10" height="24" rx="5" transform="rotate(45 25 86)" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <rect x="90" y="74" width="10" height="24" rx="5" transform="rotate(-45 95 86)" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>`)
    },
    {
      cat: 'marine',
      id: 'stonefish',
      name: '石头鱼',
      en: 'Stonefish',
      desc: '一只拳头放在另一只手背上，提示"伪装很好的毒鱼，注意别碰"。',
      svg: svg(`
        ${skinR(18, 70, 64, 20, 10)}
        ${knuckle(24, 76, 80)}
        ${skinR(30, 40, 40, 30, 12)}
        ${knuckle(36, 66, 52)}
        ${knuckle(36, 66, 62)}
        <rect x="78" y="24" width="36" height="20" rx="10" fill="${RED}"/>
        <text x="96" y="38" text-anchor="middle" font-size="11" font-weight="700" fill="#050d1a" font-family="Inter,sans-serif">有毒</text>`)
    },
    {
      cat: 'marine',
      id: 'angelfish',
      name: '神仙鱼',
      en: 'Angelfish',
      desc: '手指在头顶画圈（光环），表示看到神仙鱼。',
      svg: svg(`
        ${head(60, 54, 18)}
        <circle cx="60" cy="22" r="10" fill="none" stroke="${ACCENT}" stroke-width="3" stroke-dasharray="4 4"/>
        ${skinR(78, 16, 14, 10, 5)}
        <path d="M88 14 q 8 2 6 12" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    },
    {
      cat: 'marine',
      id: 'triggerfish',
      name: '扳机鱼',
      en: 'Triggerfish',
      desc: '食指弯曲做扣扳机动作，提示扳机鱼。',
      svg: svg(`
        ${skinR(26, 40, 48, 46, 14)}
        ${knuckle(32, 68, 54)}
        ${knuckle(32, 68, 66)}
        ${knuckle(32, 68, 78)}
        <path d="M54 40 v-20 q0 -10 14 -8" stroke="${SKIN}" stroke-width="10" fill="none" stroke-linecap="round"/>
        <path d="M54 40 v-20 q0 -10 14 -8" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M36 10 q -12 8 0 22" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M24 26 l-8 2 M24 26 l4 8" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    },
    {
      cat: 'marine',
      id: 'pufferfish',
      name: '河豚',
      en: 'Pufferfish',
      desc: '双手合拢再向外张开，模仿河豚鼓胀。',
      svg: svg(`
        ${skinR(16, 44, 30, 34, 10)}
        ${skinR(74, 44, 30, 34, 10)}
        <path d="M6 52 v12 M1 58 l5 5 5-5 M1 64 l5 5 5-5" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M114 52 v12 M109 58 l5 5 5-5 M109 64 l5 5 5-5" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)
    },
    {
      cat: 'marine',
      id: 'jellyfish',
      name: '水母',
      en: 'Jellyfish',
      desc: '手张开合，像水母的触手在水中漂动。',
      svg: svg(`
        <path d="M36 46 q24 -22 48 0" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
        <path d="M40 46 q -2 14 0 22" stroke="${SKIN}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M52 46 q -2 16 2 26" stroke="${SKIN}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M64 46 q 2 16 -2 26" stroke="${SKIN}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M76 46 q 2 14 0 22" stroke="${SKIN}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M30 28 q -8 8 0 14" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M90 28 q 8 8 0 14" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    },
    {
      cat: 'marine',
      id: 'dolphin',
      name: '海豚',
      en: 'Dolphin',
      desc: '食指做波浪状前移，模仿海豚游动。',
      svg: svg(`
        ${skinR(16, 48, 40, 34, 12)}
        ${skinR(50, 52, 36, 10, 5)}
        ${knuckle(22, 50, 62)}
        ${knuckle(22, 50, 72)}
        <path d="M56 36 q 8 -8 16 0 q 8 8 16 0" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="3 5"/>`)
    },
    {
      cat: 'marine',
      id: 'blue-spotted-ray',
      name: '蓝点鳐',
      en: 'Blue-spotted ray',
      desc: '一只手指随机点另一只手背上的点，提示蓝点鳐。',
      svg: svg(`
        ${skinR(16, 52, 60, 26, 12)}
        ${skinR(70, 46, 12, 22, 6)}
        <circle cx="30" cy="62" r="2.5" fill="${ACCENT}"/>
        <circle cx="44" cy="58" r="2.5" fill="${ACCENT}"/>
        <circle cx="56" cy="66" r="2.5" fill="${ACCENT}"/>
        <circle cx="38" cy="70" r="2.5" fill="${ACCENT}"/>
        <path d="M84 40 q 8 6 4 16" stroke="${ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/>`)
    }
  ];

  const buddy = [
    {
      letter: 'B',
      name: 'BCD 浮力补偿装置',
      en: 'Buoyancy',
      items: [
        '充气 / 排气阀充放气正常',
        '低压充气管连接到位',
        '充气后无漏气'
      ]
    },
    {
      letter: 'W',
      name: '配重',
      en: 'Weights',
      items: [
        '配重带扣紧、快卸扣顺畅',
        '配重分布左右平衡',
        '快卸扣位置随手可及'
      ]
    },
    {
      letter: 'R',
      name: '快卸扣',
      en: 'Releases',
      items: [
        '气瓶带扣紧到位',
        '胸带 / 肩带 / 配重快卸扣已扣好',
        '所有快卸扣可单手快速释放'
      ]
    },
    {
      letter: 'A',
      name: '空气',
      en: 'Air',
      items: [
        '气瓶阀完全打开（回旋半圈）',
        '残压表读数满足本次潜水计划',
        '主呼吸器吸气顺畅、无嘶嘶漏气',
        '备用二级呼吸器（章鱼式）就位'
      ]
    },
    {
      letter: 'F',
      name: '最后检查',
      en: 'Final · Friends',
      items: [
        '面镜（已除雾）、脚蹼穿戴完毕',
        '电脑表已开启，气体设置正确',
        '与潜伴确认手势、深度与时间计划',
        '装备整体无勾挂、管线顺直'
      ]
    }
  ];

  const preDiveChecklist = [
    '气瓶阀全开并回旋半圈',
    '残压在 200 bar 以上（或符合计划）',
    '主二级呼吸器呼吸顺畅',
    '备用二级呼吸器就位并吹气测试',
    'BCD 充放气正常',
    '配重带扣好、快卸扣顺手',
    '面镜已除雾',
    '脚蹼穿戴完毕',
    '电脑表开启、气体设置正确',
    '与潜伴约定最大深度、时间与手势',
    '确认出水点与岸上集合点',
    '身体状态良好、无感冒或不适'
  ];

  const creatureCategories = [
    { id: 'c1', icon: '🪸', name: '珊瑚与礁石结构',       en: 'Corals & Reef' },
    { id: 'c2', icon: '🦈', name: '鲨鱼与鳐鱼',           en: 'Sharks & Rays' },
    { id: 'c3', icon: '🐢', name: '海龟与海洋哺乳动物',   en: 'Turtles & Mammals' },
    { id: 'c4', icon: '🐳', name: '大型鱼类与远洋',       en: 'Big Fish & Pelagics' },
    { id: 'c5', icon: '🐠', name: '珊瑚礁小鱼',           en: 'Reef Fish' },
    { id: 'c6', icon: '🦑', name: '无脊椎动物',           en: 'Invertebrates' },
    { id: 'c7', icon: '🔬', name: '微型生物 / 泥潜',      en: 'Macro & Muck Diving' },
    { id: 'c8', icon: '⚠️', name: '危险生物',             en: 'Dangerous Creatures' },
    { id: 'c9', icon: '✨', name: '行为与现象',           en: 'Behaviors & Phenomena' },
    { id: 'c10', icon: '🐟', name: '小丑鱼品种',          en: 'Anemonefish Varieties' },
    { id: 'c11', icon: '🦋', name: '蝴蝶鱼与神仙鱼',      en: 'Butterflyfish & Angelfish' },
    { id: 'c12', icon: '🌈', name: '隆头鱼与鹦嘴鱼',      en: 'Wrasses & Parrotfish' },
    { id: 'c13', icon: '🌿', name: '雀鲷与倒吊',          en: 'Damselfish & Surgeonfish' },
    { id: 'c14', icon: '🧱', name: '石斑、笛鲷与石鲈',    en: 'Groupers, Snappers & Sweetlips' },
    { id: 'c15', icon: '🎯', name: '扳机鱼与河豚',        en: 'Triggerfish & Puffers' },
    { id: 'c16', icon: '🔎', name: '小型礁栖鱼',          en: 'Small Reef Fish' },
    { id: 'c17', icon: '🪨', name: '硬珊瑚（属）',        en: 'Hard Corals (Genera)' },
    { id: 'c18', icon: '🪸', name: '软珊瑚与海葵（属）',  en: 'Soft Corals & Anemones (Genera)' },
  ];

  const creatures = [
    /* ── 1 珊瑚与礁石结构 ── */
    { c: 'c1', name: '硬珊瑚',           en: 'Hard Coral',               pron: '哈德·蔻拉',                note: '造礁主体，坚硬，形态多样' },
    { c: 'c1', name: '鹿角珊瑚',         en: 'Staghorn Coral',           pron: '斯塔格宏·蔻拉',            note: '分枝尖锐，像鹿角' },
    { c: 'c1', name: '桌状珊瑚',         en: 'Table Coral',              pron: '泰伯·蔻拉',                note: '顶部扁平的大平台' },
    { c: 'c1', name: '脑珊瑚',           en: 'Brain Coral',              pron: '布瑞恩·蔻拉',              note: '表面像大脑沟回' },
    { c: 'c1', name: '蘑菇珊瑚',         en: 'Mushroom Coral',           pron: '玛夏蓉·蔻拉',              note: '单体如蘑菇，躲在礁缝' },
    { c: 'c1', name: '泡泡珊瑚',         en: 'Bubble Coral',             pron: '巴布尔·蔻拉',              note: '白天鼓起透明气泡' },
    { c: 'c1', name: '软珊瑚',           en: 'Soft Coral',               pron: '索夫特·蔻拉',              note: '无硬骨架，随流摇摆' },
    { c: 'c1', name: '海扇 / 柳珊瑚',    en: 'Sea Fan (Gorgonian)',      pron: '西·范 (高尼安)',           note: '扇状垂立，常在礁缘深处' },
    { c: 'c1', name: '海鞭',             en: 'Seawhip',                  pron: '西·威普',                  note: '细长鞭状软珊瑚' },
    { c: 'c1', name: '海笔',             en: 'Sea Pen',                  pron: '西·喷',                    note: '沙地上的羽毛状珊瑚' },
    { c: 'c1', name: '海葵',             en: 'Sea Anemone',              pron: '西·阿娜莫尼',              note: '小丑鱼之家，触手有刺' },
    { c: 'c1', name: '海绵',             en: 'Sponge',                   pron: '斯庞吉',                   note: '滤食性多孔动物' },
    { c: 'c1', name: '火珊瑚',           en: 'Fire Coral',               pron: '法尔·蔻拉',                note: '金棕色，碰到有灼痛感', danger: true },
    { c: 'c1', name: '树枝珊瑚',         en: 'Branching Coral',          pron: '布兰奇·蔻拉',              note: '高枝向上，最常见的礁面珊瑚' },
    { c: 'c1', name: '蜂巢珊瑚',         en: 'Honeycomb Coral',          pron: '哈尼库姆·蔻拉',            note: '表面像蜂巢纹路的硬珊瑚' },
    { c: 'c1', name: '纽扣珊瑚',         en: 'Zoanthid',                 pron: '佐安希德',                 note: '一团荧光小圆口，成片生长' },
    { c: 'c1', name: '花瓶珊瑚',         en: 'Vase Coral',               pron: '维欧·蔻拉',                note: '漏斗状白色骨架，杯口朝上' },
    { c: 'c1', name: '太阳花珊瑚',       en: 'Orange Cup Coral',         pron: '奥兰吉·卡普·蔻拉',         note: '夜间张开橙色小花，无藻共生' },
    { c: 'c1', name: '圆盘珊瑚',         en: 'Disc Coral',               pron: '迪斯科·蔻拉',              note: '单个圆盘躺在沙地，可缓慢移动' },
    { c: 'c1', name: '海鸡头珊瑚',       en: 'Carnation Coral',          pron: '卡耐琛·蔻拉',              note: '粉白色绒球，悬垂在崖壁' },
    { c: 'c1', name: '手指珊瑚',         en: 'Finger Leather Coral',     pron: '芬格·勒撒·蔻拉',           note: '指状软珊瑚，随流摇摆' },
    { c: 'c1', name: '蓝珊瑚',           en: 'Blue Coral',               pron: '布鲁·蔻拉',                note: '霜白色骨骼带幽蓝色调' },
    { c: 'c1', name: '千手佛珊瑚',       en: 'Tube-dwelling Anemone',    pron: '图布·杜林·阿娜莫尼',       note: '管状身埋沙，口盘千手触须' },
    { c: 'c1', name: '皮革珊瑚',         en: 'Toadstool Leather Coral',  pron: '托德斯图·勒撒·蔻拉',       note: '伞状柄身，皮面柔韧' },
    { c: 'c1', name: '猫眼珊瑚',         en: 'Knob Coral',               pron: '诺布·蔻拉',                note: '圆瘤状如猫眼' },
    { c: 'c1', name: '红海树珊瑚',       en: 'Red Gorgonian',            pron: '瑞德·高尼安',              note: '深红树状海扇，常成片' },
    { c: 'c1', name: '宝石花珊瑚',       en: 'Flower Pot Coral',         pron: '弗劳尔·波特·蔻拉',         note: '绿色圆帽，夜间盛开花朵' },

    /* ── 2 鲨鱼与鳐鱼 ── */
    { c: 'c2', name: '鲸鲨',             en: 'Whale Shark',              pron: '威欧·夏克',                note: '世上最大鱼类，温和滤食' },
    { c: 'c2', name: '白鳍礁鲨',         en: 'Whitetip Reef Shark',      pron: '怀特替普·瑞夫·夏克',       note: '鳍尖白色，常歇在礁底' },
    { c: 'c2', name: '黑鳍礁鲨',         en: 'Blacktip Reef Shark',      pron: '布拉克替普·瑞夫·夏克',     note: '鳍尖黑色，浅礁常见' },
    { c: 'c2', name: '灰礁鲨',           en: 'Grey Reef Shark',          pron: '格雷·瑞夫·夏克',           note: '珊瑚礁最常见的大型礁鲨' },
    { c: 'c2', name: '护士鲨',           en: 'Nurse Shark',              pron: '纳斯·夏克',                note: '温顺，常躺沙地' },
    { c: 'c2', name: '竹鲨',             en: 'Bamboo Shark',             pron: '斑姆布·夏克',              note: '小型底栖鲨，产卵鞘' },
    { c: 'c2', name: '锤头鲨',           en: 'Hammerhead Shark',         pron: '汉默赫德·夏克',            note: '双髻鲨，常在开阔水成群' },
    { c: 'c2', name: '礁蝠鲼',           en: 'Reef Manta',               pron: '瑞夫·曼塔',                note: '常在清洁站盘旋，温和' },
    { c: 'c2', name: '巨型蝠鲼',         en: 'Giant Manta',              pron: '夹安特·曼塔',              note: '展翼可超 6 米' },
    { c: 'c2', name: '鹰鳐',             en: 'Spotted Eagle Ray',        pron: '斯帕提德·伊格尔·瑞',       note: '背有白点，常结队游过' },
    { c: 'c2', name: '蓝点鳐',           en: 'Blue-spotted Stingray',    pron: '布鲁·斯帕提德·斯汀瑞',     note: '沙底小鳐，背有蓝点' },
    { c: 'c2', name: '黄貂鱼',           en: 'Common Stingray',          pron: '康门·斯汀瑞',              note: '尾刺有毒，避免踩踏', danger: true },
    { c: 'c2', name: '牛鲨',             en: 'Bull Shark',               pron: '布尔·夏克',                note: '强壮好斗，会进入河口', danger: true },
    { c: 'c2', name: '须鲨 / 地毯鲨',    en: 'Wobbegong (Carpet Shark)', pron: '沃比冈 (卡佩特·夏克)',     note: '地毯状斑纹，趴礁底伏击' },
    { c: 'c2', name: '大白鲨',           en: 'Great White Shark',        pron: '格雷特·怀特·夏克',         note: '顶级掠食者，偶见于远洋', danger: true },
    { c: 'c2', name: '巨口鲨',           en: 'Megamouth Shark',          pron: '梅嘎姆斯·夏克',            note: '罕见滤食鲨，夜间上浮' },
    { c: 'c2', name: '长尾鲨',           en: 'Thresher Shark',           pron: '斯瑞舍·夏克',              note: '尾鳍长如镰刀，常出没海山' },

    /* ── 3 海龟与海洋哺乳动物 ── */
    { c: 'c3', name: '绿海龟',           en: 'Green Sea Turtle',         pron: '格林·西·特特尔',           note: '常见，食海草' },
    { c: 'c3', name: '玳瑁',             en: 'Hawksbill Turtle',         pron: '霍克斯比尔·特特尔',        note: '尖喙，背甲盾片重叠' },
    { c: 'c3', name: '蠵龟',             en: 'Loggerhead Turtle',        pron: '洛格尔赫德·特特尔',        note: '头大，常在较深水域' },
    { c: 'c3', name: '棱皮龟',           en: 'Leatherback Turtle',       pron: '勒撒巴克·特特尔',          note: '最大海龟，壳为革质' },
    { c: 'c3', name: '丽龟',             en: 'Olive Ridley Turtle',      pron: '奥利夫·瑞德利·特特尔',     note: '有时大规模集群产卵' },
    { c: 'c3', name: '宽吻海豚',         en: 'Bottlenose Dolphin',       pron: '波头诺兹·道尔芬',          note: '近岸常见，爱玩' },
    { c: 'c3', name: '飞旋海豚',         en: 'Spinner Dolphin',          pron: '斯平纳·道尔芬',            note: '会凌空旋转跳跃' },
    { c: 'c3', name: '儒艮',             en: 'Dugong',                   pron: '杜冈',                     note: '海草甸的「美人鱼」，易受惊' },
    { c: 'c3', name: '抹香鲸',           en: 'Sperm Whale',              pron: '斯珀姆·威欧',              note: '大型深潜鲸，偶见于印尼海域' },
    { c: 'c3', name: '小须鲸',           en: 'Minke Whale',              pron: '米克·威欧',                note: '小型须鲸，常近岸' },
    { c: 'c3', name: '海狗 / 毛皮海豹',  en: 'Fur Seal',                 pron: '弗·西欧',                  note: '有外耳，后肢可前翻行走' },
    { c: 'c3', name: '领航鲸',           en: 'Pilot Whale',              pron: '派勒特·威欧',              note: '圆头黑身，结群远洋' },
    { c: 'c3', name: '虎鲸',             en: 'Killer Whale (Orca)',      pron: '基勒·威欧 (奥卡)',         note: '黑白分明，海洋霸主' },
    { c: 'c3', name: '海牛',             en: 'Manatee (Sea Cow)',        pron: '玛纳提 (西·考)',           note: '大型植食性，常在河口' },
    { c: 'c3', name: '海豚',             en: 'Dolphin',                  pron: '道尔芬',                   note: '聪明爱玩，常接近船只' },
    { c: 'c3', name: '蓝鲸',             en: 'Blue Whale',               pron: '布鲁·威欧',                note: '地球上最大的动物，可达 30 米' },
    { c: 'c3', name: '座头鲸',           en: 'Humpback Whale',           pron: '汉姆巴克·威欧',            note: '跃水动作优美的鲸歌大师' },

    /* ── 4 大型鱼类与远洋 ── */
    { c: 'c4', name: '苏眉 / 拿破仑鱼',  en: 'Humphead (Napoleon) Wrasse', pron: '汉普赫德 (拿坡仑)·拉斯',   note: '可超 2 米，温和好奇' },
    { c: 'c4', name: '翻车鱼',           en: 'Ocean Sunfish (Mola)',     pron: '欧森·桑菲什 (莫拉)',       note: '巨型扁身，常在表层晒太阳' },
    { c: 'c4', name: '大圆鲹',           en: 'Bigeye Trevally',          pron: '必盖·特瑞瓦利',            note: '常聚成数千条大群' },
    { c: 'c4', name: '梭鱼',             en: 'Barracuda',                pron: '巴瑞库达',                 note: '银色长身利齿' },
    { c: 'c4', name: '巨型石斑鱼',       en: 'Giant Grouper',            pron: '夹安特·古路珀',            note: '躲礁洞、沉船' },
    { c: 'c4', name: '黄鳍金枪鱼',       en: 'Yellowfin Tuna',           pron: '叶欧菲恩·土纳',            note: '高速巡游的猛渔者' },
    { c: 'c4', name: '蓝马林鱼',         en: 'Blue Marlin',              pron: '布鲁·马林',                note: '长吻，远洋旗舰' },
    { c: 'c4', name: '旗鱼',             en: 'Sailfish',                 pron: '赛欧菲什',                 note: '背鳍高耸如帆' },
    { c: 'c4', name: '飞鱼',             en: 'Flying Fish',              pron: '弗拉因·菲什',              note: '跃出水面滑翔数十米' },
    { c: 'c4', name: '沙丁鱼',           en: 'Sardine',                  pron: '萨丁',                     note: '集群滚成饵球，引来猎食者' },
    { c: 'c4', name: '隆头鹦嘴鱼',       en: 'Bumphead Parrotfish',      pron: '巴姆赫德·帕罗特菲什',      note: '额隆大嘴，夜宿礁缝' },

    /* ── 5 珊瑚礁小鱼 ── */
    { c: 'c5', name: '小丑鱼',           en: 'Clownfish (Anemonefish)',  pron: '克劳恩菲什 (阿娜莫尼菲什)', note: '与海葵共生，遇险转圈' },
    { c: 'c5', name: '海马',             en: 'Seahorse',                 pron: '西·霍斯',                  note: '直立游动，雄鱼育卵' },
    { c: 'c5', name: '狮子鱼',           en: 'Lionfish',                 pron: '来恩菲什',                 note: '鳍刺有毒，入侵物种', danger: true },
    { c: 'c5', name: '石头鱼',           en: 'Stonefish',                pron: '斯通菲什',                 note: '完美伪装成岩石，剧毒', danger: true },
    { c: 'c5', name: '蝎子鱼',           en: 'Scorpionfish',             pron: '斯高皮恩菲什',             note: '像珊瑚碎片，背刺有毒', danger: true },
    { c: 'c5', name: '泰坦扳机鱼',       en: 'Titan Triggerfish',        pron: '泰特恩·特里格菲什',        note: '大颚结实，护巢会主动攻击', danger: true },
    { c: 'c5', name: '黄边扳机鱼',       en: 'Yellowmargin Triggerfish', pron: '叶欧玛贞·特里格菲什',      note: '常见的大型扳机鱼' },
    { c: 'c5', name: '河豚',             en: 'Pufferfish',               pron: '帕佛菲什',                 note: '遇险鼓成球，内脏含毒' },
    { c: 'c5', name: '刺豚',             en: 'Porcupinefish',            pron: '波尔丘滨菲什',             note: '全身竖起硬刺' },
    { c: 'c5', name: '神仙鱼',           en: 'Angelfish',                pron: '安觉菲什',                 note: '侧扁鲜艳，背鳍明显' },
    { c: 'c5', name: '蝴蝶鱼',           en: 'Butterflyfish',            pron: '巴特弗莱菲什',             note: '常成对在珊瑚上啄食' },
    { c: 'c5', name: '鹦鹉鱼',           en: 'Parrotfish',               pron: '帕罗特菲什',               note: '由珊瑚研磨出白沙滩' },
    { c: 'c5', name: '笛鲷',             en: 'Snapper',                  pron: '斯奈珀',                   note: '银白至红色，常集群' },
    { c: 'c5', name: '石鲈',             en: 'Sweetlips',                pron: '斯威特利普斯',             note: '厚唇，幼鱼绕圈游泳' },
    { c: 'c5', name: '虾虎鱼',           en: 'Goby',                     pron: '高比',                     note: '守在洞外，与枪虾共栖' },
    { c: 'c5', name: '管口鱼',           en: 'Trumpetfish',              pron: '特拉姆佩特菲什',           note: '细长管状嘴' },
    { c: 'c5', name: '小丑扳机鱼',       en: 'Clown Triggerfish',        pron: '克劳恩·特里格菲什',        note: '黑白大斑，爱吃海胆与珊瑚' },

    /* ── 6 无脊椎动物 ── */
    { c: 'c6', name: '章鱼',             en: 'Octopus',                  pron: '奥克特波斯',               note: '聪明善变，藏身礁洞' },
    { c: 'c6', name: '蓝环章鱼',         en: 'Blue-ringed Octopus',      pron: '布鲁·瑞因德·奥克特波斯',   note: '蓝圈闪耀即有毒，被咬危急', danger: true },
    { c: 'c6', name: '拟态章鱼',         en: 'Mimic Octopus',            pron: '米米克·奥克特波斯',        note: '会模仿海蛇、比目鱼等' },
    { c: 'c6', name: '乌贼',             en: 'Cuttlefish',               pron: '卡特尔菲什',               note: '体内有贝壳，善于变色' },
    { c: 'c6', name: '火焰乌贼',         en: 'Flamboyant Cuttlefish',    pron: '弗兰波伊安特·卡特尔菲什',  note: '色彩瑰丽，行动缓慢' },
    { c: 'c6', name: '鱿鱼',             en: 'Squid',                    pron: '斯奎德',                   note: '流线型，夜间集群' },
    { c: 'c6', name: '裸鳃海蛞蝓',       en: 'Nudibranch',               pron: '努迪布朗克',               note: '礁壁上的彩虹战士' },
    { c: 'c6', name: '海星',             en: 'Starfish (Sea Star)',      pron: '斯达菲什 (西·斯达)',       note: '五臂管足缓慢爬行' },
    { c: 'c6', name: '海胆',             en: 'Sea Urchin',               pron: '西·厄钦',                  note: '长刺易折入皮肤', danger: true },
    { c: 'c6', name: '海参',             en: 'Sea Cucumber',             pron: '西·扣康伯',                note: '沙底吸食者' },
    { c: 'c6', name: '螳螂虾',           en: 'Mantis Shrimp',            pron: '曼提斯·希瑞姆普',          note: '前肢快若子弹，能破蟹壳' },
    { c: 'c6', name: '清洁虾',           en: 'Cleaner Shrimp',           pron: '克林纳·希瑞姆普',          note: '清洁站里为鱼清虫' },
    { c: 'c6', name: '龙虾',             en: 'Lobster',                  pron: '拉布斯特',                 note: '夜间出洞，岩缝藏身' },
    { c: 'c6', name: '螃蟹',             en: 'Crab',                     pron: '克瑞伯',                   note: '礁石间的各类蟹' },
    { c: 'c6', name: '砗磲 / 巨蛤',      en: 'Giant Clam',               pron: '夹安特·克拉姆',            note: '肉厚，可长达 1 米' },
    { c: 'c6', name: '鹦鹉螺',           en: 'Nautilus',                 pron: '诺提勒斯',                 note: '古老螺旋壳，深海生灵' },
    { c: 'c6', name: '芋螺',             en: 'Cone Snail',               pron: '孔·斯耐欧',                note: '花纹漂亮，锥刺有剧毒', danger: true },
    { c: 'c6', name: '海百合 / 羽星',    en: 'Feather Star (Crinoid)',   pron: '发塞·斯达 (克瑞诺伊德)',   note: '如珊瑚上开的羽毛花' },
    { c: 'c6', name: '粒皮瘤海星',       en: 'Granulated Sea Star',      pron: '格兰纽特德·西·斯达',      note: '圆胖带凸起，像面团海星' },
    { c: 'c6', name: '西班牙舞娘',       en: 'Spanish Dancer',           pron: '斯帕尼什·丹瑟',            note: '大红海蛞蝓，游动如舞裙' },
    { c: 'c6', name: '泡泡虾',           en: 'Bubble Coral Shrimp',      pron: '巴布尔·蔻拉·希瑞姆普',    note: '住在气泡珊瑚里的小虾' },
    { c: 'c6', name: '龟足 / 狗爪螺',    en: 'Goose Barnacle',           pron: '高斯·巴纳扣',              note: '长柄藤壶，附在礁壁' },
    { c: 'c6', name: '圣诞树蠕虫',       en: 'Christmas Tree Worm',      pron: '克里斯马斯·崔·沃姆',      note: '头部双螺旋彩羽，受惊即缩' },
    { c: 'c6', name: '伞膜乌贼',         en: 'Giant Cuttlefish',         pron: '夹安特·卡特尔菲什',       note: '可达半米，能快速变色' },
    { c: 'c6', name: '棘冠海星',         en: 'Crown-of-thorns Starfish', pron: '克劳恩·奥夫·松斯·斯达菲什', note: '满身长刺，啃食珊瑚' },
    { c: 'c6', name: '蓝指海星',         en: 'Blue Linckia',             pron: '布鲁·林奇亚',              note: '鲜明蓝色，断臂可再生' },

    /* ── 7 微型生物 / 泥潜 ── */
    { c: 'c7', name: '豆丁海马',         en: 'Pygmy Seahorse',           pron: '皮格米·西·霍斯',           note: '不足 2 厘米，藏身海扇' },
    { c: 'c7', name: '幽灵海龙',         en: 'Ghost Pipefish',           pron: '苟斯特·派普菲什',          note: '半透明，直立悬停' },
    { c: 'c7', name: '青蛙鱼 / 鮟鱇',    en: 'Frogfish',                 pron: '夫罗格菲什',               note: '伪装成海绵，口大吞整鱼' },
    { c: 'c7', name: '叶鱼',             en: 'Leaf Fish',                pron: '利夫·菲什',                note: '如飘叶随流漂动' },
    { c: 'c7', name: '短尾乌贼',         en: 'Bobtail Squid',            pron: '波拜特·斯奎德',            note: '夜潜沙地常见，会发光' },
    { c: 'c7', name: '叶海龙',           en: 'Leafy Seadragon',          pron: '利夫·西·德瑞冈',          note: '叶片附肢完美伪装海藻' },
    { c: 'c7', name: '比目鱼',           en: 'Flounder',                 pron: '弗劳恩德',                 note: '平躺沙底，两眼同侧变色潜藏' },
    { c: 'c7', name: '史努比海蛞蝓',     en: 'Jorunna (Panda Nudibranch)', pron: '乔伦纳 (潘达·努迪布朗克)', note: '黑边白斑，像可爱的熊猫' },

    /* ── 8 危险生物 ── */
    { c: 'c8', name: '狮子鱼',           en: 'Lionfish',                 pron: '来恩菲什',                 note: '鳍刺剧毒，勿触碰', danger: true },
    { c: 'c8', name: '石头鱼',           en: 'Stonefish',                pron: '斯通菲什',                 note: '伪装岩石，背刺神经剧毒', danger: true },
    { c: 'c8', name: '蝎子鱼',           en: 'Scorpionfish',             pron: '斯高皮恩菲什',             note: '毒刺隐于背鳍', danger: true },
    { c: 'c8', name: '蓝环章鱼',         en: 'Blue-ringed Octopus',      pron: '布鲁·瑞因德·奥克特波斯',   note: '咬中可致命，远离', danger: true },
    { c: 'c8', name: '泰坦扳机鱼',       en: 'Titan Triggerfish',        pron: '泰特恩·特里格菲什',        note: '筑巢期会攻击潜水员', danger: true },
    { c: 'c8', name: '火珊瑚',           en: 'Fire Coral',               pron: '法尔·蔻拉',                note: '触碰「烫」伤起红疹', danger: true },
    { c: 'c8', name: '芋螺',             en: 'Cone Snail',               pron: '孔·斯耐欧',                note: '锥刺毒液可伤神经', danger: true },
    { c: 'c8', name: '长刺海胆',         en: 'Long-spined Sea Urchin',   pron: '隆·斯派因德·西·厄钦',      note: '尖刺易折断留在体内', danger: true },
    { c: 'c8', name: '水母',             en: 'Jellyfish',                pron: '杰莉菲什',                 note: '触须螫刺，灼痛', danger: true },
    { c: 'c8', name: '海鳗',             en: 'Moray Eel',                pron: '莫雷·伊欧',                note: '洞中若被惊扰会咬人', danger: true },
    { c: 'c8', name: '海蛇',             en: 'Banded Sea Krait',         pron: '班迪德·西·克瑞特',         note: '毒牙致命，别去逗弄', danger: true },
    { c: 'c8', name: '刺鳐',             en: 'Stingray',                 pron: '斯汀瑞',                   note: '受惊用尾刺反击', danger: true },

    /* ── 9 行为与现象 ── */
    { c: 'c9', name: '清洁站',           en: 'Cleaning Station',         pron: '克立宁·斯泰申',            note: '小家伙帮大鱼清虫，蝠鲼常排队' },
    { c: 'c9', name: '共生',             en: 'Symbiosis',                pron: '辛拜欧西斯',               note: '小丑鱼×海葵、虾虎×枪虾' },
    { c: 'c9', name: '产卵聚集',         en: 'Spawning Aggregation',     pron: '斯帕宁·阿格里给申',        note: '特定季节与月相大量聚集产卵' },
    { c: 'c9', name: '饵球',             en: 'Bait Ball',                pron: '贝特·波欧',                note: '小鱼滚成球，引来鲸鲨与大鱼' },
    { c: 'c9', name: '生物发光',         en: 'Bioluminescence',          pron: '拜欧鲁米尼斯',             note: '夜潜可见发光浮游生物' },
    { c: 'c9', name: '洋流',             en: 'Current',                  pron: '科伦特',                   note: '决定潜点难度的关键' },
    { c: 'c9', name: '温跃层',           en: 'Thermocline',              pron: '色摩克莱恩',               note: '水温骤变层，深潜常见' },
    { c: 'c9', name: '上升流',           en: 'Upwelling',                pron: '阿普沃林',                 note: '深层养分上涌，鱼群聚集' },
    { c: 'c9', name: '洄游',             en: 'Migration',                pron: '麦格瑞申',                 note: '鲸鲨、鲸鱼随季节迁移' },
    { c: 'c9', name: '夜潜猎食',         en: 'Night Hunting',            pron: '奈特·亨廷',                note: '夜间章鱼、虾蟹倾巢而出' },

    /* ── 10 小丑鱼品种 ── */
    { c: 'c10', name: '公子小丑鱼',       en: 'Ocellaris Anemonefish',     pron: '奥科拉瑞斯·阿娜莫尼菲什',  note: '橙色三白纹「尼莫」，最常见' },
    { c: 'c10', name: '克氏双锯鱼',       en: 'Clark\'s Anemonefish',      pron: '克拉克兹·阿娜莫尼菲什',    note: '深棕身白尾鳍，性格强势' },
    { c: 'c10', name: '番茄小丑鱼',       en: 'Tomato Anemonefish',        pron: '托妈头·阿娜莫尼菲什',      note: '鲜红色，颊部一条白色竖纹' },
    { c: 'c10', name: '黑鳍双锯鱼',       en: 'Cinnamon Anemonefish',      pron: '辛娜蒙·阿娜莫尼菲什',      note: '深咖啡色，胸鳍后窄白带' },
    { c: 'c10', name: '鞍背双锯鱼',       en: 'Saddleback Anemonefish',    pron: '萨多巴克·阿娜莫尼菲什',    note: '鞍状白斑，尾鳍白边' },
    { c: 'c10', name: '玫红双锯鱼',       en: 'Pink Skunk Anemonefish',    pron: '品克·斯康克·阿娜莫尼菲什', note: '粉橙色，背脊一条白带' },
    { c: 'c10', name: '橙带双锯鱼',       en: 'Orange Skunk Anemonefish',  pron: '奥兰吉·斯康克·阿娜莫尼菲什', note: '亮橙色，背脊白带贯穿' },
    { c: 'c10', name: '白条双锯鱼',       en: 'Barrier Reef Anemonefish',  pron: '巴瑞尔·瑞夫·阿娜莫尼菲什', note: '浅棕身上两条白纹' },
    { c: 'c10', name: '紫双带小丑鱼',     en: 'Maroon Anemonefish',        pron: '马伦·阿娜莫尼菲什',        note: '深酒红至黑色，护巢凶猛' },
    { c: 'c10', name: '橙鳍双锯鱼',       en: 'Orange-fin Anemonefish',    pron: '奥兰吉·芬·阿娜莫尼菲什',   note: '偏黄橙色，三白纹带黑边' },
/* ── 蝴蝶鱼与神仙鱼 ── */
    { c: 'c11', name: '珠蝴蝶鱼', en: 'Blacklip Butterflyfish', pron: '', sci: 'Chaetodon kleinii', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Peces_mariposa_de_Klein_%28Chaetodon_kleinii%29%2C_Anilao%2C_Filipinas%2C_2023-08-21%2C_DD_165.jpg/960px-Peces_mariposa_de_Klein_%28Chaetodon_kleinii%29%2C_Anilao%2C_Filipinas%2C_2023-08-21%2C_DD_165.jpg' },
    { c: 'c11', name: '八带蝴蝶鱼', en: 'Eightband Butterflyfish', pron: '', sci: 'Chaetodon octofasciatus', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Bep_chaetodon_octofasciatus.jpg/960px-Bep_chaetodon_octofasciatus.jpg' },
    { c: 'c11', name: '曲纹蝴蝶鱼', en: 'Eastern Triangle Butterflyfish', pron: '', sci: 'Chaetodon baronessa', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Bep_chaetodon_baronessa.jpg/960px-Bep_chaetodon_baronessa.jpg' },
    { c: 'c11', name: '白带马夫鱼', en: 'Humphead Bannerfish', pron: '', sci: 'Heniochus varius', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Humphead_bannerfish_Heniochus_varius_and_doublebarred_butterflyfish_Chaetodon_ulietensis_%287570824792%29.jpg/960px-Humphead_bannerfish_Heniochus_varius_and_doublebarred_butterflyfish_Chaetodon_ulietensis_%287570824792%29.jpg' },
    { c: 'c11', name: '斜纹蝴蝶鱼', en: 'Vagabond Butterflyfish', pron: '', sci: 'Chaetodon vagabundus', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Chaetodon_vagabundus.jpg/960px-Chaetodon_vagabundus.jpg' },
    { c: 'c11', name: '弓月蝴蝶鱼', en: 'Redfin Butterflyfish', pron: '', sci: 'Chaetodon lunulatus', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Bep_chaetodon_lunulatus.jpg/960px-Bep_chaetodon_lunulatus.jpg' },
    { c: 'c11', name: '钻嘴鱼', en: 'Copperband Butterflyfish', pron: '', sci: 'Chelmon rostratus', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Chelmon_rostratus_Kupferstreifen-Pinzettfisch.jpg/960px-Chelmon_rostratus_Kupferstreifen-Pinzettfisch.jpg' },
    { c: 'c11', name: '格纹蝴蝶鱼', en: 'Lattice Butterflyfish', pron: '', sci: 'Chaetodon rafflesii', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Bep_chaetodon_rafflesii.jpg/960px-Bep_chaetodon_rafflesii.jpg' },
    { c: 'c11', name: '项斑蝴蝶鱼', en: 'Panda Butterflyfish', pron: '', sci: 'Chaetodon adiergastos', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Chaetodon_adiergastos.jpg/960px-Chaetodon_adiergastos.jpg' },
    { c: 'c11', name: '镜斑蝴蝶鱼', en: 'Mirror Butterflyfish', pron: '', sci: 'Chaetodon speculum', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Chaetodon_speculum.jpg/960px-Chaetodon_speculum.jpg' },
    { c: 'c11', name: '黄镊口鱼', en: 'Forceps Butterflyfish', pron: '', sci: 'Forcipiger flavissimus', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Forcipiger_flavissimus_Yellow_Longnose_Butterflyfish_Papua_New_Guinea_by_Nick_Hobgood.jpg/960px-Forcipiger_flavissimus_Yellow_Longnose_Butterflyfish_Papua_New_Guinea_by_Nick_Hobgood.jpg' },
    { c: 'c11', name: '川纹蝴蝶鱼', en: 'Chevron Butterflyfish', pron: '', sci: 'Chaetodon trifascialis', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Bep_chaetodon_trifascialis.jpg/960px-Bep_chaetodon_trifascialis.jpg' },
    { c: 'c11', name: '黑背蝴蝶鱼', en: 'Blackback Butterflyfish', pron: '', sci: 'Chaetodon melannotus', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Chaetodon_melannotus_edit.jpg/960px-Chaetodon_melannotus_edit.jpg' },
    { c: 'c11', name: '多鳞霞蝶鱼', en: 'Pyramid Butterflyfish', pron: '', sci: 'Hemitaurichthys polylepis', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Hemitaurus_macro_photo.jpg/960px-Hemitaurus_macro_photo.jpg' },
    { c: 'c11', name: '马夫鱼', en: 'Longfin Bannerfish', pron: '', sci: 'Heniochus acuminatus', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Pennant_coralfish_melb_aquarium_edit2.jpg/960px-Pennant_coralfish_melb_aquarium_edit2.jpg' },
    { c: 'c11', name: '少女鱼', en: 'Orangebanded Coralfish', pron: '', sci: 'Coradion chrysozonus', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://upload.wikimedia.org/wikipedia/commons/c/cf/Coradion_chrysozonus1.jpg' },
    { c: 'c11', name: '新月蝴蝶鱼', en: 'Raccoon Butterflyfish', pron: '', sci: 'Chaetodon lunula', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Raccoon_butterflyfish%2C_Chaetodon_lunula.jpg/960px-Raccoon_butterflyfish%2C_Chaetodon_lunula.jpg' },
    { c: 'c11', name: '金口马夫鱼', en: 'Pennant Bannerfish', pron: '', sci: 'Heniochus chrysostomus', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Pennant_Bannerfish_%28Heniochus_chrysostomus%29.jpg' },
    { c: 'c11', name: '橙带蝴蝶鱼', en: 'Ornate Butterflyfish', pron: '', sci: 'Chaetodon ornatissimus', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Ornate_Butterflyfish.jpg' },
    { c: 'c11', name: '丝蝴蝶鱼', en: 'Threadfin Butterflyfish', pron: '', sci: 'Chaetodon auriga', note: '珊瑚礁最常见的蝶鱼，体侧扁、吻尖长，多在珊瑚上啄食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Bep_chaetodon_auriga_pemba.jpg/960px-Bep_chaetodon_auriga_pemba.jpg' },
    { c: 'c11', name: '双棘甲尻鱼', en: 'Regal Angelfish', pron: '', sci: 'Pygoplites diacanthus', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Pygoplites_diacanthus_01.jpg/960px-Pygoplites_diacanthus_01.jpg' },
    { c: 'c11', name: '条纹盖刺鱼', en: 'Emperor Angelfish', pron: '', sci: 'Pomacanthus imperator', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Pomacanthidae_Pomacanthus_imperator_1.jpg/960px-Pomacanthidae_Pomacanthus_imperator_1.jpg' },
    { c: 'c11', name: '二色刺尻鱼', en: 'Bicolor Angelfish', pron: '', sci: 'Centropyge bicolor', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://upload.wikimedia.org/wikipedia/commons/8/87/1_centropyge_bicolor_Bicolor_angelfish.jpg' },
    { c: 'c11', name: '黄尾荷包鱼', en: 'Vermiculate Angelfish', pron: '', sci: 'Chaetodontoplus mesoleucus', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://upload.wikimedia.org/wikipedia/commons/1/14/Chaetodontoplus_mesoleucus_%28Bloch%2C_1787%29.jpg' },
    { c: 'c11', name: '马鞍刺盖鱼', en: 'Bluegirdle Angelfish', pron: '', sci: 'Pomacanthus navarchus', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://upload.wikimedia.org/wikipedia/commons/7/78/1_Pomacanthus_navarchus_Blue-gridled_angelfish.jpg' },
    { c: 'c11', name: '六带盖刺鱼', en: 'Sixband Angelfish', pron: '', sci: 'Pomacanthus sexstriatus', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Pomacanthus_sexstriatus.jpg/960px-Pomacanthus_sexstriatus.jpg' },
    { c: 'c11', name: '福氏刺尻鱼', en: 'Pearlscale Angelfish', pron: '', sci: 'Centropyge vrolikii', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://upload.wikimedia.org/wikipedia/commons/e/e3/NameraYKyg.jpg' },
    { c: 'c11', name: '三点阿波鱼', en: 'Threespot Angelfish', pron: '', sci: 'Apolemichthys trimaculatus', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Apolemichthys_trimaculatus_-_1.JPG/960px-Apolemichthys_trimaculatus_-_1.JPG' },
    { c: 'c11', name: '半环刺盖鱼', en: 'Semicircle Angelfish', pron: '', sci: 'Pomacanthus semicirculatus', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Pomacanthus_semicirculatus_1.jpg/960px-Pomacanthus_semicirculatus_1.jpg' },
    { c: 'c11', name: '白斑刺尻鱼', en: 'Keyhole Angelfish', pron: '', sci: 'Centropyge tibicen', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Pomacanthus_semicirculatus..jpg/960px-Pomacanthus_semicirculatus..jpg' },
    { c: 'c11', name: '月蝶鱼', en: 'Lamarck\'s Angelfish', pron: '', sci: 'Genicanthus lamarck', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Genicanthus_lamarck.jpg/960px-Genicanthus_lamarck.jpg' },
    { c: 'c11', name: '黄颅刺盖鱼', en: 'Blueface Angelfish', pron: '', sci: 'Pomacanthus xanthometopon', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Pomacanthus_xanthometopon_2.jpg/960px-Pomacanthus_xanthometopon_2.jpg' },
    { c: 'c11', name: '肩环刺盖鱼', en: 'Bluering Angelfish', pron: '', sci: 'Pomacanthus annularis', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Pomacanthus_annularis_333565410.jpg/960px-Pomacanthus_annularis_333565410.jpg' },
    { c: 'c11', name: '双棘刺尻鱼', en: 'Two-spined Angelfish', pron: '', sci: 'Centropyge bispinosa', note: '体高侧扁的珊瑚礁鱼，色彩艳丽，幼鱼与成鱼体色常不同', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Centropyge_bispinosa_1.jpg/960px-Centropyge_bispinosa_1.jpg' },
    /* ── 隆头鱼与鹦嘴鱼 ── */
    { c: 'c12', name: '新月锦鱼', en: 'Moon Wrasse', pron: '', sci: 'Thalassoma lunare', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Thalassoma_lunare.jpg/960px-Thalassoma_lunare.jpg' },
    { c: 'c12', name: '裂唇鱼', en: 'Bluestreak Cleaner Wrasse', pron: '', sci: 'Labroides dimidiatus', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Bluestreak_Cleaner_Wrasses_%28Labroides_dimidiatus%29_%288473254957%29.jpg/960px-Bluestreak_Cleaner_Wrasses_%28Labroides_dimidiatus%29_%288473254957%29.jpg' },
    { c: 'c12', name: '圃海海猪鱼', en: 'Checkerboard Wrasse', pron: '', sci: 'Halichoeres hortulanus', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Checkerboard_wrasse_%28Halichoeres_hortulanus%29_%2842786087155%29.jpg/960px-Checkerboard_wrasse_%28Halichoeres_hortulanus%29_%2842786087155%29.jpg' },
    { c: 'c12', name: '黑鳍粗唇鱼', en: 'Blackeye Thicklip', pron: '', sci: 'Hemigymnus melapterus', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://upload.wikimedia.org/wikipedia/commons/f/f2/Hemigymnus_melapterus_Day.png' },
    { c: 'c12', name: '横带唇鱼', en: 'Redbreast Maori Wrasse', pron: '', sci: 'Concholabrus fasciatus', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Red_Breasted_Wrasse%2C_Bunaken_Island.jpg/960px-Red_Breasted_Wrasse%2C_Bunaken_Island.jpg' },
    { c: 'c12', name: '哈氏锦鱼', en: 'Sixbar Wrasse', pron: '', sci: 'Thalassoma hardwicke', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://upload.wikimedia.org/wikipedia/commons/9/98/Sixbar_wrasse_Thalassoma_hardwicke_%287594109218%29.jpg' },
    { c: 'c12', name: '白氏绿鹦哥鱼', en: 'Bleeker\'s Parrotfish', pron: '', sci: 'Chlorurus bleekeri', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Bleeker%E2%80%99s_parrotfish_Chlorurus_bleekeri_%287569623234%29.jpg/960px-Bleeker%E2%80%99s_parrotfish_Chlorurus_bleekeri_%287569623234%29.jpg' },
    { c: 'c12', name: '颈带海猪鱼', en: 'Zigzag Wrasse', pron: '', sci: 'Halichoeres scapularis', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Halichoeres_scapularis_femelle.JPG/960px-Halichoeres_scapularis_femelle.JPG' },
    { c: 'c12', name: '尾斑绿鹦哥鱼', en: 'Pacific Bullethead Parrotfish', pron: '', sci: 'Chlorurus spilurus', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Bullethead_parrotfish_%28Chlorurus_spilurus%29_%2837479197131%29.jpg/960px-Bullethead_parrotfish_%28Chlorurus_spilurus%29_%2837479197131%29.jpg' },
    { c: 'c12', name: '黑鹦嘴鱼', en: 'Swarthy Parrotfish', pron: '', sci: 'Scarus niger', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://upload.wikimedia.org/wikipedia/commons/b/bb/XRF-Scarus_niger.png' },
    { c: 'c12', name: '绿尾唇鱼', en: 'Floral Maori Wrasse', pron: '', sci: 'Cheilinus chlorourus', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Cheilinus_chlorourus.JPG/960px-Cheilinus_chlorourus.JPG' },
    { c: 'c12', name: '绿鳍海猪龙', en: 'Pastel-green Wrasse', pron: '', sci: 'Halichoeres chloropterus', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Halichoeres_chloropterus.jpg/960px-Halichoeres_chloropterus.jpg' },
    { c: 'c12', name: '瓜氏鹦嘴鱼', en: 'Greenblotch Parrotfish', pron: '', sci: 'Scarus quoyi', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Quoy%27s_parrotfish_%28Scarus_quoyi%29_%2825377304617%29.jpg/960px-Quoy%27s_parrotfish_%28Scarus_quoyi%29_%2825377304617%29.jpg' },
    { c: 'c12', name: '露珠盔鱼', en: 'Yellowtail Coris', pron: '', sci: 'Coris gaimard', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Coris_gaimard_real.jpg/960px-Coris_gaimard_real.jpg' },
    { c: 'c12', name: '青点鹦嘴鱼', en: 'Blue-barred Parrotfish', pron: '', sci: 'Scarus ghobban', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Scarus_ghobban_0870.jpg/960px-Scarus_ghobban_0870.jpg' },
    { c: 'c12', name: '双线尖唇鱼', en: 'Linedcheek Wrasse', pron: '', sci: 'Oxycheilinus digramma', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Barbanegra_rayado_%28Oxycheilinus_digramma%29%2C_Anilao%2C_Filipinas%2C_2023-08-24%2C_DD_51.jpg/960px-Barbanegra_rayado_%28Oxycheilinus_digramma%29%2C_Anilao%2C_Filipinas%2C_2023-08-24%2C_DD_51.jpg' },
    { c: 'c12', name: '弧带鹦嘴鱼', en: 'Yellow-barred Parrotfish', pron: '', sci: 'Scarus dimidiatus', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/JournalMuseumGodeffroyHeftXVIFischederSudseeHeftVIIITaf153.jpg/960px-JournalMuseumGodeffroyHeftXVIFischederSudseeHeftVIIITaf153.jpg' },
    { c: 'c12', name: '双斑尖唇鱼', en: 'Twospot Wrasse', pron: '', sci: 'Oxycheilinus bimaculatus', note: '隆头鱼/鹦嘴鱼，白天活跃，有些会互相清洁，夜间钻沙或裹黏液休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Oxycheilinus_bimaculatus_R%C3%A9union.JPG/960px-Oxycheilinus_bimaculatus_R%C3%A9union.JPG' },
    /* ── 雀鲷与倒吊 ── */
    { c: 'c13', name: '五带豆娘鱼', en: 'Indo-Pacific Sergeant Major', pron: '', sci: 'Abudefduf vaigiensis', note: '雀鲷科守护珊瑚礁的领地鱼，行动快速，小丑鱼也属本科', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Sargentos_mayores_del_Pac%C3%ADfico_%28Abudefduf_vaigiensis%29%2C_mar_Rojo%2C_Egipto%2C_2023-04-14%2C_DD_16.jpg/960px-Sargentos_mayores_del_Pac%C3%ADfico_%28Abudefduf_vaigiensis%29%2C_mar_Rojo%2C_Egipto%2C_2023-04-14%2C_DD_16.jpg' },
    { c: 'c13', name: '三斑宅泥鱼', en: 'Three-spot Dascyllus', pron: '', sci: 'Dascyllus trimaculatus', note: '雀鲷科守护珊瑚礁的领地鱼，行动快速，小丑鱼也属本科', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Threespot_dascyllus_%28Dascyllus_trimaculatus%29_%2840321698352%29.jpg/960px-Threespot_dascyllus_%28Dascyllus_trimaculatus%29_%2840321698352%29.jpg' },
    { c: 'c13', name: '摩鹿加雀鲷', en: 'Lemon Damsel', pron: '', sci: 'Pomacentrus moluccensis', note: '雀鲷科守护珊瑚礁的领地鱼，行动快速，小丑鱼也属本科', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Pomacentrus_moluccensis_1.jpg/960px-Pomacentrus_moluccensis_1.jpg' },
    { c: 'c13', name: '黄身宽齿雀鲷', en: 'Golden Damselfish', pron: '', sci: 'Amblyglyphidodon aureus', note: '雀鲷科守护珊瑚礁的领地鱼，行动快速，小丑鱼也属本科', img: 'https://upload.wikimedia.org/wikipedia/commons/1/17/Amblyglyphidodon_aureus001.jpg' },
    { c: 'c13', name: '六线豆娘鱼', en: 'Scissortail Sergeant', pron: '', sci: 'Abudefduf sexfasciatus', note: '雀鲷科守护珊瑚礁的领地鱼，行动快速，小丑鱼也属本科', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Scherenschwanz-Sergeant_%28Abudefduf_sexfasciatus%29_01.jpg/960px-Scherenschwanz-Sergeant_%28Abudefduf_sexfasciatus%29_01.jpg' },
    { c: 'c13', name: '两间雀', en: 'Reticulated Damselfish', pron: '', sci: 'Dascyllus reticulatus', note: '雀鲷科守护珊瑚礁的领地鱼，行动快速，小丑鱼也属本科', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Dascyllus_reticulatus_%28Reticulated_dascyllus%29.jpg/960px-Dascyllus_reticulatus_%28Reticulated_dascyllus%29.jpg' },
    { c: 'c13', name: '霓虹雀鲷', en: 'Neon Damselfish', pron: '', sci: 'Pomacentrus coelestis', note: '雀鲷科守护珊瑚礁的领地鱼，行动快速，小丑鱼也属本科', img: 'https://upload.wikimedia.org/wikipedia/commons/8/82/Neon_damselfish.jpg' },
    { c: 'c13', name: '黑吻宽齿雀鲷', en: 'Staghorn Damsel', pron: '', sci: 'Amblyglyphidodon curacao', note: '雀鲷科守护珊瑚礁的领地鱼，行动快速，小丑鱼也属本科', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Amblyglyphidodon_curacao.jpg/960px-Amblyglyphidodon_curacao.jpg' },
    { c: 'c13', name: '显盘雀鲷', en: 'White Damsel', pron: '', sci: 'Dischistodus perspicillatus', note: '雀鲷科守护珊瑚礁的领地鱼，行动快速，小丑鱼也属本科', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/White_Damsel_%28Dischistodus_perspicillatus%29_%288491863357%29.jpg/960px-White_Damsel_%28Dischistodus_perspicillatus%29_%288491863357%29.jpg' },
    { c: 'c13', name: '黑褐新箭齿雀鲷', en: 'Indo-Pacific Yellowtail Damsel', pron: '', sci: 'Neoglyphidodon nigroris', note: '雀鲷科守护珊瑚礁的领地鱼，行动快速，小丑鱼也属本科', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Neoglyphidodon_nigroris_-_Behn%27s_damsel.jpg/960px-Neoglyphidodon_nigroris_-_Behn%27s_damsel.jpg' },
    { c: 'c13', name: '蓝绿光鳃雀鲷', en: 'Blue-green Chromis', pron: '', sci: 'Chromis viridis', note: '雀鲷科守护珊瑚礁的领地鱼，行动快速，小丑鱼也属本科', img: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Chromis_viridis_2011.jpg' },
    { c: 'c13', name: '纵带刺尾鱼', en: 'Striped Surgeonfish', pron: '', sci: 'Acanthurus lineatus', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Acanthurus_lineatus_060417w.jpg/960px-Acanthurus_lineatus_060417w.jpg' },
    { c: 'c13', name: '栉齿刺尾鱼', en: 'Lined Bristletooth', pron: '', sci: 'Ctenochaetus striatus', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Striated_Surgeonfish_%28Ctenochaetus_striatus%29.jpg/960px-Striated_Surgeonfish_%28Ctenochaetus_striatus%29.jpg' },
    { c: 'c13', name: '小高鳍刺尾鱼', en: 'Brown Tang', pron: '', sci: 'Zebrasoma scopas', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Zebrasoma_scopas_-_Wei%C3%9Fdorn-Segeldoktor.jpg/960px-Zebrasoma_scopas_-_Wei%C3%9Fdorn-Segeldoktor.jpg' },
    { c: 'c13', name: '黑鳃刺尾鱼', en: 'Mimic Surgeonfish', pron: '', sci: 'Acanthurus pyroferus', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Chocolate_tang_-_Acanthurus_pyroferus.jpg/960px-Chocolate_tang_-_Acanthurus_pyroferus.jpg' },
    { c: 'c13', name: '丝尾鼻鱼', en: 'Bignose Unicornfish', pron: '', sci: 'Naso vlamingii', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Naso_vlamingii_-_Masken-Nasendoktorfisch_imponierend.jpg/960px-Naso_vlamingii_-_Masken-Nasendoktorfisch_imponierend.jpg' },
    { c: 'c13', name: '黑尾刺尾鲷', en: 'Eyeline Surgeonfish', pron: '', sci: 'Acanthurus nigricauda', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://upload.wikimedia.org/wikipedia/commons/c/c9/XRF-Acanthurus_nigricauda.png' },
    { c: 'c13', name: '灰额刺尾鱼', en: 'Whitecheek Surgeonfish', pron: '', sci: 'Acanthurus nigricans', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Acanthurus_nigricans.jpg/960px-Acanthurus_nigricans.jpg' },
    { c: 'c13', name: '黑背鼻鱼', en: 'Pacific Orange-spine Unicornfish', pron: '', sci: 'Naso lituratus', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Orangespine_unicornfish_Naso_lituratus.jpg/960px-Orangespine_unicornfish_Naso_lituratus.jpg' },
    { c: 'c13', name: '双斑栉齿刺尾鱼', en: 'Twospot Bristletooth', pron: '', sci: 'Ctenochaetus binotatus', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Twospot_Surgeonfish_%28Ctenochaetus_binotatus%29_%288482238882%29.jpg/960px-Twospot_Surgeonfish_%28Ctenochaetus_binotatus%29_%288482238882%29.jpg' },
    { c: 'c13', name: '高鳍刺尾鱼', en: 'Pacific Sailfin Tang', pron: '', sci: 'Zebrasoma velifer', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Zebrasoma_veliferum_-_Zoo_Frankfurt.jpg/960px-Zebrasoma_veliferum_-_Zoo_Frankfurt.jpg' },
    { c: 'c13', name: '暗色刺尾鱼', en: 'Yellowmask Surgeonfish', pron: '', sci: 'Acanthurus mata', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Acanthurus_mata.jpg/960px-Acanthurus_mata.jpg' },
    { c: 'c13', name: '黄鳍刺尾鱼', en: 'Yellowfin Surgeonfish', pron: '', sci: 'Acanthurus xanthopterus', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Acanthurus_xanthopterus_Hawaii.jpg/960px-Acanthurus_xanthopterus_Hawaii.jpg' },
    { c: 'c13', name: '一字刺尾鲷', en: 'Orangeblotch Surgeonfish', pron: '', sci: 'Acanthurus olivaceus', note: '尾柄两侧有刀状硬刺，刮食礁面藻类，常成小群', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Acanthurus_olivaceus_1.jpg/960px-Acanthurus_olivaceus_1.jpg' },
    /* ── 石斑、笛鲷与石鲈 ── */
    { c: 'c14', name: '斑点羽鳃笛鲷', en: 'Midnight Snapper', pron: '', sci: 'Macolor macularis', note: '笛鲷科，银红体色，白天结群巡游、夜间捕食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Layang-Layang_diving19.jpg/960px-Layang-Layang_diving19.jpg' },
    { c: 'c14', name: '交叉笛鲷', en: 'Checkered Snapper', pron: '', sci: 'Lutjanus decussatus', note: '笛鲷科，银红体色，白天结群巡游、夜间捕食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Checkered_Snapper_%28Lutjanus_decussatus%29_%288499769731%29.jpg/960px-Checkered_Snapper_%28Lutjanus_decussatus%29_%288499769731%29.jpg' },
    { c: 'c14', name: '乌尾鮗', en: 'Scissor-tailed Fusilier', pron: '', sci: 'Caesio caerulaurea', note: '笛鲷科，银红体色，白天结群巡游、夜间捕食', img: 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Caesio_caerulaurea.jpg' },
    { c: 'c14', name: '双斑笛鲷', en: 'Twospot Snapper', pron: '', sci: 'Lutjanus biguttatus', note: '笛鲷科，银红体色，白天结群巡游、夜间捕食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Twospot_snapper_%28Lutjanus_biguttatus%29_%2846863118611%29.jpg/960px-Twospot_snapper_%28Lutjanus_biguttatus%29_%2846863118611%29.jpg' },
    { c: 'c14', name: '黄尾梅鲷', en: 'Yellowtail Fusilier', pron: '', sci: 'Caesio cuning', note: '笛鲷科，银红体色，白天结群巡游、夜间捕食', img: 'https://upload.wikimedia.org/wikipedia/commons/8/87/Caesio_cuning.jpg' },
    { c: 'c14', name: '线纹笛鲷', en: 'Bigeye Snapper', pron: '', sci: 'Lutjanus lutjanus', note: '笛鲷科，银红体色，白天结群巡游、夜间捕食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Pargo_de_bandas_cruzadas_%28Lutjanus_decussatus%29%2C_Anilao%2C_Filipinas%2C_2023-08-21%2C_DD_100.jpg/960px-Pargo_de_bandas_cruzadas_%28Lutjanus_decussatus%29%2C_Anilao%2C_Filipinas%2C_2023-08-21%2C_DD_100.jpg' },
    { c: 'c14', name: '蓝黄梅鲷', en: 'Blue-and-yellow Fusilier', pron: '', sci: 'Caesio teres', note: '笛鲷科，银红体色，白天结群巡游、夜间捕食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Caesio_teres_and_Caesio_caerulaurea.jpg/960px-Caesio_teres_and_Caesio_caerulaurea.jpg' },
    { c: 'c14', name: '黑带鳞鳍梅鲷', en: 'Neon Fusilier', pron: '', sci: 'Pterocaesio tile', note: '笛鲷科，银红体色，白天结群巡游、夜间捕食', img: 'https://upload.wikimedia.org/wikipedia/commons/0/0a/Neon_fusiliers.jpg' },
    { c: 'c14', name: '斑胡椒鲷', en: 'Harlequin Sweetlips', pron: '', sci: 'Plectorhinchus chaetodonoides', note: '石鲈/胡椒鲷是厚唇的夜间猎手，白天常聚在礁下休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Plectorhinchus_chaetodonoides.JPG/960px-Plectorhinchus_chaetodonoides.JPG' },
    { c: 'c14', name: '条斑胡椒鲷', en: 'Oriental Sweetlips', pron: '', sci: 'Plectorhinchus vittatus', note: '石鲈/胡椒鲷是厚唇的夜间猎手，白天常聚在礁下休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Plectorhinchus_polytaenia.jpg/960px-Plectorhinchus_polytaenia.jpg' },
    { c: 'c14', name: '厚唇椒鲷', en: 'Painted Sweetlips', pron: '', sci: 'Diagramma pictum', note: '石鲈/胡椒鲷是厚唇的夜间猎手，白天常聚在礁下休息', img: 'https://upload.wikimedia.org/wikipedia/commons/b/be/Diagramma_pictum.jpg' },
    { c: 'c14', name: '色带胡椒鲷', en: 'Ribbon Sweetlips', pron: '', sci: 'Plectorhinchus polytaenia', note: '石鲈/胡椒鲷是厚唇的夜间猎手，白天常聚在礁下休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Plectorhinchus_polytaenia.jpg/960px-Plectorhinchus_polytaenia.jpg' },
    { c: 'c14', name: '条纹胡椒鲷', en: 'Oblique-banded Sweetlips', pron: '', sci: 'Plectorhinchus lineatus', note: '石鲈/胡椒鲷是厚唇的夜间猎手，白天常聚在礁下休息', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Plectorhinchus_lineatus.jpg/960px-Plectorhinchus_lineatus.jpg' },
    { c: 'c14', name: '赫氏拟花鮨', en: 'Pseudanthias huchtii', pron: '', sci: 'Pseudanthias huchtii', note: '石斑鱼，体型从小巧的拟花鮨到大型石斑都有，多为伏击型猎手', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Red-cheeked_anthias_female_%28Pseudanthias_huchtii%29_%2823544806318%29.jpg/960px-Red-cheeked_anthias_female_%28Pseudanthias_huchtii%29_%2823544806318%29.jpg' },
    { c: 'c14', name: '青星九棘鲈', en: 'Cephalopholis miniata', pron: '', sci: 'Cephalopholis miniata', note: '石斑鱼，体型从小巧的拟花鮨到大型石斑都有，多为伏击型猎手', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Coral_grouper_%28Cephalopholis_miniata%29.jpg/960px-Coral_grouper_%28Cephalopholis_miniata%29.jpg' },
    { c: 'c14', name: '赤石斑鱼', en: 'Epinephelus fasciatus', pron: '', sci: 'Epinephelus fasciatus', note: '石斑鱼，体型从小巧的拟花鮨到大型石斑都有，多为伏击型猎手', img: 'https://upload.wikimedia.org/wikipedia/commons/b/bf/Epinephelus_fasciatus_JNC1284.JPG' },
    { c: 'c14', name: '斑点九棘鲈', en: 'Cephalopholis argus', pron: '', sci: 'Cephalopholis argus', note: '石斑鱼，体型从小巧的拟花鮨到大型石斑都有，多为伏击型猎手', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Cephalopholis_argus_at_Kona.jpg/960px-Cephalopholis_argus_at_Kona.jpg' },
    { c: 'c14', name: '玳瑁石斑', en: 'Epinephelus quoyanus', pron: '', sci: 'Epinephelus quoyanus', note: '石斑鱼，体型从小巧的拟花鮨到大型石斑都有，多为伏击型猎手', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Epinephelus_quoyanus_333911115.jpg/960px-Epinephelus_quoyanus_333911115.jpg' },
    { c: 'c14', name: '太平洋丝鳍拟花鮨', en: 'Pseudanthias cheirospilos', pron: '', sci: 'Pseudanthias cheirospilos', note: '石斑鱼，体型从小巧的拟花鮨到大型石斑都有，多为伏击型猎手', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Pseudanthias_squamipinnis_m%C3%A2le.jpg/960px-Pseudanthias_squamipinnis_m%C3%A2le.jpg' },
    { c: 'c14', name: '蓝点九棘鲈', en: 'Cephalopholis cyanostigma', pron: '', sci: 'Cephalopholis cyanostigma', note: '石斑鱼，体型从小巧的拟花鮨到大型石斑都有，多为伏击型猎手', img: 'https://upload.wikimedia.org/wikipedia/commons/c/cb/Cephalopholis_cyanostigma.jpg' },
    { c: 'c14', name: '网纹石斑鱼', en: 'Epinephelus merra', pron: '', sci: 'Epinephelus merra', note: '石斑鱼，体型从小巧的拟花鮨到大型石斑都有，多为伏击型猎手', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Epinephelus_merra.jpg/960px-Epinephelus_merra.jpg' },
    { c: 'c14', name: '双带黄鲈', en: 'Diploprion bifasciatus', pron: '', sci: 'Diploprion bifasciatus', note: '石斑鱼，体型从小巧的拟花鮨到大型石斑都有，多为伏击型猎手', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Diploprion_bifasciatum_by_OpenCage.jpg/960px-Diploprion_bifasciatum_by_OpenCage.jpg' },
    { c: 'c14', name: '横纹九棘鲈', en: 'Cephalopholis boenak', pron: '', sci: 'Cephalopholis boenak', note: '石斑鱼，体型从小巧的拟花鮨到大型石斑都有，多为伏击型猎手', img: 'https://upload.wikimedia.org/wikipedia/commons/1/1c/Cephalopholis_boenak.jpg' },
    /* ── 扳机鱼与河豚 ── */
    { c: 'c15', name: '波纹钩鳞鲀', en: 'Orangestripe Triggerfish', pron: '', sci: 'Balistapus undulatus', note: '扳机鱼，背鳍第一棘可锁定，护巢期有攻击性', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Balistapus_undulatus_%28Nausica%C3%A4%29.jpg/960px-Balistapus_undulatus_%28Nausica%C3%A4%29.jpg' },
    { c: 'c15', name: '红牙鳞鲀', en: 'Redtooth Triggerfish', pron: '', sci: 'Odonus niger', note: '扳机鱼，背鳍第一棘可锁定，护巢期有攻击性', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Pez_ballesta_de_dientes_rojos_%28Odonus_niger%29%2C_Anilao%2C_Filipinas%2C_2023-08-25%2C_DD_23.jpg/960px-Pez_ballesta_de_dientes_rojos_%28Odonus_niger%29%2C_Anilao%2C_Filipinas%2C_2023-08-25%2C_DD_23.jpg' },
    { c: 'c15', name: '黑边角鳞鲀', en: 'Pinktail Triggerfish', pron: '', sci: 'Melichthys vidua', note: '扳机鱼，背鳍第一棘可锁定，护巢期有攻击性', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Melichthys_vidua.jpg/960px-Melichthys_vidua.jpg' },
    { c: 'c15', name: '毒锉鳞鲀', en: 'Blackpatch Triggerfish', pron: '', sci: 'Rhinecanthus verrucosus', note: '扳机鱼，背鳍第一棘可锁定，护巢期有攻击性', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Rhinecanthus_verrucosus.jpg/960px-Rhinecanthus_verrucosus.jpg' },
    { c: 'c15', name: '黄鳍多棘鳞鲀', en: 'Flagtail Triggerfish', pron: '', sci: 'Sufflamen chrysopterum', note: '扳机鱼，背鳍第一棘可锁定，护巢期有攻击性', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Sufflamen_chrysopterum_R%C3%A9union.JPG/960px-Sufflamen_chrysopterum_R%C3%A9union.JPG' },
    { c: 'c15', name: '颈带多棘鳞鲀', en: 'Lei Triggerfish', pron: '', sci: 'Sufflamen bursa', note: '扳机鱼，背鳍第一棘可锁定，护巢期有攻击性', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Sufflamen_bursa_350283856.jpg/960px-Sufflamen_bursa_350283856.jpg' },
    { c: 'c15', name: '黑斑叉鼻鲀', en: 'Blackspotted Puffer', pron: '', sci: 'Arothron nigropunctatus', note: '河豚，遇险鼓成球状，部分种类夜间休息时精神警觉', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Arothron_nigropunctatus_-_Wilhelma_01.jpg/960px-Arothron_nigropunctatus_-_Wilhelma_01.jpg' },
    { c: 'c15', name: '横带扁背鲀', en: 'Blacksaddle Toby', pron: '', sci: 'Canthigaster valentini', note: '河豚，遇险鼓成球状，部分种类夜间休息时精神警觉', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Canthigaster_valentini_1.jpg/960px-Canthigaster_valentini_1.jpg' },
    { c: 'c15', name: '条纹叉鼻鲀', en: 'Map Puffer', pron: '', sci: 'Arothron mappa', note: '河豚，遇险鼓成球状，部分种类夜间休息时精神警觉', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Arothron_mappa.JPG/960px-Arothron_mappa.JPG' },
    { c: 'c15', name: '纹腹叉鼻鲀', en: 'White-spotted Puffer', pron: '', sci: 'Arothron hispidus', note: '河豚，遇险鼓成球状，部分种类夜间休息时精神警觉', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Arothron_hispidus_is_kissing_my_camera_at_Big_Island_of_Hawaii.jpg/960px-Arothron_hispidus_is_kissing_my_camera_at_Big_Island_of_Hawaii.jpg' },
    { c: 'c15', name: '菲律宾叉鼻鲀', en: 'Narrowlined Puffer', pron: '', sci: 'Arothron manilensis', note: '河豚，遇险鼓成球状，部分种类夜间休息时精神警觉', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Arothron_manilensis.jpg/960px-Arothron_manilensis.jpg' },
    { c: 'c15', name: '星斑叉鼻鲀', en: 'Starry Puffer', pron: '', sci: 'Arothron stellatus', note: '河豚，遇险鼓成球状，部分种类夜间休息时精神警觉', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Arothron_stellatus_1.jpg/960px-Arothron_stellatus_1.jpg' },
    { c: 'c15', name: '密斑刺鲀', en: 'Spotted Porcupinefish', pron: '', sci: 'Diodon hystrix', note: '刺豚，全身硬刺，受惊膨胀', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Pez_erizo_moteado_%28Diodon_hystrix%29%2C_Zanz%C3%ADbar%2C_Tanzania%2C_2024-05-31%2C_DD_74.jpg/960px-Pez_erizo_moteado_%28Diodon_hystrix%29%2C_Zanz%C3%ADbar%2C_Tanzania%2C_2024-05-31%2C_DD_74.jpg' },
    { c: 'c15', name: '大斑刺鲀', en: 'Blackblotched Porcupinefish', pron: '', sci: 'Diodon liturosus', note: '刺豚，全身硬刺，受惊膨胀', img: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Diodon_liturosus.jpg' },
    { c: 'c15', name: '眶棘短圆刺鲀', en: 'Shortspine Porcupinefish', pron: '', sci: 'Cyclichthys orbicularis', note: '刺豚，全身硬刺，受惊膨胀', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Pez_erizo_%28Cyclichthys_orbicularis%29%2C_Anilao%2C_Filipinas%2C_2023-08-24%2C_DD_21.jpg/960px-Pez_erizo_%28Cyclichthys_orbicularis%29%2C_Anilao%2C_Filipinas%2C_2023-08-24%2C_DD_21.jpg' },
    { c: 'c15', name: '粒突箱鲀', en: 'Yellow Boxfish', pron: '', sci: 'Ostracion cubicum', note: '箱鲀，硬壳身只能摆动鳍游动，皮肤有黏液毒', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Ostracion_cubicus_R%C3%A9union.jpg/960px-Ostracion_cubicus_R%C3%A9union.jpg' },
    { c: 'c15', name: '米点箱鲀', en: 'Spotted Boxfish', pron: '', sci: 'Ostracion meleagris', note: '箱鲀，硬壳身只能摆动鳍游动，皮肤有黏液毒', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Ostracion_meleagris_m%C3%A2le.JPG/960px-Ostracion_meleagris_m%C3%A2le.JPG' },
    { c: 'c15', name: '福氏角箱鲀', en: 'Thornback Cowfish', pron: '', sci: 'Lactoria fornasini', note: '箱鲀，硬壳身只能摆动鳍游动，皮肤有黏液毒', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Lactoria_fornasini_2.jpg/960px-Lactoria_fornasini_2.jpg' },
    { c: 'c15', name: '角箱鲀', en: 'Longhorn Cowfish', pron: '', sci: 'Lactoria cornuta', note: '箱鲀，硬壳身只能摆动鳍游动，皮肤有黏液毒', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Lactoria_cornuta.002_-_Aquarium_Finisterrae.JPG/960px-Lactoria_cornuta.002_-_Aquarium_Finisterrae.JPG' },
    { c: 'c15', name: '拟态革鲀', en: 'Scrawled Filefish', pron: '', sci: 'Aluterus scriptus', note: '单角鲀，体侧扁，常在软珊瑚区啃食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Pez_lija_pintado_%28Aluterus_scriptus%29%2C_mar_Rojo%2C_Egipto%2C_2023-04-19%2C_DD_47.jpg/960px-Pez_lija_pintado_%28Aluterus_scriptus%29%2C_mar_Rojo%2C_Egipto%2C_2023-04-19%2C_DD_47.jpg' },
    { c: 'c15', name: '斑拟单角鲀', en: 'Strapweed Filefish', pron: '', sci: 'Pseudomonacanthus macrurus', note: '单角鲀，体侧扁，常在软珊瑚区啃食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Pseudomonacanthus_macrurus.JPG/960px-Pseudomonacanthus_macrurus.JPG' },
    /* ── 小型礁栖鱼 ── */
    { c: 'c16', name: '五线巨齿天竺鲷', en: 'Fiveline Cardinalfish', pron: '', sci: 'Cheilodipterus quinquelineatus', note: '天竺鲷，夜行性，白天躲礁缝，雄鱼口孵卵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Cheilodipterus_quinquelineatus.jpg/960px-Cheilodipterus_quinquelineatus.jpg' },
    { c: 'c16', name: '黄鹦竺鲷', en: 'Ringtail Cardinalfish', pron: '', sci: 'Ostorhinchus aureus', note: '天竺鲷，夜行性，白天躲礁缝，雄鱼口孵卵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Ring-tailed_Cardinalfish_%28Apogon_aureus%29_%286059200811%29.jpg/960px-Ring-tailed_Cardinalfish_%28Apogon_aureus%29_%286059200811%29.jpg' },
    { c: 'c16', name: '环纹圆天竺鲷', en: 'Orbicular Cardinalfish', pron: '', sci: 'Sphaeramia orbicularis', note: '天竺鲷，夜行性，白天躲礁缝，雄鱼口孵卵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Sphaeramia_orbicularis.jpg/960px-Sphaeramia_orbicularis.jpg' },
    { c: 'c16', name: '考氏鳍竺鲷', en: 'Banggai Cardinalfish', pron: '', sci: 'Pterapogon kauderni', note: '天竺鲷，夜行性，白天躲礁缝，雄鱼口孵卵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Pterapogon_kauderni_NEA.jpg/960px-Pterapogon_kauderni_NEA.jpg' },
    { c: 'c16', name: '饰妆䲗虾虎鱼', en: 'Ornate Sandgoby', pron: '', sci: 'Istigobius ornatus', note: '虾虎鱼，守洞口的小鱼，常与枪虾共栖', img: 'https://upload.wikimedia.org/wikipedia/commons/1/13/Istigobius_ornatus_%28R%C3%BCppell%2C_1830%29_by_P._Bravo.jpg' },
    { c: 'c16', name: '莫桑比克腹瓢虾虎鱼', en: 'Many-host Ghostgoby', pron: '', sci: 'Pleurosicya mossambica', note: '虾虎鱼，守洞口的小鱼，常与枪虾共栖', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Pleurosicya_mossambica_%28Coral_gobies%29_on_soft_coral.jpg/960px-Pleurosicya_mossambica_%28Coral_gobies%29_on_soft_coral.jpg' },
    { c: 'c16', name: '勇氏珊瑚虾虎鱼', en: 'Wire Coral Goby', pron: '', sci: 'Bryaninops yongei', note: '虾虎鱼，守洞口的小鱼，常与枪虾共栖', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Wirecoral_goby.jpg/960px-Wirecoral_goby.jpg' },
    { c: 'c16', name: '点带范氏塘鳢', en: 'Orange-dashed Goby', pron: '', sci: 'Valenciennea puellaris', note: '虾虎鱼，守洞口的小鱼，常与枪虾共栖', img: 'https://upload.wikimedia.org/wikipedia/commons/4/49/Valenciennea_puellaris.jpg' },
    { c: 'c16', name: '丝鳍线塘鳢', en: 'Fire Dartfish', pron: '', sci: 'Nemateleotris magnifica', note: '虾虎鱼，守洞口的小鱼，常与枪虾共栖', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Nemateleotris_magnifica2.jpg/960px-Nemateleotris_magnifica2.jpg' },
    { c: 'c16', name: '华丽衔虾虎', en: 'Decorated Sandgoby', pron: '', sci: 'Istigobius decoratus', note: '虾虎鱼，守洞口的小鱼，常与枪虾共栖', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Istigobius_hoesei.jpg/960px-Istigobius_hoesei.jpg' },
    { c: 'c16', name: '尾斑钝虾虎鱼', en: 'Whitebarred Goby', pron: '', sci: 'Amblygobius phalaena', note: '虾虎鱼，守洞口的小鱼，常与枪虾共栖', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Amblygobius_phalaena.jpg/960px-Amblygobius_phalaena.jpg' },
    { c: 'c16', name: '细纹凤鳚', en: 'Jewelled Blenny', pron: '', sci: 'Salarias fasciatus', note: '鳚科，礁面小地盘主，有些会扮清洁鱼偷咬游鱼', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Cricket_%28Salarias_fasciatus%29.jpg/960px-Cricket_%28Salarias_fasciatus%29.jpg' },
    { c: 'c16', name: '粗吻短带鳚', en: 'Bluestriped Fangblenny', pron: '', sci: 'Plagiotremus rhinorhynchos', note: '鳚科，礁面小地盘主，有些会扮清洁鱼偷咬游鱼', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Plagiotremus_rhinorhynchos.jpg/960px-Plagiotremus_rhinorhynchos.jpg' },
    { c: 'c16', name: '短头跳岩鳚', en: 'Shorthead Sabretooth Blenny', pron: '', sci: 'Petroscirtes breviceps', note: '鳚科，礁面小地盘主，有些会扮清洁鱼偷咬游鱼', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Short_headed_sabretooth_blenny_-_Petroscirtes_breviceps.jpg/960px-Short_headed_sabretooth_blenny_-_Petroscirtes_breviceps.jpg' },
    { c: 'c16', name: '黑带稀棘鳚', en: 'Linespot Fangblenny', pron: '', sci: 'Meiacanthus grammistes', note: '鳚科，礁面小地盘主，有些会扮清洁鱼偷咬游鱼', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Meiacanthus_grammistes.JPG/960px-Meiacanthus_grammistes.JPG' },
    { c: 'c16', name: '黑斑绯鲤', en: 'Freckled Goatfish', pron: '', sci: 'Upeneus tragula', note: '羊鱼/绯鲤，长着下巴触须，沙底探食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Upeneus_tragula_by_OpenCage.jpg/960px-Upeneus_tragula_by_OpenCage.jpg' },
    { c: 'c16', name: '单带海绯鲤', en: 'Dot-and-dash Goatfish', pron: '', sci: 'Parupeneus barberinus', note: '羊鱼/绯鲤，长着下巴触须，沙底探食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Parupeneus_barberinus.JPG/960px-Parupeneus_barberinus.JPG' },
    { c: 'c16', name: '多带副绯鲤', en: 'Manybar Goatfish', pron: '', sci: 'Parupeneus multifasciatus', note: '羊鱼/绯鲤，长着下巴触须，沙底探食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Parupeneus_multifasciatus.jpg/960px-Parupeneus_multifasciatus.jpg' },
    { c: 'c16', name: '粗唇副绯鲤', en: 'Doublebar Goatfish', pron: '', sci: 'Parupeneus crassilabris', note: '羊鱼/绯鲤，长着下巴触须，沙底探食', img: 'https://upload.wikimedia.org/wikipedia/commons/2/28/Thicklipped_goatfish_Parupeneus_crassilabris_and_bridled_parrotfish_Scarus_frenatus_%287594111248%29.jpg' },
    { c: 'c16', name: '黄线拟须鲷', en: 'Yellowstripe Goatfish', pron: '', sci: 'Mulloidichthys flavolineatus', note: '羊鱼/绯鲤，长着下巴触须，沙底探食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Mulloidichthys_flavolineatus.jpg/960px-Mulloidichthys_flavolineatus.jpg' },
    { c: 'c16', name: '点斑篮子鱼', en: 'Golden Rabbitfish', pron: '', sci: 'Siganus guttatus', note: '蓝子鱼/立鳍鱼，尾鳍棘有微毒，刮食藻类', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Siganus_guttatus_1.jpg/960px-Siganus_guttatus_1.jpg' },
    { c: 'c16', name: '蓝带蓝子鱼', en: 'Doublebar Rabbitfish', pron: '', sci: 'Siganus virgatus', note: '蓝子鱼/立鳍鱼，尾鳍棘有微毒，刮食藻类', img: 'https://upload.wikimedia.org/wikipedia/commons/1/17/Siganus_virgatus_%28Day%29.png' },
    { c: 'c16', name: '爪哇蓝子鱼', en: 'Java Rabbitfish', pron: '', sci: 'Siganus javus', note: '蓝子鱼/立鳍鱼，尾鳍棘有微毒，刮食藻类', img: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Siganus_javus.jpg' },
    { c: 'c16', name: '狐篮子鱼', en: 'Foxface', pron: '', sci: 'Siganus vulpinus', note: '蓝子鱼/立鳍鱼，尾鳍棘有微毒，刮食藻类', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Siganus_vulpinus_2.jpg/960px-Siganus_vulpinus_2.jpg' },
    { c: 'c16', name: '褐蓝子鱼', en: 'Dusky Rabbitfish', pron: '', sci: 'Siganus fuscescens', note: '蓝子鱼/立鳍鱼，尾鳍棘有微毒，刮食藻类', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Siganus_fuscescens%2C_Is._Solitarias.jpg/960px-Siganus_fuscescens%2C_Is._Solitarias.jpg' },
    { c: 'c16', name: '镰鱼', en: 'Moorish Idol', pron: '', sci: 'Zanclus cornutus', note: '镰鱼，新月形身影在礁缘飘行，尾鳍长镰刀状', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Idole_des_Maures_%28Zanclus_cornutus%29.jpg/960px-Idole_des_Maures_%28Zanclus_cornutus%29.jpg' },
    /* ── 硬珊瑚 ── */
    { c: 'c17', name: '轴孔珊瑚属', en: 'Acropora', pron: '', sci: 'Acropora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Acropora_pulchra.jpg/960px-Acropora_pulchra.jpg' },
    { c: 'c17', name: '蔷薇珊瑚属', en: 'Montipora', pron: '', sci: 'Montipora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Leaf_plate_montipora.gk.jpg/960px-Leaf_plate_montipora.gk.jpg' },
    { c: 'c17', name: '柱状珊瑚属', en: 'Stylophora', pron: '', sci: 'Stylophora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Stylophora_coral_A.jpg' },
    { c: 'c17', name: '排孔珊瑚属', en: 'Seriatopora', pron: '', sci: 'Seriatopora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Seriatopora_hystrix.jpg/960px-Seriatopora_hystrix.jpg' },
    { c: 'c17', name: '杯形珊瑚属', en: 'Pocillopora', pron: '', sci: 'Pocillopora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Pocillopora_damicornis.jpg/960px-Pocillopora_damicornis.jpg' },
    { c: 'c17', name: '星孔珊瑚属', en: 'Astreopora', pron: '', sci: 'Astreopora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Astreopora_listeri_R%C3%A9union.jpg/960px-Astreopora_listeri_R%C3%A9union.jpg' },
    { c: 'c17', name: '棘星珊瑚属', en: 'Acanthastrea', pron: '', sci: 'Acanthastrea', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Acanthastrea_echinata.jpg/960px-Acanthastrea_echinata.jpg' },
    { c: 'c17', name: '角蜂巢珊瑚属', en: 'Favites', pron: '', sci: 'Favites', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Favites_pentagona.jpg/960px-Favites_pentagona.jpg' },
    { c: 'c17', name: '扁脑珊瑚属', en: 'Platygyra', pron: '', sci: 'Platygyra', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Platygyra_lamellina_%28Hard_brain_coral%29.jpg/960px-Platygyra_lamellina_%28Hard_brain_coral%29.jpg' },
    { c: 'c17', name: '角星珊瑚属', en: 'Goniastrea', pron: '', sci: 'Goniastrea', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/Goniastrea_edwardsi.jpg' },
    { c: 'c17', name: '双星珊瑚属', en: 'Diploastrea', pron: '', sci: 'Diploastrea', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Helcogramma_striata_%28Neon_triplefin%29_on_Diploastrea_heliopora_%28Hard_coral%29.jpg/960px-Helcogramma_striata_%28Neon_triplefin%29_on_Diploastrea_heliopora_%28Hard_coral%29.jpg' },
    { c: 'c17', name: '瓣叶珊瑚属', en: 'Lobophyllia', pron: '', sci: 'Lobophyllia', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/6/6a/Lobophyllia_hemprichii_1.jpg' },
    { c: 'c17', name: '曲纹珊瑚属', en: 'Trachyphyllia', pron: '', sci: 'Trachyphyllia', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Trachyphyllia_geoffroyi.jpg/960px-Trachyphyllia_geoffroyi.jpg' },
    { c: 'c17', name: '角孔珊瑚属', en: 'Goniopora', pron: '', sci: 'Goniopora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Goniopora_djiboutiensis.jpg/960px-Goniopora_djiboutiensis.jpg' },
    { c: 'c17', name: '穴孔珊瑚属', en: 'Alveopora', pron: '', sci: 'Alveopora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Alveopora.jpg/960px-Alveopora.jpg' },
    { c: 'c17', name: '真叶珊瑚属', en: 'Euphyllia', pron: '', sci: 'Euphyllia', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Euphyllia_sp.jpg/960px-Euphyllia_sp.jpg' },
    { c: 'c17', name: '盔形珊瑚属', en: 'Galaxea', pron: '', sci: 'Galaxea', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Galaxea_fascicularis_1.jpg/960px-Galaxea_fascicularis_1.jpg' },
    { c: 'c17', name: '陀螺珊瑚属', en: 'Turbinaria', pron: '', sci: 'Turbinaria', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Turbinaria_in_the_red_sea.jpg/960px-Turbinaria_in_the_red_sea.jpg' },
    { c: 'c17', name: '厚丝珊瑚属', en: 'Pachyseris', pron: '', sci: 'Pachyseris', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Pachyseris_speciosa_%28Hard_coral%29_with_Helcogramma_striata_%28Neon_triplefin%29.jpg/960px-Pachyseris_speciosa_%28Hard_coral%29_with_Helcogramma_striata_%28Neon_triplefin%29.jpg' },
    { c: 'c17', name: '薄层珊瑚属', en: 'Leptoseris', pron: '', sci: 'Leptoseris', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/b/b0/Leptoseris_yabei%2C_in_situ.jpg' },
    { c: 'c17', name: '斜花珊瑚属', en: 'Mycedium', pron: '', sci: 'Mycedium', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Mycedium_elephantotus.jpg' },
    { c: 'c17', name: '刺叶珊瑚属', en: 'Echinophyllia', pron: '', sci: 'Echinophyllia', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Echinophyllia_aspera.jpg/960px-Echinophyllia_aspera.jpg' },
    { c: 'c17', name: '刺柄珊瑚属', en: 'Hydnophora', pron: '', sci: 'Hydnophora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Rotjan_-_Kanton_Day_1_%28187%29.JPG/960px-Rotjan_-_Kanton_Day_1_%28187%29.JPG' },
    { c: 'c17', name: '裸肋珊瑚属', en: 'Merulina', pron: '', sci: 'Merulina', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/8/87/Merulina_ampliata.jpg' },
    { c: 'c17', name: '筛珊瑚属', en: 'Coscinaraea', pron: '', sci: 'Coscinaraea', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/1/16/Coscinaraea_columna.jpg' },
    { c: 'c17', name: '沙珊瑚属', en: 'Psammocora', pron: '', sci: 'Psammocora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/f/f8/Psammocora_haimiana%2C_in_situ.JPG' },
    { c: 'c17', name: '帽状珊瑚属', en: 'Halomitra', pron: '', sci: 'Halomitra', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Museum_of_Science%2C_Boston%2C_MA_-_IMG_3247.JPG/960px-Museum_of_Science%2C_Boston%2C_MA_-_IMG_3247.JPG' },
    { c: 'c17', name: '荠珊瑚属', en: 'Cynarina', pron: '', sci: 'Cynarina', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Cynarina_deshayesiana.JPG/960px-Cynarina_deshayesiana.JPG' },
    { c: 'c17', name: '优雅珊瑚属', en: 'Catalaphyllia', pron: '', sci: 'Catalaphyllia', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Catalaphyllia_short.JPG/960px-Catalaphyllia_short.JPG' },
    { c: 'c17', name: '珍珠脑珊瑚属', en: 'Physogyra', pron: '', sci: 'Physogyra', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Physogyra_en_acuario.jpg/960px-Physogyra_en_acuario.jpg' },
    { c: 'c17', name: '盘星珊瑚属', en: 'Dipsastraea', pron: '', sci: 'Dipsastraea', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Dipsastraea_rotumana.jpg/960px-Dipsastraea_rotumana.jpg' },
    { c: 'c17', name: '笙珊瑚属', en: 'Tubipora', pron: '', sci: 'Tubipora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Vi_-_Tubipora_musica_-_4.jpg/960px-Vi_-_Tubipora_musica_-_4.jpg' },
    { c: 'c17', name: '刺孔珊瑚属', en: 'Echinopora', pron: '', sci: 'Echinopora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Faviidae_-_Echinopora_fruticolosa.JPG/960px-Faviidae_-_Echinopora_fruticolosa.JPG' },
    { c: 'c17', name: '加德纹珊瑚属', en: 'Gardineroseris', pron: '', sci: 'Gardineroseris', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/f/fd/Gardineroseris_planulata_corallum.jpg' },
    { c: 'c17', name: '泡囊珊瑚属', en: 'Plerogyra', pron: '', sci: 'Plerogyra', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Bubble_Coral_%28Plerogyra_simplex%29_%288479291751%29.jpg/960px-Bubble_Coral_%28Plerogyra_simplex%29_%288479291751%29.jpg' },
    { c: 'c17', name: '棘菊珊瑚属', en: 'Blastomussa', pron: '', sci: 'Blastomussa', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Blastomussa_wellsi.JPG/960px-Blastomussa_wellsi.JPG' },
    { c: 'c17', name: '干星珊瑚属', en: 'Caulastraea', pron: '', sci: 'Caulastraea', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Yellow_Clown_Goby.jpg/960px-Yellow_Clown_Goby.jpg' },
    { c: 'c17', name: '滨珊瑚属', en: 'Porites', pron: '', sci: 'Porites', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Porites_porites_French_Bay.jpg' },
    { c: 'c17', name: '刺星珊瑚属', en: 'Cyphastrea', pron: '', sci: 'Cyphastrea', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Cyphastrea_serailia.jpg/960px-Cyphastrea_serailia.jpg' },
    { c: 'c17', name: '尖孔珊瑚属', en: 'Oxypora', pron: '', sci: 'Oxypora', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Oxypora_glabra.JPG/960px-Oxypora_glabra.JPG' },
    { c: 'c17', name: '梳状珊瑚属', en: 'Pectinia', pron: '', sci: 'Pectinia', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Pectinia_sp..jpg/960px-Pectinia_sp..jpg' },
    { c: 'c17', name: '盾形珊瑚属', en: 'Scolymia', pron: '', sci: 'Scolymia', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Atlantic_Mushroom_Coral_%282896282041%29.jpg/960px-Atlantic_Mushroom_Coral_%282896282041%29.jpg' },
    { c: 'c17', name: '辐石芝珊瑚属', en: 'Heliofungia', pron: '', sci: 'Heliofungia', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Heliofungia_actiniformis_r.jpg' },
    { c: 'c17', name: '同星珊瑚属', en: 'Plesiastrea', pron: '', sci: 'Plesiastrea', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/e/e8/Plesiastrea_versipora.jpg' },
    { c: 'c17', name: '纹叶珊瑚属', en: 'Fimbriaphyllia', pron: '', sci: 'Fimbriaphyllia', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Euphyllia_ancora1.jpg' },
    { c: 'c17', name: '栉珊瑚属', en: 'Ctenactis', pron: '', sci: 'Ctenactis', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Ctenactis_echinata.jpg' },
    { c: 'c17', name: '石叶珊瑚属', en: 'Lithophyllon', pron: '', sci: 'Lithophyllon', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Lithophyllon_scabra.jpg' },
    { c: 'c17', name: '小星珊瑚属', en: 'Leptastrea', pron: '', sci: 'Leptastrea', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://upload.wikimedia.org/wikipedia/commons/9/9e/Leptastrea_transversa.jpg' },
    { c: 'c17', name: '牡丹珊瑚属', en: 'Pavona', pron: '', sci: 'Pavona', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Pavona.JPG/960px-Pavona.JPG' },
    { c: 'c17', name: '木珊瑚属', en: 'Dendrophyllia', pron: '', sci: 'Dendrophyllia', note: '代表性硬珊瑚属，构成珊瑚礁的主要骨架', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Dendrophyllia_ramea_01_by_Line1.jpg/960px-Dendrophyllia_ramea_01_by_Line1.jpg' },
    /* ── 软珊瑚与海葵 ── */
    { c: 'c18', name: '柔指软珊瑚属', en: 'Sinularia', pron: '', sci: 'Sinularia', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Sinularia_2.jpg' },
    { c: 'c18', name: '肉芝软珊瑚属', en: 'Sarcophyton', pron: '', sci: 'Sarcophyton', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Sarcophyton.jpg' },
    { c: 'c18', name: '叶软珊瑚属', en: 'Lobophytum', pron: '', sci: 'Lobophytum', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Lobophytum.jpg' },
    { c: 'c18', name: '锦软珊瑚属', en: 'Litophyton', pron: '', sci: 'Litophyton', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://upload.wikimedia.org/wikipedia/commons/2/2b/Litophyton_arboreum.jpg' },
    { c: 'c18', name: '伞软珊瑚属', en: 'Xenia', pron: '', sci: 'Xenia', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://upload.wikimedia.org/wikipedia/commons/c/cb/Xenia_coral.jpg' },
    { c: 'c18', name: '棘穗软珊瑚属', en: 'Dendronephthya', pron: '', sci: 'Dendronephthya', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Soft2.jpg/960px-Soft2.jpg' },
    { c: 'c18', name: '扇柳珊瑚属', en: 'Melithaea', pron: '', sci: 'Melithaea', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://upload.wikimedia.org/wikipedia/commons/8/8e/Melithaea_ochracea1.jpg' },
    { c: 'c18', name: '筒星珊瑚属', en: 'Tubastraea', pron: '', sci: 'Tubastraea', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Suncoral1.jpg/960px-Suncoral1.jpg' },
    { c: 'c18', name: '鞭角珊瑚属', en: 'Cirrhipathes', pron: '', sci: 'Cirrhipathes', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Wirecoral_goby.jpg/960px-Wirecoral_goby.jpg' },
    { c: 'c18', name: '列指海葵属', en: 'Stichodactyla', pron: '', sci: 'Stichodactyla', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/A_ocellaris_2_Sesoko_Point_140904_LOWRES.jpg/960px-A_ocellaris_2_Sesoko_Point_140904_LOWRES.jpg' },
    { c: 'c18', name: '异辐海葵属', en: 'Heteractis', pron: '', sci: 'Heteractis', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Amphiprion_ocellaris_%28Clown_anemonefish%29_in_Heteractis_magnifica_%28Sea_anemone%29.jpg/960px-Amphiprion_ocellaris_%28Clown_anemonefish%29_in_Heteractis_magnifica_%28Sea_anemone%29.jpg' },
    { c: 'c18', name: '蓬锥海葵属', en: 'Entacmaea', pron: '', sci: 'Entacmaea', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Entacmaea_quadricolor3.jpg' },
    { c: 'c18', name: '沙群海葵属', en: 'Palythoa', pron: '', sci: 'Palythoa', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Palythoa_grandis_%28Sun_Zoanthids%29.jpg/960px-Palythoa_grandis_%28Sun_Zoanthids%29.jpg' },
    { c: 'c18', name: '花群海葵属', en: 'Zoanthus', pron: '', sci: 'Zoanthus', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Zoanthus-dragon-eye.jpg/960px-Zoanthus-dragon-eye.jpg' },
    { c: 'c18', name: '异伞软珊瑚属', en: 'Heteroxenia', pron: '', sci: 'Heteroxenia', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Heteroxenia_fuscescens_pulsating_xenid_2.JPG/960px-Heteroxenia_fuscescens_pulsating_xenid_2.JPG' },
    { c: 'c18', name: '小枝软珊瑚属', en: 'Cladiella', pron: '', sci: 'Cladiella', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Cladiella_densa_%28MNHN-IK-2000-407%29_004.jpeg/960px-Cladiella_densa_%28MNHN-IK-2000-407%29_004.jpeg' },
    { c: 'c18', name: '冠珊瑚属', en: 'Capnella', pron: '', sci: 'Capnella', note: '柔软无骨架，随海流摇曳的软珊瑚/海葵', img: 'https://upload.wikimedia.org/wikipedia/commons/6/62/Kenia-B%C3%A4umchen.jpg' },
    /* ── 无脊椎动物 ── */
    { c: 'c6', name: '蜂海绵属', en: 'Haliclona sponge', pron: '', sci: 'Haliclona', note: '海绵动物，表面多孔，滤食水中微小颗粒', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Haliclonapermollis.jpg/960px-Haliclonapermollis.jpg' },
    { c: 'c2', name: '须鲨', en: 'Wobbegong', pron: '', sci: 'Orectolobidae', note: '有叶状须须拟态海藻的底栖鲨，常趴在海底伏击小鱼与甲壳类', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Wobbegong_Shark%2C_Amity_Point%2C_Stradbroke_Island%2C_2021.jpg/960px-Wobbegong_Shark%2C_Amity_Point%2C_Stradbroke_Island%2C_2021.jpg' },
    { c: 'c2', name: '白鳍鲨', en: 'Whitetip Reef Shark', pron: '', sci: 'Triaenodon obesus', note: '以鳍尖白色得名，夜行性礁鲨，白天潜伏礁洞，生长缓慢', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Tiburones_de_arrecife_de_punta_blanca_%28Triaenodon_obesus%29%2C_Nosy_Tanikely%2C_Madagascar%2C_2025-09-19%2C_DD_118.jpg/960px-Tiburones_de_arrecife_de_punta_blanca_%28Triaenodon_obesus%29%2C_Nosy_Tanikely%2C_Madagascar%2C_2025-09-19%2C_DD_118.jpg' },
    { c: 'c2', name: '鳐鱼', en: 'Skate / Ray', pron: '', sci: 'Rajiformes', note: '扁平底栖软骨鱼，胸鳍波浪式游动，以海底蟹类与贝类为食', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Dorron_-_16197242004.jpg/960px-Dorron_-_16197242004.jpg' },
    { c: 'c2', name: '双吻前口蝠鲼', en: 'Giant Manta Ray', pron: '', sci: 'Mobula birostris', note: '巨型菱形身体如展翅飞行，头前有角状鳍肢，滤食浮游生物。又名魔鬼鱼', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Okinawa_Giant_oceanic_manta_ray.png/960px-Okinawa_Giant_oceanic_manta_ray.png' },
    /* ── HelloDive 海洋图册补全 ── */
    { c: 'c3', name: '海狗', en: 'Fur Seal', pron: '', sci: 'Arctocephalinae', note: '生活在海洋的哺乳动物，体型像狗，善用鳍足游泳并能在陆上行走', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/129_Cape_fur_seal_bull_walking_at_Pelican_point_Photo_by_Giles_Laurent.jpg/960px-129_Cape_fur_seal_bull_walking_at_Pelican_point_Photo_by_Giles_Laurent.jpg' },
    /* ── HelloDive 海洋图册补全 ── */
    { c: 'c5', name: '躄鱼', en: 'Frogfish', pron: '', sci: 'Antennarius', note: '头大嘴阔，足状胸鳍，善伪装成海绵或石块伏击小鱼。又名青蛙鱼', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Pez_sapo_payaso_%28Antennarius_maculatus%29%2C_Anilao%2C_Filipinas%2C_2023-08-24%2C_DD_44.jpg/960px-Pez_sapo_payaso_%28Antennarius_maculatus%29%2C_Anilao%2C_Filipinas%2C_2023-08-24%2C_DD_44.jpg' },
    { c: 'c5', name: '喇叭鱼', en: 'Chinese Trumpetfish', pron: '', sci: 'Aulostomus chinensis', note: '细长管状身，吻部呈长吸管状，常倒立假装海草接近猎物', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Pez_trompeta_chino_%28Aulostomus_chinensis%29%2C_Anilao%2C_Filipinas%2C_2023-08-25%2C_DD_181.jpg/960px-Pez_trompeta_chino_%28Aulostomus_chinensis%29%2C_Anilao%2C_Filipinas%2C_2023-08-25%2C_DD_181.jpg' },
    { c: 'c5', name: '海鳝', en: 'Leopard Moray Eel', pron: '', sci: 'Muraena pardalis', note: '礁洞隐居者，宽大尖牙，捕食时张开大嘴，切勿伸手入洞', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/MuraenaPardalisJI1.jpg/960px-MuraenaPardalisJI1.jpg', danger: true },
    /* ── HelloDive 海洋图册补全 ── */
    { c: 'c6', name: '龟足', en: 'Goose Barnacle', pron: '', sci: 'Pollicipes', note: '群生在礁石缝中的节肢动物，长年不移动，滤食水中微生物', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Barnacles_Pollicipes_pollicipes.jpg/960px-Barnacles_Pollicipes_pollicipes.jpg' },
    { c: 'c6', name: '海百合', en: 'Feather Star', pron: '', sci: 'Crinoidea', note: '远古棘皮动物，身体花状，多条腕足在海流中捕捉浮游生物', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Crino%C3%AFdes_sur_des_escarpements_%28Ifremer_00577-68911_-_27858%29.jpg/960px-Crino%C3%AFdes_sur_des_escarpements_%28Ifremer_00577-68911_-_27858%29.jpg' },
    { c: 'c6', name: '大砗磲', en: 'Giant Clam (Tridacna)', pron: '', sci: 'Tridacna gigas', note: '世界最大双壳贝，壳宽可达1米多，与藻类共生，受惊会快速闭壳', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Tridacna_gigas_02.jpg/960px-Tridacna_gigas_02.jpg' },
    { c: 'c6', name: '钵水母', en: 'Scyphozoan Jellyfish', pron: '', sci: 'Scyphozoa', note: '大型水母，伞径最大可达2米，触手含刺细胞，靠近时注意避开', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Cnidaria_scyphozoa_%2848739633388%29.jpg/960px-Cnidaria_scyphozoa_%2848739633388%29.jpg', danger: true },
    /* ── HelloDive 海洋图册补全 ── */
    { c: 'c7', name: '安康鱼', en: 'Yellow Goosefish', pron: '', sci: 'Lophius litulon', note: '深海鮟鱇类，头前钓竿样诱饵，可发光吸引猎物', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/%E9%BB%83%E9%AE%9F%E9%B1%87%E6%A8%99%E6%9C%AC.jpg/960px-%E9%BB%83%E9%AE%9F%E9%B1%87%E6%A8%99%E6%9C%AC.jpg' },
    /* ── HelloDive 海洋图册补全 ── */
    { c: 'c12', name: '曲纹唇鱼', en: 'Napoleon / Humphead Wrasse', pron: '', sci: 'Cheilinus undulatus', note: '大型温和隆头鱼，成年额头隆起如拿破仑帽，受保护物种。又名苏眉鱼', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Pez_Napole%C3%B3n_%28Cheilinus_undulatus%29%2C_mar_Rojo%2C_Egipto%2C_2023-04-18%2C_DD_13.jpg/960px-Pez_Napole%C3%B3n_%28Cheilinus_undulatus%29%2C_mar_Rojo%2C_Egipto%2C_2023-04-18%2C_DD_13.jpg' },
    /* ── HelloDive 海洋图册补全 ── */
    { c: 'c14', name: '石斑鱼', en: 'Grouper', pron: '', sci: 'Epinephelus', note: '岩礁与珊瑚区的伏击型肉食鱼，多独居不成群，肉质名贵', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Mero_%28Epinephelus_marginatus%29%2C_Madeira%2C_Portugal%2C_2019-05-31%2C_DD_24.jpg/960px-Mero_%28Epinephelus_marginatus%29%2C_Madeira%2C_Portugal%2C_2019-05-31%2C_DD_24.jpg' },
    /* ── HelloDive 海洋图册补全 ── */
    { c: 'c17', name: '气泡珊瑚', en: 'Bubble Coral (Plerogyra)', pron: '', sci: 'Plerogyra sinuosa', note: '白天膨胀成晶莹气泡，入夜收缩，生活需要充足光照', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Coral_burbuja_%28Plerogyra_sinuosa%29%2C_Anilao%2C_Filipinas%2C_2023-08-21%2C_DD_58.jpg/960px-Coral_burbuja_%28Plerogyra_sinuosa%29%2C_Anilao%2C_Filipinas%2C_2023-08-21%2C_DD_58.jpg' },

  ];

  return { categories, signs, buddy, preDiveChecklist, creatureCategories, creatures, note: '下水前请与潜伴逐一确认手势含义。报数/海洋生物手势各地略有差异，以潜导简报为准。' };
})();
