/**
 * dive-site-finder.js — SSI 潜点就近匹配 + OSM 服务（可复用模块）
 *
 * 设计要点（针对"多个潜点离得很近"的情况）：
 *  1. 空间网格索引：O(1) 定位候选点，避免每次全表扫描 1581 个潜点。
 *  2. 距离：大圆 (haversine)，误差 < 0.1%；
 *     先用等距近似 (equirectangular) 做廉价预筛，再对候选精确计算。
 *  3. 置信度：综合"绝对距离"和"与第二近点的间距"（GPS 误差圆内外）。
 *     - 若最近两个潜点间距 < GPS 误差半径 → 标记 ambiguous，排名并列给出备选，
 *       并用 SSI 的 loggedDives 热度做平手仲裁。
 *  4. 起点 GPS 降噪：取首批聚集点（船停在潜点）的中位数，而非单个点，
 *     减少手表 GPS 抖动造成的误匹配。
 *
 * 兼容浏览器 (window.DiveSiteFinder) 与 Node (module.exports)。
 * DIVE_SITES_DB 来自 js/dive_sites_en.js（SSI 1581 站点），脚本需先加载。
 */

(function () {
  'use strict';

  // ═══════════════════════════════════════════════
  // 常量（可调）
  // ═══════════════════════════════════════════════
  const GPS_ERROR_KM    = 0.15;   // 表端 GPS 水平误差半径（约 150m）
  const TIE_KM          = 0.03;   // 两个潜点间距 < 30m 视为重合，用热度仲裁
  const HIGH_KM         = 0.5;    // 高置信：距潜点 ≤ 500m（船在潜点附近）
  const MEDIUM_KM       = 2.0;    // 中置信：同片区域
  const LOW_KM          = 5.0;    // 低置信 / 默认搜索半径
  const CELL_DEG        = 0.1;    // 网格边长（度），约 11km
  const EARTH_R         = 6371;   // km

  const sites = () =>
    (typeof DIVE_SITES_DB !== 'undefined' ? DIVE_SITES_DB : null);

  let _grid = null;               // Map<cellKey, site[]>

  // ── 角度/距离工具 ──
  const toRad = d => d * Math.PI / 180;
  const toDeg = r => r * 180 / Math.PI;

  function haversineKm(lat1, lng1, lat2, lng2) {
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return EARTH_R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /** 目标点相对查询点的初始方位角（度 0-360，0=正北） */
  function bearingDeg(lat1, lng1, lat2, lng2) {
    const p1 = toRad(lat1), p2 = toRad(lat2);
    const dLng = toRad(lng2 - lng1);
    const y = Math.sin(dLng) * Math.cos(p2);
    const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dLng);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  }

  function medianOf(latArr, lngArr) {
    latArr.sort((a, b) => a - b);
    lngArr.sort((a, b) => a - b);
    const mid = Math.floor(latArr.length / 2);
    const pick = a => a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
    return { lat: pick(latArr), lng: pick(lngArr) };
  }

  // ═══════════════════════════════════════════════
  // 空间网格索引
  // ═══════════════════════════════════════════════
  function cellKey(lat, lng) {
    return Math.round(lat / CELL_DEG) + ',' + Math.round(lng / CELL_DEG);
  }

  function buildIndex() {
    _grid = new Map();
    const db = sites();
    if (!db) return 0;
    for (const s of db) {
      if (s == null || !isFinite(s.lat) || !isFinite(s.lng)) continue;
      const k = cellKey(s.lat, s.lng);
      const arr = _grid.get(k);
      if (arr) arr.push(s); else _grid.set(k, [s]);
    }
    return _grid.size;
  }

  /**
   * 收集距 (lat,lng) ≤ maxKm 的候选潜点。
   * 按纬度调整邻域大小，保证任意方向上都能覆盖 maxKm。
   */
  function collectCandidates(lat, lng, maxKm) {
    if (!_grid) buildIndex();
    if (!_grid) return [];

    const latCellKm = 111.32 * CELL_DEG;                 // 约 11.13km
    const lngCellKm = 111.32 * CELL_DEG * Math.cos(toRad(lat));
    const n = Math.max(1, Math.ceil(maxKm / Math.min(latCellKm, lngCellKm)));
    const ci = Math.round(lat / CELL_DEG);
    const cj = Math.round(lng / CELL_DEG);

    const out = [];
    for (let di = -n; di <= n; di++) {
      for (let dj = -n; dj <= n; dj++) {
        const arr = _grid.get((ci + di) + ',' + (cj + dj));
        if (!arr) continue;
        for (const s of arr) out.push(s);
      }
    }

    // 等距近似预筛（廉价，无三角函数）
    const midLat = toRad(lat);
    const cosMid = Math.cos(midLat);
    const scale = 111.32;
    const max2 = maxKm * maxKm;
    const filtered = [];
    for (const s of out) {
      const dy = (s.lat - lat) * scale;
      const dx = (s.lng - lng) * scale * cosMid;
      if (dx * dx + dy * dy <= max2) filtered.push(s);
    }
    return filtered;
  }

  // ═══════════════════════════════════════════════
  // 匹配算法
  // ═══════════════════════════════════════════════
  /**
   * @param {number} lat  查询纬度（起点 GPS）
   * @param {number} lng  查询经度
   * @param {object} [opts]
   * @param {number} [opts.maxKm=5]           搜索半径
   * @param {number} [opts.alternatives=3]    返回的备选数量
   * @returns {{best: object|null, alternatives: array, query: {lat,lng}, nearCount: number}}
   *  best = { site, distKm, bearing, confidence, ambiguous }
   *  confidence ∈ 'high' | 'medium' | 'low' | 'none'
   */
  function matchDiveSite(lat, lng, opts) {
    opts = opts || {};
    const maxKm = opts.maxKm || LOW_KM;
    const altN = opts.alternatives != null ? opts.alternatives : 3;

    const result = {
      best: null,
      alternatives: [],
      query: { lat: +lat, lng: +lng },
      nearCount: 0,
    };
    if (!isFinite(lat) || !isFinite(lng)) return result;

    const ranked = collectCandidates(lat, lng, maxKm)
      .map(s => ({ site: s, d: haversineKm(lat, lng, s.lat, s.lng) }))
      .sort((a, b) => a.d - b.d || (b.site.loggedDives || 0) - (a.site.loggedDives || 0));

    result.nearCount = ranked.length;
    if (!ranked.length) return result;

    // 平手仲裁：间距 ≤ TIE_KM 时，优先 SSI 热度更高的潜点
    if (ranked.length >= 2 && Math.abs(ranked[1].d - ranked[0].d) <= TIE_KM
        && (ranked[1].site.loggedDives || 0) > (ranked[0].site.loggedDives || 0)) {
      const t = ranked[0]; ranked[0] = ranked[1]; ranked[1] = t;
    }

    const best = ranked[0];
    const second = ranked[1] || null;
    const sep = second ? second.d - best.d : Infinity;

    // 是否无法分辨最近的两个潜点（两者都落在 GPS 误差圆内）
    const ambiguous = !!second && best.d < MEDIUM_KM && sep < GPS_ERROR_KM;

    let confidence;
    if (best.d > maxKm) confidence = 'none';
    else if (best.d <= HIGH_KM) confidence = ambiguous ? 'medium' : 'high';
    else if (best.d <= MEDIUM_KM) confidence = 'medium';
    else confidence = 'low';

    result.best = {
      site: best.site,
      distKm: best.d,
      bearing: Math.round(bearingDeg(lat, lng, best.site.lat, best.site.lng)),
      confidence,
      ambiguous,
      secondKm: second ? second.d : null,
      sepKm: second ? sep : null,
    };

    result.alternatives = ranked.slice(1, 1 + altN).map(r => ({
      site: r.site,
      distKm: r.d,
      bearing: Math.round(bearingDeg(lat, lng, r.site.lat, r.site.lng)),
    }));

    return result;
  }

  /**
   * 起点 GPS 降噪：取"首批聚集点"的中位数。
   * 船停在潜点时连续记录的 GPS 点互相很近；一旦离开该簇（漂移/移动）即停止收集。
   * @param {Array<{lat?:number,lng?:number,time?:number}>} profile
   * @param {object} [opts]
   * @param {number} [opts.clusterM=400]   簇半径（米）
   * @param {number} [opts.maxPoints=6]    最多取几个点
   * @param {number} [opts.lookahead=12]   最多向前看几个有效点
   */
  function resolveStartGps(profile, opts) {
    opts = opts || {};
    const clusterM = opts.clusterM || 400;
    const maxPoints = opts.maxPoints || 6;
    const lookahead = opts.lookahead || 12;

    if (!Array.isArray(profile)) return null;
    const pts = profile.filter(p => p && isFinite(p.lat) && isFinite(p.lng)).slice(0, lookahead);
    if (!pts.length) return null;

    const latArr = [pts[0].lat], lngArr = [pts[0].lng];
    for (let i = 1; i < pts.length && latArr.length < maxPoints; i++) {
      const m = medianOf(latArr, lngArr);
      if (haversineKm(m.lat, m.lng, pts[i].lat, pts[i].lng) * 1000 > clusterM) break;
      latArr.push(pts[i].lat);
      lngArr.push(pts[i].lng);
    }
    const med = medianOf(latArr, lngArr);
    return { lat: med.lat, lng: med.lng, count: latArr.length };
  }

  /**
   * 便捷：给定 FIT 解析结果，直接得到"起点 GPS → 最佳潜点"。
   * @param {object} fitData  FitParserWrapper.parse 的返回值
   * @param {object} [opts]
   */
  function matchFromFit(fitData, opts) {
    if (!fitData) return null;
    const gps = fitData.startLat && fitData.startLng
      ? { lat: fitData.startLat, lng: fitData.startLng }
      : resolveStartGps(fitData.profile);
    if (!gps) return null;
    return { gps, match: matchDiveSite(gps.lat, gps.lng, opts) };
  }

  // ═══════════════════════════════════════════════
  // OSM 服务（Nominatim 反向地理编码 + Overpass 潜点查询）
  // 目标：少请求、不触发反爬（限流队列 + 缓存 + 超时 + 镜像回退）
  // ═══════════════════════════════════════════════
  const store = (function () {
    try { return (typeof localStorage !== 'undefined') ? localStorage : null; }
    catch { return null; }
  })();

  const memCache = new Map();   // 内存缓存（同会话内生效，优先于 localStorage）

  function cacheGet(key) {
    if (memCache.has(key)) return memCache.get(key);
    if (store) {
      try {
        const raw = store.getItem(key);
        if (raw) {
          const v = JSON.parse(raw);
          if (v.t && Date.now() < v.t) { memCache.set(key, v.d); return v.d; }
        }
      } catch { /* ignore */ }
    }
    return undefined;
  }

  function cacheSet(key, data, ttlMs) {
    memCache.set(key, data);
    if (store) {
      try { store.setItem(key, JSON.stringify({ d: data, t: Date.now() + ttlMs })); } catch { /* ignore */ }
    }
  }

  // 串行队列：保证同时最多 1 个请求，且相邻请求间隔 ≥ minGapMs（防 429/封禁）
  let _queueTail = Promise.resolve();
  let _lastReqAt = 0;

  function enqueue(minGapMs, fn) {
    const run = _queueTail.then(async () => {
      const wait = Math.max(0, minGapMs - (Date.now() - _lastReqAt));
      if (wait > 0) await new Promise(r => setTimeout(r, wait));
      return await fn();
    });
    _queueTail = run.catch(() => {});
    return run;
  }

  async function fetchWithTimeout(url, fetchOpts, timeoutMs) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    _lastReqAt = Date.now();   // 以实际发请求时刻为准计间隔（含退避重试内的请求）
    try {
      const res = await fetch(url, Object.assign({ signal: ctrl.signal }, fetchOpts));
      return res;
    } finally {
      clearTimeout(timer);
    }
  }

  // 429/5xx/网络错误 → 指数退避重试
  async function withRetry(fn, retries, baseMs) {
    let lastErr;
    for (let i = 0; i <= retries; i++) {
      try { return await fn(); }
      catch (e) {
        lastErr = e;
        const status = e && e.status;
        if (status && status < 500 && status !== 429) throw e; // 4xx 非限流不重试
        if (i < retries) await new Promise(r => setTimeout(r, baseMs * (2 ** i)));
      }
    }
    throw lastErr;
  }

  const OSM = {
    UA: 'Diving-Log-Viewer/1.0 (local PWA; contact: user)',
    nominatimUrl: 'https://nominatim.openstreetmap.org/reverse',
    overpassEndpoints: [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter',
      'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    ],
    overpassLatency: {},          // endpoint → 最近一次耗时，用于自适应选最快
    cacheTtl: { nominatim: 30 * 24 * 3600 * 1000, overpass: 30 * 24 * 3600 * 1000 },
  };

  /** Nominatim 反向地理编码 → { country, region, displayName } */
  async function nominatimReverse(lat, lng) {
    const key = 'osm:rev:' + (+lat).toFixed(4) + ',' + (+lng).toFixed(4);
    const cached = cacheGet(key);
    if (cached !== undefined) return cached;

    const url = OSM.nominatimUrl + '?format=jsonv2&lat=' + lat + '&lon=' + lng +
                '&zoom=18&addressdetails=1&accept-language=zh-CN,zh;q=0.9,en;q=0.8';

    const data = await enqueue(1050, () =>
      withRetry(async () => {
        const res = await fetchWithTimeout(url,
          { headers: { 'User-Agent': OSM.UA, 'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8' } }, 12000);
        if (res.status === 429) { const e = new Error('rate-limited'); e.status = 429; throw e; }
        if (!res.ok) { const e = new Error('HTTP ' + res.status); e.status = res.status; throw e; }
        return await res.json();
      }, 2, 1500));

    const a = (data && data.address) || {};
    const out = {
      country: a.country ? String(a.country).split(';')[0] : '',
      region: a.village || a.town || a.city_district || a.city || a.county || a.province || '',
      displayName: (data && data.display_name) || '',
    };
    cacheSet(key, out, OSM.cacheTtl.nominatim);
    return out;
  }

  /**
   * Overpass 查询附近潜点（OSM 上无统一潜点标签，查询多组常见标签）。
   * @param {number} lat @param {number} lng
   * @param {number} [radiusM=3000]
   * @returns {Promise<Array<{name,lat,lng,distKm,tags}>>}
   */
  async function overpassNearby(lat, lng, radiusM) {
    radiusM = radiusM || 3000;
    const key = 'osm:op:' + (+lat).toFixed(3) + ',' + (+lng).toFixed(3) + ':' + radiusM;
    const cached = cacheGet(key);
    if (cached !== undefined) return cached;

    const query =
      '[out:json][timeout:15][maxsize:524288];\n' +
      '(\n' +
      '  node["sport"="diving"](around:' + radiusM + ',' + lat + ',' + lng + ');\n' +
      '  way["sport"="diving"](around:' + radiusM + ',' + lat + ',' + lng + ');\n' +
      '  node["leisure"="diving"](around:' + radiusM + ',' + lat + ',' + lng + ');\n' +
      '  way["leisure"="diving"](around:' + radiusM + ',' + lat + ',' + lng + ');\n' +
      '  node["tourism"="dive_site"](around:' + radiusM + ',' + lat + ',' + lng + ');\n' +
      '  way["tourism"="dive_site"](around:' + radiusM + ',' + lat + ',' + lng + ');\n' +
      ');\n' +
      'out center tags;';

    const endpoints = [...OSM.overpassEndpoints]
      .sort((a, b) => (OSM.overpassLatency[a] || 1e9) - (OSM.overpassLatency[b] || 1e9));

    let lastErr = null;
    for (const ep of endpoints) {
      try {
        const t0 = Date.now();
        const data = await enqueue(2000, () =>
          withRetry(async () => {
            const res = await fetchWithTimeout(ep, {
              method: 'POST',
              headers: { 'User-Agent': OSM.UA, 'Content-Type': 'application/x-www-form-urlencoded' },
              body: 'data=' + encodeURIComponent(query),
            }, 20000);
            if (!res.ok) { const e = new Error('HTTP ' + res.status); e.status = res.status; throw e; }
            return await res.json();
          }, 1, 1500));
        OSM.overpassLatency[ep] = Date.now() - t0;

        const hits = (data && data.elements || [])
          .map(el => {
            const plat = el.lat != null ? el.lat : (el.center && el.center.lat);
            const plng = el.lon != null ? el.lon : (el.center && el.center.lon);
            if (plat == null || plng == null) return null;
            return {
              name: (el.tags && el.tags.name) || '',
              lat: plat, lng: plng,
              distKm: haversineKm(lat, lng, plat, plng),
              tags: el.tags || {},
            };
          })
          .filter(Boolean)
          .sort((a, b) => a.distKm - b.distKm);

        cacheSet(key, hits, OSM.cacheTtl.overpass);
        return hits;
      } catch (e) {
        lastErr = e;
      }
    }
    if (lastErr) console.warn('[OSM] all overpass endpoints failed:', lastErr);
    return [];
  }

  // ═══════════════════════════════════════════════
  // 导出
  // ═══════════════════════════════════════════════
  const DiveSiteFinder = {
    constants: { GPS_ERROR_KM, TIE_KM, HIGH_KM, MEDIUM_KM, LOW_KM, CELL_DEG },
    haversineKm,
    bearingDeg,
    buildIndex,
    matchDiveSite,
    resolveStartGps,
    matchFromFit,
    osm: { nominatimReverse, overpassNearby, OSM },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = DiveSiteFinder;
  if (typeof window !== 'undefined') window.DiveSiteFinder = DiveSiteFinder;
})();
