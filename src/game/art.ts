import type { ItemId } from './types';
import duduFrame from '../assets/characters/fatDudu.webp';
import niulaiFrame from '../assets/enemies/niulai.webp';
import niulaiCharge from '../assets/enemies/niulaiCharge.webp';
import stinkyPenguinFrame from '../assets/enemies/stinkyPenguin.webp';
import stinkyPenguinCall from '../assets/enemies/stinkyPenguinCall.webp';
import dogMilk from '../assets/items/dogMilk.svg';
import sausage from '../assets/items/sausage.webp';
import chrysanthemum from '../assets/items/chrysanthemum.webp';
import naiWa from '../assets/characters/naiwa.webp';
import naiWaLaugh from '../assets/characters/naiwa-laugh.webp';
import daoDun from '../assets/characters/daodun.webp';
import banana from '../assets/characters/banana.webp';
import bibi from '../assets/characters/bibi.webp';
import meowlPhoto from '../assets/characters/meowl.webp';
import meowlWing from '../assets/characters/meowl-wing.webp';
import elegantFront from '../assets/characters/elegant-front.webp';
import elegantSide from '../assets/characters/elegant-side.webp';
import manboSticker from '../assets/characters/manbo.webp';
import manboLeft from '../assets/characters/manbo-left.webp';
import manboRight from '../assets/characters/manbo-right.webp';
import capySticker from '../assets/characters/capy.webp';
import tailorSticker from '../assets/characters/tailor.webp';
import tailorRepair from '../assets/characters/tailor-repair.webp';
import roosterFront from '../assets/characters/rooster-front.webp';
import roosterSide from '../assets/characters/rooster-side.webp';
import roosterBody from '../assets/characters/rooster-body.webp';
import roosterArm from '../assets/characters/rooster-arm.webp';
import roosterFeet from '../assets/characters/rooster-feet.webp';
import spinCat from '../assets/enemies/spin.webp';
import maoReady from '../assets/enemies/mao-ready.webp';
import maoHiss from '../assets/enemies/mao-hiss.webp';
import rewind from '../assets/enemies/rewind.webp';
import bananaCry from '../assets/enemies/banana-cry.webp';
import bananaCryAlt from '../assets/enemies/banana-cry-alt.webp';
import mirror from '../assets/enemies/mirror.webp';
import mirrorBlock from '../assets/enemies/mirror-block.webp';
import giantLaugh from '../assets/enemies/giant-laugh.webp';
import divineFront from '../assets/characters/divine-frog-front.webp';
import divineSide from '../assets/characters/divine-frog-side.webp';
import demonFront from '../assets/characters/demon-frog-front.webp';
import demonSide from '../assets/characters/demon-frog-side.webp';
import divineBody from '../assets/characters/divine-frog-side-body.webp';
import divineWing from '../assets/characters/divine-frog-side-wing.webp';
import demonBody from '../assets/characters/demon-frog-side-body.webp';
import demonWing from '../assets/characters/demon-frog-side-wing.webp';

/** 角色贴纸和 Canvas 动画。 */
const INK = '#3b2d27';

type C = CanvasRenderingContext2D;
const sources = {
  naiWa, naiWaLaugh, daoDun, banana, bibi, meowlPhoto, meowlWing, elegantFront, elegantSide,
  manboSticker, manboLeft, manboRight, capySticker, tailorSticker, tailorRepair, roosterFront, roosterSide,
  roosterBody, roosterArm, roosterFeet,
  spinCat, maoReady, maoHiss, rewind, bananaCry, bananaCryAlt, mirror, mirrorBlock, giantLaugh,
  divineFront, divineSide, demonFront, demonSide, divineBody, divineWing, demonBody, demonWing,
  duduFrame, niulaiFrame, niulaiCharge, stinkyPenguinFrame, stinkyPenguinCall,
  dogMilk, sausage, chrysanthemum,
};
type Sticker = keyof typeof sources;
const stickers = new Map<Sticker, HTMLImageElement>();
const shadedStickers = new Map<Sticker, HTMLCanvasElement>();
const manboBeatFrames = ['manboSticker', 'manboLeft', 'manboSticker', 'manboRight'] as const;

export async function loadCharacterArt() {
  await Promise.allSettled(
    (Object.keys(sources) as Sticker[]).map(async (name) => {
      const image = new Image();
      const url = sources[name];
      image.src = url;
      await image.decode();
      stickers.set(name, image);
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 650 / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const { width, height } = canvas;
      ctx.drawImage(image, 0, 0, width, height);
      ctx.globalCompositeOperation = 'source-atop';
      const light = ctx.createLinearGradient(width * 0.12, 0, width * 0.87, height);
      light.addColorStop(0, '#ffe0a84f');
      light.addColorStop(0.23, '#ffe5ac05');
      light.addColorStop(0.64, '#1d516824');
      light.addColorStop(1, '#131d2c4d');
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, width, height);
      const bounce = ctx.createLinearGradient(0, height * 0.67, width, height * 0.41);
      bounce.addColorStop(0, '#3ecbe83b');
      bounce.addColorStop(0.43, '#069fa000');
      bounce.addColorStop(1, '#efbf7400');
      ctx.fillStyle = bounce;
      ctx.fillRect(0, 0, width, height);
      shadedStickers.set(name, canvas);
    }),
  );
}

function drawSticker(ctx: C, name: Sticker, bottom: number, height: number, maxWidth: number, center = 0) {
  const image = stickers.get(name);
  if (!image) return false;
  const ratio = Math.min(height / image.naturalHeight, maxWidth / image.naturalWidth);
  const w = image.naturalWidth * ratio;
  const h = image.naturalHeight * ratio;
  ctx.drawImage(shadedStickers.get(name) ?? image, center - w / 2, bottom - h, w, h);
  return true;
}

export function itemImage(id: ItemId) {
  return sources[id];
}

export function drawItemArt(ctx: C, id: ItemId) {
  drawSticker(ctx, id, 16, 32, 34);
}

type Paint = string | CanvasGradient;

function style(ctx: C, fill: Paint, lw = 2.6) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

function ell(ctx: C, x: number, y: number, rx: number, ry: number, fill: Paint, rot = 0, lw = 2.6) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  style(ctx, fill, lw);
  ctx.fill();
  ctx.stroke();
}

function circ(ctx: C, x: number, y: number, r: number, fill: string, lw = 2.6) {
  ell(ctx, x, y, r, r, fill, 0, lw);
}

function roundRect(ctx: C, x: number, y: number, w: number, h: number, r: number, fill: string, lw = 2.6) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  style(ctx, fill, lw);
  ctx.fill();
  ctx.stroke();
}

function poly(ctx: C, pts: [number, number][], fill: Paint, close = true, lw = 2.4) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
  style(ctx, fill, lw);
  ctx.fill();
  if (close) ctx.stroke();
}

function line(ctx: C, pts: [number, number][], color = INK, lw = 2.6) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function openEyes(ctx: C, cx: number, cy: number, gap: number, r: number, look = 0, pupilColor = '#221a17') {
  for (const s of [-1, 1]) {
    circ(ctx, cx + s * gap, cy, r, '#ffffff', 2);
    circ(ctx, cx + s * gap + s * 1.6 + look, cy + 1.2, r * 0.46, pupilColor, 0);
    circ(ctx, cx + s * gap + s * 1.6 + look - r * 0.16, cy + 1.2 - r * 0.18, r * 0.15, '#ffffff', 0);
  }
}

function happyEyes(ctx: C, cx: number, cy: number, gap: number, w: number, color = INK) {
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + s * gap, cy, w, Math.PI * 1.12, Math.PI * 1.88);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

function blush(ctx: C, x: number, y: number) {
  ctx.globalAlpha = 0.55;
  circ(ctx, x, y, 5.5, '#ff9db1', 0);
  ctx.globalAlpha = 1;
}

