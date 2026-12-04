import { type SceneryId } from './scenery';
import { BOARD_X as x, BOARD_Y as y, CANVAS_H, CELL, COLS, ROWS } from './types';

const width = COLS * CELL;
const height = ROWS * CELL;
const right = x + width;
const bottom = y + height;
const middle = x + width / 2;

function stamped(seed: number) {
  const n = Math.sin(seed * 62.619 + 8.42) * 41321.437;
  return n - Math.floor(n);
}

function slab(c: CanvasRenderingContext2D, left: number, top: number, w: number, h: number, color: string, radius: number | number[] = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(left, top, w, h, radius);
  c.fill();
}

function bolt(c: CanvasRenderingContext2D, px: number, py: number, color: string) {
  slab(c, px - 4, py - 4, 8, 8, '#17222c', 3);
  slab(c, px - 2.5, py - 3, 5, 5, color, 2);
}

function courtyard(c: CanvasRenderingContext2D) {
  slab(c, x - 42, y - 22, width + 69, height + 51, '#292d28c9', 4);
  for (const top of [y - 18, bottom]) {
    for (let i = 0; i < 15; i++) {
      const left = x - 35 + i * 65;
      const stone = ['#697164', '#555f55', '#74766a'][Math.floor(stamped(i + top) * 3)];
      slab(c, left, top, 62, 19, stone, 2);
      slab(c, left + 1, top + 2, 60, 2, '#b1b39a46');
      slab(c, left + 2, top + 17, 59, 3, '#252c22b5');
    }
  }
  for (let i = 0; i < ROWS; i++) {
    const top = y + i * CELL;
    slab(c, x - 35, top + 2, 32, CELL - 3, i % 2 ? '#596052' : '#646b60', 2);
    slab(c, right + 3, top + 2, 21, CELL - 3, '#666c59', 2);
  }
  slab(c, x - 52, bottom + 21, width + 88, 9, '#686655');
  slab(c, x - 57, bottom + 30, width + 96, 5, '#2e322a');
}

function court(c: CanvasRenderingContext2D) {
  // The painted run-off is flush with the surrounding asphalt.
  slab(c, x - 67, y - 27, width + 113, height + 65, '#313b45c9', 44);
  slab(c, x - 58, y - 23, width + 96, height + 56, '#557781', 39);
  slab(c, x - 52, y - 19, width + 84, height + 46, '#42616a', 35);
  c.strokeStyle = '#d7e1da9c';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(x - 45, y - 14, width + 71, height + 38, 29);
  c.stroke();
  for (const left of [x - 36, right + 12]) {
    slab(c, left - 7, y + height / 2 - 9, 19, 21, '#293942', 4);
    slab(c, left - 1, y + height / 2 - 31, 5, 53, '#b8c3b7', 2);
    slab(c, left - 11, y + height / 2 - 20, 25, 6, '#e4e5cd', 2);
  }
}

function canal(c: CanvasRenderingContext2D) {
  const water = c.createLinearGradient(middle - 220, 0, middle + 210, 0);
  water.addColorStop(0, '#0c263500');
  water.addColorStop(.19, '#17535bd6');
  water.addColorStop(.5, '#265e65ed');
  water.addColorStop(.81, '#123d51d6');
  water.addColorStop(1, '#0c263500');
  c.fillStyle = water;
  c.fillRect(middle - 220, 0, 430, CANVAS_H);
  for (let i = 0; i < 34; i++) {
    const px = middle - 155 + stamped(i + 4) * 297;
    const py = i < 10 ? 2 + stamped(i + 19) * 29 : bottom + 33 + stamped(i + 19) * 41;
    slab(c, px, py, 7 + stamped(i + 31) * 47, 1.4, i % 4 ? '#6db8b05a' : '#f0ca8d80');
  }

  slab(c, x - 29, y - 14, width + 49, height + 34, '#566475', 6);
  // Masonry and three bridge arches are visible above the water.
  for (let i = 0; i < 3; i++) {
    const px = middle - 211 + i * 150;
    slab(c, px, bottom - 2, 121, 28, '#304555', [0, 0, 25, 25]);
    c.beginPath();
    c.ellipse(px + 61, bottom + 23, 45, 17, 0, Math.PI, 0);
    c.closePath();
    c.fillStyle = '#153341';
    c.fill();
    c.strokeStyle = '#9aa39b9c';
    c.lineWidth = 3;
    c.stroke();
  }
  for (const rail of [y - 12, bottom + 6]) {
    slab(c, x - 23, rail, width + 41, 7, '#aeb4a4', 2);
    slab(c, x - 23, rail + 7, width + 41, 7, '#525e63', 2);
    for (let i = 0; i <= COLS; i++) {
      const px = x + i * CELL;
      slab(c, px - 7, rail - 5, 14, 20, '#acb5ac', 2);
      slab(c, px - 6, rail - 5, 12, 4, '#d0d4bf', 1);
    }
  }
}

