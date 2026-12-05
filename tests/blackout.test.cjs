const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { PNG } = require('pngjs');

const url = process.env.BLACK_SCREEN_URL || pathToFileURL(path.join(__dirname, '..', 'index.html')).href;
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function open(t, options = {}, setup) {
  const page = await browser.newPage({ viewport: { width: 1024, height: 700 }, deviceScaleFactor: 1, ...options });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  if (setup) await page.addInitScript(setup);
  await page.goto(url);
  return page;
}

async function blackPixels(page) {
  await page.locator('#blackout').waitFor({ state: 'visible' });
  assert.equal(await page.locator('#blackout').evaluate(el => getComputedStyle(el).cursor), 'none');
  assert.equal(await page.locator('#room').isVisible(), false);
  const { width, height, data } = PNG.sync.read(await page.screenshot());
  assert.deepEqual({ width, height }, page.viewportSize());
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] || data[i + 1] || data[i + 2] || data[i + 3] !== 255) {
      assert.fail(`Non-black pixel at ${i / 4 % width}, ${Math.floor(i / 4 / width)}`);
    }
  }
}

async function returned(page) {
  await page.waitForFunction(() => !document.fullscreenElement && !document.documentElement.hasAttribute('data-blackout') && document.activeElement.id === 'blackButton');
  assert.equal(await page.locator('#blackout').isVisible(), false);
  assert.equal(await page.locator('#room').isVisible(), true);
  assert.equal(await page.getByRole('button').count(), 1);
}

test('the artwork loads and the single action fits narrow and wide screens', async t => {
  const page = await open(t);
  assert.match(await page.title(), /wakuwakumiwaku/);
  assert.match(await page.locator('.letterhead').textContent(), /wakuwakumiwaku’s home page/);
  for (const width of [320, 390, 671, 673, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.equal(await page.evaluate(() => [...document.images].every(img => img.complete && img.naturalWidth > 0)), true);
    const letterhead = await page.locator('.letterhead').boundingBox();
    assert.ok(letterhead.height <= 32, `Expected single-line letterhead at ${width}px, got ${letterhead.height}px`);
    assert.equal(await page.getByRole('button').count(), 1);
    const rect = await page.getByRole('button', { name: 'Make screen black' }).boundingBox();
    assert.ok(rect.x >= 0 && rect.x + rect.width <= width && rect.height >= 44);
  }
});

test('the landing page stays dark in either system theme, including after a blackout', async t => {
  const page = await open(t);
  const tint = page.locator('meta[name="theme-color"]');
  const idleTint = await tint.getAttribute('content');
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).colorScheme), 'dark');
    const surfaces = await page.locator('html, body, .paper').evaluateAll(els => els.map(el => getComputedStyle(el).backgroundColor));
    for (const color of surfaces) {
      const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
      assert.ok(rgb && rgb.slice(1).every(channel => Number(channel) < 96), `Expected dark stationery, got ${color}`);
    }
  }
  await page.locator('#blackButton').click();
  assert.equal(await tint.getAttribute('content'), '#000000');
  await page.keyboard.press('Escape');
  await returned(page);
  assert.equal(await tint.getAttribute('content'), idleTint);
});

test('real browser fullscreen is pure black edge to edge; clicking returns focus', async t => {
  const page = await open(t);
  await page.locator('#blackButton').click();
  await page.waitForFunction(() => document.fullscreenElement?.id === 'blackout');
  await blackPixels(page);
  await page.mouse.click(1, 1);
  await returned(page);
});

test('right-clicking or middle-clicking the blackout also returns cleanly', async t => {
  const page = await open(t);
  for (const button of ['right', 'middle']) {
    await page.locator('#blackButton').click();
    await page.waitForFunction(() => document.fullscreenElement?.id === 'blackout');
    await page.mouse.click(10, 10, { button });
    await returned(page);
  }
});

test('keyboard entry and exit work repeatedly without reopening on keyup', async t => {
  const page = await open(t);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'blackButton');
  for (const exitKey of ['Escape', 'x', 'Space', 'Enter', 'Tab']) {
    await page.keyboard.press('Space');
    await page.waitForFunction(() => document.fullscreenElement?.id === 'blackout');
    await page.keyboard.press(exitKey);
    await returned(page);
  }
});

test('a phone without fullscreen or wake lock still blacks out the tab and exits on tap', async t => {
  const page = await open(t, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, () => {
    for (const key of ['requestFullscreen', 'webkitRequestFullscreen']) Object.defineProperty(Element.prototype, key, { value: undefined });
    Object.defineProperty(navigator, 'wakeLock', { value: undefined });
  });
  await page.locator('#blackButton').tap();
  assert.equal(await page.evaluate(() => document.fullscreenElement), null);
  await blackPixels(page);
  await page.touchscreen.tap(388, 842);
  await returned(page);
});

test('denied permissions and forced colours do not reveal the room or an outline', async t => {
  const page = await open(t, { forcedColors: 'active' }, () => {
    Element.prototype.requestFullscreen = async () => { throw new DOMException('Blocked', 'NotAllowedError'); };
    Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { throw new DOMException('Blocked', 'NotAllowedError'); } } });
  });
  await page.locator('#blackButton').click();
  assert.equal(await page.evaluate(() => document.fullscreenElement), null);
  await blackPixels(page);
  await page.keyboard.press('Escape');
  await returned(page);
});

test('leaving through the browser releases the wake lock as well as restoring the page', async t => {
  const page = await open(t, {}, () => {
    window.lockEvents = [];
    Object.defineProperty(navigator, 'wakeLock', { value: { request: async kind => {
      window.lockEvents.push(kind);
      return { release: async () => window.lockEvents.push('release') };
    } } });
  });
  await page.locator('#blackButton').click();
  await page.waitForFunction(() => document.fullscreenElement?.id === 'blackout');
  await page.evaluate(() => document.exitFullscreen());
  await returned(page);
  assert.deepEqual(await page.evaluate(() => window.lockEvents), ['screen', 'release']);
});

test('a delayed wake lock from a finished visit is released, not assigned to the next visit', async t => {
  const page = await open(t, {}, () => {
    window.grants = [];
    window.releases = [];
    Object.defineProperty(navigator, 'wakeLock', { value: { request: () => new Promise(resolve => {
      const visit = window.grants.length;
      window.grants.push(() => resolve({ release: async () => window.releases.push(visit) }));
    }) } });
  });
  await page.locator('#blackButton').click();
  await page.locator('#blackout').click();
  await returned(page);
  await page.locator('#blackButton').click();
  await page.evaluate(() => { window.grants[1](); window.grants[0](); });
  assert.deepEqual(await page.evaluate(() => window.releases), [0]);
  await page.keyboard.press('x');
  await returned(page);
  assert.deepEqual(await page.evaluate(() => window.releases), [0, 1]);
});