function shadow(ctx: C, w = 42) {
  ctx.globalAlpha = 0.18;
  ctx.beginPath();
  ctx.ellipse(0, 44, w, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#16381f';
  ctx.fill();
  ctx.globalAlpha = 1;
}

function glitch(ctx: C, t: number, seed = 0) {
  const n = 3;
  for (let i = 0; i < n; i++) {
    const ph = t * 2.2 + seed + i * 1.7;
    const y = -46 + ((ph * 13) % 88);
    const w = 16 + ((i * 11 + seed * 7) % 24);
    const x = -34 + ((Math.sin(ph) + 1) * 26);
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = i % 2 ? '#62f0ff' : '#ff5ad9';
    ctx.fillRect(x, y, w, 3.5);
    ctx.globalAlpha = 1;
  }
}

/* ------------------------------ 友方角色 ------------------------------ */

function milkfrog(ctx: C, t: number, mood: string) {
  const bob = Math.sin(t * 2.8) * 2;
  ctx.save();
  ctx.translate(0, bob);
  shadow(ctx, 40);
  const stifle = mood === 'stifle';
  const puff = mood === 'puff' || stifle || mood === 'recover';
  const laugh = mood === 'laugh' || mood === 'shoot';
  if (laugh || puff) {
    if (puff) ctx.scale(1.045, 0.975);
    ctx.save();
    ctx.scale(-1, 1);
    const drawn = drawSticker(ctx, 'naiWaLaugh', 42, 96, 88, -3);
    ctx.restore();
    if (drawn) {
      if (puff) {
        const cheek = ctx.createRadialGradient(-2, -44, 2, 4, -38, 15);
        cheek.addColorStop(0, '#f9e58c');
        cheek.addColorStop(0.62, '#e8b952');
        cheek.addColorStop(1, '#a9763b00');
        ctx.fillStyle = cheek;
        ctx.beginPath();
        ctx.ellipse(3, -39, 14.5, 12, -0.18, 0, Math.PI * 2);
        ctx.fill();
        line(ctx, [[3, -37], [7, -36], [11, -38]], '#6b482d', 1.8);
      }
      if (stifle) {
        ell(ctx, 7, -36, 8, 4.6, '#a39051', -0.74, 1.2);
        ell(ctx, 12, -42, 5.4, 4.4, '#cfb569', 0.29, 1.0);
        const hold = (t * 6.5) % 1;
        ell(ctx, 18 + hold * 16, -42 - hold * 9, 2.5, 2.5, '#e9ffcb8a', 0, 1);
        ell(ctx, 26 + hold * 11, -38 - hold * 7, 1.8, 1.8, '#fff6d098', 0, 1);
      }
      ctx.restore();
      return;
    }
  }
  if (drawSticker(ctx, 'naiWa', 42, 94, 82)) {
    if (stifle) {
      ell(ctx, 10, 5, 9, 6, '#f5ce67', -0.52, 1.4);
      ell(ctx, 22, 4, 10, 6, '#ffe07f', 0.29, 1.4);
      const puffT = (t * 6) % 1;
      ell(ctx, 30 + puffT * 9, 2 - puffT * 11, 3.5, 3.5, '#e2ffd8aa', 0, 1);
      ell(ctx, 35 + puffT * 12, -5 - puffT * 14, 2.5, 2.5, '#faffdc90', 0, 1);
    }
    ctx.restore();
    return;
  }
  // 身体
  ell(ctx, 0, 20, 31, 23, '#e4b950');
  ell(ctx, 0, 26, 19, 14, '#fff1c7', 0, 0);
  // 脚
  ell(ctx, -16, 41, 11, 6.5, '#dbac44');
  ell(ctx, 16, 41, 11, 6.5, '#dbac44');
  // 手
  line(ctx, [[-24, 18], [-34, 26]], INK, 4);
  line(ctx, [[24, 18], [34, 26]], INK, 4);
  circ(ctx, 0, -9, 32, '#ffe781');
  // 用新面部覆盖原贴图五官，让动画表情可独立变化。
  ell(ctx, 0, -4, 30, 23, '#ffe78c', 0, 0);
  // 奶滴标记
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.quadraticCurveTo(7, -33, 0, -28);
  ctx.quadraticCurveTo(-7, -33, 0, -42);
  ctx.fillStyle = '#fffdf4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  // 鼓腮
  if (puff) {
    ctx.globalAlpha = 0.92;
    circ(ctx, -25, 3, 15, '#ffd77a', 2.4);
    circ(ctx, 25, 3, 15, '#ffd77a', 2.4);
    ctx.globalAlpha = 1;
    blush(ctx, -26, 6);
    blush(ctx, 26, 6);
  }
  // 眼睛
  if (laugh || puff) {
    ell(ctx, 0, -23, 25, 10, '#ffe781', 0, 0);
    happyEyes(ctx, 0, -16, 14, 8);
  } else {
    openEyes(ctx, 0, -21, 15, 14, 0, '#334532');
    ctx.globalAlpha = 0.5;
    circ(ctx, -20, 3, 6, '#ff9db1', 0);
    circ(ctx, 20, 3, 6, '#ff9db1', 0);
    ctx.globalAlpha = 1;
  }
  // 嘴
  if (laugh) {
    ctx.beginPath();
    ctx.ellipse(0, 6, 13, 10, 0, 0, Math.PI * 2);
    style(ctx, '#5c2b34', 2.4);
    ctx.fill();
    ctx.stroke();
    ell(ctx, 0, 12, 7, 4, '#ff9aa2', 0, 0);
  } else if (puff) {
    circ(ctx, 0, 4, 6, '#5c2b34', 2.4);
  } else {
    ctx.beginPath();
    ctx.arc(0, -1, 15, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

function shieldDog(ctx: C, t: number, variant: 'base' | 'rock' | 'wind', mood: string, strike: number) {
  const bob = Math.sin(t * 3.4 + 1) * 1.6;
  ctx.save();
  ctx.translate(0, bob);
  shadow(ctx, 38);
  if (drawSticker(ctx, 'daoDun', 35, variant === 'rock' ? 75 : 69, variant === 'rock' ? 99 : 91)) {
    const metal = variant === 'rock' ? '#9eacbb' : variant === 'wind' ? '#83eccd' : '#f5d689';
    ctx.save();
    ctx.translate(30, 19);
    ctx.rotate(-0.21 + strike * (variant === 'rock' ? 0.32 : 1.04));
    poly(ctx, [[-3, 4], [-5, -27], [0, -34], [5, -27], [4, 4]], '#fff1cc', true, 2);
    line(ctx, [[-7, 4], [7, 4]], '#ad7b4d', 4);
    line(ctx, [[0, 6], [0, 14]], '#6b4433', 4);
    ctx.restore();
    ctx.save();
    if (variant === 'rock') {
      ctx.translate(strike * 12, -strike * 6);
      ctx.rotate(strike * 0.16);
    }
    const shield = variant === 'rock'
      ? [[-45, 5], [-24, -1], [-10, 3], [-12, 28], [-26, 43], [-43, 29]]
      : [[-41, 9], [-25, 4], [-12, 10], [-15, 28], [-27, 38], [-38, 28]];
    poly(ctx, shield as [number, number][], metal, true, 3);
    if (variant === 'rock') {
      poly(ctx, [[-44, 7], [-27, 0], [-12, 4], [-25, 13], [-41, 16]], '#d2e6df', true, 1);
      poly(ctx, [[-12, 4], [-13, 28], [-26, 41], [-27, 25], [-25, 13]], '#5b7587', true, 1);
      line(ctx, [[-44, 9], [-40, 27], [-28, 37]], '#b8d8d6', 1.6);
      line(ctx, [[-28, 4], [-33, 15], [-22, 21], [-30, 37]], '#4f5a6b', 2);
    } else {
      circ(ctx, -27, 20, 5, '#fff4d1', 2);
    }
    ctx.restore();
    if (variant === 'wind') {
      line(ctx, [[-12, 27], [-3, 32], [14, 30], [28, 24]], '#67eacb', 5);
      if (mood === 'dash') line(ctx, [[-53, 22], [-62, 25], [-45, 26]], '#c8ffe5', 3);
    }
    ctx.restore();
    return;
  }
  const body = variant === 'rock' ? '#c68d55' : variant === 'wind' ? '#e3b47a' : '#e0a86a';
  const dark = variant === 'rock' ? '#8d5f38' : '#b57a45';
  // 尾巴
  ctx.save();
  ctx.rotate(Math.sin(t * 6) * 0.22);
  ell(ctx, 26, 16, 11, 5, dark, -0.5);
  ctx.restore();
  // 身体
  ell(ctx, 0, 18, 25, 20, body);
  ell(ctx, 0, 26, 14, 10, '#f7e2c8', 0, 0);
  // 脚
  ell(ctx, -13, 38, 9, 5.5, dark);
  ell(ctx, 13, 38, 9, 5.5, dark);
  circ(ctx, 0, -12, 24, body);
  ell(ctx, -21, -22, 9, 15, dark, -0.35);
  ell(ctx, 21, -22, 9, 15, dark, 0.35);
  ell(ctx, 0, -5, 12, 9, '#f9e8d4', 0, 2);
  circ(ctx, 0, -8, 4.2, INK, 0);
  openEyes(ctx, 0, -19, 10, 6.5, 0);
  // 刀
  ctx.save();
  ctx.rotate(-0.28);
  ctx.beginPath();
  ctx.moveTo(30, 6);
  ctx.lineTo(42, -12);
  ctx.lineTo(45, -7);
  ctx.lineTo(34, 10);
  ctx.closePath();
  style(ctx, '#dfe9f0', 2.2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  // 盾
  if (variant === 'rock') {
    ctx.beginPath();
    ctx.moveTo(-40, -24);
    ctx.lineTo(-16, -30);
    ctx.lineTo(-12, 4);
    ctx.lineTo(-30, 20);
    ctx.lineTo(-44, 2);
    ctx.closePath();
    style(ctx, '#9aa1a8', 2.8);
    ctx.fill();
    ctx.stroke();
    line(ctx, [[-34, -16], [-24, -6], [-32, 4]], '#6f767d', 2);
    line(ctx, [[-20, -20], [-26, -2]], '#6f767d', 2);
    // 头盔
    ctx.beginPath();
    ctx.arc(0, -30, 12, Math.PI, Math.PI * 2);
    style(ctx, '#8b929a', 2.4);
    ctx.fill();
    ctx.stroke();
  } else if (variant === 'wind') {
    ctx.beginPath();
    ctx.arc(-30, -2, 16, -1.2, 1.2);
    style(ctx, '#7fd6c9', 2.6);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 0.7;
      line(ctx, [[-44 - i * 7, 6 + i * 6], [-26 - i * 3, 6 + i * 6]], '#a8f0e2', 2);
      ctx.globalAlpha = 1;
    }
    // 围巾
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.quadraticCurveTo(0, 8, 16, 0);
    ctx.strokeStyle = '#3fa79c';
    ctx.lineWidth = 6;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-31, -2, 17, -1.35, 1.35);
    style(ctx, '#c96a4d', 2.8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-31, -2, 9, -1.3, 1.3);
    ctx.strokeStyle = '#f6d8a8';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  ctx.restore();
}

function elegant(ctx: C, t: number, mood: Mood, nod: number, portraitPose: boolean) {
  shadow(ctx, 36);
  ctx.save();
  ctx.translate(nod * 4, Math.sin(t * 2.7) * 1.3 + nod * 10);
  ctx.translate(0, 28);
  ctx.rotate(0.36 * nod - (mood === 'dash' ? 0.09 : 0));
  ctx.translate(0, -28);
  if (!drawSticker(ctx, portraitPose ? 'elegantFront' : 'elegantSide', 44, 96, 78)) {
    ell(ctx, 0, 6, 24, 36, '#242c34');
    ell(ctx, 7, 14, 15, 24, '#eef0ea', 0, 0);
    ell(ctx, 0, -26, 27, 6, '#161d23');
    roundRect(ctx, -14, -42, 29, 16, 5, '#20262d');
    poly(ctx, [[15, -9], [35, -4], [17, 1]], '#ffcd66');
    line(ctx, [[1, -19], [19, -18]], '#080d10', 5);
  }
  if (nod > .05 && !portraitPose) {
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.quadraticCurveTo(-21 + 5 * nod, 11 - 30 * nod, 2 - 5 * nod, 20 - 68 * nod);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#151c22';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#52636b';
    ctx.stroke();
    if (nod > .78) {
      ctx.globalAlpha = (nod - .78) * 4;
      line(ctx, [[13, -22], [24, -24]], '#d4f6ff', 1.6);
      line(ctx, [[18, -18], [19, -28]], '#fff4cc', 1.1);
    }
  }
  ctx.restore();
}

function bananaCat(ctx: C, t: number, mood: string) {
  const bob = Math.sin(t * 3) * 1.6;
  ctx.save();
  ctx.translate(0, bob);
  shadow(ctx, 36);
  if (drawSticker(ctx, 'banana', 44, 94, 78)) {
    if (mood === 'cry') {
      const y = -4 + (t % 0.7) * 31;
      ell(ctx, 18, y, 2.6, 5, '#9cdeff', -0.12, 1.3);
    }
    ctx.restore();
    return;
  }
  // 香蕉皮
  ctx.beginPath();
  ctx.moveTo(-30, 40);
  ctx.quadraticCurveTo(-40, 6, -22, -6);
  ctx.quadraticCurveTo(-8, 8, -12, 40);
  ctx.closePath();
  style(ctx, '#f4d64a');
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(30, 40);
  ctx.quadraticCurveTo(40, 6, 22, -6);
  ctx.quadraticCurveTo(8, 8, 12, 40);
  ctx.closePath();
  style(ctx, '#f4d64a');
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.quadraticCurveTo(-6, 10, 0, 2);
  ctx.quadraticCurveTo(6, 10, 0, 40);
  ctx.closePath();
  style(ctx, '#e8c33c');
  ctx.fill();
  ctx.stroke();
  // 猫身体/头
  circ(ctx, 0, 2, 24, '#fdf6ea');
  // 耳朵
  poly(ctx, [[-22, -12], [-18, -32], [-4, -18]], '#fdf6ea');
  poly(ctx, [[22, -12], [18, -32], [4, -18]], '#fdf6ea');
  poly(ctx, [[-18, -16], [-16, -26], [-8, -18]], '#ffc4cf', true, 0);
  poly(ctx, [[18, -16], [16, -26], [8, -18]], '#ffc4cf', true, 0);
  // 眼睛（委屈）
  openEyes(ctx, 0, -2, 10, 7.5, 0);
  // 泪滴
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(-17, 6 + Math.sin(t * 4) * 2);
  ctx.quadraticCurveTo(-13, 12, -17, 16);
  ctx.quadraticCurveTo(-21, 12, -17, 6);
  ctx.fillStyle = '#8fd6ff';
  ctx.strokeStyle = '#5fa9d8';
  ctx.lineWidth = 1.8;
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 1;
  // 委屈嘴
  ctx.beginPath();
  ctx.arc(0, 14, 6, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
}

function bibiRab(ctx: C, t: number, mood: string) {
  const bob = Math.sin(t * 3.2 + 2) * 1.8;
  ctx.save();
  ctx.translate(0, bob);
  shadow(ctx, 34);
  if (drawSticker(ctx, 'bibi', 43, 88, 83)) {
    ctx.restore();
    return;
  }
  // 背包
  roundRect(ctx, -32, 10, 16, 24, 6, '#f2a7bd');
  // 耳朵
  ell(ctx, -12, -42, 7, 18, '#fdf3ef', -0.18);
  ell(ctx, 12, -42, 7, 18, '#fdf3ef', 0.18);
  ell(ctx, -12, -42, 3.4, 12, '#ffc6d4', -0.18, 0);
  ell(ctx, 12, -42, 3.4, 12, '#ffc6d4', 0.18, 0);
  // 身体
  ell(ctx, 0, 20, 23, 22, '#fdf3ef');
  ell(ctx, 0, 24, 14, 13, '#ffe9ee', 0, 0);
  // 脚
  ell(ctx, -11, 41, 8, 5, '#f6d8de');
  ell(ctx, 11, 41, 8, 5, '#f6d8de');
  // 头
  circ(ctx, 0, -8, 23, '#fdf3ef');
  // 眼睛
  openEyes(ctx, 0, -12, 9.5, 6, 0);
  blush(ctx, -15, -2);
  blush(ctx, 15, -2);
  // 嘴
  ctx.beginPath();
  ctx.arc(0, 2, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // 招手
  ctx.save();
  ctx.translate(21, 8);
  ctx.rotate(-0.5 + Math.sin(t * 5) * 0.25);
  line(ctx, [[0, 0], [12, -10]], '#fdf3ef', 6);
  circ(ctx, 14, -12, 5, '#fdf3ef', 2.2);
  ctx.restore();
  if (mood === 'give') {
    circ(ctx, 30, -6, 5, '#ffe58a', 2);
  }
  ctx.restore();
}

function manbo(ctx: C, t: number, mood: string) {
  const bob = Math.sin(t * 4) * 2;
  ctx.save();
  ctx.translate(0, bob);
  shadow(ctx, 38);
  if (stickers.has('manboSticker')) {
    ctx.save();
    const beat = mood === 'beat';
    const pose = beat ? manboBeatFrames[Math.floor(t * 9) % manboBeatFrames.length] : 'manboSticker';
    ctx.rotate(Math.sin(t * (beat ? 11 : 4)) * (beat ? 0.075 : 0.035));
    if (!drawSticker(ctx, pose, 44, 99, 88)) drawSticker(ctx, 'manboSticker', 44, 99, 88);
    ctx.restore();
    if (mood === 'beat') {
      const y = -38 + Math.sin(t * 8) * 4;
      ell(ctx, 31, y, 4, 3, '#abddff', -0.2, 0);
      line(ctx, [[34, y], [34, y - 13], [40, y - 10]], '#abddff', 2.2);
    }
    ctx.restore();
    return;
  }
  // 尾巴/鬃毛
  ctx.beginPath();
  ctx.moveTo(22, 10);
  ctx.quadraticCurveTo(40, 2, 34, -10);
  ctx.strokeStyle = '#b98ad6';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.stroke();
  // 身体
  ell(ctx, 0, 20, 25, 20, '#d9b4ee');
  // 腿
  ell(ctx, -13, 40, 8, 5.5, '#a97fc4');
  ell(ctx, 13, 40, 8, 5.5, '#a97fc4');
  // 头
  circ(ctx, 0, -10, 23, '#e5c6f5');
  // 耳朵
  poly(ctx, [[-18, -26], [-12, -40], [-4, -26]], '#e5c6f5');
  poly(ctx, [[18, -26], [12, -40], [4, -26]], '#e5c6f5');
  // 鬃毛
  ctx.beginPath();
  ctx.moveTo(-14, -28);
  ctx.quadraticCurveTo(0, -42, 12, -30);
  ctx.strokeStyle = '#b98ad6';
  ctx.lineWidth = 7;
  ctx.stroke();
  // 耳机
  ctx.beginPath();
  ctx.arc(0, -12, 27, Math.PI * 0.95, Math.PI * 2.05);
  ctx.strokeStyle = '#6d5a7d';
  ctx.lineWidth = 4.5;
  ctx.stroke();
  roundRect(ctx, -33, -14, 10, 16, 5, '#6d5a7d', 2);
  roundRect(ctx, 23, -14, 10, 16, 5, '#6d5a7d', 2);
  // 眼睛
  if (mood === 'beat') happyEyes(ctx, 0, -12, 9, 5);
  else openEyes(ctx, 0, -12, 9, 6, 0);
  // 嘴
  ctx.beginPath();
  ctx.arc(0, 2, 6, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // 音符
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = '#8fd3ff';
  const ny = -44 + Math.sin(t * 3) * 4;
  ell(ctx, 27, ny, 4, 3.2, '#8fd3ff', -0.3, 0);
  line(ctx, [[30.5, ny], [30.5, ny - 12]], '#8fd3ff', 2.4);
  ctx.globalAlpha = 1;
  ctx.restore();
}

function capybara(ctx: C, t: number, mood: string) {
  const breathe = Math.sin(t * 1.8) * 1.2;
  ctx.save();
  ctx.translate(0, breathe);
  shadow(ctx, 44);
  if (drawSticker(ctx, 'capySticker', 43, 85, 99)) {
    circ(ctx, 25, -22, 7, '#ffd465', 1.6);
    ell(ctx, 26, -29, 3.4, 1.7, '#8fbc76', -0.44, 0.7);
    ctx.restore();
    return;
  }
  // 身体
  ell(ctx, 0, 22, 32, 22, '#c19164');
  // 脚
  ell(ctx, -18, 42, 10, 6, '#a97a50');
  ell(ctx, 16, 42, 10, 6, '#a97a50');
  // 头（方一点）
  roundRect(ctx, -22, -32, 44, 40, 16, '#cb9c6d');
  // 耳朵
  ell(ctx, -20, -30, 7, 6, '#a97a50');
  ell(ctx, 20, -30, 7, 6, '#a97a50');
  // 眼睛（淡定）
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(s * 10, -14, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  // 鼻子/嘴
  ell(ctx, 0, -1, 12, 9, '#b68657', 0, 2);
  circ(ctx, 0, -4, 3.6, INK, 0);
  ctx.beginPath();
  ctx.arc(0, 2, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  // 头顶柚子
  ctx.beginPath();
  ctx.moveTo(-9, -32);
  ctx.arc(0, -40, 9, Math.PI, Math.PI * 2);
  ctx.closePath();
  style(ctx, '#ffcf5c', 2.2);
  ctx.fill();
  ctx.stroke();
  line(ctx, [[0, -49], [0, -54]], '#5d8a4a', 2.2);
  if (mood === 'calm') {
    ctx.globalAlpha = 0.35;
    circ(ctx, 0, -10, 34, '#bfe7c8', 0);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function tailorCat(ctx: C, t: number, mood: string) {
  const bob = Math.sin(t * 2.6 + 1) * 1.4;
  ctx.save();
  ctx.translate(0, bob);
  shadow(ctx, 36);
  if (drawSticker(ctx, mood === 'sew' ? 'tailorRepair' : 'tailorSticker', 44, 92, 88)) {
    if (mood === 'sew') {
      const y = 12 + Math.sin(t * 14) * 6;
      ctx.beginPath();
      ctx.moveTo(17, y + 9);
      ctx.quadraticCurveTo(40, y + 16, 40, y - 11);
      ctx.strokeStyle = '#a7f7d0';
      ctx.lineWidth = 2;
      ctx.stroke();
      line(ctx, [[37, y - 7], [43, y - 17]], '#fff1cd', 2.3);
    }
    ctx.restore();
    return;
  }
  // 尾巴
  ctx.beginPath();
  ctx.moveTo(20, 26);
  ctx.quadraticCurveTo(44, 24, 36, 4);
  ctx.strokeStyle = '#8e9dad';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();
  // 身体
  ell(ctx, 0, 20, 25, 21, '#9aa9b8');
  ell(ctx, 0, 26, 14, 11, '#e2ebf3', 0, 0);
  // 脚
  ell(ctx, -12, 40, 8, 5, '#7d8c9b');
  ell(ctx, 12, 40, 8, 5, '#7d8c9b');
  // 头
  circ(ctx, 0, -10, 23, '#a8b6c4');
  poly(ctx, [[-18, -24], [-16, -40], [-4, -27]], '#a8b6c4');
  poly(ctx, [[18, -24], [16, -40], [4, -27]], '#a8b6c4');
  poly(ctx, [[-18, -24], [-16, -40], [-4, -27]], '#a8b6c4', false, 2.4);
  poly(ctx, [[18, -24], [16, -40], [4, -27]], '#a8b6c4', false, 2.4);
  // 眼镜
  ctx.beginPath();
  ctx.arc(-10, -12, 9, 0, Math.PI * 2);
  ctx.arc(10, -12, 9, 0, Math.PI * 2);
  ctx.moveTo(-1, -12);
  ctx.lineTo(1, -12);
  ctx.strokeStyle = '#c9a25a';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // 眼睛
  openEyes(ctx, 0, -12, 10, 5.5, 0);
  // 胡须
  line(ctx, [[-23, -4], [-33, -8]], INK, 1.6);
  line(ctx, [[23, -4], [33, -8]], INK, 1.6);
  // 针线
  if (mood === 'sew') {
    line(ctx, [[16, 10], [34, -18]], '#e8eef5', 2.4);
    ctx.beginPath();
    ctx.moveTo(34, -18);
    ctx.quadraticCurveTo(44, -8, 34, 4);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
}

function rooster(ctx: C, t: number, mood: Mood, idleTap: number | undefined, portraitPose: boolean) {
  const bob = Math.sin(t * 3.6) * 1.8;
  ctx.save();
  ctx.translate(0, bob);
  shadow(ctx, 38);
  if (mood === 'shoot') {
    ctx.translate(7, 2);
    ctx.rotate(0.11);
  }
  if (!portraitPose && stickers.has('roosterBody') && stickers.has('roosterArm') && stickers.has('roosterFeet')) {
    const phase = idleTap ?? 0;
    const down = Math.sin(Math.PI * phase);
    const hand = Math.sin(Math.PI * Math.min(1, phase * 1.4));
    const bounce = 1 - (2 * phase - 1) ** 2;
    drawSticker(ctx, 'roosterFeet', 45, 100, 89);
    ctx.save();
    ctx.translate(hand * 3, hand * 9);
    ctx.translate(0, 37);
    ctx.rotate(.09 * hand);
    ctx.scale(1 + .055 * hand, 1 - .06 * hand);
    ctx.translate(0, -37);
    drawSticker(ctx, 'roosterBody', 45, 100, 89);
    ctx.translate(-7, 3);
    ctx.rotate(-.57 * hand);
    ctx.translate(7, -3);
    drawSticker(ctx, 'roosterArm', 45, 100, 89);
    ctx.restore();
    if (mood !== 'shoot') {
      ctx.translate(1 + 24 * down, 19 + 21 * bounce);
      ctx.rotate(phase * 3.3);
      ctx.scale(1 + .14 * down ** 10, 1 - .14 * down ** 10);
      circ(ctx, 0, 0, 11.5, '#ff9850', 1.8);
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.quadraticCurveTo(3, -3, 9, 7);
      ctx.moveTo(-7, 9);
      ctx.quadraticCurveTo(6, 5, 4, -10);
      ctx.moveTo(-2, -11);
      ctx.quadraticCurveTo(-3, 2, 10, 3);
      ctx.strokeStyle = '#592e20';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (drawSticker(ctx, portraitPose ? 'roosterFront' : 'roosterSide', 45, 100, 89)) {
    ctx.restore();
    return;
  }
  // 尾羽
  poly(ctx, [[18, 14], [40, -6], [34, 12], [42, 22], [22, 28]], '#f0f4f8');
  // 身体
  ell(ctx, 0, 16, 25, 22, '#fbfdff');
  // 腿
  line(ctx, [[-8, 34], [-8, 44], [-14, 47]], '#f0a23c', 3);
  line(ctx, [[8, 34], [8, 44], [14, 47]], '#f0a23c', 3);
  // 头
  circ(ctx, 0, -12, 20, '#fbfdff');
  // 鸡冠
  ctx.beginPath();
  ctx.arc(-8, -31, 7, 0, Math.PI * 2);
  ctx.arc(0, -36, 8, 0, Math.PI * 2);
  ctx.arc(8, -31, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#e8604c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fill();
  ctx.stroke();
  // 喙
  poly(ctx, [[2, -10], [16, -6], [2, -2]], '#f5b942');
  // 肉垂
  ell(ctx, 3, 2, 5, 7, '#e8604c', 0, 2);
  // 眼睛
  openEyes(ctx, 0, -14, 9, 5.5, 0);
  // 篮球
  ctx.save();
  ctx.translate(-24, 26);
  ctx.rotate(-0.25);
  circ(ctx, 0, 0, 12, '#ef8a3c', 2.4);
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.strokeStyle = '#7a3d1a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  line(ctx, [[0, -12], [0, 12]], '#7a3d1a', 1.6);
  line(ctx, [[-12, 0], [12, 0]], '#7a3d1a', 1.6);
  ctx.beginPath();
  ctx.arc(-14, 0, 12, -0.7, 0.7);
  ctx.strokeStyle = '#7a3d1a';
  ctx.stroke();
  ctx.restore();
  // 翅膀拍球
  line(ctx, [[-16, 14], [-24, 16]], '#e8eef5', 5);
  if (mood === 'shoot') {
    ctx.globalAlpha = 0.6;
    circ(ctx, -24, 26, 18 + Math.sin(t * 8) * 3, '#ffd98a', 0);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function fatDudu(ctx: C, t: number, mood: Mood, portraitPose: boolean) {
  shadow(ctx, 40);
  ctx.save();
  if (!portraitPose) {
    const attack = mood === 'shoot' || mood === 'beat';
    ctx.translate(attack ? 6 : 0, -Math.abs(Math.sin(t * 3.8)) * (attack ? 7 : 4));
    ctx.rotate(attack ? .14 : Math.sin(t * 3.8) * .035);
  }
  drawSticker(ctx, 'duduFrame', 43, 95, 88);
  ctx.restore();
}

function sticker(ctx: C, t: number) {
  shadow(ctx, 34);
  const strip = stickers.get('spinCat');
  if (!strip) {
    circ(ctx, 0, 13, 25, '#9876b2');
    return;
  }
  const frame = Math.max(0, (Math.floor(t * 13) % 23) - 6);
  const frameWidth = strip.naturalWidth / 17;
  const width = 116;
  const height = width * strip.naturalHeight / frameWidth;
  ctx.drawImage(strip, frame * frameWidth, 0, frameWidth, strip.naturalHeight, -width / 2, 43 - height, width, height);
}

function hissCat(ctx: C, t: number, mood: Mood) {
  ctx.save();
  const open = mood === 'charge' || mood === 'shoot';
  const bob = Math.sin(t * 3.6) * 1.8;
  ctx.translate(0, bob);
  shadow(ctx, 37);
  if (mood === 'puff') {
    ctx.translate(0, 7);
    ctx.scale(1.07, 0.86);
  }
  if (!drawSticker(ctx, open ? 'maoHiss' : 'maoReady', 42, 94, 86)) {
    circ(ctx, 0, 10, 29, '#d8a264');
    openEyes(ctx, 0, 4, 10, 7);
  }
  ctx.restore();
}

function meowl(ctx: C, t: number, mood: Mood, flight: number) {
  const diving = mood === 'dash';
  const flap = flight * Math.sin(t * 9);
  const span = 0.53 + (diving ? 0.35 : 0.47) * flight;
  const folded = (1 - flight) * 0.5;
  ctx.save();
  const wing = stickers.get('meowlWing');
  if (wing && stickers.has('meowlPhoto')) {
    for (const direction of [1, -1]) {
      ctx.save();
      ctx.scale(direction, 1);
      ctx.rotate(0.33 * flap - folded);
      ctx.scale(span, 1);
      ctx.drawImage(wing, -63, -14, 56, 34);
      ctx.restore();
    }
    drawSticker(ctx, 'meowlPhoto', 44, 98, 63);
    ctx.restore();
    return;
  }
  // 翅膀
  ctx.save();
  ctx.rotate(0.33 * flap - folded);
  ctx.scale(span, 1);
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-52, -26, -60, 4);
  ctx.quadraticCurveTo(-40, 16, -12, 10);
  ctx.closePath();
  style(ctx, '#8a6a4f', 2.4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.rotate(-0.33 * flap + folded);
  ctx.scale(span, 1);
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.quadraticCurveTo(52, -26, 60, 4);
  ctx.quadraticCurveTo(40, 16, 12, 10);
  ctx.closePath();
  style(ctx, '#8a6a4f', 2.4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  // 身体
  if (drawSticker(ctx, 'meowlPhoto', 44, 98, 63)) {
    ctx.restore();
    return;
  }
  ell(ctx, 0, 8, 24, 28, '#a98963');
  ell(ctx, 0, 16, 16, 18, '#e8d6bb', 0, 0);
  // 猫耳
  poly(ctx, [[-20, -18], [-16, -36], [-2, -22]], '#a98963');
  poly(ctx, [[20, -18], [16, -36], [2, -22]], '#a98963');
  ell(ctx, 0, -5, 25, 17, '#d3ac93');
  // 大眼
  for (const s of [-1, 1]) {
    circ(ctx, s * 10, -8, 10, '#fff7d9', 2.2);
    circ(ctx, s * 10, -8, 5, '#3b2d27', 0);
    circ(ctx, s * 10 - 2, -10, 1.8, '#fff', 0);
  }
  // 喙
  poly(ctx, [[-4, 2], [4, 2], [0, 9]], '#f2b95d');
  line(ctx, [[-17, 3], [-25, 1]], '#684553', 1.6);
  line(ctx, [[17, 3], [25, 1]], '#684553', 1.6);
  // 爪
  line(ctx, [[-8, 32], [-8, 38]], '#f2b95d', 3);
  line(ctx, [[8, 32], [8, 38]], '#f2b95d', 3);
  ctx.restore();
}

function rewindFrog(ctx: C, t: number) {
  ctx.save();
  ctx.translate(0, Math.sin(t * 3.5) * 2);
  shadow(ctx, 31);
  if (!drawSticker(ctx, 'rewind', 44, 94, 84)) circ(ctx, 0, 6, 33, '#acbaf5');
  ctx.strokeStyle = '#b9cbff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 33, 31, 9, 0, 0.15 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function bananaBug(ctx: C, t: number, mood: Mood) {
  ctx.save();
  const cry = Math.floor(t * 6) % 2 === 0 ? 'bananaCry' : 'bananaCryAlt';
  ctx.translate(0, Math.sin(t * 4) * 1.8);
  shadow(ctx, 34);
  ctx.rotate(Math.sin(t * 5) * (mood === 'dash' ? 0.14 : 0.045));
  if (!drawSticker(ctx, cry, 44, 96, 117)) circ(ctx, 0, 10, 28, '#e3b95a');
  ctx.restore();
}

function manboBug(ctx: C, t: number) {
  const bob = Math.sin(t * 5) * 2;
  ctx.save();
  ctx.translate(0, bob);
  glitch(ctx, t, 7);
  if (stickers.has('manboSticker')) {
    ctx.filter = 'hue-rotate(42deg) saturate(1.35)';
    const pose = manboBeatFrames[Math.floor(t * 6) % manboBeatFrames.length];
    if (!drawSticker(ctx, pose, 44, 96, 89)) drawSticker(ctx, 'manboSticker', 44, 96, 89);
    ctx.filter = 'none';
    line(ctx, [[-27, -18], [22, -18]], '#ff6295', 2);
    ctx.restore();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(20, 12);
  ctx.quadraticCurveTo(40, 4, 32, -8);
  ctx.strokeStyle = '#6a4a86';
  ctx.lineWidth = 8;
  ctx.stroke();
  ell(ctx, 0, 20, 24, 20, '#8e6aa8');
  ell(ctx, -13, 39, 8, 5.5, '#6a4a86');
  ell(ctx, 13, 39, 8, 5.5, '#6a4a86');
  circ(ctx, 0, -9, 22, '#a07cba');
  poly(ctx, [[-17, -25], [-12, -38], [-4, -25]], '#a07cba');
  poly(ctx, [[17, -25], [12, -38], [4, -25]], '#a07cba');
  // 耳机
  ctx.beginPath();
  ctx.arc(0, -11, 26, Math.PI * 0.95, Math.PI * 2.05);
  ctx.strokeStyle = '#3b2d27';
  ctx.lineWidth = 4;
  ctx.stroke();
  roundRect(ctx, -32, -14, 9, 15, 4, '#3b2d27', 1.8);
  roundRect(ctx, 23, -14, 9, 15, 4, '#3b2d27', 1.8);
  // X 眼
  for (const s of [-1, 1]) {
    line(ctx, [[s * 9 - 4, -13], [s * 9 + 4, -5]], '#ff5ad9', 2.6);
    line(ctx, [[s * 9 + 4, -13], [s * 9 - 4, -5]], '#ff5ad9', 2.6);
  }
  // 锯齿笑
  poly(ctx, [[-9, 8], [-4, 13], [0, 8], [4, 13], [9, 8], [9, 14], [-9, 14]], '#2b1f33', true, 0);
  ctx.restore();
}

function mirrorDog(ctx: C, t: number, mood: Mood) {
  ctx.save();
  ctx.translate(0, Math.sin(t * 3.3) * 1.4);
  shadow(ctx, 40);
  const block = mood === 'charge';
  const pose = block || mood === 'dash' ? 'mirrorBlock' : 'mirror';
  if (!drawSticker(ctx, pose, 41, block ? 83 : 92, 110, block ? -8 : 0)) circ(ctx, 0, 10, 29, '#daba78');
  if (block || mood === 'puff') {
    ctx.strokeStyle = block ? '#bce5ff' : '#ffd084';
    ctx.lineWidth = block ? 3 : 2;
    ctx.beginPath();
    ctx.arc(-9, 13, 29, Math.PI * 0.72, Math.PI * 1.42);
    ctx.stroke();
  }
  ctx.restore();
}

function bossFrog(ctx: C, t: number, mood: Mood, phase: number) {
  const enraged = phase >= 2;
  const laughing = mood === 'shoot';
  ctx.save();
  ctx.translate(0, Math.sin(t * 1.8) * 3);
  ctx.fillStyle = '#070d1e9e';
  ctx.beginPath();
  ctx.ellipse(0, 103, 83, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.strokeStyle = enraged ? '#f378b6' : '#d4a4ff';
  ctx.lineWidth = enraged ? 4.2 : 3;
  ctx.setLineDash(enraged ? [11, 8] : [4, 10]);
  ctx.lineDashOffset = -t * (enraged ? 26 : 11);
  ctx.beginPath();
  ctx.ellipse(0, -3, 86, 105, -0.14, 0, Math.PI * 2);
  ctx.stroke();
  if (enraged) {
    ctx.strokeStyle = '#ff9a615e';
    ctx.setLineDash([3, 9]);
    ctx.beginPath();
    ctx.ellipse(0, -6, 98, 111, 0.21, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  if (enraged) ctx.filter = 'saturate(1.19) drop-shadow(0 0 7px #fa6b8b)';
  if (laughing || mood === 'charge') ctx.scale(laughing ? 1.13 : 1.045, laughing ? 1.04 : 0.97);
  const pose = mood === 'charge' ? 'naiWa' : laughing || enraged ? 'giantLaugh' : 'naiWaLaugh';
  if (!drawSticker(ctx, pose, 105, 213, 185)) circ(ctx, 0, 0, 78, '#edb453');
  ctx.restore();
}

function niulai(ctx: C, t: number, mood: Mood) {
  const charging = mood === 'charge' || mood === 'dash';
  shadow(ctx, 40);
  ctx.save();
  ctx.translate(0, charging ? -Math.abs(Math.sin(t * 14)) * 6 : Math.sin(t * 3) * 2);
  ctx.rotate(charging ? -.14 : Math.sin(t * 2.5) * .027);
  drawSticker(ctx, charging ? 'niulaiCharge' : 'niulaiFrame', 43, 110, charging ? 71 : 97);
  ctx.restore();
}

function penguin(ctx: C, t: number, mood: Mood) {
  const calling = mood === 'charge' || mood === 'shoot';
  const step = Math.sin(t * (calling ? 10 : 7));
  shadow(ctx, 28);
  ctx.save();
  ctx.translate(0, -Math.abs(step) * (calling ? 5 : 2));
  ctx.rotate(step * .08);
  const frame = calling ? 'stinkyPenguinCall' : 'stinkyPenguinFrame';
  drawSticker(ctx, frame, 42, 91, 72);
  ctx.restore();
}

/* ------------------------------ 对外接口 ------------------------------ */

export type Mood = 'idle' | 'laugh' | 'puff' | 'stifle' | 'recover' | 'charge' | 'dash' | 'sew' | 'beat' | 'calm' | 'shoot' | 'cry' | 'give';

function metal(ctx: C, x: number, y: number, dark: string, mid: string, light: string) {
  const g = ctx.createLinearGradient(-x, -y, x, y);
  g.addColorStop(0, light);
  g.addColorStop(0.34, mid);
  g.addColorStop(0.54, light);
  g.addColorStop(1, dark);
  return g;
}

function evolvedFace(ctx: C, demon: boolean, mood: Mood) {
  const attack = mood === 'shoot' || mood === 'laugh';
  const look = mood === 'idle' ? 2 : 8;
  const skin = ctx.createRadialGradient(-9, -38, 4, 2, -25, 35);
  skin.addColorStop(0, demon ? '#ffdfb7' : '#fff3bc');
  skin.addColorStop(0.49, demon ? '#db9473' : '#e5b45f');
  skin.addColorStop(1, demon ? '#833e51' : '#a97746');
  ell(ctx, look / 2, -24, 24, 24, skin, -0.19, 1.6);
  const cheek = ctx.createRadialGradient(-8, -17, 1, -7, -14, 15);
  cheek.addColorStop(0, demon ? '#f1a19d88' : '#f8e095aa');
  cheek.addColorStop(1, '#f4ac6800');
  ctx.beginPath();
  ctx.ellipse(-6, -16, 17, 11, 0.24, 0, Math.PI * 2);
  ctx.fillStyle = cheek;
  ctx.fill();
  const iris = demon ? '#fd6ab8' : '#92e1ad';
  for (const [x, y, n] of [[-8 + look, -34, 6.1], [11 + look, -33, 5]]) {
    ell(ctx, x, y, n, 5.2, iris, 0.14, 1.25);
    ell(ctx, x + 1.55, y + 0.2, n * 0.45, 3.45, '#202436', 0, 0.8);
    ell(ctx, x + 2.1, y - 1.6, 1.15, 1.3, '#fff4cf', 0, 0.6);
  }
  if (attack) {
    ell(ctx, 8 + look, -17, 12, 7.8, '#3a2533', -0.12, 1.9);
    line(ctx, [[-1 + look, -21], [8 + look, -21], [17 + look, -22]], '#ffecbe', 1.8);
  } else {
    line(ctx, [[-2 + look, -17], [7 + look, -15], [12 + look, -18]], demon ? '#643745' : '#895b36', 1.8);
  }
  line(ctx, [[-14 + look, -41], [-7 + look, -43], [-1 + look, -41]], demon ? '#6f3c51' : '#917144', 1.15);
  line(ctx, [[7 + look, -41], [12 + look, -42], [16 + look, -40]], demon ? '#6f3c51' : '#917144', 1.15);
  line(ctx, [[-19, -29], [-18, -34], [-14, -39]], demon ? '#ebbdaa' : '#fff1bd', 1.25);
}

function avatarLight(ctx: C, demon: boolean) {
  const glow = ctx.createRadialGradient(0, -12, 10, 0, -12, 74);
  glow.addColorStop(0, demon ? '#9a359783' : '#ffdc846e');
  glow.addColorStop(0.6, demon ? '#6135664d' : '#84c1b849');
  glow.addColorStop(1, '#14142500');
  ctx.fillStyle = glow;
  ctx.fillRect(-75, -72, 150, 126);
  ctx.save();
  ctx.strokeStyle = demon ? '#cc78bb94' : '#edd49ba6';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(0, -7, 59, 54, -0.18, 0.5, 3.12);
  ctx.ellipse(0, -7, 62, 57, 0.16, 3.26, 5.72);
  ctx.stroke();
  for (let i = 0; i < 13; i++) {
    const x = Math.cos(i * 2.399) * (32 + i * 2.4);
    const y = -10 + Math.sin(i * 2.399) * (28 + i * 1.25);
    ctx.globalAlpha = 0.38 + i % 3 * 0.2;
    poly(ctx, [[x - 2, y], [x, y - 3.3], [x + 2, y], [x, y + 3.3]], demon ? '#ffb7e4' : '#fff0ab', true, 0);
  }
  ctx.restore();
}

function divineFrog(ctx: C, t: number, mood: Mood, open: boolean) {
  const unfold = open ? 1 : 0.72;
  ctx.save();
  ctx.translate(0, Math.sin(t * 2.4) * 1.6);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * unfold, 1);
    ctx.rotate(-0.08 + Math.sin(t * 2.2) * 0.06);
    const feather = metal(ctx, 58, 44, '#547680', '#b8beb3', '#fff3c5');
    for (let i = 0; i < 7; i++) {
      const tipX = 70 - i * 5.2;
      const tipY = -47 + i * 10.7;
      ctx.beginPath();
      ctx.moveTo(14, -5);
      ctx.bezierCurveTo(24, -38 + i * 5, 45, tipY - 2, tipX, tipY);
      ctx.quadraticCurveTo(55 - i * 5, tipY + 16, 23, 14 + i * 3);
      ctx.closePath();
      style(ctx, feather, 1.3);
      ctx.fill();
      ctx.stroke();
      line(ctx, [[23, 8 + i * 2], [40 - i * 2, tipY + 8], [tipX - 8, tipY + 3]], '#e7ead0', 1);
      line(ctx, [[31, tipY + 10], [tipX - 13, tipY + 4], [tipX - 3, tipY + 0.4]], '#ffedba', 0.75);
    }
    for (let i = 0; i < 5; i++) {
      const x = 18 + i * 5.1, y = -8 + i * 3.7;
      ell(ctx, x, y, 9, 3.7, feather, -0.64, 0.8);
    }
    ctx.restore();
  }
  const gold = metal(ctx, 34, 34, '#906239', '#c18d4e', '#ffdda1');
  const pearl = metal(ctx, 30, 48, '#6b8a83', '#c5d2c3', '#fff7d7');
  ell(ctx, -12, 37, 13, 7, gold, 0, 2.1);
  ell(ctx, 15, 37, 13, 7, gold, 0, 2.1);
  poly(ctx, [[-31, 4], [-33, 33], [-17, 40], [8, 32], [29, 40], [34, 8]], '#648a84', true, 2.1);
  ell(ctx, 0, 11, 32, 27, pearl, 0, 2.3);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    poly(ctx, [[21, -7], [36, -9], [42, 1], [36, 10], [26, 7], [18, 1]], gold, true, 1.4);
    poly(ctx, [[23, -5], [36, -6], [38, 0], [30, 4]], pearl, true, 1.0);
    poly(ctx, [[16, 16], [21, 19], [24, 30], [13, 36], [11, 28]], pearl, true, 1.0);
    ctx.restore();
  }
  poly(ctx, [[-25, -1], [-18, 22], [0, 35], [16, 25], [25, -1], [0, 5]], gold, true, 2.0);
  poly(ctx, [[-21, 3], [-15, 20], [0, 30], [14, 21], [21, 3], [0, 10]], '#324f51', true, 0.95);
  poly(ctx, [[0, 10], [-8, 19], [0, 27], [8, 19]], '#e9f8ba', true, 1.2);
  poly(ctx, [[0, 12], [-6, 19], [0, 18], [5, 19]], '#ffffd3', true, 0.65);
  line(ctx, [[-24, 0], [-16, 21], [0, 33]], '#fcdf9d', 1);
  evolvedFace(ctx, false, mood);
  ctx.strokeStyle = '#ffe696';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(2, -53, 25, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = '#fff4c8';
  ctx.beginPath();
  ctx.ellipse(2, -53, 19, 2.8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function demonFrog(ctx: C, t: number, mood: Mood, open: boolean) {
  const unfold = open ? 1 : 0.73;
  ctx.save();
  ctx.translate(0, Math.sin(t * 2.8) * 1.1);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * unfold, 1);
    ctx.rotate(Math.sin(t * 2.2) * 0.07);
    const membrane = ctx.createLinearGradient(20, 15, 72, -42);
    membrane.addColorStop(0, '#211a39');
    membrane.addColorStop(0.48, '#652851');
    membrane.addColorStop(0.8, '#724970');
    membrane.addColorStop(1, '#fc70ad');
    ctx.beginPath();
    ctx.moveTo(17, -4);
    ctx.quadraticCurveTo(39, -50, 67, -47);
    ctx.quadraticCurveTo(47, -26, 67, 6);
    ctx.quadraticCurveTo(50, -11, 43, 22);
    ctx.quadraticCurveTo(34, 7, 19, 29);
    ctx.closePath();
    style(ctx, membrane, 2.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e9599b44';
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.quadraticCurveTo(33, -32, 61, -42);
    ctx.quadraticCurveTo(42, -20, 58, -3);
    ctx.quadraticCurveTo(41, -8, 35, 10);
    ctx.closePath();
    ctx.fill();
    line(ctx, [[19, 1], [38, -27], [65, -45]], '#ef7eae', 1.8);
    line(ctx, [[19, 4], [38, -27], [56, -22], [65, 3]], '#d75c98', 1.4);
    line(ctx, [[22, 9], [38, -27], [40, 18]], '#d75c98', 1.4);
    line(ctx, [[23, 6], [39, -23], [58, -39], [65, -45]], '#ffafc0', 0.75);
    ctx.restore();
  }
  const armour = metal(ctx, 34, 36, '#282034', '#563248', '#965772');
  ell(ctx, -14, 36, 13, 7, armour, 0, 2.2);
  ell(ctx, 15, 36, 14, 7, armour, 0, 2.2);
  ell(ctx, 0, 10, 34, 26, armour, 0, 2.2);
  poly(ctx, [[-35, -4], [-19, -3], [-8, 11], [-13, 33], [-33, 23], [-42, 13]], armour, true, 2.2);
  poly(ctx, [[35, -4], [19, -3], [8, 11], [13, 33], [33, 23], [42, 13]], armour, true, 2.2);
  const bevel = metal(ctx, 30, 36, '#2b2744', '#514457', '#96829c');
  poly(ctx, [[-37, 11], [-24, -3], [-14, 5], [-25, 11], [-34, 17]], bevel, true, 1.25);
  poly(ctx, [[27, -3], [39, 6], [41, 13], [29, 14], [21, 8]], bevel, true, 1.2);
  poly(ctx, [[0, 8], [-8, 15], [-5, 28], [2, 34], [7, 22], [8, 15]], '#271d35', true, 1.3);
  poly(ctx, [[0, 12], [-4, 18], [0, 26], [4, 18]], '#f492c6', true, 0.8);
  line(ctx, [[-31, 4], [-18, 13], [-25, 20]], '#dd618f', 1.5);
  line(ctx, [[14, 9], [22, 16], [12, 25], [16, 35]], '#ff8eaf', 2.1);
  line(ctx, [[-32, 5], [-18, 13], [-25, 20]], '#ffd2e4', 0.75);
  line(ctx, [[14, 9], [21, 16], [12, 25], [16, 35]], '#ffe3ef', 0.75);
  evolvedFace(ctx, true, mood);
  poly(ctx, [[-24, -35], [-33, -56], [-18, -48], [-14, -40]], '#b19a8e', true, 2.0);
  poly(ctx, [[18, -36], [32, -56], [32, -44], [27, -33]], '#d7ad8d', true, 2.0);
  line(ctx, [[-30, -52], [-24, -43], [-20, -42]], '#eed0b2', 0.95);
  line(ctx, [[31, -51], [28, -45], [25, -40]], '#f6d4b9', 0.95);
  poly(ctx, [[-17, -48], [0, -42], [16, -49], [18, -38], [6, -37], [1, -42], [-10, -38]], armour, true, 1.5);
  ctx.restore();
}

function frogIdleAura(ctx: C, t: number, demon: boolean, pose: number) {
  ctx.save();
  const tint = demon ? '#e094fa' : '#ffedaa';
  ctx.strokeStyle = ctx.fillStyle = tint;
  ctx.lineWidth = 1.1;
  ctx.globalAlpha = .22 + pose * .31;
  ctx.beginPath();
  if (demon) {
    for (const side of [-1, 1]) {
      ctx.moveTo(side * 2, 40);
      ctx.lineTo(side * 14, 35);
      ctx.lineTo(side * 18, 42);
      ctx.lineTo(side * (25 + pose * 12), 44);
    }
  } else {
    const angle = t % (2 * Math.PI);
    ctx.ellipse(0, 39, 29 + 4 * pose, 7, 0, angle, angle + 4.8);
  }
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const drift = (t * .53 + i / 4) % 1;
    const side = i % 2 ? -1 : 1;
    ctx.globalAlpha = Math.sin(Math.PI * drift) * (.25 + pose * .37);
    ctx.beginPath();
    ctx.ellipse(side * (25 + 16 * drift), 19 - drift * 55, demon ? 1.4 : 2.1, 3 + pose * 2,
      side * .62, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFrogWings(ctx: C, demon: boolean, pose: number) {
  const wing = demon ? 'demonWing' : 'divineWing';
  const body = demon ? 'demonBody' : 'divineBody';
  const height = demon ? 108 : 106;
  const width = demon ? 105 : 101;
  if (!stickers.has(wing) || !stickers.has(body)) return false;
  ctx.save();
  ctx.translate(-7, -20);
  ctx.rotate((demon ? .48 : .32) * pose);
  ctx.scale(1 + (demon ? .38 : .26) * pose, 1 + .1 * pose);
  ctx.translate(7, 20);
  drawSticker(ctx, wing, 44, height, width);
  ctx.restore();
  drawSticker(ctx, body, 44, height, width);
  return true;
}

export function drawAllyArt(ctx: C, defId: string, t: number, mood: Mood = 'idle', strike = 0, idleId?: number, water?: number, portraitPose = false) {
  const beat = idleId === undefined ? 4 : (t + idleId * 0.713) % (3.6 + (idleId % 5) * 0.27);
  const pose = beat < 1.15 ? Math.sin(Math.PI * beat / 1.15) : 0;
  const doubleTap = pose * Math.abs(Math.sin(beat * 7));
  if (idleId !== undefined && (defId === 'divineFrog' || defId === 'demonFrog')) {
    frogIdleAura(ctx, t + idleId * .713, defId === 'demonFrog', pose);
  }
  ctx.save();
  if (pose > 0) {
    switch (defId) {
      case 'divineFrog': ctx.translate(0, -15 * pose); ctx.rotate(.065 * pose); break;
      case 'demonFrog': ctx.translate(-3 * pose, 7 * pose); ctx.rotate(-.15 * pose); ctx.scale(1 + .095 * pose, 1 - .13 * pose); break;
      case 'milkfrog':
        ctx.translate(0, 4 * pose);
        ctx.rotate(-.07 * pose);
        ctx.scale(1 + 0.075 * pose, 1 - 0.071 * pose);
        if (beat < 0.28 && mood === 'idle') mood = 'puff';
        break;
      case 'shieldDog': strike = .38 * doubleTap; ctx.translate(3 * pose, 5 * pose); ctx.rotate(-.13 * doubleTap); break;
      case 'rockShield': ctx.translate(0, 9 * pose); ctx.scale(1 + .09 * pose, 1 - .08 * pose); break;
      case 'windShield': ctx.translate(10 * pose, -13 * doubleTap); ctx.rotate(.19 * pose); break;
      case 'dragon': ctx.translate(Math.sin(beat * 5) * 2 * pose, 0); break;
      case 'bananaCat': ctx.translate(2 * pose, -8 * doubleTap); ctx.rotate(.11 * pose); break;
      case 'bibiRab': ctx.rotate(Math.sin(beat * 9) * .19 * pose); ctx.translate(5 * pose, -10 * doubleTap); break;
      case 'manbo': mood = 'beat'; ctx.rotate(Math.sin(beat * 12) * .12 * pose); ctx.translate(Math.sin(beat * 12) * 8 * pose, -13 * doubleTap); break;
      case 'capybara': ctx.translate(0, 10 * pose); ctx.scale(1 + .04 * pose, 1 - .07 * pose); break;
      case 'tailorCat': ctx.translate(-3 * pose, 5 * pose); ctx.rotate(-.17 * pose); if (beat > .38 && beat < .92) mood = 'sew'; break;
      case 'fatDudu': ctx.translate(0, -11 * doubleTap); ctx.scale(1 + .045 * pose, 1 - .05 * pose); break;
    }
  }
  switch (defId) {
    case 'milkfrog':
      milkfrog(ctx, t, mood);
      break;
    case 'divineFrog':
      if (portraitPose) avatarLight(ctx, false);
      if (idleId !== undefined && drawFrogWings(ctx, false, pose)) break;
      if (!drawSticker(ctx, portraitPose || mood === 'laugh' ? 'divineFront' : 'divineSide', 44, portraitPose ? 122 : 106, portraitPose ? 138 : 101)) {
        divineFrog(ctx, t, mood, portraitPose || mood === 'laugh' || mood === 'stifle');
      }
      break;
    case 'demonFrog':
      if (portraitPose) avatarLight(ctx, true);
      if (idleId !== undefined && drawFrogWings(ctx, true, Math.sin(beat * 6) * pose)) break;
      if (!drawSticker(ctx, portraitPose || mood === 'laugh' ? 'demonFront' : 'demonSide', 44, portraitPose ? 125 : 108, portraitPose ? 138 : 105)) {
        demonFrog(ctx, t, mood, portraitPose || mood === 'laugh' || mood === 'stifle');
      }
      break;
    case 'shieldDog':
      shieldDog(ctx, t, 'base', mood, strike);
      break;
    case 'rockShield':
      shieldDog(ctx, t, 'rock', mood, strike);
      break;
    case 'windShield':
      shieldDog(ctx, t, 'wind', mood, strike);
      break;
    case 'dragon':
      elegant(ctx, t, mood, pose, portraitPose);
      break;
    case 'bananaCat':
      bananaCat(ctx, t, mood);
      break;
    case 'bibiRab':
      bibiRab(ctx, t, mood);
      break;
    case 'manbo':
      manbo(ctx, t, mood);
      break;
    case 'capybara':
      capybara(ctx, t, mood);
      break;
    case 'tailorCat':
      tailorCat(ctx, t, mood);
      break;
    case 'rooster':
      rooster(ctx, t, mood, idleId !== undefined && beat < 1.2 ? (beat / .6) % 1 : undefined, portraitPose);
      break;
    case 'fatDudu':
      fatDudu(ctx, t, mood, portraitPose);
      break;
    default:
      circ(ctx, 0, 0, 24, '#dcdcdc');
  }
  ctx.restore();
  if (defId === 'capybara' && water !== undefined) {
    ell(ctx, 1, 36, 39, 8, '#163e50', 0, 2);
    ell(ctx, 0, 24, 43, 11, '#68b8b4', 0, 2);
    ell(ctx, 0, 25, 37, 7, '#20516a', 0, 1.4);
    ell(ctx, 0, 26, 34, 5, '#83d3cb', 0, 0.7);
    roundRect(ctx, -41, 29, 82, 12, 6, '#4b939e', 2);
    line(ctx, [[-38, 33], [-14, 37], [16, 36], [37, 32]], '#6eb7b6', 2);
    line(ctx, [[-31, 31], [-8, 34], [26, 31]], '#d1fcf7', 2.1);
    for (let i = 0; i < water; i++) {
      const rise = (t * 13 + i * 9) % 27;
      ell(ctx, (i - 1) * 18 + 5, 25 - rise, 2.6 + i * 0.7, 2.6 + i * 0.7, '#b1edee', 0, 1.2);
    }
  }
  if (pose <= 0) return;
  if (defId === 'milkfrog' && beat > 0.33) {
    const bubble = (beat - 0.33) / 0.82;
    ell(ctx, 23 + bubble * 17, -6 - bubble * 20, 3 + bubble * 4, 3 + bubble * 4, '#bcf2d880', 0, 1);
  }
  if (defId === 'shieldDog' && doubleTap > 0.76) {
    line(ctx, [[28, -14], [33, -21]], '#ffdf98', 2);
    line(ctx, [[33, -9], [41, -11]], '#ffefd1', 2);
  }
  if (defId === 'bananaCat') {
    ell(ctx, 17, beat < 0.64 ? -6 : -6 + (beat - 0.64) * 58, 3, 5, '#a1defa', -0.18, 1);
  }
  if (defId === 'bibiRab' && doubleTap > 0.72) {
    line(ctx, [[-26, -35], [-31, -43]], '#fcdfd3', 1.7);
    line(ctx, [[26, -35], [31, -43]], '#fcdfd3', 1.7);
  }
  if (defId === 'tailorCat') {
    const tip = 10 - doubleTap * 16;
    line(ctx, [[26, 17], [35, tip]], '#e2eded', 4);
    line(ctx, [[31, tip - 3], [35, tip], [41, tip - 1]], '#ebf4f5', 2.6);
  }
}

export function drawEnemyArt(ctx: C, defId: string, t: number, mood: Mood = 'idle', flight = 1, phase = 1) {
  switch (defId) {
    case 'sticker':
      sticker(ctx, t);
      break;
    case 'hissCat':
    case 'bossCat':
      hissCat(ctx, t, mood);
      break;
    case 'meowl':
      meowl(ctx, t, mood, flight);
      break;
    case 'rewindFrog':
      rewindFrog(ctx, t);
      break;
    case 'bananaBug':
      bananaBug(ctx, t, mood);
      break;
    case 'manboBug':
      manboBug(ctx, t);
      break;
    case 'mirrorDog':
      mirrorDog(ctx, t, mood);
      break;
    case 'bossFrog':
      bossFrog(ctx, t, mood, phase);
      break;
    case 'niulai':
      niulai(ctx, t, mood);
      break;
    case 'stinkyPenguin':
      penguin(ctx, t, mood);
      break;
    default:
      circ(ctx, 0, 0, 24, '#dcdcdc');
  }
}

const portraitCache = new Map<string, string>();

export function portrait(defId: string, enemy = false, size = 96): string {
  const key = `${enemy ? 'e' : 'u'}:${defId}:${size}`;
  const hit = portraitCache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d')!;
  ctx.translate(size / 2, size * (defId === 'divineFrog' || defId === 'demonFrog' ? 0.61 : 0.55));
  const scale = size / (defId === 'bossFrog' ? 300 : defId === 'divineFrog' || defId === 'demonFrog' ? 160 : 130);
  ctx.scale(scale, scale);
  ctx.save();
  drawEnemyOrAlly(ctx, defId, enemy, 0.8);
  ctx.restore();
  const url = cv.toDataURL();
  portraitCache.set(key, url);
  return url;
}

function drawEnemyOrAlly(ctx: C, id: string, enemy: boolean, t: number) {
  if (enemy) drawEnemyArt(ctx, id, id === 'sticker' ? 0 : t);
  else drawAllyArt(ctx, id, t, 'idle', 0, undefined, undefined, true);
}

/** 敌方小三角标记 */
export function drawEnemyMark(ctx: C, x: number, y: number) {
  ctx.beginPath();
  ctx.moveTo(x - 7, y - 6);
  ctx.lineTo(x + 7, y - 6);
  ctx.lineTo(x, y + 4);
  ctx.closePath();
  ctx.fillStyle = '#ff5c5c';
  ctx.strokeStyle = '#7d1f1f';
  ctx.lineWidth = 1.5;
  ctx.fill();
  ctx.stroke();
}
