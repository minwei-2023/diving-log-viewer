/**
 * guide.js — 潜水手册页面
 * 常用手势信号 + 潜伴检查（BWRAF）渲染与交互
 */

let guideTab = 'signs';
const buddyChecks = {};

function renderGuide(container) {
  container.innerHTML = `
    <div class="guide-page">
      <div class="guide-tabs">
        <button id="tab-signs" class="guide-tab ${guideTab === 'signs' ? 'active' : ''}">✋ 手势信号</button>
        <button id="tab-buddy" class="guide-tab ${guideTab === 'buddy' ? 'active' : ''}">🤝 潜伴检查</button>
      </div>
      <div id="guide-body">
        ${guideTab === 'signs' ? buildSignsHTML() : buildBuddyHTML()}
      </div>
    </div>`;

  $('tab-signs').addEventListener('click', () => { guideTab = 'signs'; renderGuide(container); });
  $('tab-buddy').addEventListener('click', () => { guideTab = 'buddy'; renderGuide(container); });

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

function bindGuideBody(container) {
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

  container.querySelectorAll('.check-item input').forEach(cb => {
    const key = cb.dataset.key;
    cb.checked = !!buddyChecks[key];
    cb.addEventListener('change', () => { buddyChecks[key] = cb.checked; });
  });
}
