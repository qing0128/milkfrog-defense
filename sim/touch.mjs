// 手机适配检查：横屏布局、触屏操作、遮罩可读性、竖屏旋转引导
import { chromium } from 'playwright';
import fs from 'node:fs';

const base = process.env.BASE_URL || 'http://127.0.0.1:4173/';
const dir = 'sim/shots';
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: 'chromium' });
const fails = [];
const errors = [];
const ok = (cond, msg) => {
  if (cond) console.log('PASS', msg);
  else {
    console.log('FAIL', msg);
    fails.push(msg);
  }
};

async function newMobile(viewport) {
  const ctx = await browser.newContext({
    viewport,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
    userAgent:
      'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36',
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.addInitScript(() => {
    localStorage.setItem(
      'milkfrog_defense_save_v1',
      JSON.stringify({ v: 1, unlocked: 3, best: { 1: 3, 2: 2 }, settings: { volume: 0, reduceFlash: false } }),
    );
  });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  return page;
}

async function enterGuest(page) {
  if (await page.locator('#enterGuest').isVisible().catch(() => false)) {
    await page.tap('#enterGuest');
    await page.waitForTimeout(500);
  }
}

async function canvasTap(page, x, y) {
  const box = await page.locator('#game').boundingBox();
  await page.touchscreen.tap(box.x + (x / 1200) * box.width, box.y + (y / 620) * box.height);
}

const rect = (page, sel) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { w: r.width, h: r.height };
  }, sel);

/* ---------------- 横屏 844×390 ---------------- */
const page = await newMobile({ width: 844, height: 390 });
const fit = await page.evaluate(() => {
  const r = document.getElementById('stage').getBoundingClientRect();
  return {
    w: r.width,
    h: r.height,
    vw: innerWidth,
    vh: innerHeight,
    compact: document.getElementById('stage').classList.contains('compact'),
    touch: document.documentElement.classList.contains('touch'),
  };
});
console.log('stage fit', fit);
ok(fit.w <= fit.vw + 1 && fit.h <= fit.vh + 1, '横屏：舞台完整落在视口内');
ok(fit.compact, '横屏：启用 compact 布局');
ok(fit.touch, '横屏：识别为触屏设备');
ok((await page.evaluate(() => getComputedStyle(document.getElementById('rotateGate')).display)) === 'none',
  '横屏：不显示旋转引导');

await enterGuest(page);
ok(await page.locator('#mStart').isVisible(), '横屏：游客进入主菜单');
await page.screenshot({ path: `${dir}/m1-landscape-menu.png` });

// 遮罩页：关卡选择在 compact 下应可读
await page.tap('#mLevels');
await page.waitForTimeout(400);
await page.screenshot({ path: `${dir}/m2-landscape-levels.png` });
const h2 = await rect(page, '.screen-head h2');
const sub = await rect(page, '.level-card .lv-sub');
console.log('levelselect text', { h2, sub });
ok(h2 && h2.h >= 18, '横屏：关卡标题字号可读');
ok(sub && sub.h >= 12, '横屏：关卡副标题字号可读');
const scrollInfo = await page.evaluate(() => {
  const s = document.querySelector('.screen');
  const before = s.scrollTop;
  s.scrollTop = 260;
  return {
    before,
    after: s.scrollTop,
    scrollH: s.scrollHeight,
    clientH: s.clientHeight,
    cards: document.querySelectorAll('.level-card').length,
  };
});
console.log('levelscroll', scrollInfo);
ok(scrollInfo.cards >= 10, '横屏：关卡选择显示全部 10 关');
ok(scrollInfo.scrollH > scrollInfo.clientH && scrollInfo.after > 0, '横屏：关卡列表可滚动查看后续关卡');
await page.screenshot({ path: `${dir}/m2b-landscape-levels-scrolled.png` });
await page.evaluate(() => {
  document.querySelector('.screen').scrollTop = 0;
});
await page.waitForTimeout(150);
await page.tap('.level-card[data-lv="1"]');
await page.waitForTimeout(400);
await page.screenshot({ path: `${dir}/m3-landscape-briefing.png` });
const startBtn = await rect(page, '#briefStart');
ok(startBtn && startBtn.h >= 40, '横屏：简报开始按钮可点');
await page.tap('#briefStart');
await page.waitForTimeout(900);

