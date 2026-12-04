import { chromium } from 'playwright';
import fs from 'node:fs';

const dir = 'sim/shots';
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: 'chromium' });
const errors = [];

async function newPage(unlocked = 1) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  await page.addInitScript((lv) => {
    localStorage.setItem(
      'milkfrog_defense_save_v1',
      JSON.stringify({ v: 1, unlocked: lv, best: { 1: 3, 2: 2 }, settings: { volume: 0.5, reduceFlash: false } }),
    );
  }, unlocked);
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  return page;
}

async function canvasClick(page, x, y) {
  const box = await page.locator('#game').boundingBox();
  await page.mouse.click(box.x + (x / 1200) * box.width, box.y + (y / 620) * box.height);
}

const page = await newPage(1);
await page.screenshot({ path: `${dir}/01-menu.png` });

await page.click('#mGallery');
await page.waitForTimeout(400);
await page.screenshot({ path: `${dir}/02-gallery.png` });
await page.click('#galBack');
await page.waitForTimeout(300);

await page.click('#mLevels');
await page.waitForTimeout(400);
await page.screenshot({ path: `${dir}/03-levels.png` });
await page.click('.level-card[data-lv="1"]');
await page.waitForTimeout(400);
await page.screenshot({ path: `${dir}/04-briefing.png` });
await page.click('#briefStart');
await page.waitForTimeout(1200);
await page.screenshot({ path: `${dir}/05-battle-start.png` });

// 部署奶蛙到第 3 行第 3 列（坐标：x=430, y=294）
await page.click('.card[data-id="milkfrog"]');
await canvasClick(page, 430, 294);
await page.waitForTimeout(900);
console.log('state@06', await page.evaluate(() => {
  const g = window.__game.game;
  return {
    heat: g.heat, breach: g.breach, time: g.time,
    units: g.units.map((u) => [u.defId, u.row, u.col, Math.round(u.hp)]),
    facing: g.facing,
  };
}));
await page.screenshot({ path: `${dir}/06-deployed.png` });

// 部署小刀盾
const dogCard = await page.locator('.card[data-id="shieldDog"]').boundingBox();
const field = await page.locator('#game').boundingBox();
await page.mouse.move(dogCard.x + dogCard.width / 2, dogCard.y + dogCard.height / 2);
await page.mouse.down();
await page.mouse.move(field.x + (530 / 1200) * field.width, field.y + (194 / 620) * field.height, { steps: 8 });
await page.waitForFunction(() => window.__game.game.hoverCol === 3 && window.__game.game.cardSelected === 'shieldDog');
await page.mouse.up();
await page.waitForFunction(() => {
  const g = window.__game.game;
  return g.units.some((u) => u.defId === 'shieldDog' && u.row === 1 && u.col === 3) && g.cardSelected === null;
});
await page.waitForTimeout(600);
await canvasClick(page, 430, 294);
await page.waitForTimeout(400);
await page.screenshot({ path: `${dir}/07-unit-panel.png` });

// 快进到第二波
await page.evaluate(() => {
  const g = window.__game.game;
  g.addHeat(600);
  g.time = 30;
  g.heatTick = 0;
});
await page.waitForTimeout(2500);
await page.screenshot({ path: `${dir}/08-wave2.png` });

// 暂停
await page.click('#btnPause');
await page.waitForTimeout(400);
await page.screenshot({ path: `${dir}/09-pause.png` });
await page.click('#pResume');
await page.waitForTimeout(300);

// 设置
await page.click('#btnPause');
await page.waitForTimeout(300);
await page.click('#pSettings');
await page.waitForTimeout(300);
await page.screenshot({ path: `${dir}/10-settings.png` });
await page.click('#setBack');
await page.click('#pResume');

// 首领关
const p3 = await newPage(3);
await p3.click('#mLevels');
await p3.waitForTimeout(300);
await p3.click('.level-card[data-lv="3"]');
await p3.waitForTimeout(400);
await p3.screenshot({ path: `${dir}/11-boss-briefing.png` });
await p3.click('#briefStart');
await p3.waitForTimeout(1500);
// 在右侧布置几个单位，并让首领进入半血
await p3.evaluate(() => {
  const g = window.__game.game;
  g.addHeat(1200);
});
for (const [id, x, y] of [
  ['milkfrog', 830, 194],
  ['rooster', 630, 294],
  ['dragon', 930, 294],
]) {
  await p3.click(`.card[data-id="${id}"]`);
  await canvasClick(p3, x, y);
  await p3.waitForTimeout(200);
}
await p3.evaluate(() => {
  const g = window.__game.game;
  const b = g.boss;
  if (b) g.damageEnemy(b, 1600);
  g.time = 20;
});
await p3.waitForTimeout(1200);
await p3.screenshot({ path: `${dir}/12-boss-phase2.png` });

// 结算页（模拟胜利）
await p3.evaluate(() => {
  const g = window.__game.game;
  g.debugWin();
});
await p3.waitForTimeout(1800);
await p3.screenshot({ path: `${dir}/13-result.png` });

console.log('console errors:', errors.length ? errors : 'none');
await browser.close();
if (errors.length) process.exitCode = 1;
