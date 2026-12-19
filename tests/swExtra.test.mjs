import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const publicDir = new URL('../public/', import.meta.url);

// A syntax error in a file the service worker imports stops the worker from installing at all (1.37 to 1.56 shipped one).
for (const name of readdirSync(publicDir).filter((f) => f.endsWith('.js'))) {
  test(`public/${name} is valid JavaScript`, () => {
    assert.doesNotThrow(() => new vm.Script(readFileSync(new URL(name, publicDir), 'utf8'), { filename: name }));
  });
}

/** Loads public/sw-extra.js in a fake service worker and returns its handlers. */
function loadWorker({ saved = null } = {}) {
  const listeners = {};
  const calls = { skipWaiting: 0, fetched: [] };
  const self = {
    addEventListener: (type, fn) => { listeners[type] = fn; },
    skipWaiting: () => { calls.skipWaiting += 1; },
  };
  const sandbox = {
    self,
    URL,
    caches: { match: async (key, opts) => (key === '/index.html' && opts?.ignoreSearch ? saved : null) },
    fetch: async (req) => { calls.fetched.push(req.url); return { from: 'network', url: req.url }; },
  };
  vm.runInNewContext(readFileSync(new URL('sw-extra.js', publicDir), 'utf8'), sandbox);
  return { listeners, calls };
}

function fetchEvent(url, mode = 'navigate', method = 'GET') {
  const ev = { request: { url, mode, method }, responded: null, stopped: false };
  ev.respondWith = (p) => { ev.responded = Promise.resolve(p); };
  ev.stopImmediatePropagation = () => { ev.stopped = true; };
  return ev;
}

test('a page load is answered from the saved app page when there is one', async () => {
  const saved = { from: 'cache' };
  const { listeners } = loadWorker({ saved });
  const ev = fetchEvent('https://bible.nrnszn.com/guides/royalties');
  listeners.fetch(ev);
  assert.equal(ev.stopped, true);
  assert.equal(await ev.responded, saved);
});

test('with nothing saved, a page load asks the network for the same address, never /index.html', async () => {
  const { listeners, calls } = loadWorker();
  const ev = fetchEvent('https://bible.nrnszn.com/tools?r=1');
  listeners.fetch(ev);
  const res = await ev.responded;
  assert.equal(res.from, 'network');
  assert.deepEqual(calls.fetched, ['https://bible.nrnszn.com/tools?r=1']);
});

test('/api, sitemap.xml, robots.txt and non-page requests are left to the rest of the worker', () => {
  const { listeners } = loadWorker();
  for (const [url, mode] of [
    ['https://bible.nrnszn.com/api/admin', 'navigate'],
    ['https://bible.nrnszn.com/sitemap.xml', 'navigate'],
    ['https://bible.nrnszn.com/robots.txt', 'navigate'],
    ['https://bible.nrnszn.com/assets/app.js', 'no-cors'],
  ]) {
    const ev = fetchEvent(url, mode);
    listeners.fetch(ev);
    assert.equal(ev.responded, null, url);
    assert.equal(ev.stopped, false, url);
  }
});

test('"Tap to update" can tell a waiting worker to take over', () => {
  const { listeners, calls } = loadWorker();
  listeners.message({ data: { type: 'SKIP_WAITING' } });
  listeners.message({ data: { type: 'OTHER' } });
  assert.equal(calls.skipWaiting, 1);
});
