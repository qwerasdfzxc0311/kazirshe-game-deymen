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
  assert.equal(await page.locator('#menu').isVisible(), false, 'start should close the menu');
  assert.deepEqual(errors, [], 'game should initialize without JavaScript errors');
  await page.locator('#helpBtn').click();
  assert.equal(await page.locator('#helpPanel').isVisible(), true, 'how-to-play panel should open');
  assert.match(await page.locator('#helpPanel').textContent(), /úsh eski belgini/);
  await page.locator('[data-close="helpPanel"]').click();
  await page.locator('#assistantBtn').click();
  await page.getByRole('button', { name: 'Házir ne islewim kerek?' }).click();
  assert.match(await page.locator('#assistantAnswer').textContent(), /Baǵdar:/, 'assistant should explain current objective');
  await page.locator('[data-close="assistantPanel"]').click();
  await page.locator('#memoryBtn').click();
  assert.match(await page.locator('#memoryInfo').textContent(), /Balıqshı qońırawı/);
  await page.locator('[data-close="memoryPanel"]').click();
  await page.locator('#mapBtn').click();
  assert.match(await page.locator('#mapInfo').textContent(), /Birinshi belgi/);
  assert.match(await page.locator('#mapInfo').textContent(), /Balıqshınıń eski sandıǵı/, 'map should list excavation locations');
  assert.match(await page.locator('#mapInfo').textContent(), /Balıqshı qońırawı/, 'map should list sound-memory locations');
  await page.locator('[data-close="mapPanel"]').click();
  await page.locator('#settingsBtn').click();
  await page.locator('#speedSetting').selectOption('240');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('qum-astindagi-dawis-settings-v1')).speed), 240, 'settings should persist');
  await page.locator('[data-close="settingsPanel"]').click();
  assert.equal(await page.locator('#menu').isVisible(), false, 'start menu should close');
  assert.match(await page.locator('#questTitle').textContent(), /Joǵalǵan belgiler/);
  assert.match(await page.locator('#questText').textContent(), /Baǵdar:/, 'quest should provide a directional clue');
  assert.match(await page.locator('#questText').textContent(), /Izlew ornı:/, 'quest should identify the next search area');

  // Walk to the first villager and verify interaction/dialogue.
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(350);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(50);
  await page.keyboard.up('ArrowUp');
  await page.keyboard.press('e');
  await page.locator('#dialogue').waitFor({ state: 'visible', timeout: 2000 });
  assert.equal(await page.locator('#speaker').textContent(), 'Áysulı');
  await page.getByRole('button', { name: 'Ákeń mayak haqqında ne aytqan?' }).click();
  assert.match(await page.locator('#line').textContent(), /eski dawısların saqlaytuǵın qurılma/);
  assert.match(await page.locator('#journalList').textContent(), /eski dawıs qurılması/);
  assert.match(await page.locator('#line').textContent(), /eski dawısların saqlaytuǵın qurılma/);
  await page.locator('#closeDialogue').click();
  assert.equal(await page.locator('#dialogue').isVisible(), false, 'dialogue should close');
  await page.locator('#journalToggle').click();
  assert.equal(await page.locator('#journal').isVisible(), true, 'quest journal should open');
  assert.match(await page.locator('#journalList').textContent(), /Áysulı/, 'journal should show NPC encounter');
  await page.locator('#journalClose').click();

  // Progress should be written locally and remain available after reload.
  await page.waitForTimeout(2200);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('qum-astindagi-dawis-save-v1') || 'null'));
  assert.ok(saved && saved.version === 5, 'version 5 progress save should exist');
  assert.ok(Array.isArray(saved.journal) && saved.journal.some(entry => entry.includes('Áysulı')), 'NPC encounter should be recorded in journal');
  assert.ok(Number.isFinite(saved.x) && Number.isFinite(saved.y), 'saved player position should be valid');
  assert.ok(Array.isArray(saved.dug) && saved.dug.length === 3, 'version 4 save should track excavation sites');
  await page.reload();
  await page.locator('#menu').waitFor({ state: 'visible' });
  await page.locator('#start').click();
  assert.equal(await page.locator('#menu').isVisible(), false, 'resume should open saved game');
  const resumed = await page.evaluate(() => JSON.parse(localStorage.getItem('qum-astindagi-dawis-save-v1')));
  assert.equal(resumed.version, 5, 'version 5 save should resume');
  assert.ok(resumed.journal.some(entry => entry.includes('Áysulı')), 'journal should persist after reload');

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
  assert.equal(await mobile.locator('#runAct').isVisible(), true, 'mobile sprint control should be visible');
  await mobile.locator('#start').tap();
  assert.equal(await mobile.locator('#menu').isVisible(), false, 'mobile start should work');
  assert.deepEqual(errors, [], 'desktop and mobile should have no uncaught errors');
  await mobile.close();

  // A malformed local save must be discarded and replaced with a clean save.
  const recovery = await browser.newPage({ viewport: { width: 900, height: 700 } });
  await recovery.addInitScript(() => localStorage.setItem('qum-astindagi-dawis-save-v1', '{broken-json'));
  await recovery.goto('file://' + process.cwd() + '/index.html');
  await recovery.locator('#start').click();
  const recovered = await recovery.evaluate(() => JSON.parse(localStorage.getItem('qum-astindagi-dawis-save-v1')));
  assert.equal(recovered.version, 5, 'corrupt save should be replaced with a valid version 5 save');
  assert.equal(recovered.got.filter(Boolean).length, 0, 'corrupt save recovery should start clean');
  await recovery.close();

  // Lighthouse progression: locked before all fragments, unlocked after all three.
  const progression = await browser.newPage({ viewport: { width: 900, height: 700 } });
  await progression.goto('file://' + process.cwd() + '/index.html?test=1');
  await progression.locator('#start').click();
  await progression.evaluate(() => {
    window.__gameTest.setPlayer(1855, 320);
    window.__gameTest.interact();
  });
  assert.equal(await progression.locator('#dialogue').isVisible(), false, 'lighthouse should remain locked before collecting all fragments');
  assert.match(await progression.locator('#toast').textContent(), /belgi kerek/, 'locked lighthouse should explain missing fragments');
  await progression.evaluate(() => {
    window.__gameTest.collectAll();
    window.__gameTest.collectEchoes();
    window.__gameTest.setPlayer(1855, 320);
    window.__gameTest.interact();
  });
  assert.equal(await progression.locator('#dialogue').isVisible(), true, 'lighthouse should open after all three fragments');
  assert.match(await progression.locator('#line').textContent(), /birinshi sırdı ashtıń/i, 'lighthouse should reveal the first secret');
  assert.equal(await progression.evaluate(() => window.__gameTest.getCollected()), 3, 'all three fragments should be registered');
  assert.equal(await progression.evaluate(() => window.__gameTest.getEchoes()), 3, 'all three side-quest memories should be registered');
  await progression.locator('#closeDialogue').click();
  await progression.evaluate(() => { window.__gameTest.setPlayer(520,1080); window.__gameTest.startDig(); });
  await progression.waitForTimeout(3100);
  assert.equal(await progression.evaluate(() => window.__gameTest.getDug()), 1, 'holding still at an excavation site should uncover the buried item');
  await progression.evaluate(() => window.__gameTest.collectDigs());
  await progression.evaluate(() => { window.__gameTest.setPlayer(1855,320); window.__gameTest.interact(); });
  assert.equal(await progression.evaluate(() => window.__gameTest.getEnding()), true, 'all story quests should unlock the complete ending');
  assert.equal(await progression.locator('#ending').isVisible(), true, 'the complete ending scene should be displayed');
  assert.equal(await progression.evaluate(() => window.__gameTest.isComplete()), true, 'lighthouse completion should be saved in game state');
  assert.match(await progression.locator('#endingCard').textContent(), /oqıǵasınıń aqırı/, 'ending should clearly close the story');
  const endingSave = await progression.evaluate(() => JSON.parse(localStorage.getItem('qum-astindagi-dawis-save-v1')));
  assert.equal(endingSave.endingComplete, true, 'the true ending should persist');
  await progression.reload();
  await progression.locator('#menu').waitFor({ state: 'visible' });
  await progression.locator('#start').click();
  assert.equal(await progression.locator('#ending').isVisible(), true, 'the ending should be restored after reload');
  await progression.locator('#endingRestart').click();
  assert.equal(await progression.locator('#ending').isVisible(), false, 'restart should leave the ending screen');
  assert.equal(await progression.evaluate(() => window.__gameTest.isComplete()), false, 'new game should reset lighthouse progression');
  await progression.close();
  console.log('PASS: desktop/mobile controls, dialogue choices, quest journal, v5 save/resume, corrupt-save recovery, directional guidance, help, assistant, map, settings persistence, side-quest archive, sound-memory collectibles, persistent excavation, staged lighthouse restoration, complete story ending, canvas and no uncaught JS errors');
} finally {
  await browser.close();
}