function workshop(c: CanvasRenderingContext2D) {
  slab(c, x - 36, y - 19, width + 66, height + 39, '#293642', 3);
  for (const top of [y - 12, bottom + 2]) {
    slab(c, x - 32, top - 3, width + 56, 14, '#443e32', 2);
    c.save();
    c.beginPath();
    c.rect(x - 32, top - 3, width + 56, 14);
    c.clip();
    c.strokeStyle = '#cbb579';
    c.lineWidth = 10;
    for (let i = x - 38; i < right + 28; i += 31) {
      c.beginPath();
      c.moveTo(i, top - 7);
      c.lineTo(i + 18, top + 12);
      c.stroke();
    }
    c.restore();
  }
  for (const left of [x - 28, right + 7]) {
    slab(c, left, y, 17, height, '#728088', 2);
    slab(c, left + 3, y + 4, 11, height - 8, '#263744', 2);
    for (let py = y + 7; py < bottom - 6; py += 10) slab(c, left + 4, py, 9, 3, '#8f9ea1', 1);
  }
  for (let i = x - 3; i < right + 15; i += 64) bolt(c, i, bottom + 18, '#b7beb4');
}

function snow(c: CanvasRenderingContext2D) {
  for (let i = 4; i > 0; i--) {
    slab(c, x - (9 + i * 9), bottom - 3, width + (18 + i * 18), i * 8,
      i % 2 ? '#7b8fa4' : '#576b81', 5);
  }
  slab(c, x - 22, y - 15, width + 38, height + 24, '#899eae', 10);
  c.beginPath();
  c.moveTo(x - 19, y - 4);
  for (let i = 0; i <= 86; i++) {
    const px = x - 19 + i * 11;
    c.lineTo(px, y - 8 - stamped(i + 24) * 14);
  }
  for (let i = 86; i >= 0; i--) {
    const px = x - 19 + i * 11;
    c.lineTo(px, y + stamped(i + 19) * 11);
  }
  c.closePath();
  c.fillStyle = '#d6e5efda';
  c.fill();
}

function observatory(c: CanvasRenderingContext2D) {
  c.beginPath();
  c.moveTo(x - 23, y - 3);
  c.lineTo(x + 32, y - 29);
  c.lineTo(right - 32, y - 29);
  c.lineTo(right + 29, y - 3);
  c.lineTo(right + 29, bottom - 3);
  c.lineTo(right - 32, bottom + 34);
  c.lineTo(x + 32, bottom + 34);
  c.lineTo(x - 23, bottom - 3);
  c.closePath();
  c.fillStyle = '#36445b';
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = '#9ba6b2';
  c.stroke();
  for (const top of [y - 18, bottom + 16]) {
    for (let i = 0; i < 6; i++) {
      const px = middle + (i - 2.5) * 126;
      slab(c, px - 28, top, 56, 10, '#253646', 4);
      slab(c, px - 22, top + 3, 44, 4, i % 2 ? '#b2b4ee' : '#87cbd2', 2);
      bolt(c, px - 43, top + 4, '#a6a8bd');
      bolt(c, px + 43, top + 4, '#a6a8bd');
    }
  }
}

type BoardStyle = {
  surround: (c: CanvasRenderingContext2D) => void;
  tones: [string, string, string];
  texture: [scale: number, opacity: number];
  joint: string;
};
const boards: Record<SceneryId, BoardStyle> = {
  courtyard: { surround: courtyard, tones: ['#718574', '#465c50', '#647769'], texture: [.59, .83], joint: '#252f2aa8' },
  court: { surround: court, tones: ['#9e765e', '#7e5745', '#986b49'], texture: [.81, .47], joint: '#e5d0ad47' },
  canal: { surround: canal, tones: ['#839197', '#516773', '#71868b'], texture: [.64, .74], joint: '#243b4bb0' },
  workshop: { surround: workshop, tones: ['#81919a', '#485561', '#70828c'], texture: [.82, .67], joint: '#202933b8' },
  snow: { surround: snow, tones: ['#a5bbca', '#697f92', '#8ca7ba'], texture: [.78, .69], joint: '#384d60ae' },
  observatory: { surround: observatory, tones: ['#6a7994', '#485770', '#687793'], texture: [.96, .39], joint: '#1e304bb8' },
};

