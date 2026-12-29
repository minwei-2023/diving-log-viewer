/**
 * app.js — 主应用逻辑
 * 路由、页面渲染、事件处理
 */

// ═══════════════════════════════════════════
//  全局状态
// ═══════════════════════════════════════════
const State = {
  currentPage: 'home',
  currentDive: null,       // 正在编辑的潜水记录
  dives: [],
  templates: [],
  settings: {},
  chartInstances: {},
};

// ═══════════════════════════════════════════
//  工具函数
// ═══════════════════════════════════════════
const $ = id => document.getElementById(id);

// ═══════════════════════════════════════════
//  本地潜点库 (SSI Dive Sites)
// ═══════════════════════════════════════════
const toRad = d => d * Math.PI / 180;
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearbyDiveSites(lat, lng, maxKm = 5) {
  if (typeof DIVE_SITES_DB === 'undefined' || lat == null || lng == null) return [];
  const { latitude, longitude } = { latitude: +lat, longitude: +lng };
  return DIVE_SITES_DB
    .map(s => ({ site: s, d: haversineKm(latitude, longitude, s.lat, s.lng) }))
    .filter(x => x.d <= maxKm)
    .sort((a, b) => a.d - b.d)
    .map(x => x.site);
}

function findNearestDiveSite(lat, lng, maxKm = 5) {
  const hits = findNearbyDiveSites(lat, lng, maxKm);
  return hits.length ? hits[0] : null;
}

function showToast(msg, duration = 2500) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  requestAnimationFrame(() => toast.classList.add('show'));
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, duration);
}

function showModal(msg) {
  return new Promise(resolve => {
    $('modal-msg').textContent = msg;
    $('modal-overlay').classList.remove('hidden');
    const ok = () => { $('modal-overlay').classList.add('hidden'); resolve(true); cleanup(); };
    const cancel = () => { $('modal-overlay').classList.add('hidden'); resolve(false); cleanup(); };
    const cleanup = () => {
      $('modal-ok').removeEventListener('click', ok);
      $('modal-cancel').removeEventListener('click', cancel);
    };
    $('modal-ok').addEventListener('click', ok);
    $('modal-cancel').addEventListener('click', cancel);
  });
}

function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function generateUUID() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function fmtTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

function fmtDuration(sec) {
  if (!sec) return '0分';
  const m = Math.floor(sec / 60);
  return m >= 60 ? `${Math.floor(m/60)}时${m%60}分` : `${m}分`;
}

// SAC 计算（水面消耗率）
function calcSAC(dive) {
  const tank = dive.tank || {};
  const { pressureBegin, pressureEnd, volume, o2Percent } = tank;
  if (!pressureBegin || !pressureEnd || !volume || !dive.duration) return null;
  const pressureUsed = pressureBegin - pressureEnd;
  if (pressureUsed <= 0) return null;
  const volumeUsed = pressureUsed * volume;          // 升
  const avgPressure = 1 + (dive.avgDepth || dive.maxDepth / 2 || 0) / 10; // bar (绝对压)
  const durationMin = dive.duration / 60;
  const sac = volumeUsed / (avgPressure * durationMin);
  return {
    sac: parseFloat(sac.toFixed(1)),
    volumeUsed: Math.round(volumeUsed),
    pressureUsed,
    // MOD 计算（Nitrox）
    mod: o2Percent ? parseFloat(((1.4 / (o2Percent / 100) - 1) * 10).toFixed(1)) : null,
  };
}

// ═══════════════════════════════════════════
//  路由
// ═══════════════════════════════════════════
function navigate(page, params = {}) {
  State.currentPage = page;
  const container = $('page-container');

  // 清理旧的 Chart 实例
  Object.values(State.chartInstances).forEach(c => c.destroy());
  State.chartInstances = {};

  switch (page) {
    case 'home':     renderHome(container); break;
    case 'import':   renderImport(container); break;
    case 'edit':     renderEdit(container, params.id); break;
    case 'chart':    renderChart(container, params.id); break;
    case 'settings': renderSettings(container); break;
    case 'guide':    renderGuide(container); break;
    default:         renderHome(container);
  }

  updateHeader(page, params);
}

function updateHeader(page, params) {
  const back = $('btn-back');
  const fab  = $('fab');
  const settingsBtn = $('btn-settings');
  const title = $('page-title');

  const pages = {
    home:     { title: 'Diving Log Viewer', back: false, fab: true,  settings: true  },
    import:   { title: '导入 FIT 文件',  back: true,  fab: false, settings: false },
    edit:     { title: '编辑潜水记录',   back: true,  fab: false, settings: false },
    chart:    { title: '深度剖面',       back: true,  fab: false, settings: false },
    settings: { title: '设置',           back: true,  fab: false, settings: false },
    guide:    { title: '潜水手册',       back: true,  fab: false, settings: false },
  };

  const cfg = pages[page] || pages.home;
  title.textContent = cfg.title;
  back.classList.toggle('hidden', !cfg.back);
  fab.classList.toggle('hidden', !cfg.fab);
  settingsBtn.classList.toggle('hidden', !cfg.settings);
}

// 绑定"潜水手册"入口按钮
function bindGuideEntry() {
  const btn = $('btn-open-guide');
  if (btn) btn.addEventListener('click', () => navigate('guide'));
}