// 战场比例与按钮尺寸
const battle = await page.evaluate(() => {
  const canvas = document.getElementById('game').getBoundingClientRect();
  const pause = document.getElementById('btnPause').getBoundingClientRect();
  const card = document.querySelector('.card')?.getBoundingClientRect();
  return {
    canvas: { w: canvas.width, h: canvas.height },
    aspect: canvas.width / canvas.height,
    pause: { w: pause.width, h: pause.height },
    card: card ? { w: card.width, h: card.height } : null,
    fullscreenVisible: getComputedStyle(document.getElementById('btnFullscreen')).display !== 'none',
  };
});
console.log('battle metrics', battle);
ok(Math.abs(battle.aspect - 1200 / 620) < 0.03, '横屏：战场保持 1200:620 比例，角色不变形');
ok(battle.pause.h >= 42, '横屏：HUD 按钮高度达到触控尺寸');
ok(battle.card && battle.card.h >= 44, '横屏：卡牌高度达到触控尺寸');
ok(battle.fullscreenVisible, '横屏：显示全屏按钮');

// 触屏部署 + 技能
await page.tap('.card[data-id="milkfrog"]');
await canvasTap(page, 430, 294);
await page.waitForTimeout(500);
const deployed = await page.evaluate(() => ({
  units: window.__game.game.units.map((u) => [u.defId, u.row, u.col]),
  panel: !document.getElementById('unitPanel').classList.contains('hidden'),
}));
console.log('deploy', deployed);
ok(deployed.units.length === 1 && deployed.units[0][0] === 'milkfrog', '横屏：点卡牌 + 点格子部署成功');
ok(deployed.panel, '横屏：部署后单位面板弹出');
await page.tap('.unit-panel [data-act="skill"]');
await page.waitForTimeout(300);
const skill = await page.evaluate(() => window.__game.game.units[0]?.skillTimer ?? 0);
ok(skill > 0, '横屏：技能按钮生效并进入冷却');
await page.screenshot({ path: `${dir}/m4-landscape-battle.png` });

// 暂停遮罩
await page.tap('#btnPause');
await page.waitForTimeout(350);
const resume = await rect(page, '#pResume');
console.log('pause', resume);
ok(resume && resume.h >= 40, '横屏：暂停菜单按钮可点');
ok((await page.evaluate(() => window.__game.game.state)) === 'paused', '横屏：暂停生效');
await page.screenshot({ path: `${dir}/m5-landscape-pause.png` });
await page.tap('#pResume');
await page.waitForTimeout(200);
ok((await page.evaluate(() => window.__game.game.state)) === 'playing', '横屏：继续战斗');

// 结算遮罩
await page.evaluate(() => window.__game.game.debugWin());
await page.waitForTimeout(1400);
const retry = await rect(page, '#rRetry');
console.log('result', retry);
ok(retry && retry.h >= 40, '横屏：结算页按钮可点');
await page.screenshot({ path: `${dir}/m6-landscape-result.png` });

/* ---------------- 图鉴可读性 ---------------- */
const gal = await newMobile({ width: 844, height: 390 });
await enterGuest(gal);
await gal.tap('#mGallery');
await gal.waitForTimeout(500);
const galDesc = await rect(gal, '.gal-desc');
console.log('gallery', galDesc);
ok(galDesc && galDesc.h >= 12, '横屏：图鉴正文可读');
await gal.screenshot({ path: `${dir}/m7-landscape-gallery.png` });

