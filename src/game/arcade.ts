import { ENEMY_DEFS, UNIT_DEFS } from './data';

/** 五个娱乐关共用的逻辑尺寸、ID 与终局数据。 */
export const ARCADE_W = 1200;
export const ARCADE_H = 620;
export const ARCADE_IDS = ['reverse', 'bounce', 'catch', 'match', 'pipes'] as const;
export type ArcadeId = (typeof ARCADE_IDS)[number];
export type ArcadePhase = 'playing' | 'result';

export interface ArcadeResult {
  win: boolean;
  score: number;
  stars: 0 | 1 | 2 | 3;
}

export interface ArcadeDefinition {
  id: ArcadeId;
  name: string;
  description: string;
  controls: string;
  objective: string;
  /** 胜利即一星；达到这两个分数线分别获得二星、三星。 */
  starScores: readonly [number, number];
  duration?: number;
  targetScore?: number;
}

export const ARCADE_DEFS: Record<ArcadeId, ArcadeDefinition> = {
  reverse: {
    id: 'reverse',
    name: '怪打奶蛙 · 反向夜班',
    description: '轮到你派怪上夜班，突破奶蛙、刀盾、高雅人士、曼波、卡皮巴拉和猫师傅的混合防线。',
    controls: '先选敌人，再点击一条路线派怪；捣蛋值会自动恢复。飞行怪无视地面阻挡。',
    objective: '90 秒内摧毁左侧档案核心。',
    starScores: [1700, 2150],
    duration: 90,
  },
  bounce: {
    id: 'bounce',
    name: '笑泡弹弹台',
    description: '借四壁反弹，让一颗笑泡连续击中更多目标。',
    controls: '从底部奶蛙按住并拖向瞄准方向，松开发射；短拖取消。',
    objective: '用 6 枚笑泡清除全部目标。',
    starScores: [1500, 2100],
  },
  catch: {
    id: 'catch',
    name: '月下接热度',
    description: '接住热度，避开混在其中的旋转哈基米。',
    controls: '移动指针或使用左右方向键；松开方向键停止。',
    objective: '坚持 45 秒并达到 2200 分；碰到障碍会扣生命。',
    starScores: [3200, 4400],
    duration: 45,
    targetScore: 2200,
  },
  match: {
    id: 'match',
    name: '梗图三消',
    description: '交换角色头像，用连续消除打出更高分。',
    controls: '依次点击两个相邻格，或把一格拖向上下左右相邻格。',
    objective: '24 步内达到 4500 分；无效交换不扣步。',
    starScores: [7000, 9500],
    targetScore: 4500,
  },
  pipes: {
    id: 'pipes',
    name: '猫师傅水管抢修',
    description: '旋转四向管块，把左侧入口接到右侧出口。',
    controls: '点击管块顺时针旋转 90°；通水后管块锁定。',
    objective: '60 秒内接通用水管路。',
    starScores: [1800, 2300],
    duration: 60,
  },
};

export interface ArcadeBaseState {
  phase: ArcadePhase;
  elapsed: number;
  score: number;
  result: ArcadeResult | null;
  /** 32 位种子状态；本模块所有随机选择都只推进这个字段。 */
  rngState: number;
}

/* ------------------------------ 反向夜班 ------------------------------ */

export type ReverseEnemyKind = 'sticker' | 'hissCat' | 'meowl';
export const REVERSE_ENEMY_KINDS: readonly ReverseEnemyKind[] = ['sticker', 'hissCat', 'meowl'];
export const REVERSE_DURATION = 90;
export const REVERSE_LAYOUT = {
  coreX: 92,
  coreHitX: 150,
  frogX: 300,
  spawnX: 1140,
  rowTop: 116,
  rowGap: 96,
} as const;

export interface ReverseEnemyInfo {
  id: ReverseEnemyKind;
  name: string;
  cost: number;
  hp: number;
  speed: number;
  damage: number;
  interval: number;
  flying: boolean;
}

export const REVERSE_ENEMY_INFO: Record<ReverseEnemyKind, ReverseEnemyInfo> = {
  sticker: {
    id: 'sticker', name: ENEMY_DEFS.sticker.name, cost: 30,
    hp: 210, speed: 30, damage: 28, interval: 1.05, flying: false,
  },
  hissCat: {
    id: 'hissCat', name: ENEMY_DEFS.hissCat.name, cost: 55,
    hp: 480, speed: 34, damage: 30, interval: 1.15, flying: false,
  },
  meowl: {
    id: 'meowl', name: ENEMY_DEFS.meowl.name, cost: 75,
    hp: 300, speed: 56, damage: 26, interval: 1.3, flying: true,
  },
};

/** 反向夜班的守方植物。攻击距离为 0 表示不主动攻击。 */
export type ReverseGuardKind = 'milkfrog' | 'shieldDog' | 'dragon' | 'manbo' | 'capybara' | 'tailorCat';

export interface ReverseGuardInfo {
  name: string;
  hp: number;
  damage: number;
  interval: number;
  range: number;
  groundOnly: boolean;
  /** 每次治疗的回复量；0 表示不治疗。 */
  heal: number;
}

export const REVERSE_GUARD_INFO: Record<ReverseGuardKind, ReverseGuardInfo> = {
  milkfrog: { name: UNIT_DEFS.milkfrog.name, hp: 500, damage: 30, interval: 1.18, range: 1100, groundOnly: false, heal: 0 },
  shieldDog: { name: UNIT_DEFS.shieldDog.name, hp: 760, damage: 30, interval: 1.05, range: 72, groundOnly: true, heal: 0 },
  dragon: { name: UNIT_DEFS.dragon.name, hp: 660, damage: 54, interval: 1.05, range: 168, groundOnly: true, heal: 0 },
  manbo: { name: UNIT_DEFS.manbo.name, hp: 450, damage: 32, interval: 1.4, range: 900, groundOnly: false, heal: 0 },
  capybara: { name: UNIT_DEFS.capybara.name, hp: 1400, damage: 0, interval: 1, range: 0, groundOnly: true, heal: 0 },
  tailorCat: { name: UNIT_DEFS.tailorCat.name, hp: 380, damage: 0, interval: 3.6, range: 0, groundOnly: true, heal: 110 },
};

