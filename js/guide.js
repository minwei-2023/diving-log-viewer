/**
 * guide.js — 潜水手册页面
 * 常用手势信号 + 潜伴检查（BWRAF）+ 海洋生物图鉴 渲染与交互
 */

let guideTab = 'signs';
let creatureCat = '';
const buddyChecks = {};

const forvoLink = en => 'https://forvo.com/search/' + encodeURIComponent(en) + '/';
const creatureImg = (catId, idx) => 'img/creatures/' + catId + '-' + String(idx).padStart(2, '0') + '.jpg';

function speakEN(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

let lightboxEl = null;

function openLightbox(img, name, en, pron, danger, sci, attr, attrUrl) {
  closeLightbox();
  const ov = document.createElement('div');
  ov.className = 'lightbox';
  ov.innerHTML = `
    <div class="lightbox-backdrop"></div>
    <div class="lightbox-card">
      <button class="lightbox-close" aria-label="关闭">✕</button>
      <img src="${img}" alt="${name}" referrerpolicy="no-referrer" />
      <div class="lightbox-info">
        <div class="lightbox-name">${name}${danger ? '<span class="danger-tag">危险</span>' : ''}</div>
        <div class="lightbox-en">${en} <button class="speak-btn" data-en="${en}" title="朗读英文发音">🔊 朗读</button></div>
        ${pron ? `<div class="lightbox-pron">发音：${pron}</div>` : ''}
        ${sci ? `<div class="lightbox-sci">${sci}</div>` : ''}
        ${attrUrl ? `<a class="lightbox-attr" href="${attrUrl}" target="_blank" rel="noopener">${attr || '查看来源'}</a>` : ''}
      </div>
    </div>`;
  document.body.appendChild(ov);
  lightboxEl = ov;
  document.body.classList.add('lb-open');

  ov.querySelector('.lightbox-close').addEventListener('click', ev => { ev.stopPropagation(); closeLightbox(); });
  ov.querySelector('.lightbox-backdrop').addEventListener('click', closeLightbox);
  ov.querySelector('.speak-btn').addEventListener('click', () => speakEN(en));
}

function closeLightbox() {
  if (lightboxEl) {
    lightboxEl.remove();
    lightboxEl = null;
  }
  document.body.classList.remove('lb-open');
}

function renderGuide(container) {
  container.innerHTML = `
    <div class="guide-page">
      <div class="guide-tabs">
        <button id="tab-signs" class="guide-tab ${guideTab === 'signs' ? 'active' : ''}">✋ 手势信号</button>
        <button id="tab-buddy" class="guide-tab ${guideTab === 'buddy' ? 'active' : ''}">🤝 潜伴检查</button>
        <button id="tab-creatures" class="guide-tab ${guideTab === 'creatures' ? 'active' : ''}">🐠 生物图鉴</button>
      </div>
      <div id="guide-body">
        ${guideTab === 'signs' ? buildSignsHTML() : guideTab === 'buddy' ? buildBuddyHTML() : buildCreaturesHTML()}
      </div>
    </div>`;

  $('tab-signs').addEventListener('click', () => { guideTab = 'signs'; renderGuide(container); });
  $('tab-buddy').addEventListener('click', () => { guideTab = 'buddy'; renderGuide(container); });
  $('tab-creatures').addEventListener('click', () => { guideTab = 'creatures'; renderGuide(container); });

  bindGuideBody(container);
}

function buildSignsHTML() {
  const groups = DIVE_GUIDE.categories.map(cat => {
    const items = DIVE_GUIDE.signs.filter(s => s.cat === cat.id);
    if (!items.length) return '';

    const subs = {};
    items.forEach(s => {
      const k = s.sub || '';
      (subs[k] = subs[k] || []).push(s);
    });

    const blocks = Object.keys(subs).map(subKey => {
      const list = subs[subKey];
      const cards = list.map(s => `
        <div class="sign-card" data-cat="${cat.id}" data-sub="${subKey}" data-name="${s.name} ${s.en}">
          <div class="sign-img">${s.svg}</div>
          <div class="sign-name">${s.name}</div>
          <div class="sign-en">${s.en}</div>
          <div class="sign-desc">${s.desc}</div>
        </div>`).join('');
      return subKey
        ? `<div class="guide-section-title" data-group-head>${subKey}</div><div class="sign-grid">${cards}</div>`
        : `<div class="sign-grid">${cards}</div>`;
    }).join('');

    return `
      <section class="sign-group" data-group>
        <h3 class="sign-group-title"><span class="sign-group-icon">${cat.icon}</span>${cat.name}</h3>
        ${blocks}
      </section>`;
  }).join('');

  return `
    <div class="guide-note">💡 ${DIVE_GUIDE.note}</div>
    <div class="sign-search">
      <input class="form-input" id="sign-search" type="search"
        placeholder="🔍 搜索手势（如：空气、上升、鲨鱼...）" />
    </div>
    ${groups}`;
}

function buildBuddyHTML() {
  const cards = DIVE_GUIDE.buddy.map(b => `
    <div class="buddy-card">
      <div class="buddy-head">
        <span class="buddy-letter">${b.letter}</span>
        <div>
          <div class="buddy-name">${b.name}</div>
          <div class="buddy-en">${b.en}</div>
        </div>
      </div>
      <ul class="buddy-items">
        ${b.items.map(it => `<li>${it}</li>`).join('')}
      </ul>
    </div>`).join('');

  const checks = DIVE_GUIDE.preDiveChecklist.map((c, i) => `
    <label class="check-item">
      <input type="checkbox" data-key="pre${i}" />
      <span class="check-box"></span>
      <span class="check-text">${c}</span>
    </label>`).join('');

  return `
    <div class="buddy-intro">
      <div class="buddy-title">BWRAF 潜伴互检</div>
      <div class="buddy-sub">下水前按 B → W → R → A → F 顺序逐项检查</div>
    </div>
    <div class="buddy-mnemonic">
      ${DIVE_GUIDE.buddy.map(b => `<span title="${b.name}">${b.letter}</span>`).join('')}
    </div>
    <div class="buddy-cards">${cards}</div>
    <div class="guide-section-title">下水前快速清单</div>
    <div class="check-list">${checks}</div>`;
}

function buildCreatureMenuHTML() {
  const cards = DIVE_GUIDE.creatureCategories.map(cat => {
    const count = DIVE_GUIDE.creatures.filter(x => x.c === cat.id).length;
    return `
      <button class="cat-card" data-cat="${cat.id}">
        <span class="cat-icon">${cat.icon}</span>
        <div class="cat-main">
          <span class="cat-name">${cat.name}</span>
          <span class="cat-en">${cat.en}</span>
        </div>
        <span class="cat-count">${count}</span>
      </button>`;
  }).join('');

  return `
    <div class="guide-note">💡 点击分类查看图鉴；点 <strong>🔊</strong> 朗读英文名，<strong>🌐</strong> 到 Forvo 听母语发音。</div>
    <div class="cat-menu">${cards}</div>`;
}

function buildCreaturesHTML() {
  if (!creatureCat) return buildCreatureMenuHTML();
  const cat = DIVE_GUIDE.creatureCategories.find(cc => cc.id === creatureCat);
  if (!cat) { creatureCat = ''; return buildCreatureMenuHTML(); }

  const items = DIVE_GUIDE.creatures.filter(x => x.c === cat.id);
  const rows = items.map((x, i) => {
    const src = x.img || creatureImg(cat.id, i + 1);
    return `
    <div class="creature-row" data-name="${x.name} ${x.en} ${x.pron || ''}">
      <div class="creature-img"
           data-img="${src}"
           data-cname="${x.name}"
           data-en2="${x.en}"
           data-pron2="${x.pron || ''}"
           data-danger="${x.danger ? '1' : ''}"
           data-sci="${x.sci || ''}"
           data-attr="${x.attr || ''}"
           data-attrurl="${x.attrUrl || ''}"
           title="点击查看大图">
        <img src="${src}" alt="${x.name}" loading="lazy" referrerpolicy="no-referrer" />
        <span class="img-fallback">${cat.icon}</span>
      </div>
      <div class="creature-main">
        <div class="creature-name">${x.name}${x.danger ? '<span class="danger-tag">危险</span>' : ''}</div>
        <div class="creature-en">${x.en} <button class="speak-btn" data-en="${x.en}" title="朗读英文发音">🔊</button></div>
        ${x.pron ? `<div class="creature-pron">发音：${x.pron}</div>` : ''}
      </div>
      <div class="creature-note">${x.note}</div>
      <a class="pron-link" href="${forvoLink(x.en)}" target="_blank" rel="noopener" title="Forvo 听母语发音">🌐 听发音</a>
    </div>`; }).join('');

  return `
    <button class="cat-back" id="btn-cat-back">← 返回分类</button>
    <div class="cat-head">
      <span class="sign-group-icon">${cat.icon}</span>
      <div>
        <div class="cat-title">${cat.name} <span class="sign-group-en">${cat.en}</span></div>
        <div class="cat-sub">共 ${items.length} 种 · 点 🔊 朗读英文</div>
      </div>
    </div>
    <div class="sign-search">
      <input class="form-input" id="creature-search" type="search"
        placeholder="🔍 搜索「${cat.name}」（中英文皆可）" />
    </div>
    <div class="creature-list">${rows}</div>`;
}
  function bindGuideBody(container) {
  // 手势搜索
  const search = $('sign-search');
  if (search) {
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      container.querySelectorAll('.sign-card').forEach(card => {
        const text = (card.textContent || '').toLowerCase();
        card.style.display = (!q || text.includes(q)) ? '' : 'none';
      });
      if (q) {
        container.querySelectorAll('[data-group]').forEach(group => {
          const visible = group.querySelectorAll('.sign-card:not([style*="display: none"])').length;
          const heads = group.querySelectorAll('[data-group-head]');
          heads.forEach(h => { h.style.display = 'none'; });
          group.style.display = visible ? '' : 'none';
        });
      } else {
        container.querySelectorAll('[data-group]').forEach(group => {
          group.style.display = '';
          group.querySelectorAll('[data-group-head]').forEach(h => { h.style.display = ''; });
        });
      }
    });
  }

  // 图鉴分类入口（点击进入详情）
  container.querySelectorAll('.cat-card').forEach(btn => {
    btn.addEventListener('click', () => { creatureCat = btn.dataset.cat; renderGuide(container); });
  });
  const backBtn = $('btn-cat-back');
  if (backBtn) backBtn.addEventListener('click', () => { creatureCat = ''; renderGuide(container); });

  // 图鉴搜索（详情页内过滤）
  const csearch = $('creature-search');
  if (csearch) {
    csearch.addEventListener('input', () => {
      const q = csearch.value.trim().toLowerCase();
      container.querySelectorAll('.creature-row').forEach(row => {
        const text = (row.textContent || '').toLowerCase();
        row.style.display = (!q || text.includes(q)) ? '' : 'none';
      });
    });
  }

  // 图片加载失败时显示分类图标占位
  container.querySelectorAll('.creature-img img').forEach(img => {
    img.addEventListener('error', () => {
      img.style.display = 'none';
      const fb = img.parentElement.querySelector('.img-fallback');
      if (fb) fb.style.display = 'flex';
    });
  });

  // 点击缩略图查看大图
  container.querySelectorAll('.creature-img').forEach(wrap => {
    wrap.addEventListener('click', () => {
      const img = wrap.querySelector('img');
      if (img && img.style.display === 'none') return; // 图片加载失败的占位图不弹大图
      openLightbox(
        wrap.dataset.img,
        wrap.dataset.cname,
        wrap.dataset.en2,
        wrap.dataset.pron2,
        wrap.dataset.danger === '1',
        wrap.dataset.sci,
        wrap.dataset.attr,
        wrap.dataset.attrurl
      );
    });
  });

  // 朗读英文名
  container.querySelectorAll('.speak-btn').forEach(btn => {
    btn.addEventListener('click', () => speakEN(btn.dataset.en));
  });

  // 潜伴检查勾选
  container.querySelectorAll('.check-item input').forEach(cb => {
    const key = cb.dataset.key;
    cb.checked = !!buddyChecks[key];
    cb.addEventListener('change', () => { buddyChecks[key] = cb.checked; });
  });
}