/* ---------------- 小屏横屏 740×360 ---------------- */
const small = await newMobile({ width: 740, height: 360 });
await enterGuest(small);
const smallFit = await small.evaluate(() => {
  const r = document.getElementById('stage').getBoundingClientRect();
  const pause = document.getElementById('btnPause').getBoundingClientRect();
  const canvas = document.getElementById('game').getBoundingClientRect();
  return { w: r.width, h: r.height, vw: innerWidth, vh: innerHeight, pauseH: pause.height, aspect: canvas.width / canvas.height };
});
console.log('small landscape', smallFit);
ok(smallFit.w <= smallFit.vw + 1 && smallFit.h <= smallFit.vh + 1, '740×360：舞台无溢出');
ok(smallFit.pauseH >= 39, '740×360：HUD 按钮仍可点');
ok(Math.abs(smallFit.aspect - 1200 / 620) < 0.03, '740×360：战场比例正确');
await small.screenshot({ path: `${dir}/m8-small-landscape.png` });

/* ---------------- 竖屏 390×844 ---------------- */
const portrait = await newMobile({ width: 390, height: 844 });
const gate = await portrait.evaluate(() => {
  const el = document.getElementById('rotateGate');
  const r = el.getBoundingClientRect();
  return {
    display: getComputedStyle(el).display,
    w: r.width,
    h: r.height,
    vw: innerWidth,
    vh: innerHeight,
    hint: getComputedStyle(document.getElementById('rotateHint')).display,
  };
});
console.log('portrait gate', gate);
ok(gate.display === 'flex', '竖屏：显示横屏引导页');
ok(gate.w === gate.vw && gate.h === gate.vh, '竖屏：引导页铺满屏幕');
ok(gate.hint === 'none', '竖屏：不再显示小字提示');
ok(await portrait.locator('#rotateFullscreen').isVisible(), '竖屏：提供全屏横屏按钮');
await portrait.screenshot({ path: `${dir}/m9-portrait-gate.png` });
// 点击后即使无法自动旋转，也要给出明确提示
await portrait.tap('#rotateFullscreen');
await portrait.waitForTimeout(900);
const tip = await portrait.evaluate(() => document.getElementById('rotateTip').textContent || '');
console.log('rotate tip', tip);
ok(tip.length > 0, '竖屏：全屏失败时保留手动旋转提示');

/* ---------------- 横竖屏切换：自动暂停 ---------------- */
const rot = await newMobile({ width: 844, height: 390 });
await enterGuest(rot);
await rot.tap('#mStart');
await rot.waitForTimeout(400);
if (await rot.locator('#briefStart').isVisible().catch(() => false)) {
  await rot.tap('#briefStart');
}
await rot.waitForTimeout(700);
const beforeRotate = await rot.evaluate(() => window.__game.game.state);
await rot.setViewportSize({ width: 390, height: 844 });
await rot.waitForTimeout(800);
const inPortrait = await rot.evaluate(() => ({
  state: window.__game.game.state,
  gate: getComputedStyle(document.getElementById('rotateGate')).display,
  compact: document.getElementById('stage').classList.contains('compact'),
}));
console.log('rotate to portrait', { beforeRotate, inPortrait });
ok(beforeRotate === 'playing' && inPortrait.state === 'paused', '旋转到竖屏：战斗自动暂停');
ok(inPortrait.gate === 'flex', '旋转到竖屏：显示横屏引导');
ok(!inPortrait.compact, '旋转到竖屏：退出 compact 布局');
await rot.screenshot({ path: `${dir}/m10-portrait-in-game.png` });
await rot.setViewportSize({ width: 844, height: 390 });
await rot.waitForTimeout(800);
const backLandscape = await rot.evaluate(() => ({
  state: window.__game.game.state,
  gate: getComputedStyle(document.getElementById('rotateGate')).display,
  compact: document.getElementById('stage').classList.contains('compact'),
}));
console.log('rotate back', backLandscape);
ok(backLandscape.gate === 'none', '转回横屏：引导页自动隐藏');
ok(backLandscape.compact, '转回横屏：恢复 compact 布局');
ok(backLandscape.state === 'paused', '转回横屏：保持暂停，由玩家继续');

console.log('console errors:', errors.length ? errors : 'none');
if (errors.length) fails.push(`页面报错 ${errors.length} 条`);
await browser.close();
if (fails.length) {
  console.log('\nFAILED:', fails);
  process.exit(1);
}
console.log('\nALL MOBILE CHECKS PASSED');