/** 每行的守方植物与相对站位；行内组合尽量不同。 */
export const REVERSE_ROW_GUARDS: readonly (readonly [ReverseGuardKind, number])[][] = [
  [['milkfrog', 0], ['capybara', 200]],
  [['dragon', 40], ['shieldDog', 180], ['manbo', -55]],
  [['manbo', 20], ['capybara', 200]],
  [['milkfrog', 0], ['shieldDog', 180], ['tailorCat', -65]],
  [['dragon', 40], ['shieldDog', 180], ['manbo', -55]],
];

export interface ReverseGuard {
  id: number;
  kind: ReverseGuardKind;
  row: number;
  x: number;
  hp: number;
  maxHp: number;
  attackTimer: number;
  flash: number;
}

export interface ReverseEnemy {
  id: number;
  kind: ReverseEnemyKind;
  row: number;
  x: number;
  hp: number;
  maxHp: number;
  attackTimer: number;
  flash: number;
}

export interface ReverseState extends ArcadeBaseState {
  id: 'reverse';
  energy: number;
  maxEnergy: number;
  energyRegen: number;
  selected: ReverseEnemyKind;
  timeLeft: number;
  coreHp: number;
  coreMaxHp: number;
  coreDamage: number;
  guardsBroken: number;
  guards: ReverseGuard[];
  enemies: ReverseEnemy[];
  nextId: number;
}

export interface ReverseSelectInput {
  type: 'reverseSelect';
  enemy: ReverseEnemyKind;
}
export interface ReverseSpawnInput {
  type: 'reverseSpawn';
  row: number;
  /** 省略时使用当前选中的敌人。 */
  enemy?: ReverseEnemyKind;
}

/* ------------------------------ 笑泡弹弹台 ------------------------------ */

export const BOUNCE_SHOTS = 6;
export const BOUNCE_TARGET_COUNT = 9;
export const BOUNCE_MIN_DRAG = 18;
export const BOUNCE_MAX_DRAG = 240;
export const BOUNCE_MAX_FLIGHT = 9;
export const BOUNCE_BALL_RADIUS = 12;
export const BOUNCE_LAUNCHER = { x: 600, y: 540 } as const;
export const BOUNCE_BOUNDS = { left: 38, top: 38, right: 1162, bottom: 570 } as const;

export interface BounceTarget {
  id: number;
  kind: ReverseEnemyKind;
  x: number;
  y: number;
  r: number;
}

export interface BounceBall {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  bounces: number;
  combo: number;
  hitIds: number[];
}

export interface BounceAim {
  startX: number;
  startY: number;
  x: number;
  y: number;
}

export interface BounceState extends ArcadeBaseState {
  id: 'bounce';
  ballsLeft: number;
  shotsFired: number;
  hits: number;
  targets: BounceTarget[];
  ball: BounceBall | null;
  aim: BounceAim | null;
  accumulator: number;
  nextId: number;
}

export interface BounceStartInput { type: 'bounceStart'; x: number; y: number }
export interface BounceMoveInput { type: 'bounceMove'; x: number; y: number }
export interface BounceReleaseInput { type: 'bounceRelease'; x?: number; y?: number }
export interface BounceCancelInput { type: 'bounceCancel' }

/* ------------------------------ 月下接热度 ------------------------------ */

export const CATCH_DURATION = 45;
export const CATCH_TARGET_SCORE = 2200;
export const CATCH_PLAYER_Y = 510;
export const CATCH_PLAYER_MIN_X = 54;
export const CATCH_PLAYER_MAX_X = ARCADE_W - 54;
export const CATCH_INVULNERABLE_TIME = 1.2;
export type CatchItemKind = 'normal' | 'gold' | 'hazard';

export interface CatchItem {
  id: number;
  kind: CatchItemKind;
  x: number;
  y: number;
  r: number;
  speed: number;
  vx: number;
}

export interface CatchState extends ArcadeBaseState {
  id: 'catch';
  playerX: number;
  pointerX: number | null;
  direction: -1 | 0 | 1;
  lives: number;
  invulnerable: number;
  combo: number;
  bestCombo: number;
  timeLeft: number;
  items: CatchItem[];
  spawnTimer: number;
  accumulator: number;
  nextId: number;
}

export interface CatchMoveInput { type: 'catchMove'; x: number }
export interface CatchDirectionInput { type: 'catchDirection'; direction: -1 | 0 | 1 }

/* ------------------------------ 梗图三消 ------------------------------ */

export const MATCH_SIZE = 6;
export const MATCH_MOVES = 24;
export const MATCH_TARGET_SCORE = 4500;
export const MATCH_TILES = ['milkfrog', 'shieldDog', 'bananaCat', 'bibiRab', 'manbo', 'tailorCat'] as const;
export type MatchTile = (typeof MATCH_TILES)[number];
export const MATCH_TILE_NAMES: Record<MatchTile, string> = {
  milkfrog: UNIT_DEFS.milkfrog.name,
  shieldDog: UNIT_DEFS.shieldDog.name,
  bananaCat: UNIT_DEFS.bananaCat.name,
  bibiRab: UNIT_DEFS.bibiRab.name,
  manbo: UNIT_DEFS.manbo.name,
  tailorCat: UNIT_DEFS.tailorCat.name,
};

export interface MatchState extends ArcadeBaseState {
  id: 'match';
  board: MatchTile[];
  selected: number | null;
  movesLeft: number;
  movesUsed: number;
  lastGain: number;
  lastCascade: number;
  reshuffles: number;
}

