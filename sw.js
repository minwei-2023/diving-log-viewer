const CACHE_NAME = 'dive-log-v6';
const ASSETS = [
  '/',
  '/index.html',
  '/css/app.css',
  '/js/db.js',
  '/js/fit-parser.js',
  '/js/fit-exporter.js',
  '/js/uddf-exporter.js',
  '/js/app.js',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

// Network-first 策略：优先从网络获取，失败时才用缓存（离线模式）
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

  // 跳过非 GET 请求和跨域请求
  if (event.request.method !== 'GET' || !url.origin.includes(self.location.origin)) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // 网络成功：更新缓存并返回
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, clone);
        });
        return response;
      })
      .catch(() => {
        // 网络失败（离线）：从缓存读取
        return caches.match(event.request);
      })
  );
});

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
