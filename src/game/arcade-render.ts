import { drawAllyArt, drawEnemyArt } from './art';
import {
  ARCADE_H,
  ARCADE_W,
  BOUNCE_BALL_RADIUS,
  BOUNCE_BOUNDS,
  BOUNCE_LAUNCHER,
  BOUNCE_MIN_DRAG,
  CATCH_INVULNERABLE_TIME,
  CATCH_PLAYER_Y,
  REVERSE_LAYOUT,
  REVERSE_ENEMY_INFO,
  REVERSE_GUARD_INFO,
  getBounceLaunch,
  type ArcadeState,
  type BounceState,
  type CatchState,
  type ReverseState,
} from './arcade';

type C = CanvasRenderingContext2D;

function rounded(ctx: C, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient, stroke?: string) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function label(ctx: C, text: string, x: number, y: number, size = 20, color = '#fff7df', align: CanvasTextAlign = 'left') {
  ctx.font = `700 ${size}px "Microsoft YaHei", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function healthBar(ctx: C, x: number, y: number, w: number, ratio: number, color = '#86e5a8') {
  rounded(ctx, x - w / 2, y, w, 7, 3.5, '#172331cc');
  const fill = Math.max(0, Math.min(1, ratio));
  if (fill > 0) rounded(ctx, x - w / 2 + 1, y + 1, (w - 2) * fill, 5, 2.5, color);
}

function nightSky(ctx: C, top: string, bottom: string) {
  const gradient = ctx.createLinearGradient(0, 0, 0, ARCADE_H);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);
  ctx.fillStyle = '#d7f5e8';
  for (let i = 0; i < 48; i++) {
    const x = (i * 223 + 71) % ARCADE_W;
    const y = (i * 79 + 29) % 330;
    const r = i % 5 === 0 ? 1.7 : 0.8;
    ctx.globalAlpha = 0.25 + (i % 4) * 0.12;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawReverse(ctx: C, state: ReverseState, time: number, reduceFlash: boolean) {
  nightSky(ctx, '#102b38', '#18261f');

  for (let row = 0; row < 5; row++) {
    const y = REVERSE_LAYOUT.rowTop + row * REVERSE_LAYOUT.rowGap;
    const lane = ctx.createLinearGradient(150, y, 1170, y);
    lane.addColorStop(0, row % 2 ? '#254638' : '#294b3d');
    lane.addColorStop(1, row % 2 ? '#1a3835' : '#203f38');
    rounded(ctx, 154, y - 43, 1016, 86, 20, lane, '#5c79654d');
    ctx.strokeStyle = '#b9e5bd0d';
    ctx.lineWidth = 1;
    for (let x = 220; x < 1140; x += 100) {
      ctx.beginPath();
      ctx.moveTo(x, y - 36);
      ctx.lineTo(x, y + 36);
      ctx.stroke();
    }
    label(ctx, `${row + 1}`, 176, y, 16, '#a5c8af', 'center');
    ctx.fillStyle = '#b8f3d348';
    ctx.beginPath();
    ctx.moveTo(1148, y - 7);
    ctx.lineTo(1160, y);
    ctx.lineTo(1148, y + 7);
    ctx.fill();
  }

  // 左侧档案核心。
  ctx.save();
  ctx.translate(REVERSE_LAYOUT.coreX, 310);
  const coreGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, 110);
  coreGlow.addColorStop(0, '#ffd97830');
  coreGlow.addColorStop(1, '#ffd97800');
  ctx.fillStyle = coreGlow;
  ctx.fillRect(-120, -170, 240, 340);
  rounded(ctx, -61, -151, 122, 302, 20, '#263c48', '#a98c55');
  rounded(ctx, -48, -131, 96, 238, 12, '#172c37', '#54727a');
  for (let shelf = 0; shelf < 5; shelf++) {
    const y = -104 + shelf * 43;
    ctx.fillStyle = shelf % 2 ? '#d4b36c' : '#9fc9b0';
    ctx.fillRect(-35, y, 70, 5);
    ctx.fillStyle = '#e9dab744';
    for (let file = 0; file < 4; file++) ctx.fillRect(-31 + file * 16, y - 22, 11, 19);
  }
  label(ctx, '档', 0, 119, 25, '#ffe6a1', 'center');
  ctx.restore();
  healthBar(ctx, REVERSE_LAYOUT.coreX, 139, 124, state.coreHp / state.coreMaxHp, '#ffd176');
  label(ctx, `核心 ${Math.ceil(state.coreHp)}`, REVERSE_LAYOUT.coreX, 124, 15, '#ffe4a0', 'center');

  // 远程植物的攻击用亮点轨迹表现，不影响逻辑命中。
  for (const guard of state.guards) {
    const info = REVERSE_GUARD_INFO[guard.kind];
    if (info.range <= 0 || info.groundOnly || guard.attackTimer <= 0 || guard.attackTimer >= 0.2) continue;
    let target: ReverseState['enemies'][number] | undefined;
    for (const enemy of state.enemies) {
      if (enemy.row !== guard.row) continue;
      if (!target || Math.abs(enemy.x - guard.x) < Math.abs(target.x - guard.x)) target = enemy;
    }
    if (!target) continue;
    const progress = 1 - guard.attackTimer / 0.2;
    const y = REVERSE_LAYOUT.rowTop + guard.row * REVERSE_LAYOUT.rowGap - 19;
    const x = guard.x + 28 + (target.x - guard.x - 28) * progress;
    ctx.fillStyle = guard.kind === 'manbo' ? '#d9b6ffb0' : '#e5ffb4b0';
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const guard of state.guards) {
    const y = REVERSE_LAYOUT.rowTop + guard.row * REVERSE_LAYOUT.rowGap;
    ctx.save();
    ctx.translate(guard.x, y);
    ctx.scale(0.76, 0.76);
    if (!reduceFlash && guard.flash > 0) ctx.filter = 'brightness(1.45)';
    drawAllyArt(ctx, guard.kind, time + guard.id * 0.13, guard.attackTimer < 0.16 ? 'shoot' : 'idle');
    ctx.restore();
    const barColor = guard.kind === 'milkfrog' ? '#b5ef8f'
      : guard.kind === 'capybara' ? '#e8d08a'
        : guard.kind === 'tailorCat' ? '#a9d7ff'
          : guard.kind === 'manbo' ? '#d3b3f0' : '#efbd78';
    healthBar(ctx, guard.x, y - 55, 65, guard.hp / guard.maxHp, barColor);
  }

  for (const enemy of state.enemies) {
    const y = REVERSE_LAYOUT.rowTop + enemy.row * REVERSE_LAYOUT.rowGap - (enemy.kind === 'meowl' ? 12 : 0);
    ctx.save();
    ctx.translate(enemy.x, y);
    const scale = enemy.kind === 'hissCat' ? 0.77 : 0.72;
    ctx.scale(scale, scale);
    if (!reduceFlash && enemy.flash > 0) ctx.filter = 'brightness(1.6)';
    drawEnemyArt(ctx, enemy.kind, time + enemy.id * 0.09, enemy.attackTimer < 0.18 ? 'shoot' : 'idle', 1);
    ctx.restore();
    healthBar(ctx, enemy.x, y - 54, 60, enemy.hp / enemy.maxHp, '#f58d91');
  }

  rounded(ctx, 398, 583, 404, 25, 12, '#0e1d25cc', '#547064');
  const energyWidth = 344 * state.energy / state.maxEnergy;
  if (energyWidth > 0) rounded(ctx, 426, 591, energyWidth, 9, 4.5, '#e8cd67');
  label(ctx, '捣蛋值', 370, 596, 15, '#e7d896', 'right');
  label(ctx, `${Math.floor(state.energy)} / ${state.maxEnergy}`, 790, 596, 14, '#fff1b5', 'right');
}

function drawBounce(ctx: C, state: BounceState, time: number, reduceFlash: boolean) {
  const bg = ctx.createLinearGradient(0, 0, 0, ARCADE_H);
  bg.addColorStop(0, '#173c50');
  bg.addColorStop(0.55, '#205f67');
  bg.addColorStop(1, '#173f48');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

  ctx.fillStyle = '#b8fff008';
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    ctx.arc((i * 197 + 80) % ARCADE_W, (i * 83 + 50) % 520, 8 + i % 4 * 5, 0, Math.PI * 2);
    ctx.fill();
  }
  const b = BOUNCE_BOUNDS;
  rounded(ctx, b.left, b.top, b.right - b.left, b.bottom - b.top, 26, '#0c263021', '#8bd5c080');
  ctx.strokeStyle = '#d2ffe457';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(b.left + 28, b.top + 2);
  ctx.lineTo(b.right - 28, b.top + 2);
  ctx.stroke();

  for (const target of state.targets) {
    ctx.save();
    ctx.translate(target.x, target.y);
    const aura = ctx.createRadialGradient(0, 0, target.r * 0.2, 0, 0, target.r + 15);
    aura.addColorStop(0, '#ffe78920');
    aura.addColorStop(1, '#ffe78900');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, target.r + 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d8efa65c';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, target.r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    const scale = target.r * 2 / 96;
    ctx.scale(scale, scale);
    drawEnemyArt(ctx, target.kind, time + target.id * 0.17, 'idle', 1);
    ctx.restore();
  }

  // 奶蛙发射器。
  ctx.save();
  ctx.translate(BOUNCE_LAUNCHER.x, BOUNCE_LAUNCHER.y);
  ctx.fillStyle = '#0b202e88';
  ctx.beginPath();
  ctx.ellipse(0, 43, 66, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  drawAllyArt(ctx, 'milkfrog', time, state.aim || state.ball ? 'shoot' : 'idle');
  ctx.restore();

  if (state.aim) {
    const aim = state.aim;
    const launch = getBounceLaunch(aim.startX, aim.startY, aim.x, aim.y);
    const valid = launch.length >= BOUNCE_MIN_DRAG;
    const length = 90 + launch.power * 125;
    const norm = launch.length > 0 ? 1 / launch.length : 0;
    const dx = launch.length > 0 ? (aim.x - aim.startX) * norm : 0;
    const dy = launch.length > 0 ? (aim.y - aim.startY) * norm : -1;
    const sx = BOUNCE_LAUNCHER.x;
    const sy = BOUNCE_LAUNCHER.y - 43;
    const ex = sx + dx * length;
    const ey = sy + dy * length;
    ctx.strokeStyle = valid ? '#fff2a9' : '#b4c1c5';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 9]);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);
    if (valid) {
      ctx.fillStyle = '#fff2a9';
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - dx * 18 - dy * 8, ey - dy * 18 + dx * 8);
      ctx.lineTo(ex - dx * 18 + dy * 8, ey - dy * 18 - dx * 8);
      ctx.closePath();
      ctx.fill();
    }
    rounded(ctx, 878, 544, 210, 24, 12, '#102a35dd', '#709e98');
    if (launch.power > 0) rounded(ctx, 883, 550, 200 * launch.power, 12, 6, valid ? '#f3d77a' : '#899b9c');
    label(ctx, valid ? `力度 ${Math.round(launch.power * 100)}%` : '短拖取消', 1098, 556, 15, valid ? '#fff0b1' : '#b4c1c5');
  }

  if (state.ball) {
    const ball = state.ball;
    const speed = Math.max(1, Math.hypot(ball.vx, ball.vy));
    for (let i = reduceFlash ? 0 : 3; i >= 1; i--) {
      ctx.globalAlpha = 0.07 + (3 - i) * 0.05;
      ctx.fillStyle = '#eaffbc';
      ctx.beginPath();
      ctx.arc(ball.x - ball.vx / speed * i * 10, ball.y - ball.vy / speed * i * 10, BOUNCE_BALL_RADIUS - i, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const bubble = ctx.createRadialGradient(ball.x - 4, ball.y - 5, 1, ball.x, ball.y, BOUNCE_BALL_RADIUS + 3);
    bubble.addColorStop(0, '#ffffff');
    bubble.addColorStop(0.3, '#e9ffb7');
    bubble.addColorStop(1, '#75d6b5');
    ctx.fillStyle = bubble;
    ctx.strokeStyle = '#315d50';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BOUNCE_BALL_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#315047';
    ctx.beginPath();
    ctx.arc(ball.x - 4, ball.y - 1, 1.5, 0, Math.PI * 2);
    ctx.arc(ball.x + 4, ball.y - 1, 1.5, 0, Math.PI * 2);
    ctx.fill();
    if (ball.combo > 1) label(ctx, `${ball.combo} 连击`, ball.x, ball.y - 28, 17, '#fff0a2', 'center');
  }

  label(ctx, '笑泡', 72, 75, 18, '#d6f7db');
  for (let i = 0; i < 6; i++) {
    ctx.globalAlpha = i < state.ballsLeft ? 1 : 0.18;
    ctx.fillStyle = '#dffca8';
    ctx.beginPath();
    ctx.arc(127 + i * 25, 75, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  label(ctx, `剩余目标 ${state.targets.length}`, 1125, 75, 18, '#e5f5c9', 'right');
}

function drawCatch(ctx: C, state: CatchState, time: number) {
  nightSky(ctx, '#111a3c', '#274c50');
  const moon = ctx.createRadialGradient(1000, 102, 10, 1000, 102, 75);
  moon.addColorStop(0, '#fffbd9');
  moon.addColorStop(0.55, '#f6e6a6');
  moon.addColorStop(1, '#e9cf7900');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(1000, 102, 75, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5c9';
  ctx.beginPath();
  ctx.arc(1000, 102, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8cea51f';
  ctx.beginPath();
  ctx.arc(986, 90, 9, 0, Math.PI * 2);
  ctx.arc(1018, 117, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#183a3d';
  ctx.beginPath();
  ctx.moveTo(0, 455);
  for (let x = 0; x <= ARCADE_W; x += 120) ctx.lineTo(x, 445 + Math.sin(x * 0.017) * 24);
  ctx.lineTo(ARCADE_W, ARCADE_H);
  ctx.lineTo(0, ARCADE_H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#102d31';
  ctx.fillRect(0, 553, ARCADE_W, 67);
  ctx.strokeStyle = '#77b29a44';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 554);
  ctx.lineTo(ARCADE_W, 554);
  ctx.stroke();

  for (const item of state.items) {
    if (item.kind === 'hazard') {
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.strokeStyle = '#ff9b955e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, item.r + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.scale(0.57, 0.57);
      drawEnemyArt(ctx, 'sticker', time + item.id * 0.1, 'idle');
      ctx.restore();
      continue;
    }
    const gold = item.kind === 'gold';
    const glow = ctx.createRadialGradient(item.x - 6, item.y - 7, 2, item.x, item.y, item.r + 8);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.25, gold ? '#fff2a4' : '#b8f6d4');
    glow.addColorStop(1, gold ? '#eab94b' : '#4cb99d');
    ctx.fillStyle = glow;
    ctx.strokeStyle = gold ? '#9e6e2f' : '#296e66';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    label(ctx, gold ? '★' : '+', item.x, item.y + 1, gold ? 27 : 30, gold ? '#9a672c' : '#287467', 'center');
  }

  ctx.save();
  ctx.translate(state.playerX, CATCH_PLAYER_Y);
  if (state.invulnerable > 0) {
    ctx.globalAlpha = 0.62;
    ctx.strokeStyle = '#c5f8ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -4, 55, 67, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawAllyArt(ctx, 'milkfrog', time, state.invulnerable > CATCH_INVULNERABLE_TIME - 0.2 ? 'puff' : 'idle');
  ctx.restore();

  label(ctx, '生命', 54, 57, 18, '#d5e7e6');
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < state.lives ? '#ffadac' : '#ffffff18';
    ctx.beginPath();
    ctx.arc(116 + i * 28, 57, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  label(ctx, `${state.timeLeft.toFixed(1)}s`, 1148, 57, 20, '#fff2c2', 'right');
  if (state.combo > 1) label(ctx, `${state.combo} 连热度`, ARCADE_W / 2, 60, 24, '#fff0a1', 'center');
  if (state.invulnerable > 0) label(ctx, '无敌', state.playerX, CATCH_PLAYER_Y - 82, 14, '#c9f6ff', 'center');
}

/**
 * 在 1200×620 的逻辑画布上绘制 reverse / bounce / catch。
 * match / pipes 使用 DOM，调用本函数会直接返回且不清空画布。
 */
export function renderArcade(ctx: C, state: ArcadeState, time = state.elapsed, reduceFlash = false): void {
  if (state.id === 'match' || state.id === 'pipes') return;
  ctx.save();
  ctx.clearRect(0, 0, ARCADE_W, ARCADE_H);
  if (state.id === 'reverse') drawReverse(ctx, state, time, reduceFlash);
  else if (state.id === 'bounce') drawBounce(ctx, state, time, reduceFlash);
  else drawCatch(ctx, state as CatchState, time);
  ctx.restore();
}