export interface MatchSelectInput { type: 'matchSelect'; index: number }
export interface MatchSwapInput { type: 'matchSwap'; from: number; to: number }

/* ------------------------------ 水管抢修 ------------------------------ */

export const PIPE_SIZE = 5;
export const PIPE_DURATION = 60;
export const PIPE_FLOW_TIME = 0.8;
export const PIPE_MASK = { N: 1, E: 2, S: 4, W: 8 } as const;

export interface PipeState extends ArcadeBaseState {
  id: 'pipes';
  board: number[];
  /** 未打乱时的一份完整可解局面，仅供逻辑验证，UI 不应展示。 */
  solution: number[];
  entryRow: number;
  exitRow: number;
  rotations: number;
  timeLeft: number;
  connected: boolean;
  flowTime: number;
  connectedCells: number[];
}

export interface PipeRotateInput { type: 'pipeRotate'; index: number }

export type ArcadeState = ReverseState | BounceState | CatchState | MatchState | PipeState;
export type ArcadeInput =
  | ReverseSelectInput | ReverseSpawnInput
  | BounceStartInput | BounceMoveInput | BounceReleaseInput | BounceCancelInput
  | CatchMoveInput | CatchDirectionInput
  | MatchSelectInput | MatchSwapInput
  | PipeRotateInput;

/* ------------------------------ 种子随机与公共结算 ------------------------------ */

