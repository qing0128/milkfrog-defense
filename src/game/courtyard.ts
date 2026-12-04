import { CANVAS_H, CANVAS_W } from './types';

type Point = [x: number, depth: number, height: number];
type Face = { points: Point[]; color: string; edge?: string };

const palettes = {
  stone: ['#485859', '#283d42', '#627775'],
  trim: ['#68786e', '#374948', '#88958a'],
  dark: ['#263c43', '#172a35', '#456160'],
  roof: ['#305659', '#213c48', '#4c7272'],
  wood: ['#503c36', '#302831', '#786050'],
  gold: ['#9c6b44', '#604735', '#e1ad6b'],
  window: ['#d99659', '#a95634', '#ffe2a0'],
  jade: ['#2e7770', '#185050', '#4b9f87'],
};
type Material = keyof typeof palettes;

export function paintGate(ctx: CanvasRenderingContext2D) {
  const fill = (ink: string | CanvasGradient, points: [number, number][]) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = ink;
    ctx.fill();
  };
  const glow = (x: number, y: number, size: number, color: string) => {
    const light = ctx.createRadialGradient(x, y, 0, x, y, size);
    light.addColorStop(0, color);
    light.addColorStop(1, '#e5bb7c00');
    ctx.fillStyle = light;
    ctx.fillRect(x - size, y - size, size * 2, size * 2);
  };
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#102436');
  sky.addColorStop(0.67, '#335d65');
  sky.addColorStop(1, '#18333b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1200, 620);
  glow(1032, 77, 172, '#f4d6a465');
  ctx.fillStyle = '#ffe9b6';
  ctx.beginPath();
  ctx.arc(1032, 77, 30, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 32; i++) {
    const x = (i * 137 + 38) % 1200;
    const y = (i * 73 + 13) % 229;
    ctx.fillStyle = i % 5 === 0 ? '#fff1cead' : '#bbe0d65c';
    ctx.fillRect(x, y, 1.4, 1.4);
  }
  for (let i = 0; i < 5; i++) {
    const offset = i * 18;
    fill(i % 2 ? '#243f50' : '#2b4857', [[0, 221 + offset], [92, 158 + offset], [188, 206 + offset],
      [278, 162 + offset], [378, 208 + offset], [536, 147 + offset], [696, 205 + offset], [861, 170 + offset],
      [1028, 221 + offset], [1200, 168 + offset], [1200, 430], [0, 430]]);
  }
  const floor = ctx.createLinearGradient(0, 330, 0, 620);
  floor.addColorStop(0, '#465a56');
  floor.addColorStop(1, '#172e35');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 338, 1200, 282);
  ctx.strokeStyle = '#102b359e';
  ctx.lineWidth = 1.5;
  for (let i = -11; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(823 + i * 12, 341);
    ctx.lineTo(823 + i * 165, 620);
    ctx.stroke();
  }
  for (const y of [354, 379, 418, 480, 552, 617]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1200, y);
    ctx.stroke();
  }
  fill('#617269', [[0, 238], [647, 274], [647, 348], [0, 374]]);
  fill('#38575a', [[0, 226], [636, 267], [662, 276], [0, 248]]);
  fill('#384e52', [[1010, 269], [1200, 239], [1200, 358], [1010, 344]]);
  for (let i = 0; i < 12; i++) {
    const left = i * 51;
    const top = 250 + i * 2.8;
    ctx.fillStyle = i % 2 ? '#bb9a6e8f' : '#283f49';
    ctx.fillRect(left + 12, top + 16, 13, 39);
  }
  const arch = ctx.createLinearGradient(700, 145, 990, 370);
  arch.addColorStop(0, '#284648');
  arch.addColorStop(0.49, '#566953');
  arch.addColorStop(1, '#443c3a');
  const room = ctx.createLinearGradient(789, 187, 842, 388);
  room.addColorStop(0, '#5d4b3c');
  room.addColorStop(0.56, '#936240');
  room.addColorStop(1, '#2b4a4b');
  ctx.fillStyle = room;
  ctx.fillRect(694, 150, 292, 211);
  fill('#94846c', [[717, 342], [971, 342], [993, 379], [696, 379]]);
  fill('#405557', [[696, 379], [993, 379], [1008, 399], [679, 399]]);
  for (const x of [706, 950]) {
    ctx.fillStyle = arch;
    ctx.fillRect(x, 153, 36, 205);
    ctx.fillStyle = '#869279';
    ctx.fillRect(x - 4, 343, 44, 16);
    ctx.fillStyle = '#9c8360';
    ctx.fillRect(x + 6, 168, 2, 169);
  }
  fill('#304d53', [[648, 161], [713, 91], [944, 91], [1014, 161], [979, 172], [691, 173]]);
  fill('#6b8779', [[648, 151], [713, 91], [944, 91], [1014, 151], [968, 143], [695, 143]]);
  for (let i = 0; i < 22; i++) {
    ctx.strokeStyle = '#a8b19b59';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(713 + i * 10.8, 94);
    ctx.lineTo(676 + i * 15, 151);
    ctx.stroke();
  }
  ctx.fillStyle = '#64796c';
  ctx.fillRect(691, 166, 281, 10);
  for (const x of [756, 901]) {
    glow(x, 236, 83, '#ffbb6375');
    ctx.fillStyle = '#745843';
    ctx.fillRect(x - 1, 183, 2, 27);
    ctx.fillStyle = '#ffd698';
    ctx.beginPath();
    ctx.roundRect(x - 14, 209, 28, 31, 6);
    ctx.fill();
    ctx.fillStyle = '#8e5946';
    ctx.fillRect(x - 16, 205, 32, 5);
    ctx.fillRect(x - 16, 240, 32, 5);
  }
  fill('#f2b46d17', [[753, 345], [920, 345], [1139, 608], [488, 608]]);
  glow(881, 410, 232, '#e4b47638');
  for (const [x, y, size] of [[85, 507, 1.55], [1140, 477, 1.15], [1087, 364, .7]]) {
    for (let i = 0; i < 7; i++) {
      const rise = (23 + (i * 31) % 69) * size;
      const breadth = (26 + (i * 19) % 38) * size;
      const base = x + (i - 3) * 9 * size;
      fill(['#1a343d', '#234852', '#31565b'][i % 3],
        [[base - breadth, y], [base - breadth * .38, y - rise * .53], [base + 13, y - rise], [base + breadth * .61, y - rise * .49], [base + breadth, y]]);
    }
  }
}

