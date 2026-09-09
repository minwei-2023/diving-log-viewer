const CACHE_NAME = 'dive-log-v15';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/app.css',
  './js/db.js',
  './js/dive_sites_en.js',
  './js/dive-site-finder.js',
  './js/fit-parser.js',
  './js/uddf-parser.js',
  './js/fit-exporter.js',
  './js/uddf-exporter.js',
  './js/guide-data.js',
  './js/guide.js',
  './js/app.js',
  './vendor/leaflet/leaflet.css',
  './vendor/leaflet/leaflet.js',
  './vendor/leaflet/images/layers.png',
  './vendor/leaflet/images/layers-2x.png',
  './vendor/leaflet/images/marker-icon.png',
  './vendor/leaflet/images/marker-icon-2x.png',
  './vendor/leaflet/images/marker-shadow.png',
  './vendor/chart.js/chart.umd.min.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(
        PRECACHE_ASSETS.map(async url => {
          try {
            const resp = await fetch(url);
            if (resp.ok) await cache.put(url, resp);
          } catch (err) {
            console.warn('SW precache skip:', url, err.message);
          }
        })
      );
      self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

// 静态资源文件扩展名 (对这些资源可以忽略查询参数进行缓存匹配)
function isStaticAsset(url) {
  return /\.(js|css|png|jpe?g|gif|svg|webp|woff2?|ttf|ico|map|json|html?)$/i.test(url.pathname);
}

// 允许缓存：普通成功响应，或跨域不透明响应(如地图瓦片、无 CORS 的图片)
function isCacheable(resp) {
  return resp && (resp.ok || resp.type === 'opaque');
}

// 缓存策略：缓存优先 + 后台网络刷新 (stale-while-revalidate)
// 保证本地服务关闭 / 离线时，刷新页面依然立即从缓存加载
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // 处理 Web Share Target
  if (event.request.method === 'POST' && url.pathname === '/share-target') {
    event.respondWith((async () => {
      try {
        const formData = await event.request.formData();
        const file = formData.get('fitFile');
        if (file) {
          await saveSharedFile(file);
        }
      } catch (err) {
        console.error('Share Target Error:', err);
      }
      return Response.redirect('/?shared=1', 303);
    })());
    return;
  }

  if (event.request.method !== 'GET') return;

  // 导航请求(HTML 页面)：缓存优先，网络兜底
  if (event.request.mode === 'navigate') {
    event.respondWith(navigationHandler(event.request));
    return;
  }

  event.respondWith(staticHandler(event.request, url));
});

async function navigationHandler(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) {
    fetch(request).then(resp => {
      if (isCacheable(resp)) {
        const c = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, c));
      }
    }).catch(() => {});
    return cached;
  }

  try {
    const resp = await fetch(request);
    const c = resp.clone();
    if (isCacheable(resp)) {
      caches.open(CACHE_NAME).then(cache => cache.put(request, c));
    }
    return resp;
  } catch (err) {
    const fallback = await caches.match('./', { ignoreSearch: true }) || 
                     await caches.match('./index.html', { ignoreSearch: true });
    return fallback || Response.error();
  }
}

async function staticHandler(request, url) {
  const cached = isStaticAsset(url)
    ? await caches.match(request, { ignoreSearch: true })
    : await caches.match(request);

  if (cached) {
    fetch(request).then(resp => {
      if (isCacheable(resp)) {
        const c = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, c));
      }
    }).catch(() => {});
    return cached;
  }

  try {
    const resp = await fetch(request);
    const c = resp.clone();
    if (isCacheable(resp)) {
      caches.open(CACHE_NAME).then(cache => cache.put(request, c));
    }
    return resp;
  } catch (err) {
    return Response.error();
  }
}

// 将收到的文件存入 IndexedDB
function saveSharedFile(file) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('DiveLogDB', 2);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('sharedFiles')) {
        db.createObjectStore('sharedFiles');
      }
    };
    req.onsuccess = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('sharedFiles')) return resolve();
      const tx = db.transaction('sharedFiles', 'readwrite');
      tx.objectStore('sharedFiles').put(file, 'latestFit');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject();
    };
    req.onerror = () => reject();
  });
}
