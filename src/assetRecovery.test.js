import assert from 'node:assert/strict';
import test from 'node:test';
import { freshPageUrl, recoverStaleAsset } from './assetRecovery.js';

test('fresh-page recovery preserves the route and search destination', () => {
  const url = new URL(freshPageUrl('https://example.com/?search=Kafka#work', 123));
  assert.equal(url.searchParams.get('search'), 'Kafka');
  assert.equal(url.searchParams.get('_refresh'), '123');
  assert.equal(url.hash, '#work');
});

test('a stale asset reloads once and a later deployment can recover again', () => {
  const storage = new Map();
  const redirects = [];
  const browser = { location: { href: 'https://example.com/#work', replace: url => redirects.push(url) }, sessionStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) } };
  let prevented = 0;
  const event = message => ({ payload: new Error(message), preventDefault: () => prevented++ });
  assert.equal(recoverStaleAsset(event('old-chunk.js'), browser), true);
  assert.equal(recoverStaleAsset(event('old-chunk.js'), browser), false);
  assert.equal(recoverStaleAsset(event('next-deployment.js'), browser), true);
  assert.equal(redirects.length, 2);
  assert.equal(prevented, 2);
});

test('restricted storage cannot cause a refresh loop', () => {
  let redirected = '';
  const browser = { location: { href: 'https://example.com/', replace: url => { redirected = url; } }, sessionStorage: { getItem() { throw new Error('Storage unavailable'); } } };
  const event = { payload: new Error('missing.js'), preventDefault() {} };
  assert.equal(recoverStaleAsset(event, browser), true);
  browser.location.href = redirected;
  assert.equal(recoverStaleAsset(event, browser), false);
});
