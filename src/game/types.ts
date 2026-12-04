/** 全局共享类型与常量 */

export const COLS = 9;
export const ROWS = 5;
export const CELL = 100;
export const BOARD_X = 180;
export const BOARD_Y = 44;
export const CANVAS_W = 1200;
export const CANVAS_H = 620;

export type TerrainId = 'grass' | 'water' | 'ore' | 'frost' | 'wire' | 'rock' | 'crate'
  | 'backboard' | 'springboard' | 'waterpipe' | 'toolbox';

export type GameState = 'menu' | 'levelselect' | 'playing' | 'paused' | 'result' | 'gallery';

export interface UnitDef {
  id: string;
  name: string;
  cost: number;
  hp: number;
  dmg: number;
  /** 射程（格） */
  range: number;
  /** 攻击间隔（秒） */
  interval: number;
  /** 卡牌冷却（秒） */
  cardCd: number;
  role: string;
  desc: string;
  skill?: { name: string; desc: string; cd: number };
  attackType: 'melee' | 'ranged' | 'none';
  accent: string;
  /** 仅合成获得 */
  merged?: 'rock' | 'wind' | FrogRoute;
}

export type FrogRoute = 'divine' | 'demon';

export interface EnemyDef {
  id: string;
  name: string;
  hp: number;
  speed: number;
  dmg: number;
  interval: number;
  reward: number;
  flying?: boolean;
  boss?: boolean;
  desc: string;
  size: number;
}

export interface WaveSpawn {
  enemy: string;
  row: number;
  count: number;
  gap: number;
  delay?: number;
  /** 指定演练敌人的入场列，普通敌人从棋盘右侧进场。 */
  entryCol?: number;
}

export interface Wave {
  name: string;
  at: number;
  spawns: WaveSpawn[];
  battleItems?: boolean;
  demoItem?: ItemId;
  demoRow?: number;
  boss?: LevelDef['boss'];
  bossHp?: number;
  tip?: string;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  startHeat: number;
  cards: string[];
  fixedCards?: string[];
  selectableCards?: string[];
  deckSize?: number;
  waves: Wave[];
  /** "row,col" -> terrain */
  terrain: Record<string, TerrainId>;
  legend: TerrainId[];
  intro: string[];
  tags?: string[];
  arena?: 'court' | 'rhythm' | 'spring' | 'pipe' | 'toolbox' | 'ensemble';
  boss?: 'bossFrog' | 'bossCat';
  challenge?: { name: string; description: string; stat: keyof ChallengeStats; target: number; unit: string };
}

export interface ChallengeStats {
  bankHits: number;
  switchHits: number;
  hissInterrupts: number;
  springBounces: number;
  pipeHits: number;
  toolboxBlocks: number;
  musicBursts: number;
}

export interface AchievementProgress {
  kills: number;
  merges: number;
  meowlKnockdowns: number;
  challenges: number;
  wins: number;
  levelsCleared: number[];
  bossWins: number;
  threeStars: number;
  unlocked: string[];
  feats: Record<string, number>;
}

export interface Unit {
  id: number;
  defId: string;
  row: number;
  col: number;
  hp: number;
  maxHp: number;
  atkTimer: number;
  skillTimer: number;
  anim: number;
  state: 'idle' | 'attack' | 'skill' | 'channel' | 'stunned';
  stateT: number;
  shield: boolean;
  tear: boolean;
  haste: number;
  wetT: number;
  attackCount: number;
  supportTimer: number;
  merged?: 'rock' | 'wind' | FrogRoute;
  channelTarget?: number;
  channelBox?: { row: number; col: number };
  flash: number;
  bornT: number;
  water?: number;
  lastWaterHit?: number;
  frogShot?: { target: number; at: number; skill: boolean; hurried?: boolean; hissLock?: boolean };
  blessingUntil?: number;
  frogRift?: { target: number; hits: number; until: number };
}

export type ItemId = 'dogMilk' | 'sausage' | 'chrysanthemum';

export interface Enemy {
  id: number;
  defId: string;
  def: EnemyDef;
  row: number;
  x: number;
  hp: number;
  maxHp: number;
  atkTimer: number;
  anim: number;
  state: 'walk' | 'attack' | 'charge' | 'stun' | 'dive' | 'ground' | 'climb';
  stateT: number;
  target?: number;
  /** 本次招式视觉播放的结束时间，使用暂停时冻结的战斗时钟。 */
  cueUntil?: number;
  slowT: number;
  slowMul: number;
  chargeT: number;
  chargeRows: number[];
  stolen: number;
  rewound: boolean;
  missNext: boolean;
  altitude: number;
  landingX?: number;
  nextFlightRow?: number;
  switchRow?: number;
  switchFrom?: number;
  switchAt?: number;
  switchHit?: boolean;
  springCooldown?: number;
  beat: number;
  beatT: number;
  blockT: number;
  flash: number;
  spawnT: number;
  flying: boolean;
  isBoss: boolean;
  phase: number;
  chargeTimer: number;
  weakT: number;
  markerT: number;
  attackTimer2: number;
  addT: number;
  move?: 'roll' | 'peel' | 'counter' | 'bubble' | 'pounce' | 'bubbleRoll' | 'backSwipe';
  moveCells?: { row: number; col: number }[];
  specialCount?: number;
  shieldHits?: number;
  washedUntil?: number;
  frogDelivery?: { to: number; until: number };
  laughMark?: { owner: number; left: number; hits: number; until: number; golden: boolean; guarded: boolean };
  /** 道具：无敌截止时间 */
  invincibleUntil?: number;
  /** 道具：发光截止时间 */
  itemGlowUntil?: number;
  itemGlow?: string;
  /** 道具：3 秒前的状态快照 */
  history?: { t: number; x: number; hp: number; row: number }[];
  /** 牛来残血加速截止时间 */
  boostedUntil?: number;
  niulaiCharged?: boolean;
  penguinCalled?: boolean;
  usedBattleItem?: boolean;
}

export interface Pickup {
  id: number;
  row: number;
  x: number;
  value: number;
  life: number;
  t: number;
  kind?: 'heat' | 'item';
  item?: ItemId;
}

export interface Peel {
  id: number;
  row: number;
  x: number;
  dir: number;
  t: number;
  used: boolean;
}

export interface Effect {
  kind: string;
  x: number;
  y: number;
  t: number;
  max: number;
  color?: string;
  text?: string;
  r?: number;
  tx?: number;
  ty?: number;
  delay?: number;
}

export interface Marker {
  id: number;
  x: number;
  y: number;
  designated: boolean;
  life: number;
  t: number;
}

export interface Toast {
  text: string;
  kind: 'info' | 'warn' | 'good';
}

export interface ResultData {
  win: boolean;
  level: number;
  stars: number;
  time: number;
  kills: number;
  heatEarned: number;
  meowlKnockdowns: number;
  meowlRecoveredHeat: number;
  challengeStats: ChallengeStats;
  merges: number;
  breach?: { row: number; enemy: string };
  endlessWaves?: number;
  feats?: Record<string, number>;
}

export interface Settings {
  volume: number;
  reduceFlash: boolean;
  danmaku?: boolean;
}