function random(state: ArcadeBaseState): number {
  state.rngState = (state.rngState + 0x6d2b79f5) >>> 0;
  let t = state.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function baseState(seed: number): ArcadeBaseState {
  return {
    phase: 'playing',
    elapsed: 0,
    score: 0,
    result: null,
    rngState: Number.isFinite(seed) ? seed >>> 0 : 1,
  };
}

function finishArcade(state: ArcadeState, win: boolean, finalScore = state.score): void {
  if (state.result) return;
  const score = Math.max(0, Math.round(finalScore));
  let stars: 0 | 1 | 2 | 3 = 0;
  if (win) {
    stars = 1;
    const thresholds = ARCADE_DEFS[state.id].starScores;
    if (score >= thresholds[0]) stars = 2;
    if (score >= thresholds[1]) stars = 3;
  }
  state.score = score;
  state.phase = 'result';
  state.result = { win, score, stars };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function validIndex(index: number, length: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < length;
}

/* ------------------------------ 反向夜班实现 ------------------------------ */

function createReverse(seed: number): ReverseState {
  const state: ReverseState = {
    ...baseState(seed),
    id: 'reverse',
    energy: 170,
    maxEnergy: 240,
    energyRegen: 18,
    selected: 'sticker',
    timeLeft: REVERSE_DURATION,
    coreHp: 1900,
    coreMaxHp: 1900,
    coreDamage: 0,
    guardsBroken: 0,
    guards: [],
    enemies: [],
    nextId: 1,
  };
  for (let row = 0; row < 5; row++) {
    for (const [kind, offset] of REVERSE_ROW_GUARDS[row]) {
      const info = REVERSE_GUARD_INFO[kind];
      state.guards.push({
        id: state.nextId++,
        kind,
        row,
        x: REVERSE_LAYOUT.frogX + offset,
        hp: info.hp,
        maxHp: info.hp,
        attackTimer: 0.3 + row * 0.05,
        flash: 0,
      });
    }
  }
  return state;
}

function applyReverseInput(state: ReverseState, input: ArcadeInput): void {
  if (input.type === 'reverseSelect') {
    if (REVERSE_ENEMY_KINDS.includes(input.enemy)) state.selected = input.enemy;
    return;
  }
  if (input.type !== 'reverseSpawn' || !Number.isInteger(input.row) || input.row < 0 || input.row >= 5) return;
  const kind = input.enemy ?? state.selected;
  if (!REVERSE_ENEMY_KINDS.includes(kind)) return;
  const info = REVERSE_ENEMY_INFO[kind];
  if (state.energy + 1e-9 < info.cost) return;
  state.energy -= info.cost;
  state.enemies.push({
    id: state.nextId++, kind, row: input.row, x: REVERSE_LAYOUT.spawnX,
    hp: info.hp, maxHp: info.hp, attackTimer: 0.25, flash: 0,
  });
}

function nearestReverseEnemy(state: ReverseState, guard: ReverseGuard, info: ReverseGuardInfo): ReverseEnemy | undefined {
  if (info.range <= 0) return undefined;
  let best: ReverseEnemy | undefined;
  let bestDistance = Infinity;
  for (const enemy of state.enemies) {
    if (enemy.row !== guard.row || enemy.hp <= 0) continue;
    if (info.groundOnly && REVERSE_ENEMY_INFO[enemy.kind].flying) continue;
    const ahead = enemy.x - guard.x;
    if (ahead < 0 || ahead > info.range) continue;
    if (ahead < bestDistance || (ahead === bestDistance && enemy.id < (best?.id ?? Infinity))) {
      best = enemy;
      bestDistance = ahead;
    }
  }
  return best;
}

function updateReverse(state: ReverseState, dt: number): void {
  state.elapsed += dt;
  state.timeLeft = Math.max(0, REVERSE_DURATION - state.elapsed);
  state.energy = Math.min(state.maxEnergy, state.energy + state.energyRegen * dt);

  for (const guard of state.guards) {
    guard.flash = Math.max(0, guard.flash - dt);
    guard.attackTimer = Math.max(0, guard.attackTimer - dt);
    if (guard.attackTimer > 0) continue;
    const info = REVERSE_GUARD_INFO[guard.kind];
    if (info.heal > 0) {
      let patient: ReverseGuard | undefined;
      let worst = 0;
      for (const mate of state.guards) {
        if (mate.row !== guard.row || mate.hp >= mate.maxHp) continue;
        const missing = mate.maxHp - mate.hp;
        if (missing > worst) {
          worst = missing;
          patient = mate;
        }
      }
      if (!patient) continue;
      patient.hp = Math.min(patient.maxHp, patient.hp + info.heal);
      guard.attackTimer += info.interval;
      continue;
    }
    const target = nearestReverseEnemy(state, guard, info);
    if (!target) continue;
    target.hp -= info.damage;
    target.flash = 0.12;
    guard.attackTimer += info.interval;
  }

  for (const enemy of state.enemies) {
    enemy.flash = Math.max(0, enemy.flash - dt);
    if (enemy.hp <= 0) continue;
    const info = REVERSE_ENEMY_INFO[enemy.kind];
    enemy.attackTimer = Math.max(0, enemy.attackTimer - dt);
    let blocker: ReverseGuard | undefined;
    if (!info.flying) {
      for (const guard of state.guards) {
        if (guard.row !== enemy.row || guard.hp <= 0 || guard.x > enemy.x) continue;
        if (!blocker || guard.x > blocker.x) blocker = guard;
      }
    }
    const stopX = blocker ? blocker.x + 43 : REVERSE_LAYOUT.coreHitX;
    if (enemy.x > stopX) {
      enemy.x = Math.max(stopX, enemy.x - info.speed * dt);
      continue;
    }
    if (enemy.attackTimer > 0) continue;
    if (blocker) {
      blocker.hp -= info.damage;
      blocker.flash = 0.14;
    } else {
      state.coreHp = Math.max(0, state.coreHp - info.damage);
    }
    enemy.attackTimer += info.interval;
  }

  state.enemies = state.enemies.filter((enemy) => enemy.hp > 0);
  const survivingGuards = state.guards.filter((guard) => guard.hp > 0);
  state.guardsBroken += state.guards.length - survivingGuards.length;
  state.guards = survivingGuards;
  state.coreDamage = state.coreMaxHp - state.coreHp;
  state.score = Math.round(state.coreDamage + state.guardsBroken * 150);

  if (state.coreHp <= 0) {
    finishArcade(state, true, state.score + Math.ceil(state.timeLeft) * 20);
  } else if (state.timeLeft <= 0) {
    finishArcade(state, false);
  }
}

/* ------------------------------ 弹弹台实现 ------------------------------ */

function createBounceTargets(state: BounceState): BounceTarget[] {
  const targets: BounceTarget[] = [];
  const radii = [30, 34, 38];
  const fallback = [
    [260, 135], [600, 135], [940, 135],
    [260, 255], [600, 255], [940, 255],
    [260, 375], [600, 375], [940, 375],
  ];
  for (let i = 0; i < BOUNCE_TARGET_COUNT; i++) {
    const r = radii[Math.floor(random(state) * radii.length)];
    let placed = false;
    for (let attempt = 0; attempt < 90 && !placed; attempt++) {
      const x = BOUNCE_BOUNDS.left + r + 24 + random(state) * (BOUNCE_BOUNDS.right - BOUNCE_BOUNDS.left - 2 * r - 48);
      const y = BOUNCE_BOUNDS.top + r + 35 + random(state) * (360 - BOUNCE_BOUNDS.top - 2 * r);
      const overlaps = targets.some((target) => Math.hypot(target.x - x, target.y - y) < target.r + r + 26);
      const coversLauncher = Math.hypot(BOUNCE_LAUNCHER.x - x, BOUNCE_LAUNCHER.y - y) < r + 105;
      if (overlaps || coversLauncher) continue;
      targets.push({
        id: state.nextId++, kind: REVERSE_ENEMY_KINDS[Math.floor(random(state) * 3)], x, y, r,
      });
      placed = true;
    }
    if (placed) continue;
    const point = fallback.find(([x, y]) => targets.every((target) => Math.hypot(target.x - x, target.y - y) >= target.r + r + 20));
    if (!point) {
      return fallback.map(([x, y]) => ({
        id: state.nextId++, kind: REVERSE_ENEMY_KINDS[Math.floor(random(state) * 3)], x, y, r: 30,
      }));
    }
    targets.push({
      id: state.nextId++, kind: REVERSE_ENEMY_KINDS[Math.floor(random(state) * 3)],
      x: point[0], y: point[1], r,
    });
  }
  return targets;
}

function createBounce(seed: number): BounceState {
  const state: BounceState = {
    ...baseState(seed), id: 'bounce', ballsLeft: BOUNCE_SHOTS, shotsFired: 0, hits: 0,
    targets: [], ball: null, aim: null, accumulator: 0, nextId: 1,
  };
  state.targets = createBounceTargets(state);
  return state;
}

export function getBounceLaunch(startX: number, startY: number, endX: number, endY: number) {
  const dx = endX - startX;
  const dy = endY - startY;
  const length = Math.hypot(dx, dy);
  const power = clamp(length / BOUNCE_MAX_DRAG, 0, 1);
  const speed = 440 + power * 400;
  return {
    length,
    power,
    vx: length > 0 ? dx / length * speed : 0,
    vy: length > 0 ? dy / length * speed : 0,
  };
}

function applyBounceInput(state: BounceState, input: ArcadeInput): void {
  if (input.type === 'bounceCancel') {
    state.aim = null;
    return;
  }
  if (input.type === 'bounceStart') {
    if (state.ball || state.ballsLeft <= 0) return;
    if (Math.hypot(input.x - BOUNCE_LAUNCHER.x, input.y - BOUNCE_LAUNCHER.y) > 115) return;
    state.aim = { startX: input.x, startY: input.y, x: input.x, y: input.y };
    return;
  }
  if (!state.aim) return;
  if (input.type === 'bounceMove') {
    state.aim.x = clamp(input.x, 0, ARCADE_W);
    state.aim.y = clamp(input.y, 0, ARCADE_H);
    return;
  }
  if (input.type !== 'bounceRelease') return;
  if (input.x !== undefined && Number.isFinite(input.x)) state.aim.x = clamp(input.x, 0, ARCADE_W);
  if (input.y !== undefined && Number.isFinite(input.y)) state.aim.y = clamp(input.y, 0, ARCADE_H);
  const aim = state.aim;
  state.aim = null;
  const launch = getBounceLaunch(aim.startX, aim.startY, aim.x, aim.y);
  if (launch.length < BOUNCE_MIN_DRAG) return;
  state.ballsLeft--;
  state.shotsFired++;
  state.ball = {
    x: BOUNCE_LAUNCHER.x, y: BOUNCE_LAUNCHER.y - 43,
    vx: launch.vx, vy: launch.vy, age: 0, bounces: 0, combo: 0, hitIds: [],
  };
}

const BOUNCE_STEP = 1 / 240;

function stepBounce(state: BounceState): void {
  state.elapsed += BOUNCE_STEP;
  const ball = state.ball;
  if (!ball) return;
  ball.age += BOUNCE_STEP;
  ball.x += ball.vx * BOUNCE_STEP;
  ball.y += ball.vy * BOUNCE_STEP;
  const r = BOUNCE_BALL_RADIUS;
  const bounds = BOUNCE_BOUNDS;
  if (ball.x - r < bounds.left) {
    ball.x = bounds.left + r;
    ball.vx = Math.abs(ball.vx);
    ball.bounces++;
  } else if (ball.x + r > bounds.right) {
    ball.x = bounds.right - r;
    ball.vx = -Math.abs(ball.vx);
    ball.bounces++;
  }
  if (ball.y - r < bounds.top) {
    ball.y = bounds.top + r;
    ball.vy = Math.abs(ball.vy);
    ball.bounces++;
  } else if (ball.y + r > bounds.bottom) {
    ball.y = bounds.bottom - r;
    ball.vy = -Math.abs(ball.vy);
    ball.bounces++;
  }

  for (const target of state.targets) {
    if (ball.hitIds.includes(target.id)) continue;
    if (Math.hypot(ball.x - target.x, ball.y - target.y) > r + target.r) continue;
    ball.hitIds.push(target.id);
    ball.combo++;
    state.hits++;
    state.score += 100 + (ball.combo - 1) * 35 + Math.min(200, ball.bounces * 20);
    state.targets = state.targets.filter((candidate) => candidate.id !== target.id);
    break;
  }
  if (state.targets.length === 0) {
    state.ball = null;
    finishArcade(state, true, state.score + state.ballsLeft * 120);
    return;
  }
  if (ball.age < BOUNCE_MAX_FLIGHT) return;
  state.ball = null;
  if (state.ballsLeft === 0) finishArcade(state, false);
}

function updateBounce(state: BounceState, dt: number): void {
  state.accumulator += dt;
  while (state.accumulator + 1e-12 >= BOUNCE_STEP && !state.result) {
    state.accumulator -= BOUNCE_STEP;
    stepBounce(state);
  }
}

/* ------------------------------ 接物实现 ------------------------------ */

function createCatch(seed: number): CatchState {
  return {
    ...baseState(seed), id: 'catch', playerX: ARCADE_W / 2, pointerX: null, direction: 0,
    lives: 3, invulnerable: 0, combo: 0, bestCombo: 0, timeLeft: CATCH_DURATION,
    items: [], spawnTimer: 0.35, accumulator: 0, nextId: 1,
  };
}

function applyCatchInput(state: CatchState, input: ArcadeInput): void {
  if (input.type === 'catchMove') {
    if (!Number.isFinite(input.x)) return;
    state.pointerX = clamp(input.x, CATCH_PLAYER_MIN_X, CATCH_PLAYER_MAX_X);
    state.direction = 0;
  } else if (input.type === 'catchDirection') {
    if (input.direction !== -1 && input.direction !== 0 && input.direction !== 1) return;
    state.direction = input.direction;
    state.pointerX = null;
  }
}

function spawnCatchItem(state: CatchState): void {
  const dangerChance = Math.min(0.3, 0.15 + state.elapsed * 0.0025);
  const roll = random(state);
  const kind: CatchItemKind = roll < dangerChance ? 'hazard' : roll > 0.84 ? 'gold' : 'normal';
  const r = kind === 'gold' ? 27 : kind === 'hazard' ? 30 : 23;
  state.items.push({
    id: state.nextId++, kind,
    x: 65 + random(state) * (ARCADE_W - 130), y: -r,
    r, speed: 170 + random(state) * 95 + state.elapsed * 1.4,
    vx: (random(state) - 0.5) * 38,
  });
}

const CATCH_STEP = 1 / 120;

function stepCatch(state: CatchState): void {
  const dt = Math.min(CATCH_STEP, CATCH_DURATION - state.elapsed);
  state.elapsed += dt;
  state.timeLeft = Math.max(0, CATCH_DURATION - state.elapsed);
  state.invulnerable = Math.max(0, state.invulnerable - dt);
  if (state.pointerX !== null) {
    const delta = state.pointerX - state.playerX;
    state.playerX += clamp(delta, -650 * dt, 650 * dt);
  } else {
    state.playerX += state.direction * 650 * dt;
  }
  state.playerX = clamp(state.playerX, CATCH_PLAYER_MIN_X, CATCH_PLAYER_MAX_X);

  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0 && state.elapsed < CATCH_DURATION) {
    spawnCatchItem(state);
    state.spawnTimer += Math.max(0.34, 0.72 - state.elapsed * 0.004) + random(state) * 0.22;
  }

  const surviving: CatchItem[] = [];
  for (const item of state.items) {
    item.y += item.speed * dt;
    item.x = clamp(item.x + item.vx * dt, item.r, ARCADE_W - item.r);
    const overlaps = item.y + item.r >= CATCH_PLAYER_Y - 45
      && item.y - item.r <= CATCH_PLAYER_Y + 35
      && Math.abs(item.x - state.playerX) <= 55 + item.r * 0.55;
    if (overlaps) {
      if (item.kind === 'hazard') {
        if (state.invulnerable <= 0) {
          state.lives--;
          state.combo = 0;
          state.invulnerable = CATCH_INVULNERABLE_TIME;
        }
      } else {
        const base = item.kind === 'gold' ? 260 : 100;
        state.score += base + Math.min(20, state.combo) * (item.kind === 'gold' ? 15 : 8);
        state.combo++;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
      }
      if (state.lives <= 0) {
        finishArcade(state, false);
        return;
      }
      continue;
    }
    if (item.y - item.r > ARCADE_H + 20) {
      if (item.kind === 'normal') state.combo = 0;
      continue;
    }
    surviving.push(item);
  }
  state.items = surviving;
  if (state.timeLeft <= 0) finishArcade(state, state.score >= CATCH_TARGET_SCORE);
}

function updateCatch(state: CatchState, dt: number): void {
  state.accumulator += dt;
  while (state.accumulator + 1e-12 >= CATCH_STEP && !state.result) {
    state.accumulator -= CATCH_STEP;
    stepCatch(state);
  }
}

/* ------------------------------ 三消实现 ------------------------------ */

const FALLBACK_MATCH_INDICES = [
  0, 0, 1, 3, 4, 5,
  1, 2, 0, 4, 5, 0,
  2, 3, 4, 5, 0, 1,
  3, 4, 5, 0, 1, 2,
  4, 5, 0, 1, 2, 3,
  5, 0, 1, 2, 3, 4,
] as const;
const fallbackMatchBoard = (): MatchTile[] => FALLBACK_MATCH_INDICES.map((index) => MATCH_TILES[index]);

/** 返回横竖三连及以上格子的去重集合。 */
export function findMatchCells(board: readonly (MatchTile | null)[]): Set<number> {
  const found = new Set<number>();
  for (let row = 0; row < MATCH_SIZE; row++) {
    let col = 0;
    while (col < MATCH_SIZE) {
      const tile = board[row * MATCH_SIZE + col];
      let end = col + 1;
      while (tile !== null && end < MATCH_SIZE && board[row * MATCH_SIZE + end] === tile) end++;
      if (tile !== null && end - col >= 3) {
        for (let x = col; x < end; x++) found.add(row * MATCH_SIZE + x);
      }
      col = end;
    }
  }
  for (let col = 0; col < MATCH_SIZE; col++) {
    let row = 0;
    while (row < MATCH_SIZE) {
      const tile = board[row * MATCH_SIZE + col];
      let end = row + 1;
      while (tile !== null && end < MATCH_SIZE && board[end * MATCH_SIZE + col] === tile) end++;
      if (tile !== null && end - row >= 3) {
        for (let y = row; y < end; y++) found.add(y * MATCH_SIZE + col);
      }
      row = end;
    }
  }
  return found;
}

function adjacentMatchCells(a: number, b: number): boolean {
  if (a === b || !validIndex(a, MATCH_SIZE * MATCH_SIZE) || !validIndex(b, MATCH_SIZE * MATCH_SIZE)) return false;
  const ar = Math.floor(a / MATCH_SIZE), ac = a % MATCH_SIZE;
  const br = Math.floor(b / MATCH_SIZE), bc = b % MATCH_SIZE;
  return Math.abs(ar - br) + Math.abs(ac - bc) === 1;
}

export function hasMatchMove(board: readonly MatchTile[]): boolean {
  if (board.length !== MATCH_SIZE * MATCH_SIZE) return false;
  const copy = board.slice();
  for (let index = 0; index < copy.length; index++) {
    const row = Math.floor(index / MATCH_SIZE), col = index % MATCH_SIZE;
    for (const other of [col + 1 < MATCH_SIZE ? index + 1 : -1, row + 1 < MATCH_SIZE ? index + MATCH_SIZE : -1]) {
      if (other < 0) continue;
      [copy[index], copy[other]] = [copy[other], copy[index]];
      const valid = findMatchCells(copy).size > 0;
      [copy[index], copy[other]] = [copy[other], copy[index]];
      if (valid) return true;
    }
  }
  return false;
}

function randomMatchBoard(state: ArcadeBaseState): MatchTile[] {
  const board: MatchTile[] = [];
  for (let row = 0; row < MATCH_SIZE; row++) {
    for (let col = 0; col < MATCH_SIZE; col++) {
      const candidates = MATCH_TILES.filter((tile) => {
        const horizontal = col >= 2 && board[row * MATCH_SIZE + col - 1] === tile && board[row * MATCH_SIZE + col - 2] === tile;
        const vertical = row >= 2 && board[(row - 1) * MATCH_SIZE + col] === tile && board[(row - 2) * MATCH_SIZE + col] === tile;
        return !horizontal && !vertical;
      });
      board.push(candidates[Math.floor(random(state) * candidates.length)]);
    }
  }
  return board;
}

function initialMatchBoard(state: ArcadeBaseState): MatchTile[] {
  for (let attempt = 0; attempt < 40; attempt++) {
    const board = randomMatchBoard(state);
    if (findMatchCells(board).size === 0 && hasMatchMove(board)) return board;
  }
  return fallbackMatchBoard();
}

function createMatch(seed: number): MatchState {
  const state: MatchState = {
    ...baseState(seed), id: 'match', board: [], selected: null,
    movesLeft: MATCH_MOVES, movesUsed: 0, lastGain: 0, lastCascade: 0, reshuffles: 0,
  };
  state.board = initialMatchBoard(state);
  return state;
}

function collapseMatchBoard(state: MatchState, matched: ReadonlySet<number>): void {
  const next: (MatchTile | null)[] = state.board.slice();
  matched.forEach((index) => { next[index] = null; });
  for (let col = 0; col < MATCH_SIZE; col++) {
    let write = MATCH_SIZE - 1;
    for (let row = MATCH_SIZE - 1; row >= 0; row--) {
      const tile = next[row * MATCH_SIZE + col];
      if (tile === null) continue;
      next[write * MATCH_SIZE + col] = tile;
      if (write !== row) next[row * MATCH_SIZE + col] = null;
      write--;
    }
    while (write >= 0) {
      next[write * MATCH_SIZE + col] = MATCH_TILES[Math.floor(random(state) * MATCH_TILES.length)];
      write--;
    }
  }
  state.board = next as MatchTile[];
}

function reshuffleMatch(state: MatchState): void {
  state.reshuffles++;
  for (let attempt = 0; attempt < 24; attempt++) {
    const board = state.board.slice();
    for (let i = board.length - 1; i > 0; i--) {
      const j = Math.floor(random(state) * (i + 1));
      [board[i], board[j]] = [board[j], board[i]];
    }
    if (findMatchCells(board).size === 0 && hasMatchMove(board)) {
      state.board = board;
      return;
    }
  }
  state.board = fallbackMatchBoard();
}

function swapMatch(state: MatchState, from: number, to: number): void {
  state.selected = null;
  state.lastGain = 0;
  state.lastCascade = 0;
  if (!adjacentMatchCells(from, to)) return;
  const board = state.board.slice();
  [board[from], board[to]] = [board[to], board[from]];
  if (findMatchCells(board).size === 0) return;
  state.board = board;
  state.movesLeft--;
  state.movesUsed++;
  const scoreBefore = state.score;

  for (let cascade = 0; cascade < 32; cascade++) {
    const matched = findMatchCells(state.board);
    if (matched.size === 0) break;
    state.score += matched.size * 100 * (cascade + 1);
    state.lastCascade = cascade + 1;
    collapseMatchBoard(state, matched);
  }
  if (findMatchCells(state.board).size > 0) state.board = fallbackMatchBoard();
  if (!hasMatchMove(state.board)) reshuffleMatch(state);
  state.lastGain = state.score - scoreBefore;

  if (state.score >= MATCH_TARGET_SCORE) {
    finishArcade(state, true, state.score + state.movesLeft * 80);
  } else if (state.movesLeft <= 0) {
    finishArcade(state, false);
  }
}

function applyMatchInput(state: MatchState, input: ArcadeInput): void {
  if (input.type === 'matchSwap') {
    swapMatch(state, input.from, input.to);
    return;
  }
  if (input.type !== 'matchSelect' || !validIndex(input.index, MATCH_SIZE * MATCH_SIZE)) return;
  if (state.selected === null) {
    state.selected = input.index;
  } else if (state.selected === input.index) {
    state.selected = null;
  } else if (adjacentMatchCells(state.selected, input.index)) {
    swapMatch(state, state.selected, input.index);
  } else {
    state.selected = input.index;
  }
}

/* ------------------------------ 水管实现 ------------------------------ */

export function rotatePipeMask(mask: number, turns = 1): number {
  let result = mask & 15;
  const count = ((Math.floor(turns) % 4) + 4) % 4;
  for (let i = 0; i < count; i++) result = ((result << 1) & 15) | (result >> 3);
  return result;
}

const PIPE_DIRECTIONS = [
  { bit: PIPE_MASK.N, opposite: PIPE_MASK.S, dr: -1, dc: 0 },
  { bit: PIPE_MASK.E, opposite: PIPE_MASK.W, dr: 0, dc: 1 },
  { bit: PIPE_MASK.S, opposite: PIPE_MASK.N, dr: 1, dc: 0 },
  { bit: PIPE_MASK.W, opposite: PIPE_MASK.E, dr: 0, dc: -1 },
] as const;

/** 从左侧入口做双向接口 BFS，返回是否抵达指定右侧出口及所有可达格。 */
export function tracePipes(board: readonly number[], entryRow: number, exitRow: number): { connected: boolean; cells: number[] } {
  const size = PIPE_SIZE * PIPE_SIZE;
  if (board.length !== size || !validIndex(entryRow, PIPE_SIZE) || !validIndex(exitRow, PIPE_SIZE)) {
    return { connected: false, cells: [] };
  }
  const start = entryRow * PIPE_SIZE;
  if ((board[start] & PIPE_MASK.W) === 0) return { connected: false, cells: [] };
  const visited = new Set<number>([start]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const index = queue[head];
    const row = Math.floor(index / PIPE_SIZE), col = index % PIPE_SIZE;
    for (const direction of PIPE_DIRECTIONS) {
      if ((board[index] & direction.bit) === 0) continue;
      const nr = row + direction.dr, nc = col + direction.dc;
      if (nr < 0 || nr >= PIPE_SIZE || nc < 0 || nc >= PIPE_SIZE) continue;
      const next = nr * PIPE_SIZE + nc;
      if ((board[next] & direction.opposite) === 0 || visited.has(next)) continue;
      visited.add(next);
      queue.push(next);
    }
  }
  const exit = exitRow * PIPE_SIZE + PIPE_SIZE - 1;
  return { connected: visited.has(exit) && (board[exit] & PIPE_MASK.E) !== 0, cells: [...visited].sort((a, b) => a - b) };
}

function createPipeSolution(state: ArcadeBaseState): { solution: number[]; entryRow: number; exitRow: number } {
  const masks = Array<number>(PIPE_SIZE * PIPE_SIZE).fill(0);
  const entryRow = Math.floor(random(state) * PIPE_SIZE);
  let row = entryRow;
  masks[row * PIPE_SIZE] |= PIPE_MASK.W;
  let exitRow = entryRow;
  for (let col = 0; col < PIPE_SIZE; col++) {
    const targetRow = Math.floor(random(state) * PIPE_SIZE);
    const step = targetRow > row ? 1 : -1;
    while (row !== targetRow) {
      masks[row * PIPE_SIZE + col] |= step > 0 ? PIPE_MASK.S : PIPE_MASK.N;
      row += step;
      masks[row * PIPE_SIZE + col] |= step > 0 ? PIPE_MASK.N : PIPE_MASK.S;
    }
    masks[row * PIPE_SIZE + col] |= PIPE_MASK.E;
    if (col + 1 < PIPE_SIZE) masks[row * PIPE_SIZE + col + 1] |= PIPE_MASK.W;
    exitRow = row;
  }
  const fillers = [
    PIPE_MASK.N | PIPE_MASK.S, PIPE_MASK.E | PIPE_MASK.W,
    PIPE_MASK.N | PIPE_MASK.E, PIPE_MASK.E | PIPE_MASK.S,
    PIPE_MASK.S | PIPE_MASK.W, PIPE_MASK.W | PIPE_MASK.N,
    PIPE_MASK.N | PIPE_MASK.E | PIPE_MASK.S, PIPE_MASK.E | PIPE_MASK.S | PIPE_MASK.W,
    PIPE_MASK.S | PIPE_MASK.W | PIPE_MASK.N, PIPE_MASK.W | PIPE_MASK.N | PIPE_MASK.E,
    PIPE_MASK.N, PIPE_MASK.E, PIPE_MASK.S, PIPE_MASK.W,
  ];
  const solution = masks.map((mask) => mask || fillers[Math.floor(random(state) * fillers.length)]);
  return { solution, entryRow, exitRow };
}

function createPipes(seed: number): PipeState {
  const state: PipeState = {
    ...baseState(seed), id: 'pipes', board: [], solution: [], entryRow: 0, exitRow: 0,
    rotations: 0, timeLeft: PIPE_DURATION, connected: false, flowTime: 0, connectedCells: [],
  };
  const generated = createPipeSolution(state);
  state.solution = generated.solution;
  state.entryRow = generated.entryRow;
  state.exitRow = generated.exitRow;
  let trace = { connected: true, cells: [] as number[] };
  for (let attempt = 0; attempt < 16; attempt++) {
    state.board = state.solution.map((mask) => rotatePipeMask(mask, Math.floor(random(state) * 4)));
    trace = tracePipes(state.board, state.entryRow, state.exitRow);
    if (!trace.connected) break;
  }
  if (trace.connected) {
    const start = state.entryRow * PIPE_SIZE;
    for (let turns = 1; turns < 4; turns++) {
      const mask = rotatePipeMask(state.solution[start], turns);
      if ((mask & PIPE_MASK.W) === 0) {
        state.board[start] = mask;
        break;
      }
    }
    trace = tracePipes(state.board, state.entryRow, state.exitRow);
  }
  state.connectedCells = trace.cells;
  return state;
}

function applyPipeInput(state: PipeState, input: ArcadeInput): void {
  if (input.type !== 'pipeRotate' || state.connected || !validIndex(input.index, PIPE_SIZE * PIPE_SIZE)) return;
  state.board[input.index] = rotatePipeMask(state.board[input.index]);
  state.rotations++;
  const trace = tracePipes(state.board, state.entryRow, state.exitRow);
  state.connectedCells = trace.cells;
  if (!trace.connected) return;
  state.connected = true;
  state.flowTime = 0;
  state.score = Math.max(100, 1000 + Math.floor(state.timeLeft) * 20 + Math.max(0, 400 - state.rotations * 15));
}

function updatePipes(state: PipeState, dt: number): void {
  if (state.connected) {
    state.flowTime = Math.min(PIPE_FLOW_TIME, state.flowTime + dt);
    if (state.flowTime >= PIPE_FLOW_TIME) finishArcade(state, true);
    return;
  }
  state.elapsed = Math.min(PIPE_DURATION, state.elapsed + dt);
  state.timeLeft = Math.max(0, PIPE_DURATION - state.elapsed);
  if (state.timeLeft <= 0) finishArcade(state, false);
}

/* ------------------------------ 统一入口 ------------------------------ */

export function createArcade(id: ArcadeId, seed: number): ArcadeState {
  switch (id) {
    case 'reverse': return createReverse(seed);
    case 'bounce': return createBounce(seed);
    case 'catch': return createCatch(seed);
    case 'match': return createMatch(seed);
    case 'pipes': return createPipes(seed);
  }
}

/** 就地应用一次离散输入；不同关卡的输入以及终局后的输入均被忽略。 */
export function applyArcadeInput(state: ArcadeState, input: ArcadeInput): void {
  if (state.phase !== 'playing' || state.result) return;
  switch (state.id) {
    case 'reverse': applyReverseInput(state, input); break;
    case 'bounce': applyBounceInput(state, input); break;
    case 'catch': applyCatchInput(state, input); break;
    case 'match': applyMatchInput(state, input); break;
    case 'pipes': applyPipeInput(state, input); break;
  }
}

/** 就地推进逻辑时钟。match 无需持续调用；其余关卡接受任意非负有限 dt。 */
export function updateArcade(state: ArcadeState, dt: number): void {
  if (state.phase !== 'playing' || state.result || !Number.isFinite(dt) || dt <= 0) return;
  switch (state.id) {
    case 'reverse': {
      let remaining = dt;
      while (remaining > 1e-12 && !state.result) {
        const step = Math.min(1 / 30, remaining);
        updateReverse(state, step);
        remaining -= step;
      }
      break;
    }
    case 'bounce': updateBounce(state, dt); break;
    case 'catch': updateCatch(state, dt); break;
    case 'match': state.elapsed += dt; break;
    case 'pipes': updatePipes(state, dt); break;
  }
}
