/**
 * db.js — IndexedDB 封装
 * 存储潜水日志和装备模板
 */

const DB_NAME = 'DiveLogDB';
const DB_VER  = 2;

let _db = null;

function openDB() {
  if (_db) return Promise.resolve(_db);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      // 潜水记录
      if (!db.objectStoreNames.contains('dives')) {
        const s = db.createObjectStore('dives', { keyPath: 'id' });
        s.createIndex('startTime', 'startTime');
      }
      // 装备模板
      if (!db.objectStoreNames.contains('templates')) {
        db.createObjectStore('templates', { keyPath: 'id' });
      }
      // 全局设置
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
      // 共享文件
      if (!db.objectStoreNames.contains('sharedFiles')) {
        db.createObjectStore('sharedFiles');
      }
    };
    req.onsuccess = e => { _db = e.target.result; resolve(_db); };
    req.onerror   = e => reject(e.target.error);
  });
}

function tx(storeName, mode = 'readonly') {
  return openDB().then(db => db.transaction(storeName, mode).objectStore(storeName));
}

// ── 潜水记录 CRUD ──

window.DB = {

  async saveDive(dive) {
    if (!dive.id) dive.id = crypto.randomUUID();
    dive.updatedAt = Date.now();
    const store = await tx('dives', 'readwrite');
    return new Promise((res, rej) => {
      const r = store.put(dive);
      r.onsuccess = () => res(dive);
      r.onerror   = e => rej(e.target.error);
    });
  },

  async getDive(id) {
    const store = await tx('dives');
    return new Promise((res, rej) => {
      const r = store.get(id);
      r.onsuccess = () => res(r.result);
      r.onerror   = e => rej(e.target.error);
    });
  },

  async getAllDives() {
    const store = await tx('dives');
    return new Promise((res, rej) => {
      const r = store.getAll();
      r.onsuccess = () => {
        const dives = r.result.sort((a, b) =>
          new Date(b.startTime) - new Date(a.startTime)
        );
        res(dives);
      };
      r.onerror = e => rej(e.target.error);
    });
  },

  async deleteDive(id) {
    const store = await tx('dives', 'readwrite');
    return new Promise((res, rej) => {
      const r = store.delete(id);
      r.onsuccess = () => res();
      r.onerror   = e => rej(e.target.error);
    });
  },

  async getDiveCount() {
    const dives = await this.getAllDives();
    return dives.length;
  },

  // ── 装备模板 ──

  async saveTemplate(tpl) {
    if (!tpl.id) tpl.id = Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
    const store = await tx('templates', 'readwrite');
    return new Promise((res, rej) => {
      const r = store.put(tpl);
      r.onsuccess = () => res(tpl);
      r.onerror   = e => rej(e.target.error);
    });
  },

  async getAllTemplates() {
    const store = await tx('templates');
    return new Promise((res, rej) => {
      const r = store.getAll();
      r.onsuccess = () => res(r.result);
      r.onerror   = e => rej(e.target.error);
    });
  },

  async deleteTemplate(id) {
    const store = await tx('templates', 'readwrite');
    return new Promise((res, rej) => {
      const r = store.delete(id);
      r.onsuccess = () => res();
      r.onerror   = e => rej(e.target.error);
    });
  },

  // ── 全局设置 ──

  async setSetting(key, value) {
    const store = await tx('settings', 'readwrite');
    return new Promise((res, rej) => {
      const r = store.put({ key, value });
      r.onsuccess = () => res();
      r.onerror   = e => rej(e.target.error);
    });
  },

  async getSetting(key, defaultVal = null) {
    const store = await tx('settings');
    return new Promise((res, rej) => {
      const r = store.get(key);
      r.onsuccess = () => res(r.result ? r.result.value : defaultVal);
      r.onerror   = e => rej(e.target.error);
    });
  },

  async getSettings() {
    const store = await tx('settings');
    return new Promise((res, rej) => {
      const r = store.getAll();
      r.onsuccess = () => {
        const obj = {};
        r.result.forEach(s => { obj[s.key] = s.value; });
        res(obj);
      };
      r.onerror = e => rej(e.target.error);
    });
  },

  // ── Web Share Target ──
  async getSharedFile() {
    const store = await tx('sharedFiles');
    return new Promise((res, rej) => {
      const r = store.get('latestFit');
      r.onsuccess = () => res(r.result);
      r.onerror   = () => res(null);
    });
  },

  async clearSharedFile() {
    const store = await tx('sharedFiles', 'readwrite');
    return new Promise((res) => {
      const r = store.delete('latestFit');
      r.onsuccess = () => res();
      r.onerror   = () => res();
    });
  }
};
