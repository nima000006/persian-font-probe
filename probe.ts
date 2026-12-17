import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright') as typeof import('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const samples = ['letters', 'digits', 'sku'] as const;
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 780 } });
  const external: string[] = [];
  page.on('request', request => {
    if (/^https?:/i.test(request.url())) external.push(request.url());
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  for (const mode of ['present', 'missing'] as const) {
    const url = new URL('./index.html', import.meta.url);
    url.searchParams.set('mode', mode);
    await page.goto(url.href);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, '320px overflow');
    const {root} = await cdp.send('DOM.getDocument');
    for (const id of samples) {
      const {nodeId} = await cdp.send('DOM.querySelector', {nodeId: root.nodeId, selector: '#' + id});
      assert.ok(nodeId, 'sample exists: ' + id);
      const {fonts} = await cdp.send('CSS.getPlatformFontsForNode', {nodeId});
      assert.ok(fonts.length > 0, 'CDP returned font usage: ' + id);
      const active = fonts.filter(f => f.glyphCount > 0);
      assert.ok(active.length > 0);
      const expected = mode === 'present' && id !== 'sku';
      assert.equal(active.some(f => f.isCustomFont), expected, mode + '/' + id + ' wrong font origin');
      if (expected && id === 'digits') assert.equal(active.filter(f => f.isCustomFont).reduce((sum, f) => sum + f.glyphCount, 0), 10, 'all ten Persian digits use bundled font');
      if (expected) assert.ok(active.some(f => f.isCustomFont && /vazirmatn/i.test(f.familyName)), 'Vazirmatn was used');
      console.log(mode, id, active.map(f => f.familyName + ' [' + f.glyphCount + ' glyphs, ' + (f.isCustomFont ? 'bundled' : 'system') + ']').join('; '));
    }
  }
  assert.deepEqual(external, [], 'specimen requested no remote assets');
  console.log('PASS: 6 font assertions; 320px layout; zero HTTP(S) requests; Chromium', browser.version());
} finally {
  await browser.close();
}
