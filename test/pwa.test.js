import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

/** Load the service worker with small in-memory browser API substitutes. */
function loadServiceWorker(networkFetch) {
  const handlers = new Map();
  const cacheStores = new Map();
  const caches = {
    async open(name) {
      if (!cacheStores.has(name)) cacheStores.set(name, new Map());
      const store = cacheStores.get(name);
      return {
        async put(request, response) {
          store.set(typeof request === 'string' ? request : request.url, response);
        },
        async addAll() {},
      };
    },
    async match(request) {
      const key = typeof request === 'string' ? request : request.url;
      for (const store of cacheStores.values()) {
        if (store.has(key)) return store.get(key);
      }
      return undefined;
    },
    async keys() {
      return [...cacheStores.keys()];
    },
    async delete(name) {
      return cacheStores.delete(name);
    },
  };
  const self = {
    addEventListener(name, handler) {
      handlers.set(name, handler);
    },
  };

  vm.runInNewContext(read('sw.js'), { self, caches, fetch: networkFetch });
  return { handlers, caches };
}

/** Create a minimal response object with clone support for cache writes. */
function response(value) {
  return { value, clone() { return this; } };
}

test('service worker prefers the network and updates its cache', async () => {
  const networkResponse = response('network');
  const { handlers, caches } = loadServiceWorker(async () => networkResponse);
  await caches.open('hebrew-layout-fix-v1');
  const request = { url: './src/index.js', method: 'GET', mode: 'cors' };
  let result;

  handlers.get('fetch')({
    request,
    respondWith(promise) {
      result = promise;
    },
  });

  assert.equal(await result, networkResponse);
  assert.equal(await caches.match(request), networkResponse);
});

test('service worker falls back to cached files when offline', async () => {
  const cachedResponse = response('cached');
  const { handlers, caches } = loadServiceWorker(async () => {
    throw new Error('offline');
  });
  const cache = await caches.open('hebrew-layout-fix-v1');
  await cache.put('./index.html', cachedResponse);
  const request = { url: './other-route', method: 'GET', mode: 'navigate' };
  let result;

  handlers.get('fetch')({
    request,
    respondWith(promise) {
      result = promise;
    },
  });

  assert.equal(await result, cachedResponse);
});

test('service worker serves the app shell offline for shared-text navigation', async () => {
  const cachedResponse = response('app shell');
  const { handlers, caches } = loadServiceWorker(async () => {
    throw new Error('offline');
  });
  const cache = await caches.open('hebrew-layout-fix-v1');
  await cache.put('./index.html', cachedResponse);
  const request = { url: 'https://example.test/?text=rumv%20kp%2Cuj', method: 'GET', mode: 'navigate' };
  let result;

  handlers.get('fetch')({
    request,
    respondWith(promise) {
      result = promise;
    },
  });

  assert.equal(await result, cachedResponse);
});

test('service worker removes old caches on activation', async () => {
  const { handlers, caches } = loadServiceWorker(async () => response('network'));
  await caches.open('hebrew-layout-fix-v0');
  await caches.open('hebrew-layout-fix-v1');
  let activation;

  handlers.get('activate')({
    waitUntil(promise) {
      activation = promise;
    },
  });
  await activation;

  assert.deepEqual(await caches.keys(), ['hebrew-layout-fix-v1']);
});

test('web app manifest has the required Hebrew RTL install fields', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));

  assert.match(manifest.name, /[\u0590-\u05ff]/);
  assert.equal(manifest.lang, 'he');
  assert.equal(manifest.dir, 'rtl');
  assert.equal(manifest.display, 'standalone');
  assert.ok(Array.isArray(manifest.icons));
  assert.ok(manifest.icons.some((icon) => icon.type === 'image/svg+xml' && icon.sizes === 'any'));

  for (const icon of manifest.icons) {
    assert.ok(existsSync(new URL(`../${icon.src.replace(/^\.\//, '')}`, import.meta.url)));
  }
});

