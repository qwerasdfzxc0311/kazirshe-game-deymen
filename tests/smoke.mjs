import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('file://' + process.cwd() + '/index.html');
  await page.locator('#menu').waitFor({ state: 'visible' });
  assert.match(await page.title(), /Qum astındaǵı dawıs/);
  await page.locator('#start').click();
  await page.waitForTimeout(150);
  assert.equal(await page.locator('#menu').isVisible(), false, 'start menu should close');
  assert.equal(await page.locator('#questTitle').textContent(), 'Joǵalǵan belgiler');

  // Walk to the first villager and verify interaction/dialogue.
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(470);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(50);
  await page.keyboard.up('ArrowUp');
  await page.keyboard.press('e');
  await page.locator('#dialogue').waitFor({ state: 'visible', timeout: 2000 });
  assert.equal(await page.locator('#speaker').textContent(), 'Áysulı');
  await page.locator('#closeDialogue').click();
  assert.equal(await page.locator('#dialogue').isVisible(), false, 'dialogue should close');

  // Progress should be written locally and remain available after reload.
  await page.waitForTimeout(2200);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('qum-astindagi-dawis-save-v1') || 'null'));
  assert.ok(saved && saved.version === 1, 'progress save should exist');
  assert.ok(Number.isFinite(saved.x) && Number.isFinite(saved.y), 'saved player position should be valid');
  await page.reload();
  await page.locator('#menu').waitFor({ state: 'visible' });
  await page.locator('#start').click();
  assert.equal(await page.locator('#menu').isVisible(), false, 'resume should open saved game');

  // Canvas should have a real 2D context and render at desktop size.
  const canvasState = await page.locator('#game').evaluate(canvas => ({
    width: canvas.width, height: canvas.height,
    hasContext: !!canvas.getContext('2d')
  }));
  assert.ok(canvasState.width > 0 && canvasState.height > 0, 'canvas dimensions should be non-zero');
  assert.equal(canvasState.hasContext, true, '2D canvas context should exist');
  assert.deepEqual(errors, [], 'page should not throw JavaScript errors');

  // Mobile layout: touch controls must be visible and clickable.
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  mobile.on('pageerror', error => errors.push(error.message));
  await mobile.goto('file://' + process.cwd() + '/index.html');
  const controlsDisplay = await mobile.locator('#controls').evaluate(el => getComputedStyle(el).display);
  assert.equal(controlsDisplay, 'flex', 'touch controls should be visible on mobile');
  await mobile.locator('#start').tap();
  assert.equal(await mobile.locator('#menu').isVisible(), false, 'mobile start should work');
  assert.deepEqual(errors, [], 'desktop and mobile should have no uncaught errors');
  await mobile.close();
  console.log('PASS: desktop/mobile controls, dialogue, local save/resume, canvas, no uncaught JS errors');
} finally {
  await browser.close();
}