// ═══════════════════════════════════════════
//  首页 — 潜水日志列表
// ═══════════════════════════════════════════
async function renderHome(container) {
  container.innerHTML = '<div class="spinner"></div>';
  const dives = await DB.getAllDives();
  State.dives = dives;
  
  if (!State.homeView) State.homeView = 'list';

  if (dives.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🤿</div>
        <h2>还没有潜水记录</h2>
        <p>点击 <strong>+</strong> 按钮<br>选择导出的 .fit 文件<br>或手动记录</p>
      </div>`;
    return;
  }

  const groups = {};
  dives.forEach(d => {
    const key = d.startTime ? new Date(d.startTime).toLocaleDateString('zh-CN', { year:'numeric', month:'long' }) : '未知日期';
    if (!groups[key]) groups[key] = [];
    groups[key].push(d);
  });

  let html = `
    <div class="view-toggle">
      <button id="btn-view-list" class="${State.homeView === 'list' ? 'active' : ''}">📋 列表</button>
      <button id="btn-view-map" class="${State.homeView === 'map' ? 'active' : ''}">🗺️ 地图</button>
    </div>
    <div id="home-list-container" style="display: ${State.homeView === 'list' ? 'block' : 'none'}">
  `;
  let globalNum = dives.length;

  Object.entries(groups).forEach(([month, ds]) => {
    html += `<div class="list-section-header">${month}</div><div class="dive-list">`;
    ds.forEach(dive => {
      const sac   = calcSAC(dive);
      const hasT  = dive.tank?.pressureBegin;
      const pct   = hasT ? Math.round(((dive.tank.pressureEnd || 0) / dive.tank.pressureBegin) * 100) : null;
      const stars = dive.rating ? '⭐'.repeat(dive.rating) : '';

      html += `
      <div class="dive-card" data-id="${dive.id}">
        <div class="card-header">
          <div>
            <div class="card-date">${fmtDate(dive.startTime)} ${fmtTime(dive.startTime)}</div>
            <div class="card-site">${dive.site?.name || '未设置地点'}</div>
          </div>
          <div style="text-align:right">
            <div class="card-num">#${globalNum--}</div>
            ${stars ? `<div class="card-rating" style="margin-top:4px">${stars}</div>` : ''}
          </div>
        </div>
        <div class="card-stats">
          <div class="stat-item">
            <span class="stat-label">最大深度</span>
            <span class="stat-value">${dive.maxDepth ? dive.maxDepth.toFixed(1) + 'm' : '—'}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">潜水时长</span>
            <span class="stat-value">${fmtDuration(dive.duration)}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">水温</span>
            <span class="stat-value">${dive.waterTemp ? dive.waterTemp + '°C' : '—'}</span>
          </div>
        </div>
        ${hasT ? `
        <div class="card-tank">
          <span>${dive.tank.pressureBegin}→${dive.tank.pressureEnd || '?'}bar</span>
          <div class="tank-bar"><div class="tank-fill" style="width:${pct}%"></div></div>
          ${sac ? `<span>${sac.sac}L/min</span>` : ''}
        </div>` : ''}
      </div>`;
    });
    html += `</div>`;
  });
  
  html += `</div>
    <div id="home-map" style="display: ${State.homeView === 'map' ? 'block' : 'none'}; width: 100%; height: calc(100vh - 150px); min-height: 400px; background: #1a1a1a; z-index: 1; border-radius: 8px; margin-bottom: 16px;"></div>
  `;

  container.innerHTML = html;

  // 绑定查看详情事件
  container.querySelectorAll('.dive-card').forEach(card => {
    card.addEventListener('click', () => navigate('edit', { id: card.dataset.id }));
  });

  // 绑定视图切换
  $('btn-view-list').addEventListener('click', () => {
    State.homeView = 'list';
    renderHome(container);
  });
  $('btn-view-map').addEventListener('click', () => {
    State.homeView = 'map';
    renderHome(container);
  });

  if (State.homeView === 'map') {
    initHomeMap();
  }
}

function initHomeMap() {
  if (State.homeMap) {
    State.homeMap.remove();
  }
  
  // 修复 Leaflet 默认图标加载 404 的问题 (使用本地图标, 支持离线)
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'vendor/leaflet/images/marker-icon-2x.png',
    iconUrl: 'vendor/leaflet/images/marker-icon.png',
    shadowUrl: 'vendor/leaflet/images/marker-shadow.png',
  });

  const map = L.map('home-map').setView([20, 0], 2);
  State.homeMap = map;

  // 使用 Esri World Imagery (无道路自然卫星图)
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri',
    maxZoom: 18
  }).addTo(map);

  const bounds = L.latLngBounds();
  let hasMarkers = false;
  const diveCoords = [];

  State.dives.forEach(dive => {
    const gps = dive.startLat ? { lat: dive.startLat, lng: dive.startLng } : (dive.profile && dive.profile.find(p => p.lat !== undefined));
    if (gps) {
      hasMarkers = true;
      diveCoords.push(gps);
      const marker = L.marker([gps.lat, gps.lng]).addTo(map);
      bounds.extend([gps.lat, gps.lng]);
      
      const popupHtml = `
        <div class="map-popup-title">${dive.site?.name || '未知潜点'}</div>
        <div class="map-popup-text">${fmtDate(dive.startTime)} ${fmtTime(dive.startTime)}</div>
        <div class="map-popup-text">最大深度: ${dive.maxDepth ? dive.maxDepth + 'm' : '—'}</div>
        <button class="btn btn-primary btn-sm" onclick="navigate('edit', {id: '${dive.id}'})" style="margin:0; width:100%">查看详情</button>
      `;
      marker.bindPopup(popupHtml);
    }
  });

  // 渲染丽贝岛附近潜点（若与潜水记录重合则由潜水记录覆盖）
  if (typeof DIVE_SITES_DB !== 'undefined') {
    const kohLipeSites = DIVE_SITES_DB.filter(s => s._source === 'koh-lipe');
    const siteBounds = L.latLngBounds();
    kohLipeSites.forEach(site => {
      const overlapped = diveCoords.some(c => haversineKm(c.lat, c.lng, site.lat, site.lng) < 0.15);
      if (overlapped) return;
      const siteMarker = L.circleMarker([site.lat, site.lng], {
        radius: 6,
        color: '#00c8e8',
        weight: 2,
        fillColor: '#00c8e8',
        fillOpacity: 0.45
      }).addTo(map);
      siteBounds.extend([site.lat, site.lng]);
      const popupHtml = `
        <div class="map-popup-title">${site.name}</div>
        <div class="map-popup-text">平均深度: ${site.avgDepth} m | 能见度: ${site.avgVis != null ? site.avgVis + ' m' : '—'}</div>
        <div class="map-popup-text">评分: ★${site.avgRating} | 潜次: ${site.loggedDives.toLocaleString()}</div>
      `;
      siteMarker.bindPopup(popupHtml);
    });
    if (!hasMarkers && siteBounds.isValid()) {
      map.fitBounds(siteBounds, { padding: [30, 30] });
    }
  }

  if (hasMarkers) {
    map.fitBounds(bounds, { padding: [30, 30] });
  }

  // 快捷定位到丽贝岛按钮
  const KohLipeControl = L.Control.extend({
    options: { position: 'topright' },
    onAdd() {
      const btn = L.DomUtil.create('button', 'leaflet-bar');
      btn.type = 'button';
      btn.textContent = '📍 丽贝岛';
      btn.style.cssText = 'background:#0d1f36;color:#00c8e8;border:1px solid #00c8e8;border-radius:6px;padding:4px 8px;font-size:12px;font-weight:600;cursor:pointer;';
      L.DomEvent.disableClickPropagation(btn);
      btn.onclick = () => map.setView([6.495, 99.31], 13);
      return btn;
    }
  });
  new KohLipeControl().addTo(map);

  // 延迟触发 resize 防止容器尺寸未及时更新导致灰屏
  setTimeout(() => {
    map.invalidateSize();
  }, 300);
}

// ═══════════════════════════════════════════
//  导入页
// ═══════════════════════════════════════════
async function renderImport(container) {
  let templates = await DB.getAllTemplates();
  if (templates.length === 0) {
    const defaultTpl = {
      id: 'default-tpl',
      name: '缺省模板',
      tank: { volume: 12, gasMix: 'air', o2Percent: 21, pressureBegin: null, pressureEnd: null },
      equipment: { suit: 'wet3', weight: 3, bcd: '', regulator: '' },
      environment: { visibility: null, current: 'none', surfaceTemp: null }
    };
    await DB.saveTemplate(defaultTpl);
    templates = await DB.getAllTemplates();
  }
  State.templates = templates;

  const tplOptions = templates.map(t => `<option value="${t.id}" ${t.name === '缺省模板' ? 'selected' : ''}>${t.name}</option>`).join('');

  container.innerHTML = `
    <div class="import-page">
      <div style="margin-bottom: 16px; padding: 12px; background: var(--bg-card); border-radius: 8px;">
        <span style="font-size: 14px; color: var(--text-muted); margin-bottom: 8px; display: block;">导入时应用模板（可选）：</span>
        <select class="form-input" id="import-tpl-select">
          <option value="">— 不应用模板 —</option>
          ${tplOptions}
        </select>
      </div>
      <div class="info-banner">
        👉 导出潜水记录为 <strong>.fit</strong> 格式 -> 将文件拖拽到此处，或点击选择上传
      </div>
      <div class="drop-zone" id="drop-zone">
        <div class="drop-icon">📁</div>
        <div class="drop-title">选择 .fit 文件</div>
        <div class="drop-sub">点击选择，或从文件管理器拖入</div>
      </div>
      <div id="parse-result"></div>

      <div style="margin-top:16px; display:flex; gap:10px">
        <button class="btn btn-ghost" id="btn-manual-create" style="flex:1">✏️ 手动创建</button>
        <button class="btn btn-primary" id="btn-batch-import" style="flex:1">📂 批量导入 (.fit)</button>
        <button class="btn btn-secondary" id="btn-uddf-import" style="flex:1">📥 导入 UDDF</button>
        <input type="file" id="batch-file-input" webkitdirectory multiple style="display:none">
        <input type="file" id="uddf-file-input" accept=".xml,.uddf" multiple style="display:none">
      </div>
    </div>`;

  $('drop-zone').addEventListener('click', async () => {
    if (window.showOpenFilePicker) {
      try {
        const opts = {
          types: [{ description: 'FIT files', accept: { '*/*': ['.fit', '.FIT'] } }]
        };
        const lastHandle = await DB.getSetting('lastFitFileHandle');
        if (lastHandle) opts.startIn = lastHandle;
        const [fileHandle] = await window.showOpenFilePicker(opts);
        await DB.setSetting('lastFitFileHandle', fileHandle);
        const file = await fileHandle.getFile();
        await processFitFile(file);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          $('file-input').click();
        }
      }
    } else {
      $('file-input').click();
    }
  });
  $('file-input').addEventListener('change', handleFileSelect);

  // 拖放（桌面）
  const dz = $('drop-zone');
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('drag-over'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
  dz.addEventListener('drop', e => {
    e.preventDefault(); dz.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) processFitFile(file);
  });

  $('btn-manual-create').addEventListener('click', async () => {
    const d = createBlankDive();
    applySelectedTemplate(d);
    const saved = await DB.saveDive(d);
    navigate('edit', { id: saved.id });
  });

  $('btn-batch-import').addEventListener('click', async () => {
    if (window.showDirectoryPicker) {
      try {
        const opts = { mode: 'read' };
        const lastHandle = await DB.getSetting('lastBatchDir');
        if (lastHandle) opts.startIn = lastHandle;
        const dirHandle = await window.showDirectoryPicker(opts);
        await DB.setSetting('lastBatchDir', dirHandle);
        const files = [];
        async function scanFiles(handle) {
          for await (const entry of handle.values()) {
            if (entry.kind === 'file' && entry.name.toLowerCase().endsWith('.fit')) {
              files.push(await entry.getFile());
            } else if (entry.kind === 'directory') {
              await scanFiles(entry);
            }
          }
        }
        await scanFiles(dirHandle);
        processBatchFiles(files);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          $('batch-file-input').click();
        }
      }
    } else {
      $('batch-file-input').click();
    }
  });
  
  $('batch-file-input').addEventListener('change', (e) => {
    const files = Array.from(e.target.files).filter(f => f.name.toLowerCase().endsWith('.fit'));
    processBatchFiles(files);
  });
  
  $('btn-uddf-import').addEventListener('click', async () => {
    if (window.showOpenFilePicker) {
      try {
        const opts = {
          multiple: true,
          types: [{ description: 'UDDF files', accept: { '*/*': ['.xml', '.uddf'] } }]
        };
        const lastHandle = await DB.getSetting('lastUddfFileHandle');
        if (lastHandle) opts.startIn = lastHandle;
        const fileHandles = await window.showOpenFilePicker(opts);
        if (fileHandles.length > 0) {
          await DB.setSetting('lastUddfFileHandle', fileHandles[0]);
        }
        const files = await Promise.all(fileHandles.map(h => h.getFile()));
        processUddfFiles(files);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          $('uddf-file-input').click();
        }
      }
    } else {
      $('uddf-file-input').click();
    }
  });
  $('uddf-file-input').addEventListener('change', (e) => processUddfFiles(e.target.files));
}

async function handleFileSelect(e) {
  const file = e.target.files[0];
  e.target.value = '';
  if (file) await processFitFile(file);
}

async function processFitFile(file) {
  const result = $('parse-result');
  if (!file.name.toLowerCase().endsWith('.fit')) {
    showToast('❌ 请选择 .fit 格式文件');
    return;
  }

  result.innerHTML = '<div class="spinner"></div>';

  try {
    const fitData = await FitParserWrapper.parse(file);

    // 计算 GPS 显示 HTML
    let gpsHtml = '';
    const gpsPoint = fitData.startLat
      ? { lat: fitData.startLat, lng: fitData.startLng }
      : (fitData.profile ? fitData.profile.find(function(p) { return p.lat !== undefined; }) : null);
    const gpsCount = fitData.gpsCount || 0;

    // SSI 潜点就近匹配（离线、即时、可给出备选与置信度）
    let siteMatch = null;
    if (gpsPoint && typeof DiveSiteFinder !== 'undefined') {
      siteMatch = DiveSiteFinder.matchDiveSite(gpsPoint.lat, gpsPoint.lng);
      if (siteMatch && siteMatch.best && siteMatch.best.confidence !== 'none') {
        fitData.site = fitData.site || { waterType: 'salt' };
        fitData.site.name = siteMatch.best.site.name;
        if (siteMatch.best.site.countryZh && (!fitData.site.country || fitData.site.country === '中国')) {
          fitData.site.country = siteMatch.best.site.countryZh;
        }
      }
    }

    if (gpsPoint) {
      const mapLink = `https://www.openstreetmap.org/?mlat=${gpsPoint.lat}&mlon=${gpsPoint.lng}#map=16/${gpsPoint.lat}/${gpsPoint.lng}`;
      gpsHtml += `<div class="preview-item" style="grid-column:span 2">
        <span class="plbl">📍 GPS 坐标</span>
        <span class="pval">
          <a href="${mapLink}" target="_blank" style="color:var(--primary-color);text-decoration:none;">${gpsPoint.lat.toFixed(5)}, ${gpsPoint.lng.toFixed(5)}</a>
          <span id="gps-location-name" style="margin-left:8px;font-size:0.9em;color:var(--text-muted);">正在查询位置...</span>
        </span>
      </div>`;
    }

    // SSI 匹配结果行（含置信度 + 备选）
    if (siteMatch && siteMatch.best) {
      const b = siteMatch.best;
      const confLabel = { high: '高', medium: '中', low: '低', none: '无' }[b.confidence] || '无';
      const ambi = b.ambiguous ? '（最近两点难以区分）' : '';
      const chips = (siteMatch.alternatives || []).map(a =>
        `<span class="site-opt" data-site="${a.site.name}" style="cursor:pointer;background:var(--bg-card);border:1px solid var(--border);padding:4px 8px;border-radius:6px;font-size:12px;color:var(--primary);">${a.site.name} (${a.distKm.toFixed(2)}km)</span>`
      ).join('');
      gpsHtml += `<div class="preview-item" style="grid-column:span 2">
        <span class="plbl">🏝 匹配潜点 (SSI)</span>
        <span class="pval">
          <strong id="ssi-site-name">${b.site.name}</strong>
          <span style="margin-left:8px;font-size:0.9em;color:var(--text-muted);">距起点 ${b.distKm.toFixed(2)}km · 方位 ${b.bearing}° · 置信度:${confLabel}${ambi}</span>
          ${chips ? '<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">' + chips + '</div>' : ''}
        </span>
      </div>`;
    }
    if (gpsCount) {
      gpsHtml += `<div class="preview-item" style="grid-column:span 2"><span class="plbl">连续 GPS 点</span><span class="pval">${gpsCount} 个</span></div>`;
    }

    // 显示预览
    result.innerHTML = `
      <div class="parse-preview">
        <h3>✅ 解析成功${fitData._hasDepth ? '' : ' (未找到深度数据)'}</h3>
        <div class="preview-grid">
          <div class="preview-item">
            <span class="plbl">开始时间</span>
            <span class="pval">${fmtDate(fitData.startTime)} ${fmtTime(fitData.startTime)}</span>
          </div>
          <div class="preview-item">
            <span class="plbl">潜水时长</span>
            <span class="pval">${fmtDuration(fitData.duration)}</span>
          </div>
          ${gpsHtml}
          <div class="preview-item">
            <span class="plbl">最大深度</span>
            <span class="pval">${fitData.maxDepth ? fitData.maxDepth + 'm' : '—'}</span>
          </div>
          <div class="preview-item">
            <span class="plbl">水温</span>
            <span class="pval">${fitData.waterTemp ? fitData.waterTemp + '°C' : '—'}</span>
          </div>
          <div class="preview-item">
            <span class="plbl">剖面数据点</span>
            <span class="pval">${fitData.profile.length} 个</span>
          </div>
          <div class="preview-item">
            <span class="plbl">平均深度</span>
            <span class="pval">${fitData.avgDepth ? fitData.avgDepth + 'm' : '—'}</span>
          </div>
        </div>
        ${!fitData._hasDepth ? '<p class="text-warning" style="margin-top:12px;font-size:13px">⚠ 未找到深度剖面数据，可能是文件版本较旧。基础信息已导入，请手动确认。</p>' : ''}
        <button class="btn btn-primary" id="btn-save-import" style="margin-top:16px" ${gpsPoint && !siteMatch ? 'disabled' : ''}>${gpsPoint && !siteMatch ? '正在查询地理位置...' : '保存并继续编辑'}</button>
      </div>`;

    // 备选潜点点击 → 切换选中
    if (siteMatch && siteMatch.best) {
      result.querySelectorAll('.site-opt').forEach(el => {
        el.addEventListener('click', () => {
          const name = el.dataset.site;
          fitData.site = fitData.site || { waterType: 'salt' };
          fitData.site.name = name;
          const ssiName = $('ssi-site-name');
          if (ssiName) ssiName.textContent = name;
        });
      });
    }

    if (gpsPoint) {
      const locSpan = $('gps-location-name');
      if (locSpan) {
        // 优先走限流+缓存的地理编码服务；不可用时回退到原始请求
        const geocode = (typeof DiveSiteFinder !== 'undefined' && DiveSiteFinder.osm)
          ? DiveSiteFinder.osm.nominatimReverse(gpsPoint.lat, gpsPoint.lng)
              .then(d => ({ address: { country: d.country, village: d.region }, display_name: d.displayName }))
          : fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${gpsPoint.lat}&lon=${gpsPoint.lng}&zoom=18&addressdetails=1`, {
              headers: { 'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8' }
            }).then(res => res.json());
        geocode
          .then(data => {
            let displayRegion = '';
            if (data && data.address) {
              const a = data.address;
              // 国家：处理 "泰国;泰國" 这种格式
              const countryStr = a.country ? a.country.split(';')[0] : '中国';
              // 地点：取岛、镇、市、省级别，不要具体的地标(amenity)
              displayRegion = a.village || a.town || a.city_district || a.city || a.county || a.province || '';

              // 自动填充国家和地点到 fitData（保留 SSI 匹配到的潜点名）
              fitData.site = fitData.site || { waterType: 'salt' };
              fitData.site.country = countryStr;
              if (!fitData.site.name) fitData.site.name = displayRegion;

              let fullName = a.amenity || a.leisure || a.tourism || displayRegion;
              if (fullName && countryStr) fullName += ', ' + countryStr;
              else if (!fullName && data.display_name) fullName = data.display_name.split(',')[0];
              locSpan.textContent = fullName ? `(${fullName})` : '(未知位置)';
            }
          })
          .catch(() => {
            locSpan.textContent = '';
          })
          .finally(() => {
            const btn = $('btn-save-import');
            if (btn) {
              btn.disabled = false;
              btn.textContent = '保存并继续编辑';
            }
          });
      }
    }

    $('btn-save-import').addEventListener('click', async () => {
      const dive = createBlankDive();
      Object.assign(dive, fitData);
      applySelectedTemplate(dive);
      const saved = await DB.saveDive(dive);
      navigate('edit', { id: saved.id });
    });

  } catch (err) {
    result.innerHTML = `
      <div class="parse-preview">
        <h3 class="text-danger">❌ 解析失败</h3>
        <p class="text-muted" style="margin-top:8px;font-size:14px">${err.message}</p>
        <p style="margin-top:12px;font-size:13px;color:var(--text-muted)">请尝试导入手表下载的 .fit 文件或点击"手动记录"。</p>
      </div>`;
  }
}

// ═══════════════════════════════════════════
//  编辑页
// ═══════════════════════════════════════════
async function renderEdit(container, id) {
  container.innerHTML = '<div class="spinner"></div>';

  let dive = id ? await DB.getDive(id) : createBlankDive();
  if (!dive) { navigate('home'); return; }
  State.currentDive = dive;

  const templates = await DB.getAllTemplates();
  State.templates = templates;

  container.innerHTML = buildEditHTML(dive, templates);
  bindEditEvents(dive);
}

function buildEditHTML(dive, templates) {
  const t  = dive.tank || {};
  const e  = dive.equipment || {};
  const env = dive.environment || {};
  const sac = calcSAC(dive);

  const gasMixes = [
    { id: 'air',       label: '空气 21%',    o2: 21  },
    { id: 'nitrox32',  label: 'Nitrox 32%',  o2: 32  },
    { id: 'nitrox36',  label: 'Nitrox 36%',  o2: 36  },
    { id: 'nitrox40',  label: 'Nitrox 40%',  o2: 40  },
    { id: 'custom',    label: '自定义',       o2: null },
  ];
  const currentGas = t.gasMix || 'air';

  const diveTypeList = ['休闲潜水','夜潜','深潜','洞穴','沉船','礁石','浮潜辅助','训练'];

  const sacBlock = sac ? `
    <div class="sac-display">
      <div class="sac-row">
        <span class="sac-label">耗气量</span>
        <span class="text-muted">${sac.pressureUsed}bar × ${t.volume}L = <strong>${sac.volumeUsed}L</strong></span>
      </div>
      <div class="sac-row">
        <span class="sac-label">SAC（水面消耗率）</span>
        <span class="sac-value ${sac.sac < 15 ? 'good' : sac.sac < 20 ? 'ok' : 'high'}">${sac.sac} L/min</span>
      </div>
      ${sac.mod ? `<div class="mod-warn">🔶 该气体 MOD（最大操作深度）：${sac.mod}m（ppO₂ 1.4）</div>` : ''}
      <div class="sac-info">SAC 参考：优秀 &lt;15 / 良好 15-20 / 偏高 &gt;20</div>
    </div>` : '';

  const tplOptions = templates.length
    ? `<div class="form-row">
        <span class="form-label">载入模板</span>
        <div class="form-value">
          <select class="form-input" id="tpl-select">
            <option value="">— 选择 —</option>
            ${templates.map(tpl => `<option value="${tpl.id}">${tpl.name}</option>`).join('')}
          </select>
        </div>
      </div>` : '';

  return `
  <div class="edit-page">

    ${dive.profile?.length > 0 ? `
    <button class="btn btn-secondary btn-sm" id="btn-view-chart" style="margin:0">
      📈 查看深度剖面图
    </button>` : ''}

    <!-- ① 基础信息 -->
    <div class="section-card">
      <div class="section-title"><span class="section-icon">📊</span>基础信息</div>

      <div class="form-row">
        <span class="form-label">日期</span>
        <div class="form-value">
          <input class="form-input" type="date" id="f-date"
            value="${dive.startTime ? new Date(dive.startTime).toISOString().slice(0,10) : ''}" />
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">时间</span>
        <div class="form-value">
          <input class="form-input" type="time" id="f-time"
            value="${dive.startTime ? new Date(dive.startTime).toISOString().slice(11,16) : ''}" />
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">时长</span>
        <div class="form-value form-input-unit">
          <input class="form-input" type="number" id="f-duration" min="0" max="500"
            value="${dive.duration ? Math.round(dive.duration / 60) : ''}" placeholder="0" />
          <span class="unit">分钟</span>
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">最大深度</span>
        <div class="form-value form-input-unit">
          <input class="form-input" type="number" id="f-maxdepth" step="0.1" min="0"
            value="${dive.maxDepth || ''}" placeholder="0.0" />
          <span class="unit">m</span>
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">平均深度</span>
        <div class="form-value form-input-unit">
          <input class="form-input" type="number" id="f-avgdepth" step="0.1" min="0"
            value="${dive.avgDepth || ''}" placeholder="0.0" />
          <span class="unit">m</span>
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">水温</span>
        <div class="form-value form-input-unit">
          <input class="form-input" type="number" id="f-watertemp" step="0.5"
            value="${dive.waterTemp || ''}" placeholder="—" />
          <span class="unit">°C</span>
        </div>
      </div>
    </div>

    <!-- ② 气瓶 & 气体 -->
    <div class="section-card">
      <div class="section-title"><span class="section-icon">🫧</span>气瓶 & 气体</div>

      ${tplOptions}

      <div class="form-row">
        <span class="form-label">气瓶容量</span>
        <div class="form-value form-input-unit">
          <input class="form-input" type="number" id="f-tankvol" step="0.5" min="0"
            value="${t.volume || ''}" placeholder="12" />
          <span class="unit">升</span>
        </div>
      </div>

      <div class="form-row" style="align-items:flex-start;padding-top:14px">
        <span class="form-label">气体成分</span>
        <div class="form-value" style="text-align:right"></div>
      </div>
      <div class="gas-presets" id="gas-presets">
        ${gasMixes.map(g => `
          <button class="gas-btn ${currentGas === g.id || (currentGas === 'nitrox' && g.id.startsWith('nitrox') && (t.o2Percent == g.o2)) ? 'active' : ''}"
            data-gas="${g.id}" data-o2="${g.o2 || ''}">${g.label}</button>`).join('')}
      </div>
      <div class="form-row" id="custom-o2-row" style="${currentGas === 'custom' ? '' : 'display:none'}">
        <span class="form-label">O₂ 比例</span>
        <div class="form-value form-input-unit">
          <input class="form-input" type="number" id="f-o2pct" min="21" max="100" step="1"
            value="${t.o2Percent || 21}" />
          <span class="unit">%</span>
        </div>
      </div>

      <div class="form-row">
        <span class="form-label">起始气压</span>
        <div class="form-value form-input-unit">
          <input class="form-input" type="number" id="f-pbegin" min="0" max="350"
            value="${t.pressureBegin || ''}" placeholder="200" />
          <span class="unit">bar</span>
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">结束气压</span>
        <div class="form-value form-input-unit">
          <input class="form-input" type="number" id="f-pend" min="0" max="350"
            value="${t.pressureEnd || ''}" placeholder="50" />
          <span class="unit">bar</span>
        </div>
      </div>

      <div id="sac-block">${sacBlock}</div>
    </div>

    <!-- ③ 地点 & 环境 -->
    <div class="section-card">
      <div class="section-title"><span class="section-icon">📍</span>地点 & 环境</div>

      <div class="form-row" style="flex-direction:column; align-items:stretch;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px">
          <span class="form-label" style="width:auto">潜水地点</span>
        </div>
        <div class="form-value" style="display:flex; gap:8px; width:100%">
          <input class="form-input" style="flex:1" type="text" id="f-site" placeholder="如：三亚蜈支洲岛"
            value="${dive.site?.name || ''}" />
          ${(() => {
            const gps = dive.startLat ? {lat: dive.startLat, lng: dive.startLng} : (dive.profile && dive.profile.find(p=>p.lat!==undefined));
            if (gps) {
               return `<button class="btn btn-secondary btn-sm" id="btn-osm-search" data-lat="${gps.lat}" data-lng="${gps.lng}" style="margin:0;white-space:nowrap;padding:0 12px">🔍 查周边</button>`;
            }
            return '';
          })()}
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">国家/地区</span>
        <div class="form-value">
          <input class="form-input" type="text" id="f-country" placeholder="中国"
            value="${dive.site?.country || ''}" />
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">水域类型</span>
        <div class="form-value">
          <select class="form-input" id="f-watertype">
            <option value="" ${!dive.site?.waterType ? 'selected':''}>— 选择 —</option>
            <option value="salt" ${dive.site?.waterType==='salt'?'selected':''}>海水</option>
            <option value="fresh" ${dive.site?.waterType==='fresh'?'selected':''}>淡水</option>
            <option value="brackish" ${dive.site?.waterType==='brackish'?'selected':''}>半咸水</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">能见度</span>
        <div class="form-value form-input-unit">
          <input class="form-input" type="number" id="f-vis" min="0" max="60" step="1"
            value="${env.visibility || ''}" placeholder="15" />
          <span class="unit">m</span>
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">水流</span>
        <div class="form-value">
          <select class="form-input" id="f-current">
            <option value="" ${!env.current ? 'selected':''}>— 选择 —</option>
            <option value="none" ${env.current==='none'?'selected':''}>无</option>
            <option value="light" ${env.current==='light'?'selected':''}>弱</option>
            <option value="medium" ${env.current==='medium'?'selected':''}>中</option>
            <option value="strong" ${env.current==='strong'?'selected':''}>强</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">水面温度</span>
        <div class="form-value form-input-unit">
          <input class="form-input" type="number" id="f-surftemp" step="0.5"
            value="${env.surfaceTemp || ''}" placeholder="—" />
          <span class="unit">°C</span>
        </div>
      </div>
    </div>

    <!-- ④ 装备 -->
    <div class="section-card">
      <div class="section-title"><span class="section-icon">🎽</span>装备</div>

      <div class="form-row">
        <span class="form-label">潜水服</span>
        <div class="form-value">
          <select class="form-input" id="f-suit">
            <option value="">— 选择 —</option>
            <option value="wet3" ${e.suit==='wet3' || !e.suit ?'selected':''}>湿衣 3mm</option>
            <option value="wet5" ${e.suit==='wet5'?'selected':''}>湿衣 5mm</option>
            <option value="wet7" ${e.suit==='wet7'?'selected':''}>湿衣 7mm</option>
            <option value="semidry" ${e.suit==='semidry'?'selected':''}>半干衣</option>
            <option value="dry" ${e.suit==='dry'?'selected':''}>干衣</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">配重</span>
        <div class="form-value form-input-unit">
          <input class="form-input" type="number" id="f-weight" step="0.1" min="0"
            value="${e.weight !== undefined ? e.weight : '3.2'}" placeholder="0" />
          <span class="unit">kg</span>
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">BCD</span>
        <div class="form-value">
          <input class="form-input" type="text" id="f-bcd" placeholder="型号"
            value="${e.bcd || ''}" />
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">呼吸调节器</span>
        <div class="form-value">
          <input class="form-input" type="text" id="f-reg" placeholder="型号"
            value="${e.regulator || ''}" />
        </div>
      </div>
      <div class="form-row">
        <span class="form-label">潜伴</span>
        <div class="form-value">
          <input class="form-input" type="text" id="f-buddy" placeholder="姓名"
            value="${dive.buddy || ''}" />
        </div>
      </div>
    </div>

    <!-- ⑤ 其他 -->
    <div class="section-card">
      <div class="section-title"><span class="section-icon">📝</span>其他</div>

      <div class="form-row" style="align-items:flex-start;padding-top:14px">
        <span class="form-label">潜水类型</span>
        <div class="form-value" style="text-align:right"></div>
      </div>
      <div class="dive-types" id="dive-types">
        ${diveTypeList.map(t => `
          <button class="type-btn ${(dive.diveTypes||[]).includes(t) ? 'active' : ''}"
            data-type="${t}">${t}</button>`).join('')}
      </div>

      <div class="form-row" style="align-items:flex-start">
        <span class="form-label">评分</span>
        <div class="form-value">
          <div class="star-rating" id="star-rating">
            ${[1,2,3,4,5].map(i => `
              <button class="star-btn ${(dive.rating||0) >= i ? 'active' : ''}"
                data-star="${i}">⭐</button>`).join('')}
          </div>
        </div>
      </div>

      <div class="form-row" style="align-items:flex-start">
        <span class="form-label">备注</span>
        <div class="form-value" style="width:100%"></div>
      </div>
      <div style="padding:0 16px 16px">
        <textarea class="form-input" id="f-notes" rows="3"
          placeholder="记录这次潜水的感受、亮点...">${dive.notes || ''}</textarea>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <button class="btn btn-primary" id="btn-save">💾 保存</button>
      <button class="btn btn-secondary" id="btn-export-sheet">📤 导出</button>
    </div>
    <div class="action-bar">
      <button class="btn btn-ghost btn-sm" id="btn-save-tpl">📦 保存为装备模板</button>
      <button class="btn btn-danger btn-sm" id="btn-delete">🗑 删除</button>
    </div>

  </div>`;
}

function bindEditEvents(dive) {
  // 查看剖面图
  const chartBtn = $('btn-view-chart');
  if (chartBtn) chartBtn.addEventListener('click', () => navigate('chart', { id: dive.id }));

  // 查周边潜点 (OSM Overpass API)
  const osmBtn = $('btn-osm-search');
  if (osmBtn) {
    osmBtn.addEventListener('click', async () => {
      const lat = osmBtn.dataset.lat;
      const lng = osmBtn.dataset.lng;
      osmBtn.disabled = true;
      osmBtn.textContent = '查询中...';
      try {
        const matches = findNearbyDiveSites(lat, lng, 5);
        const sites = matches.map(m => m.name);
        
        if (sites.length === 0) {
           showToast('附近 5km 内未找到已知潜点名称');
        } else {
           let listContainer = $('osm-results');
           if (!listContainer) {
             listContainer = document.createElement('div');
             listContainer.id = 'osm-results';
             listContainer.style.cssText = 'margin-top:8px; display:flex; flex-wrap:wrap; gap:8px; width:100%';
             osmBtn.parentElement.parentElement.appendChild(listContainer);
           }
           listContainer.innerHTML = sites.map(s => `<span class="osm-tag" style="background:var(--primary-color);color:#fff;padding:6px 10px;border-radius:6px;font-size:13px;cursor:pointer;">${s}</span>`).join('');
           listContainer.querySelectorAll('.osm-tag').forEach(tag => {
             tag.addEventListener('click', () => {
                const country = $('f-country').value || '';
                const location = $('f-site').value || '';
                const siteName = tag.textContent;
                
                let timeStr = '';
                if (dive.startTime) {
                  const d = new Date(dive.startTime);
                  const yyyy = d.getFullYear();
                  const mm = String(d.getMonth()+1).padStart(2, '0');
                  const dd = String(d.getDate()).padStart(2, '0');
                  const hh = String(d.getHours()).padStart(2, '0');
                  const min = String(d.getMinutes()).padStart(2, '0');
                  timeStr = `${yyyy}${mm}${dd}_${hh}${min}`;
                }
                
                const parts = [];
                if (country) parts.push(country);
                // 防止地点和潜点名字完全一样导致重复
                if (location && location !== siteName && location !== country) parts.push(location);
                parts.push(siteName);
                if (timeStr) parts.push(timeStr);
                
                const standardName = parts.join('-');
                
                if (confirm(`是否修改名字为标准格式？\n\n建议格式：${standardName}\n(国家-地点-潜点-开始时间)`)) {
                   $('f-site').value = standardName;
                } else {
                   $('f-site').value = siteName;
                }
                listContainer.remove();
             });
           });
        }
      } catch (err) {
        showToast('查询失败，请检查网络');
      }
      osmBtn.disabled = false;
      osmBtn.textContent = '🔍 查周边';
    });
  }

  // 气体选择
  $('gas-presets').addEventListener('click', e => {
    const btn = e.target.closest('.gas-btn');
    if (!btn) return;
    $('gas-presets').querySelectorAll('.gas-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const isCustom = btn.dataset.gas === 'custom';
    $('custom-o2-row').style.display = isCustom ? '' : 'none';
    if (!isCustom && btn.dataset.o2) $('f-o2pct').value = btn.dataset.o2;
    updateSAC();
  });

  // 实时 SAC 计算
  ['f-pbegin','f-pend','f-tankvol','f-duration','f-avgdepth','f-maxdepth','f-o2pct'].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('input', updateSAC);
  });

  function updateSAC() {
    const tmp = collectFormData(dive);
    const sac = calcSAC(tmp);
    const block = $('sac-block');
    if (!block) return;
    if (sac) {
      block.innerHTML = `
        <div class="sac-display">
          <div class="sac-row">
            <span class="sac-label">耗气量</span>
            <span class="text-muted">${sac.pressureUsed}bar × ${tmp.tank.volume}L = <strong>${sac.volumeUsed}L</strong></span>
          </div>
          <div class="sac-row">
            <span class="sac-label">SAC（水面消耗率）</span>
            <span class="sac-value ${sac.sac < 15 ? 'good' : sac.sac < 20 ? 'ok' : 'high'}">${sac.sac} L/min</span>
          </div>
          ${sac.mod ? `<div class="mod-warn">🔶 MOD（ppO₂ 1.4）：${sac.mod}m</div>` : ''}
          <div class="sac-info">SAC 参考：优秀 &lt;15 / 良好 15-20 / 偏高 &gt;20</div>
        </div>`;
    } else {
      block.innerHTML = '';
    }
  }

  // 星评
  const starContainer = $('star-rating');
  starContainer.addEventListener('click', e => {
    const btn = e.target.closest('.star-btn');
    if (!btn) return;
    const v = parseInt(btn.dataset.star);
    starContainer.querySelectorAll('.star-btn').forEach((b, i) => {
      b.classList.toggle('active', i < v);
    });
  });

  // 潜水类型
  $('dive-types').addEventListener('click', e => {
    const btn = e.target.closest('.type-btn');
    if (btn) btn.classList.toggle('active');
  });

  // 装备模板
  const tplSel = $('tpl-select');
  if (tplSel) {
    tplSel.addEventListener('change', async () => {
      const tpl = State.templates.find(t => t.id === tplSel.value);
      if (!tpl) return;
      if (tpl.tank) {
        if (tpl.tank.volume) $('f-tankvol').value = tpl.tank.volume;
        if (tpl.tank.pressureBegin) $('f-pbegin').value = tpl.tank.pressureBegin;
        const gasBtn = $('gas-presets').querySelector(`[data-gas="${tpl.tank.gasMix || 'air'}"]`);
        if (gasBtn) {
          $('gas-presets').querySelectorAll('.gas-btn').forEach(b => b.classList.remove('active'));
          gasBtn.classList.add('active');
          if (tpl.tank.o2Percent) $('f-o2pct').value = tpl.tank.o2Percent;
        }
      }
      if (tpl.equipment) {
        if (tpl.equipment.suit) $('f-suit').value = tpl.equipment.suit;
        if (tpl.equipment.weight !== undefined) $('f-weight').value = tpl.equipment.weight;
        if (tpl.equipment.bcd) $('f-bcd').value = tpl.equipment.bcd;
        if (tpl.equipment.regulator) $('f-reg').value = tpl.equipment.regulator;
      }
      if (tpl.environment) {
        if (tpl.environment.current) $('f-current').value = tpl.environment.current;
      }
      showToast(`✅ 已载入模板：${tpl.name}`);
      updateSAC();
    });
  }

  // 保存
  $('btn-save').addEventListener('click', async () => {
    const updated = collectFormData(dive);
    await DB.saveDive(updated);
    State.currentDive = updated;
    showToast('✅ 已保存');
  });

  // 导出
  $('btn-export-sheet').addEventListener('click', () => showExportSheet(dive.id));

  // 保存为模板
  $('btn-save-tpl').addEventListener('click', async () => {
    const data = collectFormData(dive);
    const name = prompt('模板名称（如：我的12L钢瓶）', `装备模板 ${State.templates.length + 1}`);
    if (!name) return;
    await DB.saveTemplate({
      id: crypto.randomUUID(),
      name,
      tank: data.tank,
      equipment: data.equipment,
      environment: { current: data.environment.current }
    });
    showToast('✅ 模板已保存');
  });

  // 删除
  $('btn-delete').addEventListener('click', async () => {
    const ok = await showModal('确认删除这条潜水记录？此操作不可撤销。');
    if (!ok) return;
    await DB.deleteDive(dive.id);
    showToast('已删除');
    navigate('home');
  });
}

function collectFormData(dive) {
  const getVal = id => $(id)?.value || '';
  const getNum = (id, fallback = null) => {
    const v = parseFloat($(id)?.value);
    return isNaN(v) ? fallback : v;
  };

  // 日期时间
  const dateStr = getVal('f-date');
  const timeStr = getVal('f-time') || '00:00';
  let startTime = dive.startTime;
  if (dateStr) {
    const d = new Date(`${dateStr}T${timeStr}:00`);
    if (!isNaN(d)) startTime = d.toISOString();
  }

  // 气体
  const activeGasBtn = document.querySelector('#gas-presets .gas-btn.active');
  const gasId  = activeGasBtn?.dataset.gas || 'air';
  const o2Pct  = getNum('f-o2pct', 21);
  const gasMix = gasId === 'air' ? 'air' : gasId.startsWith('nitrox') ? 'nitrox' : 'custom';

  // 潜水类型
  const diveTypes = [...document.querySelectorAll('#dive-types .type-btn.active')].map(b => b.dataset.type);

  // 星评
  const ratingActive = [...document.querySelectorAll('#star-rating .star-btn.active')];
  const rating = ratingActive.length;

  return {
    ...dive,
    startTime,
    duration: (getNum('f-duration', 0)) * 60,
    maxDepth: getNum('f-maxdepth', 0),
    avgDepth: getNum('f-avgdepth', 0),
    waterTemp: getNum('f-watertemp'),
    tank: {
      volume: getNum('f-tankvol'),
      gasMix,
      o2Percent: gasId === 'air' ? 21 : o2Pct,
      pressureBegin: getNum('f-pbegin'),
      pressureEnd: getNum('f-pend'),
    },
    site: {
      name: getVal('f-site'),
      country: getVal('f-country'),
      waterType: getVal('f-watertype'),
    },
    environment: {
      visibility: getNum('f-vis'),
      current: getVal('f-current'),
      surfaceTemp: getNum('f-surftemp'),
    },
    equipment: {
      suit: getVal('f-suit'),
      weight: getNum('f-weight'),
      bcd: getVal('f-bcd'),
      regulator: getVal('f-reg'),
    },
    buddy: getVal('f-buddy'),
    diveTypes,
    rating,
    notes: getVal('f-notes'),
    updatedAt: Date.now(),
  };
}

// ═══════════════════════════════════════════
//  深度剖面图页
// ═══════════════════════════════════════════
async function renderChart(container, id) {
  const dive = await DB.getDive(id);
  if (!dive || !dive.profile?.length) {
    container.innerHTML = '<p class="text-muted p-16">此记录没有剖面数据</p>';
    return;
  }

  const times  = dive.profile.map(p => Math.round(p.time / 60 * 10) / 10);
  const depths  = dive.profile.map(p => p.depth);
  const temps   = dive.profile.map(p => p.temp);
  const hasTemp = temps.some(t => t !== null);

  container.innerHTML = `
    <div class="chart-page">
      <div class="profile-stats">
        <div class="stat-card">
          <div class="val">${dive.maxDepth}m</div>
          <div class="lbl">最大深度</div>
        </div>
        <div class="stat-card">
          <div class="val">${fmtDuration(dive.duration)}</div>
          <div class="lbl">潜水时长</div>
        </div>
        <div class="stat-card">
          <div class="val">${dive.avgDepth || '—'}m</div>
          <div class="lbl">平均深度</div>
        </div>
        <div class="stat-card">
          <div class="val">${dive.waterTemp ? dive.waterTemp + '°C' : '—'}</div>
          <div class="lbl">水温</div>
        </div>
      </div>

      <div class="chart-container">
        <div class="chart-title">深度剖面（米）</div>
        <div class="chart-canvas-wrap">
          <canvas id="depth-chart"></canvas>
        </div>
      </div>

      ${hasTemp ? `
      <div class="chart-container">
        <div class="chart-title">水温（°C）</div>
        <div class="chart-canvas-wrap">
          <canvas id="temp-chart"></canvas>
        </div>
      </div>` : ''}
    </div>`;

  // 深度图
  const depthCtx = $('depth-chart').getContext('2d');
  State.chartInstances.depth = new Chart(depthCtx, {
    type: 'line',
    data: {
      labels: times,
      datasets: [{
        label: '深度(m)',
        data: depths,
        borderColor: '#00c8e8',
        backgroundColor: 'rgba(0,200,232,0.15)',
        fill: true,
        tension: 0.3,
        pointRadius: 0,
        borderWidth: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: { display: true, text: '时间 (分钟)', color: '#6a92ae' },
          ticks: { color: '#6a92ae', maxTicksLimit: 8 },
          grid: { color: 'rgba(255,255,255,0.05)' },
        },
        y: {
          reverse: true,
          title: { display: true, text: '深度 (m)', color: '#6a92ae' },
          ticks: { color: '#6a92ae', callback: v => v + 'm' },
          grid: { color: 'rgba(255,255,255,0.05)' },
        },
      },
      plugins: { legend: { display: false } },
    },
  });

  // 温度图
  if (hasTemp) {
    const tempCtx = $('temp-chart').getContext('2d');
    State.chartInstances.temp = new Chart(tempCtx, {
      type: 'line',
      data: {
        labels: times,
        datasets: [{
          label: '水温(°C)',
          data: temps,
          borderColor: '#ff6b6b',
          backgroundColor: 'rgba(255,107,107,0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { ticks: { color: '#6a92ae', maxTicksLimit: 8 }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#6a92ae', callback: v => v + '°' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        },
        plugins: { legend: { display: false } },
      },
    });
  }
}

// ═══════════════════════════════════════════
//  设置页
// ═══════════════════════════════════════════
async function renderSettings(container) {
  const s = await DB.getSettings();
  State.settings = s;
  const templates = await DB.getAllTemplates();
  State.templates = templates;
  const count = (await DB.getAllDives()).length;

  container.innerHTML = `
    <div class="settings-page">

      <div class="section-card">
        <div class="section-title"><span class="section-icon">📖</span>潜水手册</div>
        <div style="padding:16px">
          <button class="btn btn-secondary" id="btn-open-guide">✋ 手势 · 🤝 潜伴检查 · 🐠 生物图鉴</button>
        </div>
      </div>

      <div class="section-card">
        <div class="section-title"><span class="section-icon">👤</span>潜水员信息</div>
        <div class="form-row">
          <span class="form-label">姓名</span>
          <div class="form-value">
            <input class="form-input" id="s-name" type="text" placeholder="你的名字"
              value="${s.diverName || ''}" />
          </div>
        </div>
        <div class="form-row">
          <span class="form-label">证书等级</span>
          <div class="form-value">
            <select class="form-input" id="s-cert">
              <option value="" ${!s.certLevel?'selected':''}>— 选择 —</option>
              <option value="OW" ${s.certLevel==='OW'?'selected':''}>开放水域 OW</option>
              <option value="AOW" ${s.certLevel==='AOW'?'selected':''}>进阶开放水域 AOW</option>
              <option value="Rescue" ${s.certLevel==='Rescue'?'selected':''}>救援潜水员</option>
              <option value="DM" ${s.certLevel==='DM'?'selected':''}>潜水长 DM</option>
              <option value="AI" ${s.certLevel==='AI'?'selected':''}>助理教练 AI</option>
              <option value="Instructor" ${s.certLevel==='Instructor'?'selected':''}>教练</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <span class="form-label">证书机构</span>
          <div class="form-value">
            <select class="form-input" id="s-agency">
              <option value="" ${!s.certAgency?'selected':''}>— 选择 —</option>
              <option value="PADI" ${s.certAgency==='PADI'?'selected':''}>PADI</option>
              <option value="SSI" ${s.certAgency==='SSI'?'selected':''}>SSI</option>
              <option value="CMAS" ${s.certAgency==='CMAS'?'selected':''}>CMAS</option>
              <option value="NAUI" ${s.certAgency==='NAUI'?'selected':''}>NAUI</option>
              <option value="BSAC" ${s.certAgency==='BSAC'?'selected':''}>BSAC</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <span class="form-label">证书编号</span>
          <div class="form-value">
            <input class="form-input" id="s-certno" type="text" placeholder="证书号"
              value="${s.certNumber || ''}" />
          </div>
        </div>
        <div style="padding:16px">
          <button class="btn btn-primary" id="btn-save-settings">保存个人信息</button>
        </div>
      </div>

      <div class="section-card">
        <div class="section-title"><span class="section-icon">📦</span>装备模板（${templates.length}个）</div>
        <div class="template-list" id="tpl-list">
          ${templates.length === 0 ? '<p class="text-muted p-16" style="font-size:14px">在编辑记录时点击"保存为装备模板"</p>' :
            templates.map(t => `
              <div class="template-card" data-id="${t.id}">
                <div>
                  <div class="template-name">${t.name}</div>
                  <div class="template-detail">${t.tank?.volume || '?'}L · ${t.tank?.gasMix === 'air' ? '空气' : 'Nitrox ' + (t.tank?.o2Percent || '?') + '%'} · ${t.tank?.pressureBegin || '?'}bar</div>
                </div>
                <button class="template-del" data-del="${t.id}">✕</button>
              </div>`).join('')}
        </div>
      </div>

      <div class="section-card">
        <div class="section-title"><span class="section-icon">📊</span>数据统计</div>
        <div class="form-row"><span class="form-label">总潜水次数</span><span class="form-value">${count} 次</span></div>
        <div style="padding:16px;display:flex;flex-direction:column;gap:10px">
          <button class="btn btn-secondary" id="btn-export-all">📤 导出全部记录 (UDDF 格式)</button>
          <div style="display:flex;gap:10px">
            <button class="btn btn-primary" id="btn-backup-json" style="flex:1">💾 备份数据 (JSON)</button>
            <button class="btn btn-ghost" id="btn-restore-json" style="flex:1">📂 恢复数据</button>
            <input type="file" id="restore-input" accept=".json" style="display:none" />
          </div>
        </div>
      </div>

      <div class="section-card">
        <div class="section-title"><span class="section-icon">ℹ️</span>关于</div>
        <div class="form-row"><span class="form-label">版本</span><span class="form-value text-muted">1.5.0 (支持 UDDF 导入与合并)</span></div>
        <div class="form-row"><span class="form-label">数据存储</span><span class="form-value text-muted">本地 IndexedDB</span></div>
        <div class="form-row"><span class="form-label">支持格式</span><span class="form-value text-muted">导入 FIT · 导出 UDDF</span></div>
      </div>

    </div>`;

  bindGuideEntry();

  $('btn-save-settings').addEventListener('click', async () => {
    await Promise.all([
      DB.setSetting('diverName', $('s-name').value),
      DB.setSetting('certLevel', $('s-cert').value),
      DB.setSetting('certAgency', $('s-agency').value),
      DB.setSetting('certNumber', $('s-certno').value),
    ]);
    showToast('✅ 个人信息已保存');
  });

  $('btn-export-all').addEventListener('click', async () => {
    try {
      showToast('📤 正在生成数据...');
      const dives = await DB.getAllDives();
      const s = await DB.getSettings();
      const xml = UDDFExporter.exportAll(dives, buildDiverInfo(s));
      const dt  = new Date().toISOString().slice(0, 10);
      UDDFExporter.downloadFile(xml, `dive_log_all_${dt}.uddf`);
    } catch (err) {
      alert('导出失败: ' + err.message + '\n' + err.stack);
    }
  });

  // 备份 JSON
  $('btn-backup-json').addEventListener('click', async () => {
    const dives = await DB.getAllDives();
    const jsonStr = JSON.stringify(dives, null, 2);
    const dt = new Date().toISOString().slice(0, 10);
    const filename = `divelog_backup_${dt}.json`;
    const blob = new Blob([jsonStr], { type: 'application/json' });

    if (window.showSaveFilePicker) {
      try {
        const opts = {
          suggestedName: filename,
          types: [{ description: 'JSON File', accept: { 'application/json': ['.json'] } }]
        };
        const lastHandle = await DB.getSetting('lastExportHandle');
        if (lastHandle) opts.startIn = lastHandle;
        const fileHandle = await window.showSaveFilePicker(opts);
        await DB.setSetting('lastExportHandle', fileHandle);
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
        showToast('💾 备份已下载');
        return;
      } catch (err) {
        if (err.name !== 'AbortError') console.error(err);
        else return;
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('💾 备份已下载');
  });

  // 恢复 JSON
  $('btn-restore-json').addEventListener('click', async () => {
    if (window.showOpenFilePicker) {
      try {
        const opts = {
          types: [{ description: 'JSON files', accept: { 'application/json': ['.json'] } }]
        };
        const lastHandle = await DB.getSetting('lastExportHandle');
        if (lastHandle) opts.startIn = lastHandle;
        const [fileHandle] = await window.showOpenFilePicker(opts);
        await DB.setSetting('lastExportHandle', fileHandle);
        const file = await fileHandle.getFile();
        await handleJsonRestore(file);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          $('restore-input').click();
        }
      }
    } else {
      $('restore-input').click();
    }
  });

  $('restore-input').addEventListener('change', async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) await handleJsonRestore(file);
  });

  async function handleJsonRestore(file) {
    const ok = await showModal('恢复数据将导入备份文件中的记录，是否继续？');
    if (!ok) return;

    try {
      const text = await file.text();
      const dives = JSON.parse(text);
      if (!Array.isArray(dives)) throw new Error('格式不正确');
      let count = 0;
      for (const d of dives) {
        if (d.id && d.startTime) {
          await DB.saveDive(d);
          count++;
        }
      }
      showToast(`✅ 成功恢复 ${count} 条记录`);
      renderSettings($('page-container'));
    } catch (err) {
      showToast('❌ 恢复失败：' + err.message);
    }
  }

  // 删除模板
  $('tpl-list').addEventListener('click', async e => {
    const delBtn = e.target.closest('[data-del]');
    if (!delBtn) return;
    const ok = await showModal('删除此装备模板？');
    if (!ok) return;
    await DB.deleteTemplate(delBtn.dataset.del);
    showToast('已删除');
    renderSettings($('page-container'));
  });
}

// ═══════════════════════════════════════════
//  导出 Sheet
// ═══════════════════════════════════════════
async function showExportSheet(diveId) {
  // 先保存当前表单
  if (State.currentDive) {
    const updated = collectFormData(State.currentDive);
    await DB.saveDive(updated);
    State.currentDive = updated;
  }

  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop open';
  const sheet = document.createElement('div');
  sheet.className = 'export-sheet open';
  sheet.innerHTML = `
    <div class="sheet-handle"></div>
    <div class="sheet-title">选择导出方式</div>
    <button class="sheet-item" id="exp-single-fit">
      <span class="sheet-icon">⌚</span>
      <div><div class="sheet-label">导出本次记录 (FIT)</div><div class="sheet-sub">导入手机端 DivingLog 原生格式</div></div>
    </button>
    <button class="sheet-item" id="exp-single">
      <span class="sheet-icon">📄</span>
      <div><div class="sheet-label">导出本次记录 (UDDF)</div><div class="sheet-sub">导入电脑端 DivingLog</div></div>
    </button>
    <button class="sheet-item" id="exp-all">
      <span class="sheet-icon">📚</span>
      <div><div class="sheet-label">导出全部记录 (UDDF)</div><div class="sheet-sub">批量导入电脑端</div></div>
    </button>`;

  document.body.append(backdrop, sheet);

  const close = () => {
    sheet.classList.remove('open');
    backdrop.classList.remove('open');
    setTimeout(() => { sheet.remove(); backdrop.remove(); }, 350);
  };

  backdrop.addEventListener('click', close);

  $('exp-single-fit').addEventListener('click', async () => {
    close();
    const dive = await DB.getDive(diveId);
    const dt  = fmtDate(dive.startTime).replace(/-/g, '');
    const site = (dive.site?.name || 'dive').slice(0, 20).replace(/\s+/g, '_');
    FITExporter.export(dive, `dive_${dt}_${site}.fit`);
    showToast('📤 正在导出 FIT...');
  });

  $('exp-single').addEventListener('click', async () => {
    close();
    const dive = await DB.getDive(diveId);
    const settings = await DB.getSettings();
    const xml = UDDFExporter.exportSingle(dive, buildDiverInfo(settings));
    const dt  = fmtDate(dive.startTime).replace(/-/g, '');
    const site = (dive.site?.name || 'dive').slice(0, 20).replace(/\s+/g, '_');
    UDDFExporter.downloadFile(xml, `dive_${dt}_${site}.uddf`);
    showToast('📤 正在导出...');
  });

  $('exp-all').addEventListener('click', async () => {
    close();
    const dives = await DB.getAllDives();
    const settings = await DB.getSettings();
    const xml = UDDFExporter.exportAll(dives, buildDiverInfo(settings));
    const dt = new Date().toISOString().slice(0, 10);
    UDDFExporter.downloadFile(xml, `dive_log_all_${dt}.uddf`);
    showToast('📤 正在导出...');
  });
}

function buildDiverInfo(s) {
  return {
    firstname: (s.diverName || '').split(' ')[0] || '',
    lastname:  (s.diverName || '').split(' ').slice(1).join(' ') || '',
    certLevel: s.certLevel || '',
    certAgency: s.certAgency || '',
    certNumber: s.certNumber || '',
  };
}

// ═══════════════════════════════════════════
//  初始化
// ═══════════════════════════════════════════
function createBlankDive() {
  return {
    id: generateUUID(),
    startTime: new Date().toISOString(),
    duration: 0,
    maxDepth: 0,
    avgDepth: 0,
    waterTemp: null,
    profile: [],
    tank: { volume: 12, gasMix: 'air', o2Percent: 21, pressureBegin: null, pressureEnd: null },
    site: { name: '', country: '中国', waterType: 'salt' },
    environment: { visibility: null, current: '', surfaceTemp: null },
    equipment: { suit: '', weight: null, bcd: '', regulator: '' },
    buddy: '',
    diveTypes: ['休闲潜水'],
    rating: 0,
    notes: '',
  };
}

function applySelectedTemplate(dive) {
  const select = $('import-tpl-select');
  if (!select || !select.value) return;
  const tplId = select.value;
  const tpl = State.templates.find(t => t.id === tplId);
  if (!tpl) return;
  
  if (tpl.tank) {
    dive.tank = { ...dive.tank, ...tpl.tank };
  }
  if (tpl.equipment) {
    dive.equipment = { ...dive.equipment, ...tpl.equipment };
  }
  if (tpl.environment) {
    dive.environment = { ...dive.environment, ...tpl.environment };
  }
}

// ═══════════════════════════════════════════
//  批量导入与后台补全
// ═══════════════════════════════════════════
async function processBatchFiles(files) {
  if (files.length === 0) return;
  
  const progObj = $('global-progress');
  const progFill = $('global-progress-fill');
  const progText = $('global-progress-text');
  
  progObj.classList.remove('hidden');
  progText.textContent = `极速解析中...`;
  progFill.style.width = '0%';

  const existingDives = await DB.getAllDives();
  const existingTimes = new Set(existingDives.map(d => d.startTime));
  
  let newCount = 0;
  let skipped = 0;

  for (let i = 0; i < files.length; i++) {
    try {
      const fitData = await FitParserWrapper.parse(files[i]);
      
      const dive = createBlankDive();
      Object.assign(dive, fitData);
      applySelectedTemplate(dive);
      
      if (existingTimes.has(dive.startTime)) {
        skipped++;
        continue;
      }
      
      const dDate = new Date(dive.startTime);
      const yyyy = dDate.getFullYear();
      const mm = String(dDate.getMonth()+1).padStart(2, '0');
      const dd = String(dDate.getDate()).padStart(2, '0');
      const hh = String(dDate.getHours()).padStart(2, '0');
      const min = String(dDate.getMinutes()).padStart(2, '0');
      const timeStr = `${yyyy}${mm}${dd}_${hh}${min}`;
      
      // 先用本地 SSI 潜点库即时匹配（离线、快），国家/地区交给后台补全
      let gps = dive.startLat && dive.startLng
        ? { lat: dive.startLat, lng: dive.startLng }
        : (typeof DiveSiteFinder !== 'undefined' ? DiveSiteFinder.resolveStartGps(dive.profile) : null);
      if (!gps) {
        const p = dive.profile && dive.profile.find(x => x.lat !== undefined);
        if (p) gps = { lat: p.lat, lng: p.lng };
      }

      let siteName = '';
      let siteCountry = '中国';
      if (gps && typeof DiveSiteFinder !== 'undefined') {
        const m = DiveSiteFinder.matchDiveSite(gps.lat, gps.lng);
        if (m && m.best && m.best.confidence !== 'none') {
          siteName = m.best.site.name;
          if (m.best.site.countryZh) siteCountry = m.best.site.countryZh;
        }
      }

      // 临时命名，并设置后台任务标志位
      dive.site = {
        name: gps ? (siteName || '正在获取位置...') : timeStr,
        country: siteCountry,
        waterType: 'salt'
      };
      
      if (gps) {
        dive._geocoded = false; // 标记需要后台获取地理位置
      }
      
      await DB.saveDive(dive);
      existingTimes.add(dive.startTime);
      newCount++;
    } catch(err) {
      console.error('Failed to parse file:', files[i].name, err);
    }
    
    progFill.style.width = Math.round(((i + 1) / files.length) * 100) + '%';
  }
  
  progText.textContent = `解析完成：新增 ${newCount} 条，跳过 ${skipped} 条`;
  setTimeout(() => progObj.classList.add('hidden'), 2000);
  
  // 刷新主页
  navigate('home');
  // 启动后台队列
  startBackgroundGeocoding();
}

async function startBackgroundGeocoding() {
  if (State.bgTaskRunning) return; // 已经在跑了
  State.bgTaskRunning = true;
  
  try {
    const progObj = $('global-progress');
    const progFill = $('global-progress-fill');
    const progText = $('global-progress-text');
    
    while (true) {
      const dives = await DB.getAllDives();
      const pending = dives.filter(d => d._geocoded === false);
      
      if (pending.length === 0) {
        break; // 队列处理完毕
      }
      
      progObj.classList.remove('hidden');
      const total = pending.length;
      progText.textContent = `后台获取地理位置: 还剩 ${total} 条...`;
      progFill.style.width = '100%';
      
      const dive = pending[0]; // 拿第一条出来处理
      
      // 优先用降噪后的起点 GPS（首批聚集点中位数），再回退 session/首个有效点
      let gps = (typeof DiveSiteFinder !== 'undefined')
        ? DiveSiteFinder.resolveStartGps(dive.profile)
        : null;
      if (!gps && dive.startLat) gps = { lat: dive.startLat, lng: dive.startLng };
      if (!gps) {
        const p = dive.profile && dive.profile.find(x => x.lat !== undefined);
        if (p) gps = { lat: p.lat, lng: p.lng };
      }
      const lat = gps && gps.lat;
      const lng = gps && gps.lng;
      
      let standardName = dive.site.name; // fallback
      
      if (lat && lng) {
        let countryStr = '中国';
        let displayRegion = '';
        let siteName = '';
        
        // 1. 获取省市（走限流+缓存队列，避免触发 Nominatim 反爬）
        try {
          const geo = (typeof DiveSiteFinder !== 'undefined' && DiveSiteFinder.osm)
            ? await DiveSiteFinder.osm.nominatimReverse(lat, lng)
            : null;
          if (geo) {
            countryStr = geo.country || '中国';
            displayRegion = geo.region || '';
          }
        } catch (e) { console.error('Nominatim failed', e); }
        
        // 2. 获取具体潜点 (本地 SSI 潜点库，离线)
        const m = (typeof DiveSiteFinder !== 'undefined')
          ? DiveSiteFinder.matchDiveSite(lat, lng, { maxKm: 5 })
          : null;
        if (m && m.best && m.best.confidence !== 'none') siteName = m.best.site.name;
        // 3. 组合命名
        const dDate = new Date(dive.startTime);
        const yyyy = dDate.getFullYear();
        const mm = String(dDate.getMonth()+1).padStart(2, '0');
        const dd = String(dDate.getDate()).padStart(2, '0');
        const hh = String(dDate.getHours()).padStart(2, '0');
        const min = String(dDate.getMinutes()).padStart(2, '0');
        const timeStr = `${yyyy}${mm}${dd}_${hh}${min}`;
        
        const parts = [];
        if (countryStr) parts.push(countryStr);
        if (displayRegion && displayRegion !== siteName && displayRegion !== countryStr) parts.push(displayRegion);
        if (siteName) parts.push(siteName);
        parts.push(timeStr);
        
        dive.site.name = parts.join('-');
        dive.site.country = countryStr;
      } else {
        dive.site.name = '无GPS数据';
      }
      
      dive._geocoded = true;
      await DB.saveDive(dive);
      
      // 如果当前正停留在主页列表或地图，触发轻量刷新
      if (document.getElementById('home-list-container')) {
        renderHome($('page-content'));
      }
    }
    
    progObj.classList.add('hidden');
  } catch (err) {
    console.error('Background Geocoding Error:', err);
  } finally {
    State.bgTaskRunning = false;
  }
}

// ═══════════════════════════════════════════
//  UDDF 导入与智能合并
// ═══════════════════════════════════════════
async function processUddfFiles(files) {
  if (!files || files.length === 0) return;
  
  const progObj = $('global-progress');
  const progFill = $('global-progress-fill');
  const progText = $('global-progress-text');
  
  progObj.classList.remove('hidden');
  progText.textContent = `解析 UDDF...`;
  progFill.style.width = '0%';

  const existingDives = await DB.getAllDives();
  const existingMap = new Map();
  existingDives.forEach(d => existingMap.set(d.startTime, d));
  
  let newCount = 0;
  let updatedCount = 0;
  let skipped = 0;

  for (let i = 0; i < files.length; i++) {
    try {
      const uddfDives = await UDDFParser.parse(files[i]);
      
      for (const dive of uddfDives) {
        // 若潜点名称为空或为默认占位名称，尝试根据 GPS 自动匹配最近潜点
        if (!dive.site?.name || dive.site.name === '未知潜点' || dive.site.name === '导入的UDDF记录' || dive.site.name === '未设置潜点') {
          const gps = (dive.startLat != null && dive.startLng != null)
            ? { lat: dive.startLat, lng: dive.startLng }
            : (dive.profile && dive.profile.find(p => p.lat !== undefined));
          if (gps) {
            const nearest = findNearestDiveSite(gps.lat, gps.lng, 5);
            if (nearest) {
              dive.site = dive.site || {};
              dive.site.name = nearest.name;
              if (!dive.site.country && (nearest.countryZh || nearest.country)) {
                dive.site.country = nearest.countryZh || nearest.country;
              }
            }
          }
        }

        const existing = existingMap.get(dive.startTime);
        
        if (existing) {
          // 智能覆盖策略
          const importedTime = dive.updatedAt || 0;
          const localTime = existing.updatedAt || 0;
          
          if (importedTime > localTime) {
            // 导入版本更新，覆盖本地
            dive.id = existing.id; // 保持原有 ID
            await DB.saveDive(dive);
            updatedCount++;
          } else {
            // 本地版本较新，或无更新时间（防覆盖），跳过
            skipped++;
          }
        } else {
          // 完全新记录
          dive.id = generateUUID();
          await DB.saveDive(dive);
          newCount++;
        }
      }
    } catch(err) {
      console.error('Failed to parse UDDF file:', files[i].name, err);
      showToast('❌ UDDF 解析失败');
    }
    progFill.style.width = Math.round(((i + 1) / files.length) * 100) + '%';
  }
  
  progText.textContent = `导入完成：新增 ${newCount}，更新 ${updatedCount}，跳过 ${skipped}`;
  setTimeout(() => progObj.classList.add('hidden'), 3000);
  
  navigate('home');
}

function init() {
  // 注册 Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js?v=9', { updateViaCache: 'none' }).catch(() => {});

    // 新版 SW 接管后自动刷新，确保一次刷新即可看到最新内容
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  }

  // 全局事件
  $('btn-back').addEventListener('click', () => navigate('home'));
  $('btn-settings').addEventListener('click', () => navigate('settings'));
  $('fab').addEventListener('click', () => navigate('import'));
  $('file-input').addEventListener('change', handleFileSelect);

  // 渲染首页
  navigate('home');

  // 检查是否有分享进来的文件
  setTimeout(async () => {
    try {
      if (DB.getSharedFile) {
        const sharedFile = await DB.getSharedFile();
        if (sharedFile) {
          await DB.clearSharedFile();
          navigate('import');
          await processFitFile(sharedFile);
        }
      }
    } catch (e) {
      console.error('Check shared file error:', e);
    }
  }, 500);

  // 启动后台重新计算深度数据迁移 (无缝修复已有数据的最大深度)
  setTimeout(async () => {
    try {
      const allDives = await DB.getAllDives();
      let updated = false;
      for (const dive of allDives) {
        if (dive.profile && dive.profile.length > 0) {
          const depthsArr = dive.profile.map(p => p.depth).filter(d => d !== undefined);
          if (depthsArr.length > 0) {
            const computedMax = Math.max(...depthsArr);
            const computedAvg = depthsArr.reduce((s, v) => s + v, 0) / depthsArr.length;
            const newMax = parseFloat(computedMax.toFixed(1));
            const newAvg = parseFloat(computedAvg.toFixed(1));
            
            const profileDuration = dive.profile.length ? dive.profile[dive.profile.length - 1].time : 0;
            const newDuration = profileDuration > 0 ? Math.round(profileDuration) : dive.duration;
            
            // 如果原值不准则更新
            if (dive.maxDepth !== newMax || dive.avgDepth !== newAvg || dive.duration !== newDuration) {
              dive.maxDepth = newMax;
              dive.avgDepth = newAvg;
              dive.duration = newDuration;
              await DB.saveDive(dive);
              updated = true;
            }
          }
        }
      }
      if (updated && document.getElementById('home-list-container')) {
        renderHome($('page-content'));
      }
    } catch(e) { console.error('Migration error:', e); }
  }, 2000);
}

document.addEventListener('DOMContentLoaded', init);