test('web app manifest accepts shared text from other apps', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));

  assert.deepEqual(manifest.share_target, {
    action: './index.html',
    method: 'GET',
    params: { text: 'text' },
  });
});

test('service worker caches only files that exist', () => {
  const serviceWorker = read('sw.js');
  const cachedFiles = serviceWorker.match(/cache\.addAll\(\[([\s\S]*?)\]\)/)?.[1];
  assert.ok(cachedFiles, 'service worker must precache files with cache.addAll');

  const paths = [...cachedFiles.matchAll(/['"]([^'"]+)['"]/g)].map(([, path]) => path);
  assert.ok(paths.includes('./index.html'));
  assert.ok(paths.includes('./src/index.js'));

  for (const path of paths) {
    assert.ok(existsSync(new URL(`../${path.replace(/^\.\//, '')}`, import.meta.url)), `${path} must exist`);
  }
});

test('web page links the manifest and registers the service worker', () => {
  const html = read('index.html');

  assert.match(html, /<link rel="manifest" href="\.\/manifest\.webmanifest">/);
  assert.match(html, /serviceWorker\.register\('\.\/sw\.js'\)/);
});

/** Run the page module with in-memory browser APIs. */
function loadPage(storage, search = '?text=rumv%20kp%2Cuj') {
  const html = read('index.html');
  const script = html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, 'page must have its app module');
  const app = script.replace(/^.*import .* from '\.\/src\/index\.js';\n/m, '');
  const input = { value: '', addEventListener() {} };
  const output = { value: '' };
  const note = { textContent: '' };
  const fixLabel = { textContent: '' };
  const elements = new Map([
    ['in', input],
    ['out', output],
    ['note', note],
    ['fix-label', fixLabel],
    ['copy', { addEventListener() {} }],
  ]);
  const buttons = ['auto', 'he', 'en'].map((mode) => ({
    dataset: { mode },
    attributes: {},
    addEventListener(name, handler) { this.handler = handler; },
    setAttribute(name, value) { this.attributes[name] = value; },
  }));
  const document = {
    getElementById(id) { return elements.get(id); },
    querySelectorAll() { return buttons; },
    addEventListener() {},
  };

  vm.runInNewContext(app, {
    document,
    window: { location: { search } },
    localStorage: storage,
    URLSearchParams,
    fix: (text) => `auto:${text}`,
    toHebrew: (text) => `he:${text}`,
    toEnglish: (text) => `en:${text}`,
    getFixLabel: () => '',
    navigator: {},
  });

  return { input, output, buttons };
}

test('web page restores the saved mode and fixes shared text with it', () => {
  const saved = [];
  const { input, output, buttons } = loadPage({
    getItem: () => 'he',
    setItem: (key, value) => saved.push([key, value]),
  });

  assert.equal(input.value, 'rumv kp,uj');
  assert.equal(output.value, 'he:rumv kp,uj');
  assert.deepEqual(buttons.map((button) => button.attributes['aria-pressed']), ['false', 'true', 'false']);

  buttons[2].handler();
  assert.deepEqual(saved, [['mode', 'en']]);
  assert.deepEqual(buttons.map((button) => button.attributes['aria-pressed']), ['false', 'false', 'true']);
});

test('web page falls back to auto for an unknown saved mode', () => {
  const { output, buttons } = loadPage({ getItem: () => 'unknown', setItem() {} });

  assert.equal(output.value, 'auto:rumv kp,uj');
  assert.deepEqual(buttons.map((button) => button.attributes['aria-pressed']), ['true', 'false', 'false']);
});

test('web page falls back to auto when localStorage throws', () => {
  const { output, buttons } = loadPage({
    getItem() { throw new Error('storage unavailable'); },
    setItem() { throw new Error('storage unavailable'); },
  });

  assert.equal(output.value, 'auto:rumv kp,uj');
  assert.deepEqual(buttons.map((button) => button.attributes['aria-pressed']), ['true', 'false', 'false']);
  assert.doesNotThrow(() => buttons[1].handler());
});
