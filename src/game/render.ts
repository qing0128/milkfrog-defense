import nightUrl from '../assets/night-courtyard.webp';
import particleUrl from '../assets/combat-particles.webp';
import { drawAllyArt, drawEnemyArt, drawEnemyMark, drawItemArt } from './art';
import { paintCourtyard } from './courtyard';
import { paintBoard } from './board-art';
import { endlessTheme } from './endless';
import { SCENERY, sceneryForLevel, type SceneryId } from './scenery';
import { cellCX, rowCY, type Game } from './game';
import { FROG_WINDUP, HISS_CHARGE_TIME, isFrog, ITEM_INFO, MEOWL_CLIMB_TIME, MEOWL_ESCAPE_STEP, MEOWL_GROUND_TIME, MIRROR_OPEN_TIME, PIPE_WARNING, RHYTHM_SLIDE, RHYTHM_WARNING, TAILOR_CHANNEL_TIME, TERRAIN_INFO, TOOLBOX_MAX_HP, UNIT_DEFS } from './data';
import { BOARD_X, BOARD_Y, CANVAS_H, CANVAS_W, CELL, COLS, ROWS } from './types';
import type { Effect, Enemy, TerrainId, Unit } from './types';
import type { Mood } from './art';

function rnd(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function ease(t: number) {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

const attackPoses: Record<string, { step: number; lift: number; lean: number; squash: number }> = {
  shieldDog: { step: 24, lift: 9, lean: 0.23, squash: 0.1 },
  rockShield: { step: 14, lift: 2, lean: 0.13, squash: 0.18 },
  windShield: { step: 24, lift: 12, lean: 0.22, squash: 0.05 },
  dragon: { step: 13, lift: 4, lean: .19, squash: .07 },
  bananaCat: { step: 5, lift: 5, lean: -0.11, squash: 0.14 },
  manbo: { step: 6, lift: 11, lean: 0.2, squash: 0.05 },
  rooster: { step: 12, lift: 13, lean: 0.14, squash: 0.06 },
};

const particleColors = ['mint', 'gold', 'wind', 'ice', 'violet', 'rose', 'pearl'] as const;
type ParticleColor = typeof particleColors[number];
const impactColors: Record<string, ParticleColor> = {
  soft: 'mint', metal: 'ice', body: 'gold', ball: 'gold', water: 'ice',
  beat: 'violet', holy: 'gold', rift: 'violet', enemy: 'rose',
};
const particleShapes = ['star', 'flare', 'slash', 'smoke', 'glow'] as const;
type ParticleShape = typeof particleShapes[number];

export class Renderer {
  ctx: CanvasRenderingContext2D;
  bg: HTMLCanvasElement;
  time = 0;
  private particles = new Image();
  private scale = 1;
  private scenery: SceneryId = 'courtyard';
  private images = new Map<string, HTMLImageElement>();
  private failedImages = new Set<string>();
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  constructor(public canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.scale = Math.min(window.innerHeight <= 560 ? 1.5 : 2, Math.max(1.25, window.devicePixelRatio || 1));
    canvas.width = Math.round(CANVAS_W * this.scale);
    canvas.height = Math.round(CANVAS_H * this.scale);
    this.bg = document.createElement('canvas');
    this.bg.width = canvas.width;
    this.bg.height = canvas.height;
    canvas.dataset.scenery = this.scenery;
    this.paintBg();
    this.particles.src = particleUrl;
  }

  private sceneryImage(url: string, scene: SceneryId): HTMLImageElement | undefined {
    if (this.failedImages.has(url)) return undefined;
    let image = this.images.get(url);
    if (!image) {
      image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        const current = SCENERY[this.scenery];
        if (current.photo === url || current.surface === url || url === nightUrl) this.paintBg();
      };
      image.onerror = () => {
        this.images.delete(url);
        this.failedImages.add(url);
        if (this.scenery === scene) this.paintBg();
      };
      this.images.set(url, image);
      image.src = url;
    }
    return image.complete && image.naturalWidth > 0 ? image : undefined;
  }

  private paintBg() {
    const c = this.bg.getContext('2d')!;
    const id = this.scenery;
    const scene = SCENERY[id];
    let photo = this.sceneryImage(scene.photo, id);
    if (!photo && this.failedImages.has(scene.photo)) photo = this.sceneryImage(nightUrl, id);
    const surface = this.sceneryImage(scene.surface, id);
    c.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    c.fillStyle = scene.tint;
    c.fillRect(0, 0, CANVAS_W, CANVAS_H);
    if (photo) {
      c.drawImage(photo, 0, 0, CANVAS_W, CANVAS_H);
    } else if (id === 'courtyard') {
      paintCourtyard(c);
    }

    const depth = c.createLinearGradient(0, 0, 0, CANVAS_H);
    depth.addColorStop(0, '#16233624');
    depth.addColorStop(.65, '#15263912');
    depth.addColorStop(1, '#101c2aa8');
    c.fillStyle = depth;
    c.fillRect(0, 0, CANVAS_W, CANVAS_H);
    paintBoard(c, id, surface);

    c.font = 'bold 15px "Microsoft YaHei", sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#101b26ce';
    c.beginPath();
    c.roundRect(24, 15, 137, 29, 6);
    c.fill();
    c.fillStyle = scene.edge;
    c.fillText(scene.name, 92, 35);
    if (id === 'observatory' && photo) {
      c.fillStyle = '#162038e8';
      c.beginPath();
      c.roundRect(13, CANVAS_H - 30, 155, 20, 4);
      c.fill();
      c.fillStyle = '#f1ecff';
      c.font = '10px sans-serif';
      c.fillText('ESO/B. Tafreshi (twanight.org)', 90, CANVAS_H - 16);
    }
  }

  private drawWeather(g: Game) {
    const id = this.scenery;
    if (g.reduceFlash || this.reducedMotion.matches || (id !== 'workshop' && id !== 'snow') ||
      (g.state !== 'playing' && g.state !== 'paused')) return;
    const ctx = this.ctx;
    const snowing = id === 'snow';
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, BOARD_X - 17, CANVAS_H);
    ctx.rect(BOARD_X + COLS * CELL + 17, 0, CANVAS_W, CANVAS_H);
    ctx.rect(BOARD_X - 17, BOARD_Y + ROWS * CELL + 26, COLS * CELL + 34, CANVAS_H);
    ctx.clip();
    ctx.beginPath();
    for (let i = 0; i < 82; i++) {
      const y = (rnd(i + 12) * CANVAS_H + this.time * (snowing ? 21 + rnd(i) * 19 : 440 + rnd(i) * 90)) % CANVAS_H;
      const x = rnd(i + 613) * CANVAS_W - (snowing ? Math.sin(this.time + i) * 12 : y * .22);
      if (snowing) {
        ctx.moveTo(x + 1.8, y);
        ctx.arc(x, y, 0.55 + rnd(i + 780) * 1.2, 0, Math.PI * 2);
      } else {
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4, y + 16);
      }
    }
    ctx.fillStyle = '#e2f0ff85';
    ctx.strokeStyle = '#b5d4e63e';
    ctx.lineWidth = 1;
    if (snowing) ctx.fill();
    else ctx.stroke();
    ctx.restore();
  }

  private drawCourtyardLights(g: Game) {
    if (g.state !== 'playing' && g.state !== 'paused') return;
    const ctx = this.ctx;
    const next = g.nextWave;
    const arrival = g.time - g.bossArrivedAt;
    const finalWave = g.time - g.finalWaveAt;
    ctx.save();
    if (!g.reduceFlash) {
      for (let row = 0; row < ROWS; row++) {
        const y = rowCY(row);
        const x = BOARD_X + COLS * CELL + 6;
        const charge = next?.spawns.some((spawn) => spawn.row === row) && next.at - g.time < 7;
        const beam = ctx.createRadialGradient(x, y, 2, x, y, charge ? 35 : 17);
        beam.addColorStop(0, charge ? '#ffd687a2' : '#94e9d048');
        beam.addColorStop(1, '#96f6e000');
        ctx.fillStyle = beam;
        ctx.fillRect(x - 36, y - 36, 72, 72);
      }
    }
    if (!g.reduceFlash && this.scenery === 'courtyard') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, BOARD_X - 9, CANVAS_H);
      ctx.rect(BOARD_X + COLS * CELL + 9, 0, CANVAS_W, CANVAS_H);
      ctx.rect(0, BOARD_Y + ROWS * CELL + 12, CANVAS_W, 73);
      ctx.clip();
      for (let i = 0; i < 5; i++) {
        const x = 55 + i * 262 + Math.sin(this.time * 0.22 + i) * 100;
        const y = 280 + (i % 3) * 126 + Math.sin(this.time * 0.35 + i * 2) * 26;
        const fog = ctx.createRadialGradient(x, y, 0, x, y, 157);
        fog.addColorStop(0, '#9acccc36');
        fog.addColorStop(1, '#9acccc00');
        ctx.fillStyle = fog;
        ctx.fillRect(x - 160, y - 160, 320, 320);
      }
      for (let i = 0; i < 15; i++) {
        const t = this.time * (8 + i % 3);
        const y = CANVAS_H - ((i * 71 + t) % CANVAS_H);
        const x = i < 8 ? 23 + i * 18 : 1093 + (i % 5) * 20;
        ctx.globalAlpha = 0.25 + Math.sin(this.time + i) ** 2 * 0.34;
        ctx.fillStyle = i < 8 ? '#ffd589' : '#b4ffe5';
        ctx.beginPath();
        ctx.arc(x + Math.sin(this.time * 0.85 + i) * 13, y, 1 + i % 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const [i, x, y] of [[0, 122, 195], [1, 1142, 201], [2, 1155, 430], [3, 92, 504]]) {
        const swing = Math.sin(this.time * 0.68 + i * 1.29) * 0.11;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(swing);
        ctx.strokeStyle = '#806b50';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 15);
        ctx.stroke();
        const lamplight = ctx.createRadialGradient(0, 22, 2, 0, 22, 37);
        lamplight.addColorStop(0, '#ffdf8f80');
        lamplight.addColorStop(1, '#edb27300');
        ctx.fillStyle = lamplight;
        ctx.fillRect(-37, -15, 74, 74);
        ctx.fillStyle = '#bc8552';
        ctx.fillRect(-7, 14, 14, 3);
        ctx.fillStyle = '#fcd78b';
        ctx.fillRect(-5, 17, 10, 11);
        ctx.fillStyle = '#7d5841';
        ctx.fillRect(-7, 28, 14, 3);
        ctx.restore();
      }
      ctx.strokeStyle = '#63848089';
      for (let i = 0; i < 8; i++) {
        const side = i % 2 ? 1 : -1;
        const x = side === 1 ? CANVAS_W - 2 : 0;
        const y = 57 + Math.floor(i / 2) * 30;
        const sway = Math.sin(this.time * 0.7 + i * 1.25) * 7;
        ctx.lineWidth = 2 + i % 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x - 29 * side, y + 25, x - (45 + 3 * i) * side, y + 17 + sway);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (next && next.at - g.time <= 7) {
      const lanes = new Set(next.spawns.map((spawn) => spawn.row));
      for (const row of lanes) {
        const x = BOARD_X + COLS * CELL + 25;
        const y = rowCY(row);
        const glow = ctx.createRadialGradient(x, y, 3, x, y, 46);
        glow.addColorStop(0, '#ffd18bb2');
        glow.addColorStop(1, '#ffab4100');
        ctx.fillStyle = glow;
        ctx.fillRect(x - 46, y - 46, 92, 92);
        ctx.fillStyle = '#ffe2a7';
        ctx.fillRect(x - 2, y - 15, 4, 30);
      }
    }
    if (!g.reduceFlash && arrival >= 0 && arrival < 1.7) {
      const power = Math.sin(Math.PI * Math.min(1, arrival / 1.7)) * 0.75;
      const rim = ctx.createLinearGradient(780, 0, CANVAS_W, 0);
      rim.addColorStop(0, '#101b2700');
      rim.addColorStop(0.67, '#58373866');
      rim.addColorStop(1, '#ffb767a8');
      ctx.globalAlpha = power;
      ctx.fillStyle = rim;
      ctx.fillRect(780, 0, 420, CANVAS_H);
    }
    if (finalWave >= 0 && finalWave < 2.25) {
      ctx.globalAlpha = g.reduceFlash ? 0.67 : 0.8 * (1 - ease((finalWave - 0.45) / 1.8));
      ctx.strokeStyle = '#ffd77e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(BOARD_X - 9, BOARD_Y - 8, COLS * CELL + 18, ROWS * CELL + 15, 12);
      this.strokeGlow('#e3a956', '#ffe59e', 2.5, !g.reduceFlash);
    }
    ctx.restore();
  }

  private drawGroundShadow(x: number, y: number, width: number, strength: number) {
    const ctx = this.ctx;
    const gradient = ctx.createRadialGradient(x, y, 1, x, y, width);
    gradient.addColorStop(0, `rgba(4, 12, 18, ${strength})`);
    gradient.addColorStop(0.58, `rgba(4, 12, 18, ${strength * 0.6})`);
    gradient.addColorStop(1, 'rgba(4, 12, 18, 0)');
    ctx.save();
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(x, y, width, width * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#030c14';
    ctx.globalAlpha = strength * 0.63;
    ctx.beginPath();
    ctx.ellipse(x - 4, y + 1.5, width * 0.4, width * 0.105, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawCharacterAura(x: number, y: number, color: string, strength = 1) {
    const ctx = this.ctx;
    const pulse = 0.84 + Math.sin(this.time * 2.6 + x * 0.03) * 0.16;
    const radius = 62 * strength * pulse;
    const glow = ctx.createRadialGradient(x, y - 5, 3, x, y - 5, radius);
    glow.addColorStop(0, `rgba(${color},.2)`);
    glow.addColorStop(.52, `rgba(${color},.09)`);
    glow.addColorStop(1, `rgba(${color},0)`);
    ctx.save();
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(x, y - 4, radius, radius * .9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(${color},.26)`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(x, y - 4, radius * .62, radius * .54, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawAmbientMotes(g: Game) {
    if (g.reduceFlash || g.state !== 'playing') return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const seed = i * 97.31;
      const x = BOARD_X - 60 + ((seed * 11.7 + this.time * (6 + (i % 5) * 1.6)) % (COLS * CELL + 120));
      const y = BOARD_Y + ((seed * 7.9 + this.time * (9 + (i % 4) * 2.2)) % (ROWS * CELL));
      const alpha = .05 + .05 * Math.sin(this.time * 1.6 + i * 1.9);
      if (alpha <= 0) continue;
      ctx.fillStyle = `rgba(170,255,215,${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.2 + (i % 3) * .7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawCinematicOverlay(g: Game) {
    if (g.state !== 'playing' && g.state !== 'paused') return;
    const ctx = this.ctx;
    const vignette = ctx.createRadialGradient(CANVAS_W * .52, CANVAS_H * .46, CANVAS_H * .3, CANVAS_W * .52, CANVAS_H * .46, CANVAS_W * .64);
    vignette.addColorStop(0, 'rgba(3,10,14,0)');
    vignette.addColorStop(.72, 'rgba(3,10,14,.08)');
    vignette.addColorStop(1, 'rgba(3,10,14,.42)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    const shade = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    shade.addColorStop(0, 'rgba(2,9,13,.34)');
    shade.addColorStop(.16, 'rgba(2,9,13,0)');
    shade.addColorStop(.86, 'rgba(2,9,13,0)');
    shade.addColorStop(1, 'rgba(2,9,13,.28)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    if (g.reduceFlash) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const t = this.time;
    for (let i = 0; i < 5; i++) {
      const x = 70 + i * 258 + Math.sin(t * .17 + i * 1.7) * 84;
      const ray = ctx.createLinearGradient(x, 0, x + 160, CANVAS_H);
      ray.addColorStop(0, 'rgba(130,225,255,0)');
      ray.addColorStop(.42, 'rgba(130,225,255,.06)');
      ray.addColorStop(1, 'rgba(130,225,255,0)');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 74, 0);
      ctx.lineTo(x + 218, CANVAS_H);
      ctx.lineTo(x + 132, CANVAS_H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  render(g: Game, hoverUnitId: number | null, dt: number) {
    const ctx = this.ctx;
    if (g.state !== 'paused') this.time += dt;
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.save();
    if (g.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
    }
    const theme = g.isEndless ? endlessTheme(g.waveIdx + 1) : undefined;
    const scenery = sceneryForLevel(theme?.id ?? g.levelId);
    if (scenery !== this.scenery) {
      this.scenery = scenery;
      this.canvas.dataset.scenery = scenery;
      this.paintBg();
    }
    ctx.drawImage(this.bg, 0, 0, CANVAS_W, CANVAS_H);
    this.drawWeather(g);
    this.drawCourtyardLights(g);

    this.drawArena(g);
    this.drawTerrain(g);
    if (g.levelId === 1 && g.waveIdx <= 0 && g.state === 'playing') this.drawOpeningHints(g);
    this.drawWaveRoutes(g);
    const entrance = g.breach?.row ?? g.entranceThreatRow;
    if (entrance !== undefined) {
      const y = rowCY(entrance);
      ctx.fillStyle = g.breach ? '#933e33' : '#574133';
      ctx.beginPath();
      ctx.roundRect(BOARD_X - 120, y - 15, 110, 30, 5);
      ctx.fill();
      ctx.fillStyle = '#ffdfae';
      ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(g.breach ? '入口失守' : '有怪临近', BOARD_X - 65, y + 5);
    }
    this.drawMoveTargets(g);
    this.drawSpecialTargets(g);
    this.drawPeels(g);
    this.drawPickups(g);

    if (g.boss && g.boss.chargeT > 0) {
      const hiss = g.boss.defId === 'bossCat';
      const move = g.boss.move;
      const label = move === 'pounce' ? '贴地猫扑' : move === 'bubbleRoll' ? '滚泡 · 前排承伤'
        : hiss ? '哈气 · 可打断' : '笑声预警';
      for (const row of g.boss.chargeRows) {
        const y = BOARD_Y + row * CELL;
        const width = COLS * CELL;
        const duration = move === 'pounce' ? 2.25 : move === 'bubbleRoll' ? 2.7 : hiss ? HISS_CHARGE_TIME : 2.8;
        const remaining = Math.min(1, g.boss.chargeT / duration);
        const warning = hiss ? '#ff867a' : '#ffd081';
        ctx.save();
        const band = ctx.createLinearGradient(0, y, 0, y + CELL);
        band.addColorStop(0, warning + '65');
        band.addColorStop(.24, '#65202c55');
        band.addColorStop(.77, '#65202c55');
        band.addColorStop(1, warning + '76');
        ctx.fillStyle = band;
        ctx.fillRect(BOARD_X + 2, y + 3, width - 4, CELL - 6);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = warning;
        ctx.strokeRect(BOARD_X + 3, y + 4, width - 6, CELL - 8);
        ctx.fillStyle = '#341e2a';
        ctx.beginPath();
        ctx.roundRect(BOARD_X + 8, y + 10, 194, 30, 5);
        ctx.fill();
        ctx.fillStyle = '#fff2db';
        ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${label}  ${g.boss.chargeT.toFixed(1)}s`, BOARD_X + 17, y + 31);
        ctx.fillStyle = warning;
        ctx.fillRect(BOARD_X + 6, y + CELL - 9, (width - 12) * remaining, 3);
        ctx.globalAlpha = g.reduceFlash ? .31 : .26 + .35 * (1 - remaining);
        ctx.beginPath();
        for (let i = 4; i < 18; i++) {
          const x = BOARD_X + i * 49;
          ctx.moveTo(x + 10, y + 39);
          ctx.lineTo(x, y + 50);
          ctx.lineTo(x + 10, y + 61);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    // 选中单位脚环
    if (g.selectedUnitId) {
      const u = g.units.find((x) => x.id === g.selectedUnitId);
      if (u) {
        ctx.save();
        if (isFrog(u.defId)) {
          const from = cellCX(u.col);
          const width = BOARD_X + COLS * CELL - from;
          ctx.fillStyle = '#93ffac24';
          ctx.fillRect(from, rowCY(u.row) - 35, width, 70);
          ctx.strokeStyle = '#a9ffc080';
          ctx.setLineDash([6, 7]);
          ctx.strokeRect(from, rowCY(u.row) - 35, width, 70);
          const target = u.frogShot ? g.enemies.find((e) => e.id === u.frogShot?.target) : g.frogTarget(u);
          if (target && !u.frogShot?.skill) this.drawFrogLock(target.x, rowCY(target.row) + 28, 19, '#b7efbf');
          if (g.enemies.some((e) => e.hp > 0 && e.row === u.row && e.x < from)) {
            ctx.fillStyle = '#ffc8aa';
            ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('← 后方有敌', BOARD_X + 8, rowCY(u.row) + 27);
          }
        }
        ctx.strokeStyle = 'rgba(255, 220, 120, 0.95)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.ellipse(cellCX(u.col), rowCY(u.row) + 40, 30, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    this.drawBattleLighting(g);

    // 敌人（首领先画，避免挡住前排）
    for (const effect of g.effects) {
      const enemy = g.defeatPoses.get(effect);
      if (enemy) this.drawDefeatPose(enemy, effect.t - (effect.delay ?? 0), g.reduceFlash);
    }
    const boss = g.enemies.find((e) => e.isBoss);
    if (boss) this.drawEnemy(g, boss);
    for (const e of g.enemies) if (!e.isBoss) this.drawEnemy(g, e);

    // 友军
    for (const u of g.units) this.drawUnit(g, u, u.id === hoverUnitId);
    if (g.frogPreview) this.drawFrogPreview(g);
    for (const u of g.units) {
      if (!u.frogShot?.skill) continue;
      const target = g.enemies.find((e) => e.id === u.frogShot?.target);
      if (!target) continue;
      const r = 24 + 29 * Math.max(0, (u.frogShot.at - g.time) / FROG_WINDUP);
      this.drawFrogLock(target.x, rowCY(target.row) + 29 - target.altitude * 48, r, '#ffe7a1');
    }
    this.drawPlacement(g);

    // 篮球
    this.drawBalls(g);

    // 特效
    this.drawEffects(g);

    // 拍打标记
    this.drawMarkers(g);

    ctx.restore();

    this.drawAmbientMotes(g);
    this.drawCinematicOverlay(g);

    // 试验提示（画布底部文字，不挡战斗）
    if (g.state === 'playing' && g.time < 3.5 && g.level) {
      ctx.globalAlpha = Math.min(1, (3.5 - g.time) / 0.8);
      ctx.fillStyle = '#c6e0d3';
      ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(g.level.subtitle, BOARD_X + (COLS * CELL) / 2, CANVAS_H - 18);
      ctx.globalAlpha = 1;
    }
  }

  private drawFrogPreview(g: Game) {
    const p = g.frogPreview!;
    const ctx = this.ctx;
    const color = p.route === 'divine' ? '#ffe3a5' : '#ff9dd9';
    const cx = cellCX(p.keep.col), cy = rowCY(p.keep.row);
    ctx.save();
    ctx.fillStyle = color + '36';
    ctx.fillRect(cx, cy - 33, BOARD_X + COLS * CELL - cx, 66);
    ctx.strokeStyle = color;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(cx, cy - 33, BOARD_X + COLS * CELL - cx, 66);
    ctx.setLineDash([]);
    if (p.route === 'divine') {
      for (const row of [p.keep.row - 1, p.keep.row + 1]) {
        const guard = g.units.filter((u) => u.row === row && !p.trio.units.includes(u) && u.hp > 0).sort((a, b) => b.col - a.col)[0];
        if (guard) this.drawFrogLock(cellCX(guard.col), rowCY(row) + 27, 25, '#ffe8ae');
      }
    }
    const [first, middle, last] = p.trio.units;
    ctx.beginPath();
    ctx.moveTo(cellCX(first.col), rowCY(first.row));
    ctx.lineTo(cellCX(middle.col), rowCY(middle.row));
    ctx.lineTo(cellCX(last.col), rowCY(last.row));
    this.strokeGlow(color, color, 3, !g.reduceFlash);
    for (const unit of p.trio.units) {
      const x = cellCX(unit.col), y = rowCY(unit.row);
      const kept = unit === p.keep;
      ctx.fillStyle = kept ? color + '4b' : '#122532b8';
      ctx.strokeStyle = kept ? color : '#c7ccb5';
      ctx.lineWidth = kept ? 3 : 1.3;
      ctx.beginPath();
      ctx.roundRect(x - 44, y - 45, 88, 90, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = kept ? '#fff0c5' : '#e7e5d5';
      ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(kept ? '保留' : '腾空', x, y + 35);
    }
    ctx.translate(cx, cy + 3);
    ctx.scale(0.85, 0.85);
    drawAllyArt(ctx, p.route === 'divine' ? 'divineFrog' : 'demonFrog', this.time, 'idle', 0, undefined, undefined, true);
    ctx.restore();
  }

  private drawFrogLock(x: number, y: number, size: number, color: string) {
    const ctx = this.ctx;
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(x, y, size, size * 0.43, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x - 4, y - size * 0.43 - 7);
    ctx.lineTo(x, y - size * 0.43 - 1);
    ctx.lineTo(x + 4, y - size * 0.43 - 7);
    ctx.stroke();
    ctx.restore();
  }

  private drawOpeningHints(g: Game) {
    const ctx = this.ctx;
    ctx.save();
    for (const [id, col, name, color] of [
      ['milkfrog', 2, '奶蛙后排', '#b7f4c9'],
      ['shieldDog', 5, '刀盾前排', '#ffe3a1'],
    ] as const) {
      if (g.units.some((unit) => unit.row === 2 && (unit.defId === id || unit.col === col))) continue;
      const x = cellCX(col), y = rowCY(2);
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.strokeRect(x - 41, y - 40, 82, 80);
      ctx.fillStyle = '#122836';
      ctx.fillRect(x - 39, y + 21, 78, 22);
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
      ctx.fillText(name, x, y + 36);
    }
    ctx.restore();
  }

  private drawPlacement(g: Game) {
    const { cardSelected: id, hoverRow: row, hoverCol: col } = g;
    if (!id || g.state !== 'playing' || row < 0 || col < 0) return;
    const ctx = this.ctx;
    const issue = g.placementIssue(row, col, id);
    const x = BOARD_X + col * CELL;
    const y = BOARD_Y + row * CELL;
    ctx.save();
    ctx.fillStyle = issue ? '#a636344d' : '#c8ff9a4d';
    ctx.fillRect(BOARD_X, y + CELL - 3, COLS * CELL, 3);
    ctx.fillStyle = issue ? '#a6363466' : '#c8ff9a59';
    ctx.strokeStyle = issue ? '#ffb7a1' : '#e4ffb6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 4, CELL - 8, CELL - 8, 11);
    ctx.fill();
    ctx.stroke();
    if (issue) {
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 36, y + 36);
      ctx.lineTo(x + 64, y + 64);
      ctx.moveTo(x + 64, y + 36);
      ctx.lineTo(x + 36, y + 64);
      ctx.stroke();
    } else {
      this.drawGroundShadow(cellCX(col), rowCY(row) + 38, 43, 0.62);
      ctx.globalAlpha = 0.72;
      ctx.translate(cellCX(col), rowCY(row) + 4);
      ctx.scale(0.86, 0.86);
      drawAllyArt(ctx, id, this.time, 'idle');
    }
    ctx.restore();
  }

  private drawWaveRoutes(g: Game) {
    if (g.state !== 'playing') return;
    const next = g.nextWave;
    const rows = new Set(next && next.at - g.time <= 7 ? next.spawns.map((spawn) => spawn.row) : []);
    const arriving = g.isEndless && !next ? g.spawnQueue : [];
    for (const spawn of arriving) {
      if (spawn.at - g.time <= 4.5) rows.add(spawn.row);
    }
    if (!rows.size) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
    for (const row of rows) {
      const x = BOARD_X + COLS * CELL + 34;
      const y = rowCY(row);
      ctx.fillStyle = '#132a31ef';
      ctx.beginPath();
      ctx.roundRect(x - 28, y - 13, 56, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#ffda94';
      ctx.fillText('‹ 来袭', x, y + 5);
    }
    ctx.restore();
  }

  private drawSpecialTargets(g: Game) {
    const ctx = this.ctx;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
    for (const e of g.enemies) {
      if (!e.move || !e.moveCells || e.chargeT <= 0) continue;
      for (const { row, col } of e.moveCells) {
        const x = cellCX(col), y = rowCY(row);
        const peel = e.move === 'peel';
        const color = peel ? '#ffe191' : e.move === 'bubble' ? '#c4ffa1' : '#ffae9d';
        ctx.fillStyle = color + '38';
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(x - 46, y - 45, 92, 90, 13);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(x, y + 20, 33, 17, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#202426';
        ctx.fillRect(x - 44, y - 43, 88, 21);
        ctx.fillStyle = color;
        const label = peel ? (e.chargeRows[0] > row ? '香蕉皮 ↓' : '香蕉皮 ↑')
          : e.move === 'bubble' ? '砸泡' : e.move === 'backSwipe' ? '回身抓' : e.move === 'counter' ? '盾反' : '滚撞';
        ctx.fillText(`${label} ${e.chargeT.toFixed(1)}s`, x, y - 28);
      }
    }
    ctx.restore();
  }

  private drawMoveTargets(g: Game) {
    const unit = g.selectedUnit;
    if (g.state !== 'playing' || !g.moving || !unit) return;
    const ctx = this.ctx;
    ctx.save();
    for (let row = unit.row - 1; row <= unit.row + 1; row++) {
      for (let col = unit.col - 1; col <= unit.col + 1; col++) {
        if (g.moveIssue(row, col)) continue;
        const x = BOARD_X + col * CELL;
        const y = BOARD_Y + row * CELL;
        ctx.fillStyle = '#7ee6ff45';
        ctx.strokeStyle = '#9eeaff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(x + 6, y + 6, CELL - 12, CELL - 12, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d5f7ff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
        ctx.fillText('移到这里', cellCX(col), rowCY(row) + 6);
      }
    }
    ctx.restore();
  }

  private drawArena(g: Game) {
    if (!g.level?.arena) return;
    const ctx = this.ctx;
    const width = COLS * CELL;
    const height = ROWS * CELL;
    const center = BOARD_X + width / 2;
    ctx.save();
    if (g.level.arena === 'rhythm') {
      const timeLeft = Math.max(0, g.nextRhythmBeat - g.time);
      ctx.fillStyle = timeLeft <= RHYTHM_WARNING ? '#a3ffdf' : '#c0d3fb';
      ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`换线节拍 ${timeLeft.toFixed(1)}s`, BOARD_X + width - 12, BOARD_Y - 11);
    } else if (g.level.arena === 'pipe') {
      const left = BOARD_X + 2 * CELL;
      const right = BOARD_X + 7 * CELL;
      const warning = Math.max(0, g.nextPipePulse - g.time);
      const charge = Math.max(0, PIPE_WARNING - warning) / PIPE_WARNING;
      ctx.fillStyle = warning <= PIPE_WARNING ? '#b9f5ff' : '#d8f7ff';
      ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(warning <= PIPE_WARNING ? `管道要喷水了 ${warning.toFixed(1)}s` : `水管冲流 ${warning.toFixed(1)}s`, right, BOARD_Y - 11);
      if (warning <= PIPE_WARNING) {
        ctx.fillStyle = '#75ddf088';
        ctx.fillRect(left, rowCY(2) - 45, (right - left) * charge, 90);
      }
      if (g.pipeReady) {
        ctx.strokeStyle = '#c5fbff';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.strokeRect(left + 3, rowCY(2) - 45, right - left - 6, 90);
        ctx.setLineDash([]);
        ctx.fillStyle = '#173341';
        ctx.fillRect((left + right) / 2 - 59, rowCY(2) - 38, 118, 23);
        ctx.fillStyle = '#d9fcff';
        ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('点击提前放水', (left + right) / 2, rowCY(2) - 22);
      }
    } else if (g.level.arena === 'ensemble') {
      const timeLeft = Math.max(0, g.nextMusicBeat - g.time);
      ctx.fillStyle = '#eddaff';
      ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`曼波强拍 ${timeLeft.toFixed(1)}s`, BOARD_X + width - 12, BOARD_Y - 11);
      const pulse = 0.5 + Math.sin(this.time * 1.8) * 0.2;
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = '#ead3f5b0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(center, BOARD_Y + height / 2, 72 + Math.sin(this.time * 1.3) * 12, 0, Math.PI * 2);
      ctx.stroke();
    } else if (g.level.arena === 'spring') {
      ctx.textAlign = 'right';
      ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = '#c9ffe5';
      ctx.fillText('蹦蹦垫 · 高雅人士第三击可弹飞', BOARD_X + width - 12, BOARD_Y - 11);
    } else if (g.level.arena === 'toolbox') {
      ctx.textAlign = 'right';
      ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = '#ffe3b4';
      ctx.fillText('工具箱挡路中 · 猫师傅可修', BOARD_X + width - 12, BOARD_Y - 11);
    }
    ctx.restore();
  }

  private drawTerrain(g: Game) {
    if (!g.cells || g.cells.length < ROWS) return;
    const ctx = this.ctx;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = g.cells[r][c];
        if (cell.terrain === 'grass') continue;
        const x = BOARD_X + c * CELL;
        const y = BOARD_Y + r * CELL;
        const t = cell.terrain;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, CELL - 4, CELL - 4, 10);
        ctx.clip();
        if (t === 'backboard') {
          ctx.fillStyle = '#a95128';
          ctx.fillRect(x, y, CELL, CELL);
          ctx.strokeStyle = '#ffce94';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 21, y + 15, 58, 35);
          ctx.strokeRect(x + 42, y + 30, 16, 15);
          ctx.beginPath();
          ctx.ellipse(x + 50, y + 51, 14, 5, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#fff0cf';
          ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('弹板', x + 50, y + 81);
        } else if (t === 'springboard') {
          ctx.fillStyle = '#61b991';
          ctx.fillRect(x, y, CELL, CELL);
          ctx.fillStyle = '#b6f3d1';
          ctx.strokeStyle = '#267956';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(x + 12, y + 22, 76, 54, 13);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = '#398e69';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(x + 26, y + 60);
          ctx.lineTo(x + 38, y + 38);
          ctx.lineTo(x + 50, y + 60);
          ctx.lineTo(x + 62, y + 38);
          ctx.lineTo(x + 74, y + 60);
          ctx.stroke();
        } else if (t === 'waterpipe') {
          ctx.fillStyle = '#438fa8';
          ctx.fillRect(x, y, CELL, CELL);
          ctx.fillStyle = '#9ae8f7';
          ctx.fillRect(x, y + 35, CELL, 30);
          ctx.strokeStyle = '#d9fbff';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(x, y + 40);
          ctx.lineTo(x + CELL, y + 40);
          ctx.moveTo(x, y + 60);
          ctx.lineTo(x + CELL, y + 60);
          ctx.stroke();
          ctx.fillStyle = '#eaffff';
          ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('漏水管', x + CELL / 2, y + 85);
        } else if (t === 'toolbox') {
          ctx.fillStyle = '#82603a';
          ctx.fillRect(x, y, CELL, CELL);
          ctx.fillStyle = '#dfa94f';
          ctx.strokeStyle = '#5d4128';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(x + 10, y + 28, 80, 52, 9);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#f8d78a';
          ctx.fillRect(x + 25, y + 20, 50, 12);
          ctx.fillStyle = '#7f5830';
          ctx.fillRect(x + 45, y + 48, 10, 13);
        } else if (t === 'water') {
          const grad = ctx.createLinearGradient(x, y, x, y + CELL);
          grad.addColorStop(0, '#8fd7ec');
          grad.addColorStop(1, '#5fb6d4');
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, CELL, CELL);
          ctx.strokeStyle = 'rgba(255,255,255,0.75)';
          ctx.lineWidth = 2;
          for (let i = 0; i < 3; i++) {
            const wy = y + 24 + i * 26 + Math.sin(this.time * 2 + i + c) * 3;
            ctx.beginPath();
            ctx.moveTo(x + 14, wy);
            ctx.quadraticCurveTo(x + 34, wy - 7, x + 52, wy);
            ctx.quadraticCurveTo(x + 70, wy + 7, x + 88, wy);
            ctx.stroke();
          }
        } else if (t === 'ore') {
          const gold = ctx.createLinearGradient(x, y, x + CELL, y + CELL);
          gold.addColorStop(0, '#796944');
          gold.addColorStop(0.49, '#665537');
          gold.addColorStop(1, '#392f27');
          ctx.fillStyle = gold;
          ctx.fillRect(x, y, CELL, CELL);
          for (let i = 0; i < 7; i++) {
            const ox = x + 15 + rnd(r * 9 + c * 7 + i) * 69;
            const oy = y + 22 + rnd(i + r * 3 + c) * 65;
            const size = 3 + rnd(i * 5) * 5;
            ctx.fillStyle = '#bd9258';
            ctx.beginPath();
            ctx.moveTo(ox - size, oy + size / 2);
            ctx.lineTo(ox + size * 0.25, oy - size);
            ctx.lineTo(ox + size, oy + size / 2);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ffe0a481';
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
          ctx.fillStyle = '#ffe08a';
          ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText('矿', x + 88, y + 20);
        } else if (t === 'frost') {
          const ice = ctx.createLinearGradient(x, y, x + CELL, y + CELL);
          ice.addColorStop(0, '#426f80');
          ice.addColorStop(0.6, '#284e66');
          ice.addColorStop(1, '#183744');
          ctx.fillStyle = ice;
          ctx.fillRect(x, y, CELL, CELL);
          ctx.strokeStyle = 'rgba(166, 224, 231, 0.67)';
          ctx.lineWidth = 2;
          for (let i = 0; i < 2; i++) {
            const fx = x + 30 + i * 40;
            const fy = y + 40 + i * 24;
            for (let k = 0; k < 3; k++) {
              const a = (k / 3) * Math.PI;
              ctx.beginPath();
              ctx.moveTo(fx - Math.cos(a) * 11, fy - Math.sin(a) * 11);
              ctx.lineTo(fx + Math.cos(a) * 11, fy + Math.sin(a) * 11);
              ctx.stroke();
            }
          }
        } else if (t === 'wire') {
          ctx.fillStyle = '#3f4a4f';
          ctx.fillRect(x, y, CELL, CELL);
          ctx.strokeStyle = '#f2d05c';
          ctx.lineWidth = 3.4;
          for (let i = 0; i < 3; i++) {
            const wy = y + 22 + i * 28;
            ctx.beginPath();
            ctx.moveTo(x + 4, wy);
            ctx.lineTo(x + 24, wy);
            ctx.lineTo(x + 34, wy + 14);
            ctx.lineTo(x + 54, wy - 10);
            ctx.lineTo(x + 66, wy);
            ctx.lineTo(x + 96, wy);
            ctx.stroke();
          }
          ctx.globalAlpha = 0.6 + Math.sin(this.time * 6) * 0.3;
          ctx.fillStyle = '#ffe07a';
          ctx.beginPath();
          ctx.arc(x + 50, y + 50, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        } else if (t === 'rock') {
          ctx.fillStyle = '#b9c1c2';
          ctx.fillRect(x, y, CELL, CELL);
          ctx.fillStyle = '#8c9499';
          ctx.strokeStyle = '#5f666a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x + 20, y + 80);
          ctx.lineTo(x + 26, y + 44);
          ctx.lineTo(x + 48, y + 26);
          ctx.lineTo(x + 74, y + 40);
          ctx.lineTo(x + 84, y + 72);
          ctx.lineTo(x + 66, y + 88);
          ctx.lineTo(x + 34, y + 90);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (t === 'crate') {
          ctx.fillStyle = '#caa06c';
          ctx.fillRect(x, y, CELL, CELL);
          ctx.strokeStyle = '#7c5a36';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 16, y + 18, 68, 64);
          ctx.beginPath();
          ctx.moveTo(x + 16, y + 18);
          ctx.lineTo(x + 84, y + 82);
          ctx.moveTo(x + 84, y + 18);
          ctx.lineTo(x + 16, y + 82);
          ctx.stroke();
        }
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = 'rgba(4, 13, 18, 0.28)';
        ctx.beginPath();
        ctx.moveTo(x + 4, y + CELL - 13);
        ctx.lineTo(x + CELL - 4, y + CELL - 13);
        ctx.lineTo(x + CELL - 4, y + CELL - 5);
        ctx.lineTo(x + 10, y + CELL - 5);
        ctx.fill();
        const bevel = ctx.createLinearGradient(x, y + 8, x, y + CELL - 5);
        bevel.addColorStop(0, 'rgba(255,255,255,0.24)');
        bevel.addColorStop(0.16, 'rgba(255,255,255,0.04)');
        bevel.addColorStop(0.75, 'rgba(7,20,27,0)');
        bevel.addColorStop(1, 'rgba(7,20,27,0.24)');
        ctx.fillStyle = bevel;
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, CELL - 6, CELL - 9, 9);
        ctx.fill();
        ctx.strokeStyle = 'rgba(242,255,244,0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + 5);
        ctx.lineTo(x + CELL - 12, y + 5);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = 'rgba(70,110,85,0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, CELL - 4, CELL - 4, 10);
        ctx.stroke();
        if ((t === 'crate' || t === 'toolbox') && cell.crateHp > 0) {
          this.hpBar(x + 24, y + 6, 52, 6, cell.crateHp / (t === 'toolbox' ? TOOLBOX_MAX_HP : 360), t === 'toolbox' ? '#9cf5b1' : '#e8c28a');
          ctx.fillStyle = '#7c5a36';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(t === 'toolbox' ? '耐久' : '可破坏', x + 50, y + 96);
        }
      }
    }
    // 图例图标角标
    void TERRAIN_INFO;
  }

  private drawPeels(g: Game) {
    const ctx = this.ctx;
    for (const p of g.peels) {
      const x = p.x;
      const y = rowCY(p.row) + 26;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(p.t * 3) * 0.1);
      ctx.beginPath();
      ctx.moveTo(-12, 6);
      ctx.quadraticCurveTo(-6, -8, 0, 2);
      ctx.quadraticCurveTo(6, -8, 12, 6);
      ctx.quadraticCurveTo(0, 10, -12, 6);
      ctx.fillStyle = '#f4d64a';
      ctx.strokeStyle = '#9c7f1e';
      ctx.lineWidth = 1.6;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const nextRow = p.row + p.dir;
      if (nextRow < 0 || nextRow >= ROWS) continue;
      ctx.save();
      ctx.translate(x - 20, rowCY(p.row) + p.dir * 30);
      ctx.strokeStyle = '#c1f0ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -8 * p.dir);
      ctx.lineTo(0, 10 * p.dir);
      ctx.lineTo(5, 5 * p.dir);
      ctx.moveTo(0, 10 * p.dir);
      ctx.lineTo(-5, 5 * p.dir);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawPickups(g: Game) {
    const ctx = this.ctx;
    for (const p of g.pickups) {
      const y = rowCY(p.row) + Math.sin(p.t * 4 + p.x) * 4;
      ctx.save();
      ctx.translate(p.x, y);
      ctx.globalAlpha = p.life < 1.5 ? 0.55 + 0.45 * (p.life / 1.5) : 1;
      const bounce = p.t < 0.35 && !g.reduceFlash ? 1 + Math.sin((p.t / 0.35) * Math.PI) * 0.25 : 1;
      ctx.scale(bounce, bounce);
      if (p.kind === 'item' && p.item) {
        const info = ITEM_INFO[p.item];
        ctx.beginPath();
        ctx.arc(0, 0, 27, 0, Math.PI * 2);
        ctx.fillStyle = info.fill + '73';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fillStyle = info.fill;
        ctx.strokeStyle = '#fff8e6';
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, Math.sin(p.t * 5) * 2 + 20, 0, Math.PI * 2);
        ctx.strokeStyle = info.fill;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha *= 0.7;
        ctx.stroke();
        ctx.globalAlpha = 1;
        drawItemArt(ctx, p.item);
        ctx.restore();
        continue;
      }
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 224, 130, 0.35)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd95e';
      ctx.strokeStyle = '#a97b22';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8a5c14';
      ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('热', 0, 1);
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    ctx.textBaseline = 'alphabetic';
  }

  private drawUnit(g: Game, u: Unit, hovered: boolean) {
    const ctx = this.ctx;
    const evolvedFrog = u.defId === 'divineFrog' || u.defId === 'demonFrog';
    const ageSinceBirth = g.time - u.bornT;
    if (evolvedFrog && ageSinceBirth < 0.27) return;
    const x = cellCX(u.col);
    const y = rowCY(u.row);
    const def = UNIT_DEFS[u.defId];
    let mood: Mood = 'idle';
    const frogAttack = isFrog(u.defId) && u.state === 'attack';
    const frogTime = 0.52 - u.stateT;
    const arrivalLaugh = u.defId === 'milkfrog' && u.state === 'idle' && ageSinceBirth >= .08 && ageSinceBirth < 1.65;
    if (arrivalLaugh) mood = 'laugh';
    if (frogAttack) mood = frogTime < 0.13 ? 'puff' : frogTime < 0.33 ? 'shoot' : 'recover';
    if (isFrog(u.defId) && u.state === 'skill') mood = u.frogShot?.skill ? 'stifle' : 'laugh';
    if (u.defId === 'dragon' && u.state === 'skill') mood = 'dash';
    if (u.defId === 'manbo' && (u.haste > 0 || (u.state === 'attack' && u.attackCount % 3 === 0))) mood = 'beat';
    if (u.defId === 'tailorCat' && u.state === 'channel') mood = 'sew';
    if (u.defId === 'rooster' && u.state === 'attack') mood = 'shoot';
    if (u.defId === 'fatDudu' && u.state === 'attack') mood = 'shoot';
    if (u.defId === 'bananaCat') mood = 'cry';
    if (u.defId === 'capybara') mood = 'calm';
    const dash = u.defId === 'windShield' && u.supportTimer > 3.48 && u.state !== 'stunned';
    if (dash) mood = 'dash';

    this.drawGroundShadow(x + 5, y + 38, 36, 0.42);
    const auraColor = u.defId === 'demonFrog' ? '255,110,205' : u.defId === 'divineFrog' ? '255,225,140'
      : isFrog(u.defId) ? '150,255,200' : u.defId === 'rooster' ? '255,170,90' : '150,225,255';
    if (!g.reduceFlash) this.drawCharacterAura(x, y, auraColor, evolvedFrog ? 1.3 : 1);
    ctx.save();
    let dx = 0;
    let dy = 0;
    let squash = 0;
    let tilt = 0;
    let strike = 0;
    if (g.reduceFlash && evolvedFrog && u.state === 'idle') dy = Math.sin(u.anim * 2.2 + u.id) * 1.2;
    if (!g.reduceFlash) {
      const age = (g.time - u.bornT) / 0.31;
      if (age < 1) {
        dy -= 24 * (1 - ease(age * 3.2));
        squash += Math.sin(Math.max(0, age - 0.23) * 16) * 0.16 * (1 - age);
      }
      if (arrivalLaugh) {
        const chuckle = Math.sin((ageSinceBirth - .08) * Math.PI / .204) ** 2;
        dy -= 2.4 * chuckle;
        squash += .045 * chuckle * (1 - ageSinceBirth / 1.65);
      }
      if (dash) {
        const p = 1 - (u.supportTimer - 3.48) / 0.52;
        strike = ease(p / 0.44) - ease((p - 0.44) / 0.56);
        dx += strike * 73;
        dy -= strike * 16;
        tilt += strike * 0.23;
      } else if (frogAttack) {
        const breath = ease(frogTime / 0.12) * (1 - ease((frogTime - 0.12) / 0.08));
        const spit = ease((frogTime - 0.11) / 0.07) * (1 - ease((frogTime - 0.2) / 0.27));
        dx += spit * 14 - breath * 8;
        dy += breath * 7 - spit * 7;
        squash += breath * 0.19 - spit * 0.13;
        tilt += spit * 0.18 - breath * 0.13;
      } else if (u.state === 'attack') {
        const p = 1 - u.stateT / 0.34;
        const pose = attackPoses[u.defId];
        if (pose) {
          const load = ease(p / 0.13) - ease((p - 0.13) / 0.18);
          strike = ease((p - 0.12) / 0.25) - ease((p - 0.37) / 0.63);
          dx += strike * pose.step - load * 7;
          dy += load * 5 - strike * pose.lift;
          squash += load * pose.squash - strike * pose.squash * 0.55;
          tilt += pose.lean * (strike - load * 0.75);
        }
      } else if (u.defId === 'capybara' && u.state === 'skill') {
        const p = 0.6 - u.stateT;
        const tip = ease(p / 0.15) * (1 - ease((p - 0.22) / 0.32));
        dx += 11 * tip;
        dy -= 5 * tip;
        tilt += 0.2 * tip;
      } else if (u.defId === 'dragon' && u.state === 'skill') {
        const p = Math.min(1, Math.max(0, 1 - u.stateT / 0.6));
        const slide = ease(p / .25) - ease((p - .42) / .58);
        const hit = g.effects.find((f) => f.kind === 'elegantSweep' && f.tx === x && f.y === y + 14);
        const offset = hit ? Math.max(-24, Math.min(68, hit.x - x)) : 48;
        dx += slide * offset;
        dy -= slide * 5;
        squash += Math.sin(p * Math.PI) * .055;
        tilt -= .22 * slide;
      } else if (isFrog(u.defId) && u.state === 'skill') {
        if (u.frogShot?.skill) {
          const held = 1 - Math.max(0, (u.frogShot.at - g.time) / FROG_WINDUP);
          dx -= 4 * held;
          dy += 5 * held;
          tilt += 0.08 * Math.sin(held * 14);
          squash += 0.11 * held;
        } else {
          const burst = Math.sin(Math.PI * Math.min(1, u.stateT / 0.34));
          dx += 10 * burst;
          dy -= 9 * burst;
          tilt -= 0.18 * burst;
          squash -= 0.13 * burst;
        }
      }
      if (u.defId === 'bibiRab' && u.atkTimer > 5.55) {
        const p = ((u.defId === 'bibiRab' ? 6 : 8) - u.atkTimer) / 0.45;
        dy -= Math.sin(p * Math.PI) * (u.defId === 'bibiRab' ? 11 : 3);
        squash += Math.sin(p * Math.PI * 2) * 0.085;
      }
    }
    if (!g.reduceFlash && u.flash > 0) {
      dx -= 5 * u.flash;
      tilt -= 0.09 * u.flash;
    }
    ctx.translate(x + dx, y + 6 + dy);
    ctx.rotate(tilt);
    if (u.state === 'stunned') {
      ctx.globalAlpha = 0.9;
    }
    if (u.flash > 0) {
      ctx.globalAlpha = g.reduceFlash ? 0.85 : 1 - u.flash * 0.35;
    }
    const manifest = evolvedFrog && !g.reduceFlash && ageSinceBirth < 0.61 ? 0.64 + ease((ageSinceBirth - 0.27) / 0.25) * 0.36 : 1;
    ctx.scale((0.92 + squash) * manifest, (0.92 - squash) * manifest);
    ctx.shadowColor = `rgba(${auraColor},.5)`;
    ctx.shadowBlur = g.reduceFlash ? 0 : (evolvedFrog ? 16 : 9);
    drawAllyArt(ctx, u.defId, u.anim, mood, strike, u.state === 'idle' && u.flash < 0.1 && !dash && !arrivalLaugh && !g.reduceFlash ? u.id : undefined, u.water);
    ctx.shadowBlur = 0;
    ctx.restore();

    if (!g.reduceFlash && (evolvedFrog || hovered)) {
      for (let i = 0; i < 3; i++) {
        const angle = this.time * 1.4 + i * 2.1;
        this.particle('star', evolvedFrog ? 'gold' : 'mint',
          x + Math.cos(angle) * 35, y - 8 + Math.sin(angle * 1.3) * 27,
          10 + i * 2, .34 + Math.sin(this.time * 3 + i) * .12, angle);
      }
    }

    // 状态图标
    ctx.save();
    ctx.translate(x, y);
    if (u.shield) this.iconShield(ctx, -30, -52);
    if ((u.blessingUntil ?? -1) >= g.time) this.drawFrogLock(0, -13, 32, '#ffe3a3');
    if (u.tear) this.iconTear(ctx, 30, -52);
    if (u.wetT > 0) {
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = '#83e7ff';
      ctx.beginPath();
      ctx.arc(28, -61, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (u.state === 'stunned') this.iconStun(ctx, 0, -62);
    if (u.state === 'channel') {
      const p = 1 - u.stateT / TAILOR_CHANNEL_TIME;
      ctx.beginPath();
      ctx.arc(0, -62, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
      ctx.strokeStyle = '#9cf5b1';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    if (def.skill && (u.defId !== 'capybara' || u.water) && u.skillTimer <= 0 && u.state !== 'stunned' && g.state === 'playing') {
      ctx.globalAlpha = g.reduceFlash ? 1 : 0.85 + Math.sin(this.time * 4) * 0.15;
      ctx.beginPath();
      ctx.arc(32, -50, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe08a';
      ctx.fill();
      ctx.fillStyle = '#7a5a1a';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 32, -46);
      ctx.globalAlpha = 1;
    }
    if (u.defId === 'capybara') {
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i < (u.water ?? 0) ? '#81edfa' : '#274350';
        ctx.strokeStyle = '#c8f5ed';
        ctx.beginPath();
        ctx.roundRect(-20 + i * 14, 38, 11, 5, 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    if (hovered && !g.cardSelected) {
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(BOARD_X + u.col * CELL + 5, BOARD_Y + u.row * CELL + 5, CELL - 10, CELL - 10, 12);
      ctx.stroke();
    }
    ctx.restore();

    if (u.hp < u.maxHp) this.hpBar(x - 24, y - 46, 48, 6, u.hp / u.maxHp, '#6fe08a');
    if (u.defId === 'rockShield' || u.defId === 'windShield') {
      ctx.fillStyle = u.defId === 'rockShield' ? '#8b8f9a' : '#4fb3c7';
      ctx.font = 'bold 10px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(u.defId === 'rockShield' ? '岩盾' : '疾风', x, y + 56);
    }
  }

  private drawDefeatPose(enemy: Enemy, elapsed: number, reduced: boolean) {
    const progress = ease(elapsed / (enemy.isBoss ? .34 : .19));
    if (progress >= 1) return;
    const ctx = this.ctx;
    const altitude = ease(enemy.altitude);
    const scale = enemy.defId === 'bossCat' ? 1.92 : enemy.isBoss ? 1.06 : .9;
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.translate(enemy.x, rowCY(enemy.row) + 6 - altitude * 72);
    if (!reduced) {
      ctx.translate(13 * progress, -12 * progress);
      ctx.rotate(.18 * progress);
    }
    ctx.scale(scale, scale);
    drawEnemyArt(ctx, enemy.defId, enemy.anim, 'idle', altitude, enemy.phase);
    ctx.restore();
  }

  private drawEnemy(g: Game, e: Enemy) {
    const ctx = this.ctx;
    const y = rowCY(e.row);
    const cue = Math.max(0, (e.cueUntil ?? 0) - g.time);
    const rewind = e.defId === 'rewindFrog' && cue > 0 && !g.reduceFlash;
    const drawX = rewind ? e.x - CELL * (cue / 0.32) ** 2 : e.x;
    const flying = e.defId === 'meowl' && e.altitude > 0.05;
    const altitude = e.altitude * e.altitude * (3 - 2 * e.altitude);
    let drawY = y + 6;
    if (e.switchFrom !== undefined && e.switchAt !== undefined) {
      drawY += (rowCY(e.switchFrom) - y) * (1 - ease((g.time - e.switchAt) / RHYTHM_SLIDE));
    }
    if (e.switchRow !== undefined) {
      const start = y + 32;
      const end = rowCY(e.switchRow) + 21;
      const direction = Math.sign(end - start);
      const x = e.x + 24;
      ctx.save();
      ctx.strokeStyle = '#142940';
      ctx.lineWidth = 9;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 22, start);
      ctx.lineTo(x, start);
      ctx.lineTo(x, end);
      ctx.moveTo(x - 9, end - 14 * direction);
      ctx.lineTo(x, end);
      ctx.lineTo(x + 9, end - 14 * direction);
      ctx.stroke();
      ctx.strokeStyle = '#93ffe1';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }
    if (e.defId === 'meowl') drawY -= altitude * 72;
    const shadowStrength = e.isBoss ? 0.58 : e.defId === 'meowl' ? 0.42 - altitude * 0.18 : 0.4;
    this.drawGroundShadow(e.x + 4, y + 38, e.isBoss ? 92 : 31, shadowStrength);
    if (e.defId === 'meowl' && e.landingX !== undefined && e.nextFlightRow !== undefined) {
      const x = e.landingX;
      const nextY = rowCY(e.nextFlightRow);
      if (e.state === 'climb') drawY += (nextY - y) * ease(1 - e.stateT / MEOWL_CLIMB_TIME);
      const escapeX = Math.max(BOARD_X + 32, x - MEOWL_ESCAPE_STEP);
      const canChase = e.state === 'ground' || (e.state === 'climb' && e.altitude < 0.35);
      ctx.save();
      ctx.strokeStyle = '#c8b6ff';
      ctx.fillStyle = '#ded4ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y + 20, 35, 15, 0, 0, Math.PI * 2);
      ctx.fillStyle = canChase ? '#ffd56a33' : '#b8a0ff35';
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(x - 35, y + 20);
      ctx.quadraticCurveTo(x - 58, (y + nextY) / 2 + 20, escapeX - 15, nextY + 20);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(escapeX - 9, nextY + 12);
      ctx.lineTo(escapeX - 16, nextY + 20);
      ctx.lineTo(escapeX - 6, nextY + 24);
      ctx.stroke();
      ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#192035';
      ctx.fillStyle = canChase ? '#ffe18e' : '#e9ddff';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      const status = canChase ? (e.stolen > 0 ? `夺回 ${e.stolen} 热度` : '近战可命中') : e.state === 'climb' ? '正在换行' : '俯冲落点';
      ctx.strokeText(status, x, y + 44);
      ctx.fillText(status, x, y + 44);
      ctx.fillStyle = '#e9ddff';
      const route = `飞向第 ${e.nextFlightRow + 1} 行`;
      const labelX = Math.max(BOARD_X + 54, escapeX - 100);
      ctx.strokeText(route, labelX, nextY + 26);
      ctx.fillText(route, labelX, nextY + 26);
      ctx.restore();
    }
    let mood: Mood = 'idle';
    if (e.defId === 'hissCat') {
      if (cue > 0) mood = 'shoot';
      else if (e.state === 'charge') mood = e.stateT > 1.15 ? 'puff' : 'charge';
      if (e.state === 'charge' || cue > 0) this.drawHissArea(e, y, cue, g.reduceFlash);
    }
    if (e.defId === 'mirrorDog') {
      if (cue > 0) mood = 'dash';
      else if (e.state === 'charge') mood = e.stateT > MIRROR_OPEN_TIME ? 'charge' : 'puff';
    }
    if (e.defId === 'bananaBug' && cue > 0) mood = 'dash';
    if ((e.boostedUntil ?? 0) > g.time) mood = 'charge';
    if (e.defId === 'meowl') mood = e.state === 'ground' ? 'calm' : e.state === 'dive' ? 'dash' : 'idle';
    if (e.isBoss) mood = cue > 0 ? 'shoot' : e.chargeT > 0 ? 'charge' : 'idle';

    // 飞行影子
    if (flying) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.beginPath();
      ctx.ellipse(e.x, y + 34, 26 * (1 - e.altitude * 0.4), 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1b3a24';
      ctx.fill();
      ctx.restore();
    }

    const auraColor = e.isBoss ? '255,200,120' : e.defId === 'meowl' ? '200,170,255'
      : e.defId === 'hissCat' ? '255,170,150' : '255,130,110';
    if (!g.reduceFlash) this.drawCharacterAura(e.x, drawY, auraColor, e.isBoss ? 1.9 : 1);

    ctx.save();
    if (e.flash > 0) {
      ctx.globalAlpha = g.reduceFlash ? 0.9 : 1 - e.flash * 0.25;
      if (!g.reduceFlash) {
        ctx.shadowColor = e.isBoss ? '#ffe0a0' : '#fff1d1';
        ctx.shadowBlur = 18 * e.flash;
      }
    }
    ctx.translate(drawX, drawY);
    if (e.flash > 0) {
      const recoil = e.flash * e.flash * (g.reduceFlash ? 0.24 : 1);
      ctx.translate((e.isBoss ? 4 : 8) * recoil, -4 * recoil);
      ctx.rotate((e.isBoss ? 0.035 : 0.11) * recoil);
      ctx.scale(1 + 0.075 * recoil, 1 - 0.075 * recoil);
    }
    if (e.isBoss) {
      const scale = e.defId === 'bossCat' ? 1.92 : 1.06;
      ctx.scale(scale, scale);
    } else {
      ctx.scale(0.9, 0.9);
      if (!g.reduceFlash && e.state === 'attack') {
        const windup = ease((0.32 - e.atkTimer) / 0.32);
        const hit = ease((e.atkTimer - e.def.interval + 0.22) / 0.22);
        ctx.translate(windup * 5 - hit * 11, windup * 3);
        ctx.rotate(windup * 0.14 - hit * 0.19);
        ctx.scale(1 + hit * 0.1, 1 - hit * 0.1);
      }
      if (e.defId === 'meowl' && !g.reduceFlash) {
        if (e.state === 'dive') ctx.rotate(-0.22 * Math.sin(Math.PI * altitude));
        if (e.state === 'ground') {
          const landing = Math.max(0, (e.stateT - MEOWL_GROUND_TIME + 0.25) / 0.25);
          ctx.scale(1 + landing * 0.16, 1 - landing * 0.16);
        }
      }
      if (e.defId === 'mirrorDog' && e.state === 'charge') {
        ctx.rotate(Math.sin(this.time * 30) * 0.03);
      }
      if (!g.reduceFlash && cue > 0) {
        if (e.defId === 'mirrorDog') ctx.translate(-Math.sin(Math.PI * cue / 0.3) * 33, -5);
        if (e.defId === 'hissCat') ctx.translate(-Math.sin(Math.PI * cue / 0.36) * 9, 0);
      }
    }
    if (rewind) {
      for (const offset of [38, 18]) {
        ctx.save();
        ctx.translate(-offset, 0);
        ctx.globalAlpha = (0.2 - offset / 300) * Math.min(1, cue / 0.07);
        ctx.filter = 'brightness(1.35) hue-rotate(145deg)';
        drawEnemyArt(ctx, e.defId, -e.anim, mood);
        ctx.restore();
      }
    }
    if ((e.invincibleUntil ?? 0) > g.time || (e.itemGlowUntil ?? 0) > g.time) {
      const pulse = g.reduceFlash ? 1 : 1 + Math.sin(g.time * 8) * 0.08;
      const tint = e.itemGlow ?? ((e.invincibleUntil ?? 0) > g.time ? ITEM_INFO.dogMilk.fill : ITEM_INFO.sausage.fill);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 6, 46 * pulse, 50 * pulse, 0, 0, Math.PI * 2);
      ctx.fillStyle = tint + '36';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = tint + 'cb';
      ctx.stroke();
      ctx.restore();
    }
    ctx.shadowColor = `rgba(${auraColor},.45)`;
    ctx.shadowBlur = g.reduceFlash ? 0 : (e.isBoss ? 24 : 11);
    drawEnemyArt(ctx, e.defId, rewind ? -e.anim : e.anim, mood, altitude, e.phase);
    ctx.shadowBlur = 0;
    ctx.restore();

    if (e.frogDelivery && e.frogDelivery.until >= g.time) this.drawFrogLock(drawX, drawY + 30, 28, '#a9f1ff');
    const mark = e.laughMark;
    if (mark && mark.left > 0 && mark.until >= g.time) {
      ctx.save();
      for (let i = 0; i < mark.left; i++) {
        const bubbleX = drawX + (i - (mark.left - 1) * 0.5) * 12;
        const bubbleY = drawY - (e.isBoss ? 80 : 61) + (g.reduceFlash ? 0 : Math.sin(g.time * 4 + i) * 2);
        ctx.fillStyle = mark.golden ? '#b88035' : '#286758';
        ctx.strokeStyle = mark.golden ? '#ffeaa7' : '#c9ffe0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bubbleX, bubbleY, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 敌方标记 & 状态
    ctx.save();
    ctx.translate(drawX, drawY);
    if (!e.isBoss) {
      drawEnemyMark(ctx, 0, -52);
      if (e.missNext) this.iconDrop(ctx, 0, -68);
      if (e.stolen > 0) {
        ctx.globalAlpha = 0.95;
        roundIcon(ctx, 30, -8, 11, '#ffd95e');
        ctx.fillStyle = '#8a5c14';
        ctx.font = 'bold 10px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('热', 30, -4);
        ctx.globalAlpha = 1;
      }
      if (e.state === 'stun') this.iconStun(ctx, 0, -68);
      if (e.defId === 'rewindFrog' && !e.rewound) {
        ctx.globalAlpha = 0.9;
        roundIcon(ctx, -32, -8, 11, '#b3c7ff');
        ctx.fillStyle = '#2b3a6b';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText('↺', -32, -5);
        ctx.globalAlpha = 1;
      }
      if (e.state === 'charge' && e.defId === 'hissCat') {
        ctx.fillStyle = '#ff8a7a';
        ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('哈气蓄力', 0, -72);
        this.hpBar(-25, -65, 50, 6, e.stateT / 2, '#ffbd72');
      }
    } else {
      // 首领名字
      ctx.fillStyle = '#ffe1b0';
      ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(e.def.name, 0, -118);
      if (e.weakT > 0) {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#ffe08a';
        ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
        ctx.fillText('破绽中！伤害翻倍', 0, 136);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();

    if (!e.isBoss) {
      this.hpBar(drawX - 22, drawY - 44, 44, 5, Math.max(0, e.hp / e.maxHp), '#ff7d6b');
    }
  }

  private drawHissArea(e: Enemy, y: number, cue: number, reduced: boolean) {
    const ctx = this.ctx;
    const x = e.x - 22;
    const length = 2.3 * CELL - 22;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x - length, y - 45);
    ctx.lineTo(x - length, y + 43);
    ctx.closePath();
    ctx.fillStyle = cue > 0 ? '#ffb6935c' : '#ff89632c';
    ctx.strokeStyle = cue > 0 ? '#ffd8a9' : '#ffac84';
    ctx.lineWidth = cue > 0 ? 2.5 : 1.5;
    if (!cue) ctx.setLineDash([8, 6]);
    ctx.fill();
    ctx.stroke();
    if (cue > 0) {
      const progress = 1 - cue / 0.36;
      ctx.beginPath();
      const waveX = x - 12 - (length - 12) * progress;
      ctx.arc(waveX, y, 18 + progress * 19, Math.PI * 0.66, Math.PI * 1.34);
      ctx.globalAlpha = 1 - progress;
      this.strokeGlow('#ff9e79', '#ffe1be', 3, !reduced);
      if (!reduced) {
        for (let i = 0; i < 3; i++) {
          const smokeX = Math.min(x, waveX + 16 + i * 11);
          this.particle('smoke', 'rose', smokeX, y + (i - 1) * 16, 28 + 34 * progress, 0.45, i * 3 + progress);
        }
        this.burst(waveX, y, progress, '#ffd2ad', 8);
      }
    }
    ctx.restore();
  }

  private drawBalls(g: Game) {
    const ctx = this.ctx;
    for (const b of g.balls) {
      const p = b.points[b.idx];
      if (!p) continue;
      const prev = b.idx === 0 ? { x: b.x, y: b.y } : b.points[b.idx - 1];
      const t = Math.min(1, b.t);
      const x = prev.x + (p.x - prev.x) * t;
      const y = prev.y + (p.y - prev.y) * t - Math.sin(t * Math.PI) * 26;
      if (!g.reduceFlash) {
        const glow = ctx.createRadialGradient(x, y, 2, x, y, 34);
        glow.addColorStop(0, 'rgba(255,224,150,.72)');
        glow.addColorStop(.35, 'rgba(255,150,70,.38)');
        glow.addColorStop(1, 'rgba(255,110,40,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, 34, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 1; i <= 2; i++) {
          const ghost = Math.max(0, t - i * .075);
          ctx.globalAlpha = .24 / i;
          ctx.fillStyle = '#ffb35e';
          ctx.beginPath();
          ctx.arc(prev.x + (p.x - prev.x) * ghost, prev.y + (p.y - prev.y) * ghost - Math.sin(ghost * Math.PI) * 26, 9 - i * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      this.drawGroundShadow(x + 2, y + 17, 17, 0.35);
      ctx.save();
      ctx.strokeStyle = '#ffc08299';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      const tail = Math.max(0, t - 0.2);
      ctx.beginPath();
      ctx.moveTo(prev.x + (p.x - prev.x) * tail, prev.y + (p.y - prev.y) * tail - Math.sin(tail * Math.PI) * 26);
      ctx.lineTo(x, y);
      this.strokeGlow('#ff9748', '#ffd7a6', 2, !g.reduceFlash);
      if (!g.reduceFlash) {
        this.particle('flare', 'gold', x, y, 30, 0.38, t * 4);
        this.particle('star', 'gold', x - 13, y + 7, 14, 0.73, t * 3);
      }
      this.paintBasketball(x, y, (b.idx + t) * 5);
      ctx.restore();
    }
  }

  private paintBasketball(x: number, y: number, spin: number) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    const shine = ctx.createRadialGradient(-3, -5, 1, 0, 0, 13);
    shine.addColorStop(0, '#fff3bd');
    shine.addColorStop(0.3, '#ffb55e');
    shine.addColorStop(1, '#c94d27');
    ctx.fillStyle = shine;
    ctx.strokeStyle = '#502e26';
    ctx.lineWidth = 1.8;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-3.2, -4.2, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff8dd';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(9, 0);
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(8, 0, 0, 9);
    ctx.stroke();
    ctx.restore();
  }

  private drawMarkers(g: Game) {
    const ctx = this.ctx;
    for (const m of g.markers) {
      const pulse = g.reduceFlash ? 1 : 1 + Math.sin(this.time * 8) * 0.08;
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fillStyle = m.designated ? 'rgba(255, 214, 92, 0.35)' : 'rgba(255, 90, 90, 0.18)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fillStyle = m.designated ? '#ffd95e' : '#e8625c';
      ctx.strokeStyle = m.designated ? '#a97b22' : '#7d2a2a';
      ctx.lineWidth = 2.4;
      ctx.fill();
      ctx.stroke();
      // 手掌简笔
      ctx.fillStyle = m.designated ? '#7a5a1a' : '#fff3f0';
      ctx.beginPath();
      ctx.arc(0, 2, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-7, -8, 3, 8);
      ctx.fillRect(-2, -11, 3, 10);
      ctx.fillRect(3, -9, 3, 9);
      // 剩余时间环
      ctx.beginPath();
      ctx.arc(0, 0, 27, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * m.life) / 8);
      ctx.strokeStyle = m.designated ? '#fff6c9' : 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawBattleLighting(g: Game) {
    if (g.reduceFlash) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.rect(BOARD_X, BOARD_Y, COLS * CELL, ROWS * CELL);
    ctx.clip();
    ctx.globalCompositeOperation = 'screen';
    let budget = 14;
    for (const effect of g.effects) {
      if (budget <= 0) break;
      const age = effect.t - (effect.delay ?? 0);
      if (age < 0 || age >= effect.max) continue;
      const progress = age / effect.max;
      const contact = effect.kind === 'heavyContact' || effect.kind === 'lightContact';
      const arrival = effect.kind === 'arrivalLight' || effect.kind === 'bossPhase';
      const shot = effect.kind === 'duduArc' || effect.kind === 'beatShot' || effect.kind === 'itemWarp';
      if (!contact && !arrival && !shot) continue;
      const travel = shot ? Math.min(1, age / (effect.kind === 'itemWarp' ? .16 : effect.r ?? .2)) : 0;
      const x = effect.x + ((effect.tx ?? effect.x) - effect.x) * travel;
      const y = effect.y + ((effect.ty ?? effect.y) - effect.y) * travel;
      const size = arrival ? Math.max(78, (effect.r ?? 50) * 1.65) : effect.kind === 'heavyContact' ? 115 : 75;
      const strength = arrival || effect.kind === 'heavyContact' ? .68 : .34;
      ctx.save();
      ctx.translate(x, y + (effect.kind === 'arrivalLight' ? 0 : 32));
      ctx.scale(1.38, .42);
      const palette = impactColors[effect.text ?? ''] ?? (effect.kind === 'beatShot' ? 'violet'
        : effect.color === ITEM_INFO.dogMilk.fill ? 'mint' : 'gold');
      this.particle('glow', palette, 0, 0, size * (1 + progress * .58), strength * (1 - progress));
      ctx.restore();
      budget--;
    }
    ctx.restore();
  }

  private drawEffects(g: Game) {
    const ctx = this.ctx;
    for (const f of g.effects) {
      const elapsed = f.t - (f.delay ?? 0);
      if (elapsed < 0) continue;
      const p = Math.min(1, elapsed / f.max);
      ctx.save();
      if (f.kind === 'text' || f.kind === 'damageText') {
        const damage = f.kind === 'damageText';
        ctx.globalAlpha = 1 - p * p;
        ctx.fillStyle = f.color ?? '#fff';
        ctx.strokeStyle = damage ? '#271b29' : 'rgba(40,30,25,0.55)';
        ctx.lineWidth = 4;
        ctx.shadowColor = f.color ?? '#fff';
        const emphatic = damage ? f.r === 1 : /弹飞|借板|夺回|快攻|打断|命中|暴击|绝杀/.test(f.text ?? '');
        ctx.shadowBlur = g.reduceFlash || (damage && !emphatic) ? 0 : 9 * (1 - p);
        ctx.font = `bold ${damage && emphatic ? 26 : emphatic ? 21 : 16}px "Microsoft YaHei", sans-serif`;
        ctx.textAlign = 'center';
        ctx.translate(f.x, f.y - (damage ? ease(p) : p) * 34);
        if (damage && emphatic && !g.reduceFlash) {
          const pop = 1 + 0.24 * Math.sin(Math.PI * Math.min(1, p * 3));
          ctx.scale(pop, pop);
        }
        ctx.strokeText(f.text ?? '', 0, 0);
        ctx.fillText(f.text ?? '', 0, 0);
      } else if (f.kind === 'ring') {
        const radius = 12 + (f.r ?? 50) * p;
        const color = f.color ?? '#fff';
        ctx.globalAlpha = 1 - p;
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = g.reduceFlash ? 0 : 18;
        ctx.strokeStyle = color;
        ctx.lineWidth = 4.5 * (1 - p) + 1.5;
        ctx.beginPath();
        ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        if (!g.reduceFlash) {
          ctx.globalAlpha = (1 - p) * .42;
          ctx.lineWidth = 10 * (1 - p) + 1;
          ctx.beginPath();
          ctx.arc(f.x, f.y, radius * .72, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = (1 - p) * .55;
          ctx.lineWidth = 2;
          for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 + p * .5;
            ctx.beginPath();
            ctx.moveTo(f.x + Math.cos(angle) * radius * .82, f.y + Math.sin(angle) * radius * .82);
            ctx.lineTo(f.x + Math.cos(angle) * radius * 1.24, f.y + Math.sin(angle) * radius * 1.24);
            ctx.stroke();
          }
          this.particle('glow', 'pearl', f.x, f.y, radius * 1.8, (1 - p) * .28, p * 2);
        }
        ctx.restore();
      } else if (f.kind === 'tracer') {
        const tx = f.tx ?? f.x;
        const ty = f.ty ?? f.y;
        const progress = Math.min(1, p * 1.8);
        const tail = Math.max(0, progress - 0.48);
        const x = f.x + (tx - f.x) * progress;
        const y = f.y + (ty - f.y) * progress;
        ctx.globalAlpha = 1 - p * p;
        ctx.lineCap = 'round';
        ctx.strokeStyle = f.color ?? '#ffe08a';
        ctx.shadowColor = f.color ?? '#ffe08a';
        ctx.shadowBlur = g.reduceFlash ? 0 : 16;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(f.x + (tx - f.x) * tail, f.y + (ty - f.y) * tail);
        ctx.lineTo(x, y);
        ctx.stroke();
        if (!g.reduceFlash) {
          ctx.globalAlpha = (1 - p) * .35;
          ctx.lineWidth = 13;
          ctx.beginPath();
          ctx.moveTo(f.x + (tx - f.x) * (tail + .14), f.y + (ty - f.y) * (tail + .14));
          ctx.lineTo(x, y);
          ctx.stroke();
          const flare = ctx.createRadialGradient(x, y, 0, x, y, 20);
          flare.addColorStop(0, '#ffffff');
          flare.addColorStop(.35, f.color ?? '#ffe08a');
          flare.addColorStop(1, 'transparent');
          ctx.fillStyle = flare;
          ctx.globalAlpha = (1 - p) * .85;
          ctx.beginPath();
          ctx.arc(x, y, 20, 0, Math.PI * 2);
          ctx.fill();
          this.particle('flare', 'gold', x, y, 34 + p * 20, (1 - p) * .4, p * 5);
        }
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff8e6';
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.kind === 'slash') {
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = f.color ?? '#fff';
        ctx.shadowColor = f.color ?? '#fff';
        ctx.shadowBlur = g.reduceFlash ? 0 : 14;
        ctx.save();
        ctx.translate(f.x, f.y);
        this.slashBody(25 + p * 9, -.19 + p * .43, f.color ?? '#ffb58e');
        ctx.restore();
        this.attackFragments(f.x + 18, f.y, p, 24, f.color ?? '#ffb58e', g.reduceFlash ? 3 : 6);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 26, -1.1 + p * 0.5, 0.6 + p * 0.5);
        ctx.stroke();
        if (!g.reduceFlash) {
          ctx.globalAlpha = (1 - p) * .4;
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.arc(f.x, f.y, 26, -1.08 + p * 0.5, 0.58 + p * 0.5);
          ctx.stroke();
          this.particle('slash', 'gold', f.x, f.y, 44, (1 - p) * .55, p * 3);
        }
        ctx.shadowBlur = 0;
      } else if (f.kind === 'heal') {
        ctx.globalAlpha = 1 - p;
        ctx.fillStyle = '#8ff0a8';
        for (let i = 0; i < 3; i++) {
          const px = f.x + (i - 1) * 14;
          const py = f.y - p * 26 - i * 4;
          ctx.fillRect(px - 2, py - 7, 4, 14);
          ctx.fillRect(px - 7, py - 2, 14, 4);
        }
      } else if (f.kind === 'poof') {
        if (!g.reduceFlash) this.particle('smoke', 'pearl', f.x, f.y - p * 11, 35 + p * 53, (1 - p) * 0.48, p * 0.6);
        ctx.globalAlpha = 1 - p;
        ctx.fillStyle = f.color ?? '#fff';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(f.x + Math.cos(a) * 22 * p, f.y + Math.sin(a) * 22 * p, 9 * (1 - p), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (f.kind === 'shield') {
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = '#9fe8ff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
          const r = 22 + p * 6;
          const px = f.x + Math.cos(a) * r;
          const py = f.y + Math.sin(a) * r * 0.7;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      } else if (f.kind === 'tear') {
        ctx.globalAlpha = 1 - p;
        ctx.fillStyle = '#8fd6ff';
        ctx.strokeStyle = '#5fa9d8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(f.x, f.y - 8 - p * 12);
        ctx.quadraticCurveTo(f.x + 6, f.y - 2, f.x, f.y + 6);
        ctx.quadraticCurveTo(f.x - 6, f.y - 2, f.x, f.y - 8 - p * 12);
        ctx.fill();
        ctx.stroke();
      } else if (f.kind === 'note') {
        ctx.globalAlpha = 1 - p;
        ctx.fillStyle = '#a8d8ff';
        const ny = f.y - p * 30;
        ctx.beginPath();
        ctx.ellipse(f.x, ny, 6, 4.6, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(f.x + 4, ny - 18, 2.6, 18);
      } else if (f.kind === 'laughRow') {
        const width = f.r ?? 800;
        const hiss = Boolean(f.color);
        const tint = f.color ?? '#f16bb9';
        ctx.globalAlpha = (g.reduceFlash ? .08 : .19) * (1 - p);
        const glow = ctx.createLinearGradient(0, f.y - 39, 0, f.y + 39);
        glow.addColorStop(0, 'transparent');
        glow.addColorStop(.5, tint);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.roundRect(f.x, f.y - 40, width, 80, 18);
        ctx.clip();
        ctx.fill();
        ctx.globalAlpha = 0.8 * (1 - p) * (g.reduceFlash ? 0.6 : 1);
        for (let i = 0; i < 4; i++) {
          const x = f.x + width * (1 - ease(p * 1.45 - i * .08));
          ctx.beginPath();
          if (hiss) {
            for (const lane of [-1, 0, 1]) {
              const y = f.y + lane * 18;
              ctx.moveTo(x + 30, y - 15);
              ctx.quadraticCurveTo(x + 6, y - 12, x - 21, y + 8);
            }
          } else {
            ctx.ellipse(x, f.y, 20 + 27 * p, 37, 0, Math.PI * 0.55, Math.PI * 1.45);
          }
          this.strokeGlow(tint, hiss ? '#ffe3c7' : '#ffe2ec', 3.4, !g.reduceFlash);
          if (!g.reduceFlash) {
            this.particle(hiss ? 'slash' : 'glow', 'rose', x, f.y, 84, .65, Math.PI);
            this.particle('flare', hiss ? 'gold' : 'rose', x + 25, f.y - 22, 25 + 20 * p, .7, p * 2);
          }
        }
      } else {
        this.drawCharacterEffect(f, p, g.reduceFlash);
      }
      ctx.restore();
    }
  }

  private particle(shape: ParticleShape, color: ParticleColor, x: number, y: number, size: number, alpha: number, angle = 0) {
    const image = this.particles;
    if (!image.complete || !image.naturalWidth || alpha <= 0) return;
    const ctx = this.ctx;
    const tile = 96;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha *= Math.min(1, alpha);
    ctx.drawImage(image, particleColors.indexOf(color) * tile, particleShapes.indexOf(shape) * tile,
      tile, tile, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  private projectileWake(dx: number, dy: number, lift: number, start: number, end: number, width: number, tint: string) {
    if (Math.abs(start - end) < .005) return;
    const ctx = this.ctx;
    const fromX = dx * start;
    const fromY = dy * start - Math.sin(Math.PI * start) * lift;
    const endX = dx * end;
    const endY = dy * end - Math.sin(Math.PI * end) * lift;
    const color = ctx.createLinearGradient(fromX, fromY, endX, endY);
    color.addColorStop(0, tint + '00');
    color.addColorStop(.45, tint + '52');
    color.addColorStop(1, tint + 'bd');
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const side of [1, -1]) {
      for (let i = 0; i <= 8; i++) {
        const span = side === 1 ? i / 8 : (8 - i) / 8;
        const at = start + (end - start) * span;
        const x = dx * at;
        const y = dy * at - Math.sin(Math.PI * at) * lift + side * width * span ** 1.55;
        if (side === 1 && i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    ctx.fill();
  }

  private attackOrb(x: number, y: number, size: number, tint: string, droplet = false) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    const body = ctx.createRadialGradient(-size * .29, -size * .35, 1, 0, 0, size * 1.2);
    body.addColorStop(0, '#fff9ee');
    body.addColorStop(.28, tint);
    body.addColorStop(.81, tint + '84');
    body.addColorStop(1, '#284356bf');
    ctx.fillStyle = body;
    ctx.strokeStyle = '#fbfff0bd';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    if (droplet) {
      ctx.moveTo(0, -size * 1.22);
      ctx.bezierCurveTo(size * 1.48, size * .15, size, size, 0, size);
      ctx.bezierCurveTo(-size, size, -size * 1.48, size * .15, 0, -size * 1.22);
    } else ctx.ellipse(0, 0, size, size * .78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffce8dc';
    ctx.beginPath();
    ctx.ellipse(-size * .34, -size * .26, size * .23, size * .13, -.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private attackFragments(x: number, y: number, p: number, spread: number, color: string, count: number, direction = 0) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= 1 - p;
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const angle = direction + (rnd(i * 3 + 66) - .5) * Math.PI * 1.75;
      const distance = (7 + ease(p) * spread) * (.48 + rnd(i * 3 + 67) * .52);
      const size = (2.2 + rnd(i * 3 + 68) * 4.4) * (1 - .55 * p);
      const px = Math.cos(angle) * distance;
      const py = Math.sin(angle) * distance * .68 + p * p * 16;
      ctx.beginPath();
      ctx.moveTo(px - size, py);
      ctx.lineTo(px + size * .2, py - size);
      ctx.lineTo(px + size * 1.38, py + size * .14);
      ctx.lineTo(px, py + size * .52);
      ctx.fill();
    }
    ctx.restore();
  }

  private slashBody(radius: number, open: number, tint: string) {
    const ctx = this.ctx;
    const face = ctx.createLinearGradient(-radius * .2, radius * .45, radius, -radius * .23);
    face.addColorStop(0, tint + '06');
    face.addColorStop(.52, tint + 'bf');
    face.addColorStop(1, '#fff4dd');
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(0, 0, radius, open - 1.08, open + .96);
    ctx.quadraticCurveTo(radius * .44, radius * .23, radius * Math.cos(open - 1.08), radius * Math.sin(open - 1.08));
    ctx.closePath();
    ctx.fill();
  }

  private strokeGlow(color: string, core: string, width: number, glow: boolean) {
    const ctx = this.ctx;
    ctx.save();
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = color;
      ctx.lineWidth = width + 4;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.strokeStyle = core;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
  }

  private burst(x: number, y: number, p: number, color: string, count: number) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2 + (1 - p) * 2;
    const radius = 7 + 31 * p;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const angle = i * 2 * Math.PI / count + 0.28;
      const spread = radius * (0.7 + rnd(i + 17) * 0.35);
      const vx = Math.cos(angle) * spread;
      const vy = Math.sin(angle) * spread;
      ctx.moveTo(vx * 0.66, vy * 0.66);
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawCharacterEffect(f: Effect, p: number, reduced: boolean) {
    const ctx = this.ctx;
    const dx = (f.tx ?? f.x) - f.x;
    const dy = (f.ty ?? f.y) - f.y;
    const flight = Math.min(1, p / 0.72);
    const fade = 1 - p;
    const lit = !reduced;
    ctx.translate(f.x, f.y);
    ctx.globalAlpha = (reduced ? 0.63 : 1) * fade;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const ring = (x: number, y: number, rx: number, ry: number) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
      ctx.stroke();
    };
    switch (f.kind) {
      case 'arrivalLight': {
        const tint = f.color ?? '#bff8df';
        const reach = f.r ?? 45;
        const expansion = ease(p);
        const width = reach * (.22 + .95 * expansion);
        ctx.strokeStyle = tint;
        ctx.lineWidth = 1.3 + 2.8 * fade;
        ring(0, 0, width, width * .27);
        ctx.lineWidth = 1.3;
        ring(0, -2, width * .72, width * .20);
        if (lit) {
          this.particle('glow', 'gold', 0, -11, width * 2.4, fade * .65);
          for (let i = 0; i < 7; i++) {
            const angle = i * Math.PI * 2 / 7 + p * .6;
            this.particle('flare', i % 2 ? 'gold' : 'pearl', Math.cos(angle) * width,
              Math.sin(angle) * width * .20 - expansion * (9 + i % 3 * 10), 10 + fade * 9, fade * .8, angle);
          }
        }
        break;
      }
      case 'duduArc': {
        const tint = f.color ?? '#ffc955';
        const travel = f.r ?? .2;
        const age = p * f.max;
        const outbound = age <= travel;
        const at = outbound ? age / travel : Math.max(0, 1 - (age - travel) / (f.max - travel));
        const lift = outbound ? 30 : -18;
        const tail = Math.max(0, Math.min(1, at + (outbound ? -.27 : .29)));
        this.projectileWake(dx, dy, lift, tail, at, outbound ? 10 : 7, tint);
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 9; i++) {
          const s = tail + (at - tail) * i / 9;
          const x = dx * s;
          const y = dy * s - lift * Math.sin(Math.PI * s);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          if (lit && i > 2 && i % 2) this.particle('star', 'gold', x, y, 9 + i, .45 * i / 9, p * 8 + i);
        }
        this.strokeGlow(tint, '#fff2bf', outbound ? 2.55 : 1.6, lit);
        const headX = dx * at;
        const headY = dy * at - lift * Math.sin(Math.PI * at);
        if (lit) this.particle('glow', 'gold', headX, headY, 45, .65);
        if (!outbound) {
          const impact = (age - travel) / (f.max - travel);
          this.attackFragments(dx, dy, impact, 48, tint, reduced ? 5 : 10, 0);
          if (lit) this.particle('flare', 'gold', dx, dy, 48 + 26 * impact, (1 - impact) ** 2, .32);
        }
        ctx.translate(headX, headY);
        ctx.rotate(p * 21);
        const size = f.max - travel > .28 ? 1.25 : 1;
        ctx.scale(size, size);
        const gold = ctx.createLinearGradient(0, -12, 0, 14);
        gold.addColorStop(0, '#fff7c7');
        gold.addColorStop(.35, '#ffdc68');
        gold.addColorStop(1, '#9f4d23');
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.moveTo(-15, -9);
        ctx.quadraticCurveTo(-5, -12, 3, -1);
        ctx.quadraticCurveTo(9, 5, 19, -2);
        ctx.quadraticCurveTo(16, 10, 8, 12);
        ctx.quadraticCurveTo(-3, 13, -8, 5);
        ctx.quadraticCurveTo(-12, -2, -15, -9);
        ctx.fill();
        this.strokeGlow(tint, '#fff4cb', 1.4, lit);
        break;
      }
      case 'penguinEcho': {
        const tint = f.color ?? '#e0b9ff';
        for (const lag of [0, .22, .42]) {
          const s = (p - lag) / (1 - lag);
          if (s <= 0) continue;
          const spread = ease(s);
          const shift = -15 - 52 * spread;
          ctx.globalAlpha = (1 - s) * (reduced ? .65 : .94);
          const width = 11 + 27 * spread;
          const height = 13 + 27 * spread;
          const wave = ctx.createLinearGradient(shift - width, 0, shift + 9, 0);
          wave.addColorStop(0, '#efdbff');
          wave.addColorStop(.33, '#b787ffb5');
          wave.addColorStop(1, '#6c4bc118');
          ctx.fillStyle = wave;
          ctx.beginPath();
          ctx.moveTo(shift + 7, -height);
          ctx.quadraticCurveTo(shift - width * 1.55, 0, shift + 7, height);
          ctx.quadraticCurveTo(shift - width * .43, 0, shift + 7, -height);
          ctx.fill();
          this.attackFragments(shift - width * .42, 0, s, 26, tint, reduced ? 3 : 6, Math.PI);
          if (lit) this.particle('flare', 'violet', shift - 10 - spread * 19, 0, 24 + 20 * spread, .63, Math.PI);
        }
        break;
      }
      case 'cowDust': {
        const tint = f.color ?? '#ffc778';
        const drift = ease(p) * 38;
        this.attackFragments(drift + 8, -4, p, 35, '#e4b182', reduced ? 4 : 7, -.25);
        ctx.beginPath();
        ctx.moveTo(drift - 11, -4);
        ctx.quadraticCurveTo(drift + 12, -7, drift + 36, -3);
        this.strokeGlow(tint, '#ffdfa6', 2 * fade + .7, lit);
        if (lit) {
          for (let i = 0; i < 4; i++) this.particle('smoke', 'gold', drift + i * 8,
            -4 - p * (11 + 6 * i), 18 + p * 26 + 3 * i, .29 + .08 * i, i * 2.4);
          this.particle('flare', 'gold', drift + 3, -5, 25, fade * .65);
        }
        break;
      }
      case 'itemWarp': {
        const tint = f.color ?? '#ffd45e';
        const head = ease(p * 3.1);
        const tail = ease((p - .20) * 1.9);
        for (const sign of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(dx * tail, sign * 3);
          ctx.quadraticCurveTo(dx * (head + tail) * .5, sign * 19 * fade, dx * head, sign * 3);
          this.strokeGlow(tint, '#fff0b1', 1.7 + 2.4 * fade, lit);
        }
        ctx.strokeStyle = tint;
        ctx.lineWidth = 2.2;
        ring(dx, 0, 7 + 19 * ease(p), 15 + 24 * ease(p));
        if (lit) {
          this.particle('slash', 'gold', dx * head, 0, 55 + 18 * p, fade * .64, Math.PI);
          this.particle('glow', 'gold', dx, 0, 70, fade * .7);
        }
        break;
      }
      case 'lightContact':
      case 'heavyContact': {
        const heavy = f.kind === 'heavyContact';
        const tint = f.color ?? '#fff4ce';
        const palette = impactColors[f.text ?? ''] ?? 'gold';
        const radius = (heavy ? 38 + (f.r ?? 20) * .2 : 20) * (.23 + .77 * ease(p));
        ctx.scale(dx > 0 ? -1 : 1, 1);
        ctx.strokeStyle = tint;
        ctx.lineWidth = (heavy ? 3 : 1.7) * fade + .8;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * .52, radius, -.22, -1.17, 1.17);
        this.strokeGlow(tint, tint, ctx.lineWidth, lit && heavy);
        this.attackFragments(0, -3, p, heavy ? 60 : 31, tint, reduced ? 4 : heavy ? 9 : 6, 0);
        if (heavy) {
          ctx.lineWidth = 1.5;
          ring(0, 0, radius * .66, radius * .52);
          if (lit) {
            this.particle('glow', palette, 0, 0, radius * 2.8, fade * fade * .78);
            this.particle('flare', 'pearl', -8 * p, -2, 44 + radius * 1.2, fade * fade * .82, -.2);
          }
        }
        const count = reduced ? 3 : heavy ? 13 : 5;
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const angle = (rnd(i + 71) - .5) * 2.7;
          const distance = radius * (.52 + rnd(i + 31) * 1.18);
          const x = Math.cos(angle) * distance;
          const y = Math.sin(angle) * distance + p * p * 10;
          ctx.moveTo(x * (.62 + p * .23), y * (.62 + p * .23));
          ctx.lineTo(x, y);
          if (lit && heavy && i % 3 === 0) {
            this.particle(f.text === 'water' ? 'flare' : 'star', palette, x, y, 21 * fade, .82, angle);
          }
        }
        ctx.stroke();
        break;
      }
      case 'staggerBreak':
      case 'defeatBurst':
      case 'bossPhase': {
        const stagger = f.kind === 'staggerBreak';
        const boss = f.kind === 'bossPhase' || (f.r ?? 0) > 100;
        const wings = f.text === 'meowl';
        const tint = f.color ?? '#ffe3a6';
        const palette = wings ? 'ice' : f.text === 'bossCat' ? 'rose' : boss || stagger ? 'gold' : 'violet';
        const radius = (f.r ?? 45) * (.25 + .75 * ease(p));
        ctx.strokeStyle = ctx.fillStyle = tint;
        ctx.lineWidth = (boss ? 4 : 2) * fade + 1;
        if (boss || !stagger) ring(0, boss ? 19 : 8, radius, radius * .37);
        if (boss) {
          ctx.lineWidth = 1.7;
          ring(0, 19, radius * .69, radius * .26);
          if (lit) this.particle('glow', palette, 0, 0, radius * 3, fade * fade * .88);
        }
        const count = reduced ? 6 : boss ? 20 : 10;
        for (let i = 0; i < count; i++) {
          const angle = i * Math.PI * 2 / count + .2;
          const distance = radius * (.64 + rnd(i + 48) * .62);
          const x = Math.cos(angle) * distance;
          const y = Math.sin(angle) * distance * (wings ? .8 : .61) + p * p * (wings ? 27 : 8);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle + p * (wings ? 3 : 1));
          ctx.beginPath();
          const size = fade * (boss ? 11 : 7) + 2;
          ctx.moveTo(-size, 0);
          ctx.lineTo(0, -size * .33);
          ctx.lineTo(size * .62, 0);
          ctx.lineTo(0, size * .26);
          ctx.closePath();
          stagger ? ctx.stroke() : ctx.fill();
          if (lit && i % (boss ? 2 : 3) === 0) {
            this.particle(wings ? 'slash' : 'star', palette, 0, 0, size * 3, .8);
          }
          ctx.restore();
        }
        break;
      }
      case 'rewindTrail': {
        const tint = f.color ?? '#b3c7ff';
        ctx.strokeStyle = tint;
        ctx.lineWidth = 2;
        const head = 1 - ease(p * 2.1);
        if (lit) {
          for (let i = 0; i < 5; i++) {
            const at = Math.min(1, head + i * .11);
            this.particle('slash', 'ice', dx * at, -6, (36 + i * 2) * fade, (.55 - .065 * i) * fade, dx < 0 ? Math.PI : 0);
          }
        }
        const position = dx * head;
        for (let i = 0; i < 4; i++) {
          const x = position + i * dx / 5;
          ctx.beginPath();
          ctx.moveTo(x - 6, -10);
          ctx.lineTo(x + 5, 0);
          ctx.lineTo(x - 6, 10);
          this.strokeGlow(tint, '#e8edff', 2, lit && i === 0);
        }
        ring(0, 0, 9 + p * 32, 14 + p * 24);
        if (lit) this.particle('glow', 'ice', 0, 0, 68, fade * .58);
        break;
      }
      case 'trioLine': {
        const litLength = ease(p * 5);
        ctx.strokeStyle = f.color ?? '#fff5c8';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(dx * litLength, dy * litLength);
        this.strokeGlow(f.color ?? '#fff5c8', '#fff2d9', 3.5, lit);
        for (const factor of [0, 0.5, 1]) {
          if (factor <= litLength) ring(dx * factor, dy * factor + 24, 17 + 16 * p, 9 + 5 * p);
        }
        break;
      }
      case 'frogManifest':
      case 'divineWard': {
        const ward = f.kind === 'divineWard';
        const demon = f.color === '#f792cb';
        const color = f.color ?? '#ffe7a4';
        const size = (ward ? 28 : 44) * (0.44 + ease(p * 2.8));
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ring(0, ward ? 2 : 26, size * 1.29, size * 0.35);
        ring(0, ward ? 1 : 26, size * 0.9, size * 0.23);
        if (!ward) {
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(0, 24);
            ctx.bezierCurveTo(side * size * .35, -size * .73, side * size * 1.24, -size * .82, side * size * 1.65, -size * .68);
            ctx.quadraticCurveTo(side * size * 1.06, -size * .05, side * size * .33, 16);
            this.strokeGlow(color, demon ? '#ffd0dd' : '#fff6c4', 2.8, lit);
          }
          if (lit) this.particle('glow', demon ? 'rose' : 'gold', 0, -11, size * 2.4, fade * 0.7);
        }
        for (let i = 0; i < (reduced ? 6 : 15); i++) {
          const angle = i * 2.4;
          const x = Math.cos(angle) * (size * 0.57 + i * 3.3);
          const y = 27 - p * (45 + i * 7);
          ctx.beginPath();
          ctx.moveTo(x - 2, y + 6);
          ctx.quadraticCurveTo(x + (demon ? 11 : 6), y - 3, x + 3, y - 11);
          ctx.quadraticCurveTo(x - 5, y - 2, x - 2, y + 6);
          this.strokeGlow(color, color, 1.4, lit);
          if (lit && i % 2 === 0) this.particle('star', demon ? 'violet' : 'gold', x, y, 13, fade, angle);
        }
        break;
      }
      case 'divineFeather':
      case 'demonBlade':
      case 'divineJudgment':
      case 'demonSeal': {
        const divine = f.kind.startsWith('divine');
        const skill = f.kind === 'divineJudgment' || f.kind === 'demonSeal';
        const color = divine ? '#ffdd89' : '#f490cc';
        const travel = f.r ?? 0.15;
        const past = p * f.max;
        const lead = ease(past / travel);
        const tail = Math.max(0, lead - (skill ? 0.56 : 0.28));
        const ribbons = skill ? 4 : 2;
        for (let i = 0; i < ribbons; i++) {
          const bend = (i - (ribbons - 1) / 2) * (skill ? 42 : 19);
          const tipX = dx * lead, tipY = dy * lead + Math.sin(lead * Math.PI) * bend;
          ctx.beginPath();
          ctx.moveTo(dx * tail, dy * tail + Math.sin(tail * Math.PI) * bend);
          ctx.quadraticCurveTo((dx * tail + tipX) / 2, tipY + bend * 0.5, tipX, tipY);
          this.strokeGlow(color, divine ? '#fff5ca' : '#ffe0fa', skill ? 3.3 : 2.5, lit);
          ctx.beginPath();
          ctx.moveTo(tipX - 19, tipY + 5);
          ctx.quadraticCurveTo(tipX + 2, tipY + 8, tipX + 13, tipY - 4);
          ctx.quadraticCurveTo(tipX - 2, tipY - 9, tipX - 19, tipY + 5);
          ctx.fillStyle = color;
          ctx.fill();
        }
        if (past >= travel) {
          const pop = ease((past - travel) / 0.27);
          const size = (skill ? 56 : 19) * (0.53 + pop);
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.8;
          ring(dx, dy + 23, size, size * 0.32);
          if (skill && divine) {
            for (let i = -2; i <= 2; i++) {
              ctx.beginPath();
              ctx.moveTo(dx + 21 * i, dy - 108 * (1 - pop) - 14);
              ctx.lineTo(dx + 8 * i, dy + 7);
              this.strokeGlow(color, '#fff6d0', 2.7, lit);
            }
            if (lit) {
              const pillar = ctx.createLinearGradient(dx - 25, 0, dx + 25, 0);
              pillar.addColorStop(0, '#ffe99b00');
              pillar.addColorStop(.5, '#fff1b190');
              pillar.addColorStop(1, '#ffe99b00');
              ctx.fillStyle = pillar;
              ctx.fillRect(dx - 25, dy - 94 - pop * 37, 50, 108 + pop * 37);
            }
          } else if (skill) {
            ctx.beginPath();
            for (let i = 0; i <= 8; i++) {
              const angle = i * Math.PI / 4;
              const radius = size * (i % 2 ? 0.62 : 0.9);
              const x = dx + Math.cos(angle) * radius, y = dy + Math.sin(angle) * radius;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            this.strokeGlow(color, '#f7b6ea', 2.6, lit);
          }
          if (lit) {
            for (let i = 0; i < (skill ? 14 : 5); i++) {
              const a = i * 2.4;
              this.particle(i % 2 ? 'star' : 'slash', divine ? 'gold' : 'violet',
                dx + Math.cos(a) * size, dy + Math.sin(a) * size, 12 + rnd(i) * 11, fade, a);
            }
          }
        }
        break;
      }
      case 'frogAscend': {
        const fly = ease(p * 1.6);
        const rise = Math.sin(Math.PI * fly) * 22;
        ctx.strokeStyle = f.color ?? '#ffe4a3';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(dx * fly * 0.56 + 23, dy * fly * 0.58 - 17, dx * fly, dy * fly - rise);
        this.strokeGlow(f.color ?? '#e9bd76', '#fff3dd', 2.4, lit);
        ring(dx * fly, dy * fly - rise, 5 + 11 * p, 4 + 7 * p);
        if (lit) this.particle('star', f.color === '#f792cb' ? 'violet' : 'gold', dx * fly, dy * fly - rise, 23 + p * 12, fade, p * 2);
        break;
      }
      case 'riftCrack': {
        const power = f.r ?? 1;
        const length = 12 + power * 10 + p * 9;
        ctx.beginPath();
        ctx.moveTo(-length * 0.55, -length);
        ctx.lineTo(3, -length * 0.44);
        ctx.lineTo(-7, 0);
        ctx.lineTo(8, length * 0.56);
        ctx.lineTo(0, length);
        this.strokeGlow('#e859a9', '#ffd5e8', 1.7 + power * 0.45, lit);
        if (power === 3) {
          ctx.strokeStyle = '#f7a3d8';
          ring(0, 0, 12 + p * 47, 8 + p * 37);
          if (lit) this.particle('flare', 'violet', 0, 0, 68 + p * 34, fade, 2);
          if (lit) {
            for (let i = 0; i < 10; i++) {
              const a = i * Math.PI / 5;
              this.particle('slash', 'rose', Math.cos(a) * (22 + p * 56), Math.sin(a) * (21 + p * 46), 18 + rnd(i) * 10, fade, a);
            }
          }
        }
        break;
      }
      case 'frogFinale': {
        const color = f.color ?? '#d9ffce';
        const travel = f.r ?? 0.16;
        const elapsed = p * f.max;
        const gold = color === '#ffe5a3';
        const glow = gold || color === '#ffe298' ? '#ffb359' : color === '#f792cb' ? '#e85fbe' : '#55edb4';
        for (let i = -1; i <= 1; i++) {
          const arc = i * 42;
          const lead = Math.min(1, elapsed / travel * (1 + Math.abs(i) * 0.11));
          const tail = Math.max(0, lead - 0.33);
          const lift = (at: number) => arc * Math.sin(Math.PI * at);
          ctx.globalAlpha = (reduced ? 0.48 : 0.93) * (1 - ease((elapsed - travel) / 0.22));
          ctx.beginPath();
          ctx.moveTo(dx * tail, dy * tail + lift(tail));
          ctx.quadraticCurveTo(dx * (lead + tail) / 2, dy * (lead + tail) / 2 + lift((lead + tail) / 2), dx * lead, dy * lead + lift(lead));
          this.strokeGlow(glow, color, 3.4, lit);
          ring(dx * lead, dy * lead + lift(lead), 7 + 6 * lead, 6 + 4 * lead);
        }
        if (elapsed < travel) break;
        const after = elapsed - travel;
        const bloom = ease(after / 0.17);
        const decay = 1 - ease(after / (f.max - travel));
        const r = 16 + 43 * bloom;
        ctx.globalAlpha = (reduced ? 0.5 : 0.92) * decay;
        if (lit) {
          const light = ctx.createRadialGradient(dx, dy, 0, dx, dy, r * 1.65);
          light.addColorStop(0, '#fffde79b');
          light.addColorStop(0.26, glow + '90');
          light.addColorStop(1, glow + '00');
          ctx.fillStyle = light;
          ctx.fillRect(dx - r * 1.7, dy - r * 1.7, r * 3.4, r * 3.4);
          for (let i = 0; i < 19; i++) {
            const angle = i * Math.PI * 2 / 19;
            const range = r * (0.98 + rnd(i + 114) * 0.72) + after * 30;
            const sx = dx + Math.cos(angle) * range;
            const sy = dy + Math.sin(angle) * range * 0.74 + 72 * after * after;
            this.particle(i % 3 === 0 ? 'flare' : 'star', gold ? 'gold' : 'mint', sx, sy, 8 + rnd(i + 55) * 15, decay, angle);
          }
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.ellipse(dx, dy, r, r * 0.81, after * 0.3, 0, Math.PI * 2);
        this.strokeGlow(glow, color, 3.4, lit);
        ctx.lineWidth = 1.8;
        ring(dx, dy + 28, r * 1.28, r * 0.36);
        for (let i = 0; i < 3; i++) {
          const angle = after * 4 + i * Math.PI * 2 / 3;
          ring(dx + Math.cos(angle) * r * 0.83, dy + Math.sin(angle) * r * 0.68, 4.6 + 2 * (1 - bloom), 4.6);
        }
        break;
      }
      case 'frogLaugh':
      case 'frogCatch': {
        const splash = f.kind === 'frogCatch';
        const color = f.color ?? '#caffd2';
        const travel = f.r ?? 0.14;
        const waves = 2;
        for (let i = 0; i < waves; i++) {
          const arrival = travel + (i - waves + 1) * 0.035;
          const at = Math.min(1, (p * f.max - i * 0.025) / Math.max(0.025, arrival));
          if (at < 0) continue;
          const lead = ease(at);
          ctx.globalAlpha = (reduced ? 0.55 : 0.95) * (1 - ease((p - 0.32 - i * 0.06) / 0.28));
          const radius = (9 + 3 * i) * (0.5 + lead * 0.5);
          const x = dx * lead - (waves - 1 - i) * 4;
          const y = dy * lead;
          ctx.beginPath();
          ctx.moveTo(x - 8, y - radius);
          ctx.quadraticCurveTo(x + radius, y, x - 8, y + radius);
          this.strokeGlow(splash ? '#48cda5' : '#719c69', color, 2.2, lit);
          if (at < 1) this.attackOrb(x - 2, y, radius * .82, color);
          if (lit && at < 1) this.particle('glow', splash ? 'ice' : 'mint', x - 6, y, radius * 3.7, .63);
        }
        if (p * f.max >= travel) {
          const finish = (p * f.max - travel) / Math.max(.02, f.max - travel);
          this.attackFragments(dx, dy - 1, finish, splash ? 45 : 34, color, reduced ? 4 : 8, -.25);
        }
        if (splash && p > 0.18) {
          ctx.globalAlpha = fade;
          ctx.strokeStyle = '#bcfcff';
          ctx.lineWidth = 2;
          for (let i = 0; i < 5; i++) ring(dx + (i - 2) * 9 * p * 4, dy - p * (13 + i * 4), 4, 6);
        }
        break;
      }
      case 'frogGuard': {
        const travel = ease(p * 3.5);
        ctx.strokeStyle = '#ffe5a3';
        ctx.lineWidth = 2.4;
        ring(dx * (1 - travel), dy * (1 - travel), 5 + travel * 11, 7 + travel * 10);
        if (p > 0.17) {
          const spread = 10 + p * 19;
          ctx.beginPath();
          ctx.moveTo(-5, -spread);
          ctx.quadraticCurveTo(20 + Math.sin(p * 16) * 9, 0, -5, spread);
          this.strokeGlow('#f9b75f', '#fff2c7', 3, lit);
        }
        break;
      }
      case 'frogBeat': {
        ctx.strokeStyle = '#e7cbff';
        ctx.lineWidth = 2.6;
        for (let i = 0; i < 3; i++) {
          const advance = ease(p * 2.9 - i * 0.29);
          const x = dx * advance, y = dy * advance;
          ctx.beginPath();
          ctx.moveTo(x, y - 9);
          ctx.lineTo(x + 8, y);
          ctx.lineTo(x, y + 9);
          ctx.stroke();
        }
        break;
      }
      case 'catPounce': {
        const progress = ease(p * 2.8);
        const x = dx * progress;
        const length = Math.min(96, Math.abs(dx) * 0.5);
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(x + length, i * 16 - 12);
          ctx.quadraticCurveTo(x + length * 0.52, i * 16 - 26, x, i * 16 + 7);
          this.strokeGlow('#ed886c', '#ffdfc3', 3, lit);
        }
        if (lit) this.particle('smoke', 'rose', x + length * 0.4, 20, 60, fade * 0.62, p);
        break;
      }
      case 'waterSurge': {
        const power = f.r ?? 1;
        const reach = ease(p * 1.65);
        const x = dx * reach;
        const y = dy * reach;
        ctx.beginPath();
        ctx.moveTo(x * 0.24, y * 0.24 + 12);
        ctx.quadraticCurveTo(x * 0.7, y * 0.65 - 30, x, y + 7);
        this.strokeGlow(f.color ?? '#60d7ed', '#d9ffff', 4 + power, lit);
        if (lit && power >= 2) {
          ctx.beginPath();
          ctx.moveTo(x * .36, y * .36 + 17);
          ctx.quadraticCurveTo(x * .72, y * .72 - 62, x, y + 7);
          ctx.quadraticCurveTo(x * .71, y * .65 - 24, x * .36, y * .36 + 17);
          const crest = ctx.createLinearGradient(0, Math.min(0, y) - 44, 0, Math.max(0, y) + 23);
          crest.addColorStop(0, '#f0ffff');
          crest.addColorStop(1, '#429ee64d');
          ctx.fillStyle = crest;
          ctx.fill();
          this.particle('flare', 'ice', x, y, 44 + power * 8, .66, -p);
        }
        for (let i = 0; i < (reduced ? 5 : 8 + power * 5); i++) {
          const spread = rnd(i + 115);
          const px = x * (0.2 + spread * 0.8) + (rnd(i + 302) - 0.5) * 40 * p;
          const py = y * spread - Math.sin(p * Math.PI) * (16 + rnd(i + 414) * 46) + 16;
          ctx.strokeStyle = i % 3 === 0 ? '#fffef1' : '#92edff';
          ctx.lineWidth = 1.8;
          ring(px, py, 2 + rnd(i + 54) * 7, 2 + rnd(i + 77) * 5);
        }
        break;
      }
      case 'impactBurst': {
        const radius = 9 + p * (f.r ?? 30) * 0.72;
        const tint = f.color ?? '#ffe2a2';
        ctx.strokeStyle = tint;
        ctx.lineWidth = 3.6 * fade + 1;
        ring(0, 0, radius, radius * 0.38);
        ring(0, 0, radius * 0.7, radius * 0.25);
        if (lit) {
          ctx.shadowColor = tint;
          ctx.shadowBlur = 13;
          this.burst(0, -2, p, '#fff5da', (f.r ?? 30) >= 40 ? 12 : 8);
          this.particle('flare', (f.color === '#bcefff' ? 'ice' : 'gold'), 0, 0, 27 + radius, fade * 0.8, p * 2);
          for (let i = 0; i < 4; i++) {
            const angle = i * Math.PI / 2 + 0.35;
            const distance = radius * (0.52 + p * 0.22);
            this.particle(i % 2 ? 'star' : 'slash', f.color === '#bcefff' ? 'ice' : 'gold',
              Math.cos(angle) * distance, Math.sin(angle) * distance * 0.38, 18 + fade * 12, fade * 0.84, angle);
          }
        }
        break;
      }
      case 'springBounce': {
        ctx.strokeStyle = f.color ?? '#9bf2cb';
        ctx.lineWidth = 4;
        ring(0, 0, 15 + p * 42, 7 + p * 17);
        if (lit) this.particle('flare', 'mint', 0, -12, 42, fade, p * 2);
        break;
      }
      case 'pipeSplash': {
        ctx.strokeStyle = f.color ?? '#95e8ff';
        ctx.lineWidth = 8 * fade + 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(dx * flight, dy * flight);
        ctx.stroke();
        ctx.lineWidth = 3;
        for (let i = 0; i < 5; i++) {
          const x = dx * (i / 5) * flight;
          ctx.beginPath();
          ctx.arc(x, Math.sin(i * 2 + p * 12) * 8, 4 + fade * 4, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }
      case 'toolboxRoll':
      case 'toolboxRepair': {
        ctx.translate(dx * ease(p), dy * ease(p));
        ctx.rotate(f.kind === 'toolboxRoll' ? -p * Math.PI : 0);
        ctx.fillStyle = f.kind === 'toolboxRepair' ? '#a7edac' : '#ffc968';
        ctx.strokeStyle = '#5d4128';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-20, -14, 40, 28, 6);
        ctx.fill();
        ctx.stroke();
        if (f.kind === 'toolboxRepair') {
          ctx.strokeStyle = '#fff5cf';
          ctx.beginPath();
          ctx.moveTo(-7, 0);
          ctx.lineTo(-1, 6);
          ctx.lineTo(10, -8);
          ctx.stroke();
        }
        break;
      }
      case 'ensembleBurst': {
        ctx.strokeStyle = f.color ?? '#c9a9ff';
        ctx.lineWidth = 3;
        ring(0, 0, 55 + p * 430, 42 + p * 210);
        ring(0, 0, 26 + p * 310, 20 + p * 160);
        if (lit) this.burst(0, 0, p, '#e8d0ff', 18);
        break;
      }
      case 'elegantSweep': {
        const radius = 19 + 54 * ease(p);
        const tint = f.color ?? '#ffe9af';
        ctx.strokeStyle = tint;
        ctx.lineWidth = 1.7;
        ring(0, 7, radius, radius * .22);
        ctx.beginPath();
        ctx.ellipse(0, -9, radius * .87, radius * .43, -.48, -.65 + 1.55 * p, 2 + 2.2 * p);
        this.strokeGlow('#86d9f0', tint, 2.8 + fade * 2, lit);
        this.burst(0, -6, p, tint, lit ? 12 : 5);
        if (lit) {
          this.particle('slash', 'ice', 0, -11, radius * 2, fade * .8, -.5 + p * .42);
          for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3 + p * .8;
            this.particle(i % 2 ? 'star' : 'flare', i % 2 ? 'gold' : 'pearl',
              Math.cos(a) * radius, Math.sin(a) * radius * .46 - 11, 24 * fade + 5, fade, a);
          }
        }
        break;
      }
      case 'frogImpact':
        ctx.strokeStyle = f.color ?? '#bcffca';
        ctx.lineWidth = 2.5;
        ring(0, 0, 6 + p * 20, 9 + p * 16);
        this.burst(0, 0, p, '#d7ffe6', lit ? 8 : 4);
        if (lit) {
          this.particle('glow', 'mint', 0, 0, 25 + 29 * p, fade * 0.65);
          this.particle('flare', 'pearl', 8 * p, -6 - 12 * p, 25 + 17 * p, 0.8, p * 3);
          for (let i = 0; i < 3; i++) ring((i - 1) * (9 + 14 * p), -11 - 15 * p + i * 4, 3 + p * 4, 3 + p * 3);
        }
        break;
      case 'bananaDrop':
      case 'beatShot':
      case 'basketShot': {
        const arrival = Math.min(.85, (f.r ?? f.max * .72) / f.max);
        const flight = Math.min(1, p / arrival);
        const lift = f.kind === 'basketShot' ? 29 : f.kind === 'bananaDrop' ? 17 : 8;
        const palette = f.kind === 'basketShot' ? 'gold' : f.kind === 'bananaDrop' ? 'ice' : 'violet';
        const x = dx * flight;
        const y = dy * flight - Math.sin(Math.PI * flight) * lift;
        const tint = f.kind === 'bananaDrop' ? '#9de7ff' : f.color ?? (f.kind === 'basketShot' ? '#ffba70' : '#dcb7ff');
        ctx.strokeStyle = ctx.fillStyle = tint;
        ctx.lineWidth = 2.5;
        const tail = Math.max(0, flight - 0.25);
        this.projectileWake(dx, dy, lift, tail, flight, f.kind === 'basketShot' ? 11 : 8.5, tint);
        ctx.beginPath();
        for (let i = 0; i <= 5; i++) {
          const travel = tail + (flight - tail) * i / 5;
          const px = dx * travel;
          const py = dy * travel - Math.sin(Math.PI * travel) * lift;
          if (i) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        this.strokeGlow(tint, '#fff8df', 2, lit);
        if (lit) {
          for (let i = 1; i <= 4; i++) {
            const s = Math.max(0, flight - i * 0.075);
            const trailX = dx * s;
            const trailY = dy * s - Math.sin(Math.PI * s) * lift + (i % 2 ? 4 : -4);
            this.particle(i % 2 ? 'flare' : 'star', palette, trailX, trailY, 17 - i * 2, 0.72 - i * 0.1, i + p * 4);
          }
          this.particle('glow', palette, x, y, 40, .59);
          if (p < .28) this.particle('flare', palette, 0, 0, 32, 1 - p / .28, -.2);
        }
        if (f.kind === 'basketShot') this.paintBasketball(x, y, p * 5);
        else if (f.kind === 'beatShot') {
          this.attackOrb(x, y, 12.3, tint);
          ctx.fillStyle = '#402663';
          ctx.font = 'bold 17px sans-serif';
          ctx.fillText('♪', x - 5, y + 5);
          ctx.fillStyle = tint;
          if (flight === 1) {
            ctx.strokeStyle = '#e4beff';
            ctx.lineWidth = 1.6;
            ring(dx, dy, 13 + 20 * p, 9 + 13 * p);
            ctx.font = 'bold 14px sans-serif';
            ctx.fillText('♫', dx + 16 + p * 8, dy - 7 - p * 18);
          }
        } else if (f.kind === 'bananaDrop') {
          this.attackOrb(x, y, 10.2, tint, true);
        }
        if (flight === 1) {
          const impact = (p - arrival) / (1 - arrival);
          ring(dx, dy, 8 + 13 * impact, 5 + 10 * impact);
          this.burst(dx, dy, impact, tint, lit ? 9 : 4);
          if (lit) this.particle('flare', palette, dx, dy, 31 + 28 * impact, 0.78, p * 4);
        }
        break;
      }
      case 'bladeHit':
      case 'rockBash':
      case 'windCut':
      case 'owlLanding':
      case 'dragonCrash':
      case 'elegantTap': {
        const blade = f.kind === 'bladeHit' || f.kind === 'windCut';
        const palette = f.kind === 'windCut' ? 'wind' : f.kind === 'rockBash' || f.kind === 'elegantTap' ? 'ice'
          : f.kind === 'owlLanding' ? 'violet' : f.r === -1 ? 'rose' : 'gold';
        ctx.strokeStyle = ctx.fillStyle = f.color ?? '#ffe0a4';
        ctx.lineWidth = 3 + 4 * fade;
        if (blade) {
          ctx.translate(dx * ease(p), dy * ease(p));
          ctx.scale(f.r ?? 1, 1);
          this.slashBody(29 + p * 34, -.08 + p * .55, f.color ?? '#ffca76');
          for (let i = 0; i < (f.kind === 'windCut' ? 3 : 2); i++) {
            const radius = 19 + 23 * p + i * 8;
            ctx.beginPath();
            ctx.ellipse(0, 0, radius, radius * 0.77, -0.42, -1.35 + p, 1.12 + p);
            this.strokeGlow(f.color ?? '#ffca76', '#fff6cc', ctx.lineWidth, lit);
            ctx.lineWidth = 2;
          }
          if (lit) this.particle('slash', palette, 13 + 8 * p, -2, 58 + 35 * p, 0.72, -0.35 + p * 0.28);
          if (lit && f.kind === 'windCut') {
            this.particle('slash', 'wind', 19 + 18 * p, -11, 48 + p * 17, fade * 0.7, -0.43);
            this.particle('flare', 'ice', 22, -4, 27 + p * 18, fade);
          }
        } else {
          const tint = f.color ?? '#a9dfff';
          const surface = ctx.createRadialGradient(0, 0, 2, 0, 0, 29 + 16 * p);
          surface.addColorStop(0, '#fff2daeb');
          surface.addColorStop(.31, tint + 'be');
          surface.addColorStop(1, tint + '00');
          ctx.fillStyle = surface;
          ctx.beginPath();
          ctx.ellipse(0, 2, 20 + 32 * p, 10 + 11 * p, 0, 0, Math.PI * 2);
          ctx.fill();
          ring(0, 0, 10 + 42 * p, 5 + 13 * p);
          this.attackFragments(1, 1, p, 37, tint, reduced ? 4 : 8);
          if (lit) this.particle('smoke', palette, 0, 7 + 9 * p, 35 + 60 * p, 0.65, p * 0.6);
        }
        if (lit) {
          this.burst(0, 0, p, '#fff2c2', 9);
          this.particle('flare', palette, 7, -4, 25 + p * 22, 0.75, p * 2);
        }
        for (let i = 0; i < (reduced ? 3 : 6); i++) {
          const a = i * Math.PI / 3 + 0.24;
          const radius = 12 + 39 * p;
          const y = Math.sin(a) * radius * 0.48 - 10 * Math.sin(p * Math.PI);
          const size = 2 + fade * (blade ? 2 : 5);
          ctx.fillRect(Math.cos(a) * radius, y, size, size * 0.7);
        }
        break;
      }
      case 'courtBounce':
      case 'capyRipple':
      case 'beatRing': {
        const palette = f.kind === 'courtBounce' ? 'gold' : f.kind === 'capyRipple' ? 'wind' : 'violet';
        ctx.strokeStyle = f.color ?? (f.kind === 'courtBounce' ? '#ffba73' : f.kind === 'capyRipple' ? '#c8ffe0' : '#e0b4ff');
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 2; i++) {
          const radius = 5 + p * (f.kind === 'capyRipple' ? 83 : 44) + i * 9;
          ring(0, 0, radius, radius * 0.3);
        }
        if (lit) {
          this.burst(0, 0, p, ctx.strokeStyle, 8);
          for (let i = 0; i < 4; i++) {
            const angle = i * Math.PI / 2 + p;
            const radius = 17 + p * (f.kind === 'capyRipple' ? 85 : 52);
            this.particle('flare', palette, Math.cos(angle) * radius, Math.sin(angle) * radius * 0.32,
              16 + 7 * fade, 0.7, angle);
          }
        }
        break;
      }
      case 'bibiTrail':
      case 'stitches':
        ctx.strokeStyle = ctx.fillStyle = f.color ?? '#b0ffd0';
        ctx.lineWidth = 2;
        if (f.kind === 'stitches') {
          for (let i = 1; i <= 7; i++) {
            const s = i / 8;
            const x = dx * s;
            const y = dy * s - Math.sin(Math.PI * s) * 23;
            ctx.beginPath();
            ctx.moveTo(x - 3, y - 4);
            ctx.lineTo(x + 3, y + 4);
            ctx.moveTo(x + 3, y - 4);
            ctx.lineTo(x - 3, y + 4);
            this.strokeGlow('#70e8b8', '#caffdf', 1.8, lit);
            if (lit && i % 2) this.particle('star', 'mint', x, y, 15, 0.73);
          }
        } else {
          for (let i = 0; i < 4; i++) {
            const s = Math.max(0, flight - i * 0.1);
            const x = dx * s;
            const y = dy * s - Math.sin(Math.PI * s) * 22;
            ctx.beginPath();
            ctx.ellipse(x, y, 4 - i * 0.6, 3, 0.4, 0, Math.PI * 2);
            ctx.fill();
            for (const toe of [-1, 0, 1]) {
              ctx.beginPath();
              ctx.ellipse(x + toe * 3.2, y - 5 + Math.abs(toe), 1.4, 1.8, 0.35, 0, Math.PI * 2);
              ctx.fill();
            }
            if (lit) this.particle('star', 'gold', x, y, 14 - i, 0.52, p * 2);
          }
        }
        break;
    }
  }

  private hpBar(x: number, y: number, w: number, h: number, ratio: number, color: string) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h / 2);
    ctx.fillStyle = 'rgba(40,50,45,0.55)';
    ctx.fill();
    const r = Math.max(0, Math.min(1, ratio));
    if (r > 0) {
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, Math.max(2, (w - 2) * r), h - 2, (h - 2) / 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
  }

  private iconShield(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#8fe3ff';
    ctx.fillStyle = 'rgba(143,227,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * 9;
      const py = Math.sin(a) * 9;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private iconTear(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#8fd6ff';
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(7, -1, 0, 8);
    ctx.quadraticCurveTo(-7, -1, 0, -9);
    ctx.fill();
    ctx.restore();
  }

  private iconStun(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe08a';
    ctx.fillText('✶ ✶', 0, 0);
    ctx.restore();
  }

  private iconDrop(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#ffb3a0';
    ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('miss', 0, 0);
    ctx.restore();
  }
}

function roundIcon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(80,60,30,0.7)';
  ctx.lineWidth = 1.6;
  ctx.fill();
  ctx.stroke();
}

export function terrainLegendColor(t: TerrainId) {
  return TERRAIN_INFO[t].color;
}
