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

  return { categories, signs, buddy, preDiveChecklist, note: '下水前请与潜伴逐一确认手势含义。报数/海洋生物手势各地略有差异，以潜导简报为准。' };
})();
