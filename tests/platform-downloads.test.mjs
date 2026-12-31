import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {JSDOM} from 'jsdom';

test('platform cards expose verified availability and accurately label the unsigned Windows test', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const {window} = new JSDOM(html, {url:'https://pencil.lazo.tools/'});
  const document = window.document;
  assert.equal(document.querySelectorAll('#download').length, 1);
  const cards = [...document.querySelectorAll('.platform-download-card')];
  const release = JSON.parse(await readFile(new URL('../windows-release.json', import.meta.url)));
  assert.equal(cards.length, 2);
  assert.notEqual(cards[0].querySelector('svg path')?.getAttribute('d'), cards[1].querySelector('svg path')?.getAttribute('d'));
  for (const [platform, label] of [['mac-arm64',/macOS/], ['win-x64',/Windows/]]) {
    const card = cards.find(card => label.test(card.querySelector('h3')?.textContent || ''));
    assert.ok(card, `The ${platform} card has a visible platform label`);
    assert.equal(card.querySelector('svg').getAttribute('aria-hidden'), 'true');
    const action = card.querySelector('.platform-download-action');
    if (platform === 'win-x64' && release.protectedDownloadAvailable !== true) {
      assert.equal(action.tagName, 'BUTTON');
      assert.equal(action.disabled, true);
      assert.equal(action.dataset.windowsPublication, 'pending');
      assert.match(action.textContent, /being prepared/);
      assert.match(card.textContent, /Unsigned Windows test build/);
      continue;
    }
    const url = new URL(action.href);
    assert.equal(url.origin, 'https://accounts.lazo.tools');
    assert.equal(url.pathname, '/download');
    assert.equal(url.searchParams.get('product'), 'pencil');
    assert.equal(url.searchParams.get('platform'), platform);
    assert.equal(action.hasAttribute('disabled'), false);
    if (platform === 'win-x64') {
      assert.match(card.textContent, /Unsigned Windows test build/);
      assert.match(card.textContent, /qualification|signing/);
      assert.equal(action.dataset.windowsPublication, 'published-test');
    } else assert.match(card.textContent, /0\.9\.5.*Build 9/);
  }
  assert.equal(document.querySelectorAll('a[href$=".exe"]').length, 0);
  assert.equal(release.publicDownloadAvailable, false);
  assert.equal(release.publisherSigned, false);
  assert.equal(release.windowsQualified, false);
  assert.equal(release.artifactSha256, '056ee4c6dd2d399dd01bbf98fb8f0178206410d770fdc96230bf84ebfb1e0ac1');
  assert.equal(release.version, '0.9.11');
  assert.equal(release.buildNumber, 20);
  assert.equal(release.localChecksPassed, 42);
  window.close();
});
