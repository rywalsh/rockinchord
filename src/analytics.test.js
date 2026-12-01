import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ANALYTICS_SCRIPT_ID, CONSENT_KEY, loadAnalytics, readConsent, validateGtmId } from './analytics.js';

test('container IDs are optional and malformed IDs are rejected', () => {
  assert.equal(validateGtmId(''), '');
  assert.equal(validateGtmId('GTM-EXAMPLE1'), 'GTM-EXAMPLE1');
  for (const id of ['G-EXAMPLE1', 'GTM-', 'GTM-123&x=1', 'gtm-abc']) {
    assert.throws(() => validateGtmId(id), /VITE_GTM_ID/);
  }
});

test('only recognized stored choices authorize or reject analytics', () => {
  for (const [value, expected] of [['accepted', 'accepted'], ['rejected', 'rejected'], [null, null], ['invalid', null]]) {
    assert.equal(readConsent({ getItem: (key) => { assert.equal(key, CONSENT_KEY); return value; } }), expected);
  }
  assert.throws(() => readConsent({ getItem: () => { throw new Error('Storage unavailable'); } }), /Storage unavailable/);
});

test('analytics initialization preserves the data layer and loads the container once', () => {
  const browser = { dataLayer: [{ event: 'existing' }] };
  let script;
  const document = {
    getElementById: () => script,
    createElement: () => ({}),
    head: { appendChild: (element) => { script = element; } },
  };
  const onError = () => {};
  loadAnalytics(browser, document, onError, '');
  assert.equal(script, undefined);
  assert.equal(browser.dataLayer.length, 1);
  loadAnalytics(browser, document, onError, 'GTM-EXAMPLE1');
  loadAnalytics(browser, document, onError, 'GTM-EXAMPLE1');
  assert.equal(browser.dataLayer.length, 3);
  assert.equal(browser.dataLayer[1].event, 'gtm.js');
  assert.equal(typeof browser.dataLayer[1]['gtm.start'], 'number');
  assert.equal(browser.dataLayer[2][0], 'js');
  assert.equal(script.id, ANALYTICS_SCRIPT_ID);
  assert.equal(script.src, 'https://www.googletagmanager.com/gtm.js?id=GTM-EXAMPLE1');
  assert.equal(script.async, true);
  assert.equal(script.onerror, onError);
});

test('entry pages defer Tag Manager initialization to the analytics preference', () => {
  for (const path of ['index.html', 'terms/index.html', 'privacy/index.html']) {
    const html = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /googletagmanager\.com|gtm\.start/);
  }
});