export function paintBoard(c: CanvasRenderingContext2D, id: SceneryId, texture?: HTMLImageElement) {
  const style = boards[id];
  c.save();
  style.surround(c);

  c.beginPath();
  c.rect(x, y, width, height);
  c.clip();
  const floor = c.createLinearGradient(x, y, right, bottom);
  floor.addColorStop(0, style.tones[0]);
  floor.addColorStop(.57, style.tones[1]);
  floor.addColorStop(1, style.tones[2]);
  c.fillStyle = floor;
  c.fillRect(x, y, width, height);
  if (texture) {
    const surface = c.createPattern(texture, 'repeat');
    if (surface) {
      surface.setTransform(new DOMMatrix().scale(style.texture[0]));
      c.globalAlpha = style.texture[1];
      c.globalCompositeOperation = 'soft-light';
      c.fillStyle = surface;
      c.fillRect(x, y, width, height);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
    }
  }

  paintFloorDetails(c, id);
  for (let row = 0; row <= ROWS; row++) {
    const py = y + row * CELL;
    c.fillStyle = style.joint;
    c.fillRect(x, py - 1, width, 2);
    if (id !== 'court') {
      c.fillStyle = '#f0f1eb2e';
      c.fillRect(x, py + 1, width, 1);
    }
  }
  for (let col = 0; col <= COLS; col++) {
    c.fillStyle = style.joint;
    c.fillRect(x + col * CELL - 1, y, 2, height);
  }
  c.restore();
}

function paintFloorDetails(c: CanvasRenderingContext2D, id: SceneryId) {
  const centerY = y + height / 2;
  if (id === 'court') {
    c.strokeStyle = '#eee3cbbb';
    c.lineWidth = 3;
    c.strokeRect(x + 12, y + 14, width - 24, height - 28);
    c.beginPath();
    c.moveTo(middle, y + 14);
    c.lineTo(middle, bottom - 14);
    c.stroke();
    c.beginPath();
    c.arc(middle, centerY, 57, 0, Math.PI * 2);
    c.stroke();
    for (const side of [1, -1]) {
      const baseline = side === 1 ? x + 12 : right - 12;
      c.fillStyle = '#57717d65';
      c.fillRect(Math.min(baseline, baseline + 144 * side), centerY - 83, 144, 166);
      c.strokeRect(Math.min(baseline, baseline + 144 * side), centerY - 83, 144, 166);
      c.beginPath();
      c.ellipse(baseline + 29 * side, centerY, 198, 191, side === 1 ? 0 : Math.PI, -Math.PI / 2, Math.PI / 2);
      c.stroke();
    }
  } else if (id === 'workshop') {
    for (let row = 0; row < ROWS; row++) {
      const top = y + row * CELL;
      for (let col = 0; col < COLS; col++) {
        const left = x + col * CELL;
        c.strokeStyle = '#b9c9cf43';
        c.strokeRect(left + 6, top + 6, CELL - 12, CELL - 12);
        if ((row + col) % 2 === 0) {
          bolt(c, left + 11, top + 11, '#aebbbd');
          bolt(c, left + CELL - 11, top + CELL - 11, '#aebbbd');
        }
      }
    }
    const reflection = c.createLinearGradient(x, y, right, bottom);
    reflection.addColorStop(0, '#9bd9ed00');
    reflection.addColorStop(.27, '#aee5ff2e');
    reflection.addColorStop(.37, '#9bd9ed00');
    reflection.addColorStop(.75, '#d4ad7b2c');
    reflection.addColorStop(1, '#9bd9ed00');
    c.fillStyle = reflection;
    c.fillRect(x, y, width, height);
  } else if (id === 'observatory') {
    c.strokeStyle = '#bfcbea73';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(middle, centerY, 203, 0, Math.PI * 2);
    c.arc(middle, centerY, 200, 0, Math.PI * 2, true);
    c.stroke();
    c.setLineDash([4, 8]);
    c.lineWidth = 2;
    c.beginPath();
    c.arc(middle, centerY, 179, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#2e435b59';
    c.beginPath();
    c.arc(middle, centerY, 69, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6;
      bolt(c, middle + Math.cos(angle) * 203, centerY + Math.sin(angle) * 203, '#c5dce8');
    }
  } else if (id === 'snow') {
    for (const edge of [y, bottom]) {
      const frost = c.createLinearGradient(0, edge, 0, edge + (edge === y ? 60 : -60));
      frost.addColorStop(0, '#eef7ffae');
      frost.addColorStop(1, '#ddeeff00');
      c.fillStyle = frost;
      c.fillRect(x, edge === y ? edge : edge - 60, width, 60);
      for (let i = 0; i < 35; i++) {
        const px = x + stamped(i + edge) * width;
        const py = edge + (edge === y ? 1 : -1) * (6 + stamped(i + 30) * 35);
        slab(c, px, py, 4 + stamped(i + 44) * 14, 2.5, '#e5f2f5a5', 1);
      }
    }
  } else {
    for (let row = 0; row < ROWS; row++) {
      const top = y + row * CELL;
      for (let col = 0; col < COLS; col++) {
        const left = x + col * CELL;
        const shade = stamped(row * COLS + col);
        c.fillStyle = shade < .45 ? '#12292220' : '#dfdeba13';
        c.fillRect(left + 2, top + 2, CELL - 4, CELL - 4);
        if (id === 'canal') {
          slab(c, left + 2, top + CELL / 2, CELL - 4, 1, '#334a5a68');
          slab(c, left + CELL * (row % 2 ? .66 : .33), top + 2, 1, CELL / 2 - 3, '#334a5a68');
        }
      }
    }
  }
}