/* == 启动时预加载全部图鉴图片，配合 Service Worker 缓存实现离线直接看图 == */
const IMG_PREFETCH_CONCURRENCY = 5;
let imgPrefetchStarted = false;

function collectCreatureImageUrls() {
  const urls = [];
  DIVE_GUIDE.creatureCategories.forEach(cat => {
    const items = DIVE_GUIDE.creatures.filter(x => x.c === cat.id);
    items.forEach((x, i) => urls.push(x.img || creatureImg(cat.id, i + 1)));
  });
  return [...new Set(urls)];
}

function prefetchCreatureImages() {
  if (imgPrefetchStarted || !('fetch' in window)) return;
  if ('onLine' in navigator && !navigator.onLine) return;
  imgPrefetchStarted = true;
  const urls = collectCreatureImageUrls();
  if (!urls.length) return;

  let idx = 0;
  const next = () => {
    if (idx >= urls.length) {
      console.log('[guide] 图鉴图片预加载完成，共 ' + urls.length + ' 张');
      return;
    }
    const u = urls[idx++];
    // no-cors：跨域图(如 Wikimedia)无 CORS 也能拉到；SW 的 fetch handler 会顺带写入缓存
    fetch(u, { mode: 'no-cors' }).catch(() => {}).then(() => { setTimeout(next, 0); });
  };
  for (let i = 0; i < IMG_PREFETCH_CONCURRENCY; i++) next();
}

if (document.readyState === 'complete') {
  prefetchCreatureImages();
} else {
  window.addEventListener('load', prefetchCreatureImages, { once: true });
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.ready.then(() => {
    if (navigator.serviceWorker.controller) prefetchCreatureImages();
  }).catch(() => {});
}