function project([x, depth, height]: Point) {
  const scale = 0.79 + depth * 0.00044;
  return [600 + (x - 600) * scale + (depth - 295) * 0.135, 65 + depth * 0.76 - height * scale] as const;
}

function face(ctx: CanvasRenderingContext2D, points: Point[], color: string, edge?: string) {
  ctx.beginPath();
  for (const [i, point] of points.entries()) {
    const [x, y] = project(point);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 0.65;
    ctx.stroke();
  }
}

/** Static camera and perspective projection of the courtyard's world-space meshes. */
export function paintCourtyard(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, '#102334');
  sky.addColorStop(0.38, '#2c5560');
  sky.addColorStop(1, '#142b36');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const mist = ctx.createRadialGradient(875, 57, 7, 875, 57, 290);
  mist.addColorStop(0, '#b5ddd666');
  mist.addColorStop(1, '#42697c00');
  ctx.fillStyle = mist;
  ctx.fillRect(520, 0, 680, 335);

  const geometry: Face[] = [];
  const add = (points: Point[], color: string, edge?: string) => geometry.push({ points, color, edge });
  function box(x: number, z: number, h: number, w: number, d: number, high: number, material: Material) {
    const p: Point = [x, z, h], q: Point = [x + w, z, h];
    const r: Point = [x + w, z + d, h], s: Point = [x, z + d, h];
    const raised = (v: Point): Point => [v[0], v[1], v[2] + high];
    const [front, side, top] = palettes[material];
    add([s, r, raised(r), raised(s)], front, '#0f232660');
    if (x < 600) add([q, r, raised(r), raised(q)], side, '#0f232660');
    else add([p, s, raised(s), raised(p)], side, '#0f232660');
    add([raised(p), raised(q), raised(r), raised(s)], top, '#a4b3a62b');
  }
  function roof(x: number, z: number, h: number, w: number, d: number) {
    const back = z - 17, front = z + d + 15, ridge = z + d * 0.5;
    add([[x - 12, front, h], [x + w + 12, front, h], [x + w - 7, ridge, h + 31], [x + 7, ridge, h + 31]], '#345963', '#7fa8a36a');
    add([[x + 7, ridge, h + 31], [x + w - 7, ridge, h + 31], [x + w + 12, back, h], [x - 12, back, h]], '#28434e');
    box(x - 13, front - 2, h - 5, w + 26, 8, 5, 'roof');
    for (let i = 4; i < w; i += 10) {
      add([[x + i, front, h + 0.5], [x + i + 2, front, h + 0.5],
        [x + i + 3, ridge, h + 31.5], [x + i + 1, ridge, h + 31.5]], '#95a9a24a');
    }
  }
  function lantern(x: number, z: number, h: number) {
    box(x, z, 0, 10, 10, h - 14, 'dark');
    box(x - 4, z - 4, h - 21, 18, 18, 19, 'window');
    box(x - 7, z - 7, h - 4, 24, 24, 5, 'gold');
    box(x - 6, z - 6, h - 24, 22, 22, 4, 'wood');
  }
  function tree(x: number, z: number, h: number, radius: number, variant: number) {
    box(x - 5, z - 5, 0, 10, 10, h * 0.64, 'wood');
    const foliage = variant ? ['#1d4748', '#285b56', '#367167'] : ['#25434e', '#31565e', '#456e70'];
    for (let layer = 0; layer < 3; layer++) {
      const base = h * (0.39 + layer * 0.17);
      const size = radius * (1 - layer * 0.22);
      const tip: Point = [x, z - layer * 3, base + h * 0.35];
      const sides: Point[] = Array.from({ length: 6 }, (_, i) => {
        const a = i * Math.PI / 3;
        return [x + Math.cos(a) * size, z + Math.sin(a) * size, base + (i % 2 ? 3 : 0)];
      });
      for (let i = 0; i < sides.length; i++) add([sides[i], sides[(i + 1) % sides.length], tip], foliage[i % 3], '#132c3540');
    }
  }

  for (let z = -55; z <= 740; z += 51) {
    for (let x = -260; x < 1480; x += 66) {
      const offset = Math.round(z / 51) % 2 === 0 ? 32 : 0;
      const tint = Math.abs((x * 19 + z * 17) % 5);
      face(ctx, [[x + offset, z, -1], [x + offset + 65, z, -1], [x + offset + 65, z + 50, -1], [x + offset, z + 50, -1]],
        ['#344a52', '#3a5057', '#344852', '#40565b', '#384e55'][tint], '#192f39');
    }
  }

  for (const [x, z, h, radius] of [[-106, 106, 185, 65], [1246, 125, 192, 70], [1330, 238, 199, 86],
    [1120, 48, 148, 54], [1210, 386, 144, 49], [1280, 520, 197, 68], [-60, 445, 170, 53], [1218, 660, 164, 58]]) {
    tree(x, z, h, radius, z % 2);
  }
  for (let x = 128; x <= 1095; x += 112) {
    box(x, 9, 0, 108, 26, 27, 'stone');
    box(x - 4, 5, 27, 117, 35, 5, 'trim');
    box(x, 10, 30, 92, 14, 48, 'dark');
    box(x + 39, 23, 38, 23, 3, 33, 'window');
    roof(x - 12, 10, 79, 112, 23);
  }
  box(-65, 141, 0, 182, 131, 16, 'stone');
  box(-48, 146, 16, 150, 112, 155, 'wood');
  box(-61, 151, 16, 16, 112, 155, 'dark');
  box(98, 149, 16, 12, 112, 155, 'dark');
  for (const x of [-30, 0, 54, 78]) {
    box(x, 250, 75, 17, 4, 55, 'window');
    box(x + 7, 255, 75, 2, 2, 55, 'wood');
  }
  box(19, 251, 17, 32, 8, 65, 'dark');
  box(12, 259, 5, 48, 30, 5, 'trim');
  box(15, 259, 10, 43, 21, 6, 'stone');
  roof(-48, 146, 172, 150, 115);
  box(-36, 157, 175, 105, 70, 32, 'dark');
  roof(-36, 155, 206, 105, 72);

  for (const [x, z] of [[101, 285], [1136, 136], [1116, 494], [31, 598]]) lantern(x, z, 62);
  for (const side of [-105, 1143]) {
    for (let z = 340; z < 580; z += 62) {
      box(side, z, 0, 46, 58, 16, 'stone');
      box(side - 4, z + 1, 16, 53, 56, 6, 'trim');
      box(side + 6, z + 8, 22, 34, 38, 8, 'jade');
    }
  }
  for (let x = -34; x < 1170; x += 64) {
    if (x > 460 && x < 722) continue;
    box(x, 692, 0, 11, 20, 39, 'dark');
    box(x - 3, 689, 37, 17, 26, 5, 'trim');
    box(x + 9, 695, 13, 49, 12, 6, 'stone');
    box(x + 9, 695, 31, 49, 12, 5, 'stone');
  }
  const sortDepth = ({ points }: Face) => points.reduce((sum, p) => sum + p[1] + 0.53 * p[2], 0) / points.length;
  geometry.sort((a, b) => sortDepth(a) - sortDepth(b));
  for (const f of geometry) face(ctx, f.points, f.color, f.edge);

  for (const [wx, z] of [[106, 290], [1141, 141], [1121, 499], [35, 600]]) {
    const [x, y] = project([wx, z, 44]);
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 74);
    glow.addColorStop(0, '#ffd38672');
    glow.addColorStop(0.32, '#edb06138');
    glow.addColorStop(1, '#ffa65c00');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 74, y - 74, 148, 148);
  }
  const vignette = ctx.createRadialGradient(600, 280, 320, 600, 280, 698);
  vignette.addColorStop(0, '#0a192500');
  vignette.addColorStop(1, '#0618279e');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}
