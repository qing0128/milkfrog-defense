import {
  AIR_DAMAGE, DEMON_RIFT_DAMAGE, ENEMY_DEFS, ENSEMBLE_INTERVAL, FROG_AIR_DAMAGE, FROG_FUSION_REFUND, FROG_WINDUP, HISS_CHARGE_TIME, isFrog, ITEM_DROP_RULES, ITEM_IDS, ITEM_INFO, LEVELS, MEOWL_CLIMB_TIME,
  MEOWL_ESCAPE_STEP, MEOWL_GROUND_TIME, MEOWL_LOW_FLIGHT_TIME, MEOWL_WARNING_TIME,
  MIRROR_OPEN_TIME, PIPE_INTERVAL, PIPE_WARNING, RHYTHM_INTERVAL, RHYTHM_WARNING,
  SPRING_KNOCKBACK, TAILOR_CHANNEL_TIME, TERRAIN_INFO, TOOLBOX_MAX_HP, UNIT_DEFS,
} from './data';
import { Sfx, type HitTimbre } from './audio';
import { createEndlessWave, ENDLESS_LEVEL } from './endless';
import {
  BOARD_X,
  BOARD_Y,
  CELL,
  COLS,
  ROWS,
} from './types';
import type {
  Enemy,
  ChallengeStats,
  Effect,
  FrogRoute,
  GameState,
  ItemId,
  LevelDef,
  Marker,
  Peel,
  Pickup,
  ResultData,
  TerrainId,
  Unit,
  WaveSpawn,
} from './types';

export const cellCX = (col: number) => BOARD_X + col * CELL + CELL / 2;
export const rowCY = (row: number) => BOARD_Y + row * CELL + CELL / 2;
const FROG_LINES = [
  { label: '横向', dr: 0, dc: 1 }, { label: '纵向', dr: 1, dc: 0 },
  { label: '右下斜线', dr: 1, dc: 1 }, { label: '左下斜线', dr: 1, dc: -1 },
] as const;

export type FrogTrio = { label: string; units: Unit[] };
const SPAWN_X = BOARD_X + COLS * CELL + 46;
const HIT_COLORS: Record<HitTimbre, string> = {
  soft: '#baffd3', metal: '#aee4f3', body: '#ffd18b', ball: '#ffbd76', water: '#8deaff',
  beat: '#e2b5ff', holy: '#ffe59e', rift: '#f7a2db', enemy: '#ffa590',
};
type Impact = { from: number; timbre: HitTimbre; heavy?: boolean };

export interface Ball {
  id: number;
  row: number;
  x: number;
  y: number;
  points: { x: number; y: number; dmg: number; enemyId?: number; bankHit?: boolean }[];
  idx: number;
  t: number;
  seg: number;
}

export type GameEvent =
  | { type: 'state' }
  | { type: 'toast'; text: string; kind: 'info' | 'warn' | 'good' }
  | { type: 'banner'; text: string; kind?: 'info' | 'warn' | 'good' }
  | { type: 'result'; data: ResultData }
  | { type: 'shake'; amount: number }
  | { type: 'reaction'; key: 'merge' | 'weak' | 'danger' | 'splash' | 'down' }
  | { type: 'crowd'; key: 'final' | 'boss'; boss?: string }
  | { type: 'endless-clear'; waves: number }
  | { type: 'select' };

export class Game {
  state: GameState = 'menu';
  levelId = 1;
  level: LevelDef | null = null;
  cells: { terrain: TerrainId; crateHp: number }[][] = [];
  units: Unit[] = [];
  enemies: Enemy[] = [];
  pickups: Pickup[] = [];
  peels: Peel[] = [];
  effects: Effect[] = [];
  readonly defeatPoses = new WeakMap<Effect, Enemy>();
  markers: Marker[] = [];
  balls: Ball[] = [];

  heat = 0;
  breach: ResultData['breach'];
  time = 0;
  waveIdx = -1;
  endlessCompleted = 0;
  private endlessNext: ReturnType<typeof createEndlessWave> | null = null;
  bossArrivedAt = -Infinity;
  finalWaveAt = -Infinity;
  spawnQueue: { defId: string; row: number; at: number; entryCol?: number }[] = [];
  cardCds: Record<string, number> = {};
  cardSelected: string | null = null;
  selectedUnitId: number | null = null;
  moving = false;
  frogPreview: { trio: FrogTrio; keep: Unit; route: FrogRoute } | null = null;
  moveAvailable = true;
  speed = 1;
  shake = 0;
  reduceFlash = false;
  hoverRow = -1;
  hoverCol = -1;

  kills = 0;
  merges = 0;
  private feats: Record<string, number> = {};
  heatEarned = 0;
  private meowlKnockdowns = 0;
  private meowlRecoveredHeat = 0;
  private challengeStats: ChallengeStats = {
    bankHits: 0, switchHits: 0, hissInterrupts: 0, springBounces: 0, pipeHits: 0, toolboxBlocks: 0, musicBursts: 0,
  };
  nextRhythmBeat = RHYTHM_INTERVAL;
  nextPipePulse = PIPE_INTERVAL;
  private firstRepairNoted = false;
  nextMusicBeat = ENSEMBLE_INTERVAL;
  boss: Enemy | null = null;
  bossSeen = false;
  allWavesStarted = false;
  ended = false;
  endTimer = 0;
  winPending = false;
  heatTick = 0;
  private uid = 1;
  private itemDropsThisWave = 0;
  private hitTargets = new WeakMap<Effect, { enemy: Enemy; number: Effect }>();
  private tips: { at: number; text: string; kind: 'info' | 'warn' | 'good' }[] = [];

  onEvent: (e: GameEvent) => void;

  constructor(public sfx: Sfx) {
    this.onEvent = () => {};
  }

  private addShake(n: number) {
    if (!this.reduceFlash) this.shake = Math.max(this.shake, n);
  }

  private emit(e: GameEvent) {
    this.onEvent(e);
  }

  private toast(text: string, kind: 'info' | 'warn' | 'good' = 'info') {
    this.emit({ type: 'toast', text, kind });
  }

  // ---------- 关卡生命周期 ----------

  startLevel(id: number, cards?: string[]) {
    const lv = id === ENDLESS_LEVEL.id ? ENDLESS_LEVEL : LEVELS.find((l) => l.id === id) ?? LEVELS[0];
    this.levelId = lv.id;
    const eligible = new Set([...lv.cards, ...(lv.selectableCards ?? [])]);
    const fixed = lv.fixedCards ?? [];
    const deck = cards?.filter((card, index) => eligible.has(card) && !fixed.includes(card) && cards.indexOf(card) === index);
    const defaults = lv.cards.filter((card) => !fixed.includes(card));
    const chosenPool = deck && id === ENDLESS_LEVEL.id ? [...new Set([...deck, ...defaults])] : deck ?? defaults;
    const chosen = [...fixed, ...chosenPool];
    this.level = { ...lv, cards: chosen.slice(0, lv.deckSize ?? chosen.length) };
    this.cells = [];
    for (let r = 0; r < ROWS; r++) {
      const row: { terrain: TerrainId; crateHp: number }[] = [];
      for (let c = 0; c < COLS; c++) {
        const t = lv.terrain[`${r},${c}`] ?? 'grass';
        row.push({ terrain: t, crateHp: t === 'crate' ? 360 : t === 'toolbox' ? TOOLBOX_MAX_HP : 0 });
      }
      this.cells.push(row);
    }
    this.units = [];
    this.enemies = [];
    this.pickups = [];
    this.peels = [];
    this.effects = [];
    this.markers = [];
    this.balls = [];
    this.spawnQueue = [];
    this.heat = lv.startHeat;
    this.breach = undefined;
    this.time = 0;
    this.waveIdx = -1;
    this.itemDropsThisWave = 0;
    this.endlessCompleted = 0;
    this.endlessNext = this.isEndless ? createEndlessWave(1, 8) : null;
    this.bossArrivedAt = -Infinity;
    this.finalWaveAt = -Infinity;
    this.moving = false;
    this.frogPreview = null;
    this.moveAvailable = true;
    this.cardCds = {};
    for (const c of this.level.cards) this.cardCds[c] = 0;
    this.cardSelected = null;
    this.selectedUnitId = null;
    this.kills = 0;
    this.merges = 0;
    this.feats = {};
    this.heatEarned = 0;
    this.meowlKnockdowns = 0;
    this.meowlRecoveredHeat = 0;
    this.challengeStats = { bankHits: 0, switchHits: 0, hissInterrupts: 0, springBounces: 0, pipeHits: 0, toolboxBlocks: 0, musicBursts: 0 };
    this.nextRhythmBeat = RHYTHM_INTERVAL;
    this.nextPipePulse = PIPE_INTERVAL;
    this.firstRepairNoted = false;
    if (lv.arena === 'toolbox') this.cells[2][5].crateHp = TOOLBOX_MAX_HP * 0.5;
    this.nextMusicBeat = ENSEMBLE_INTERVAL;
    this.boss = null;
    this.bossSeen = false;
    this.allWavesStarted = false;
    this.ended = false;
    this.endTimer = 0;
    this.winPending = false;
    this.heatTick = 0;
    this.shake = 0;
    this.uid = 1;
    this.speed = 1;
    this.tips = [];
    this.state = 'playing';
    this.emit({ type: 'state' });

    if (lv.boss) this.spawnBoss(lv.boss);
    if (lv.id === 1) this.toast('先守第 3 行：奶蛙在左，小刀盾在右。', 'info');
  }

  get selectedUnit(): Unit | null {
    return this.units.find((u) => u.id === this.selectedUnitId) ?? null;
  }

  setState(s: GameState) {
    this.state = s;
    this.emit({ type: 'state' });
  }

  togglePause() {
    if (this.ended) return;
    if (this.state === 'playing') this.setState('paused');
    else if (this.state === 'paused') this.setState('playing');
  }

  restart() {
    this.startLevel(this.levelId, this.level?.cards);
  }

  createEndlessCheckpoint() {
    if (!this.isEndless || !this.level || this.state !== 'paused' || this.ended) return null;
    return structuredClone({
      version: 1,
      cards: this.level.cards,
      nextAt: this.endlessNext?.at ?? null,
      uid: this.uid,
      itemDropsThisWave: this.itemDropsThisWave,
      arenaClock: { rhythm: this.nextRhythmBeat, pipe: this.nextPipePulse, music: this.nextMusicBeat },
      meowlKnockdowns: this.meowlKnockdowns,
      meowlRecoveredHeat: this.meowlRecoveredHeat,
      challengeStats: this.challengeStats,
      feats: this.feats,
      tips: this.tips,
      battle: {
        time: this.time, waveIdx: this.waveIdx, endlessCompleted: this.endlessCompleted,
        heat: this.heat, heatTick: this.heatTick, heatEarned: this.heatEarned, cardCds: this.cardCds,
        kills: this.kills, merges: this.merges, moveAvailable: this.moveAvailable, speed: this.speed,
        cells: this.cells, units: this.units, enemies: this.enemies, spawnQueue: this.spawnQueue,
        pickups: this.pickups, peels: this.peels, balls: this.balls, markers: this.markers, bossSeen: this.bossSeen,
      },
    });
  }

  restoreEndlessCheckpoint(checkpoint: EndlessCheckpoint) {
    const { battle, nextAt, uid, meowlKnockdowns, meowlRecoveredHeat, challengeStats, feats, tips } = structuredClone(checkpoint);
    this.startLevel(ENDLESS_LEVEL.id, checkpoint.cards);
    const { time, waveIdx, endlessCompleted, heat, heatTick, heatEarned, cardCds, kills, merges, moveAvailable,
      speed, cells, units, enemies, spawnQueue, pickups, peels, balls, markers, bossSeen } = battle;
    Object.assign(this, { time, waveIdx, endlessCompleted, heat, heatTick, heatEarned, cardCds, kills, merges,
      moveAvailable, speed, cells, units, enemies, spawnQueue, pickups, peels, balls, markers, bossSeen });
    this.endlessNext = nextAt === null ? null : createEndlessWave(endlessCompleted + 1, nextAt);
    this.boss = this.enemies.find((enemy) => enemy.isBoss) ?? null;
    this.uid = uid;
    if (!checkpoint.arenaClock) this.addEndlessFixtures();
    const theme = waveIdx >= 0 ? createEndlessWave(waveIdx + 1, this.time) : undefined;
    this.setEndlessArena(theme?.arena);
    if (checkpoint.arenaClock) {
      this.nextRhythmBeat = checkpoint.arenaClock.rhythm;
      this.nextPipePulse = checkpoint.arenaClock.pipe;
      this.nextMusicBeat = checkpoint.arenaClock.music;
    }
    this.itemDropsThisWave = checkpoint.itemDropsThisWave ?? this.pickups.filter((p) => p.kind === 'item').length;
    this.meowlKnockdowns = meowlKnockdowns;
    this.meowlRecoveredHeat = meowlRecoveredHeat;
    this.challengeStats = challengeStats;
    this.feats = feats;
    this.tips = tips;
  }

  quitToMenu() {
    this.state = 'menu';
    this.emit({ type: 'state' });
  }

  // ---------- 资源 ----------

  addHeat(n: number, x?: number, y?: number) {
    this.heat = Math.max(0, this.heat + n);
    if (n > 0) this.heatEarned += n;
    if (x !== undefined && y !== undefined) {
      this.effects.push({ kind: 'text', x, y, t: 0, max: 1.1, text: `${n > 0 ? '+' : ''}${n}`, color: n > 0 ? '#ffe58a' : '#ff9b8a' });
    }
  }

  spend(n: number) {
    this.heat -= n;
  }

  // ---------- 输入 ----------

  selectCard(id: string, keepSelected = false) {
    if (this.state !== 'playing' || this.ended) return;
    const def = UNIT_DEFS[id];
    if (!def) return;
    if (!this.level?.cards.includes(id)) return;
    if ((this.cardCds[id] ?? 0) > 0) {
      this.toast(`${def.name} 还在冷却（${this.cardCds[id].toFixed(1)} 秒）`, 'warn');
      this.sfx.error();
      return;
    }
    this.moving = false;
    this.cardSelected = this.cardSelected === id && !keepSelected ? null : id;
    this.selectedUnitId = null;
    this.sfx.click();
    this.emit({ type: 'select' });
  }

  get nextWave() {
    return this.isEndless ? this.endlessNext : this.level?.waves[this.waveIdx + 1];
  }

  get isEndless() { return this.levelId === ENDLESS_LEVEL.id; }

  get canAdvanceWave() {
    return this.state === 'playing' && !this.ended && Boolean(this.nextWave) && (!this.isEndless || !this.boss)
      && !this.spawnQueue.length && !this.enemies.some((e) => e.hp > 0 && !e.isBoss)
      && !this.boss?.chargeT && !this.markers.length;
  }

  advanceWave() {
    if (this.canAdvanceWave) this.startWave();
  }

  moveIssue(row: number, col: number): string | null {
    const unit = this.selectedUnit;
    if (!unit || !this.moveAvailable) return '本波移防已用';
    if (Math.max(Math.abs(row - unit.row), Math.abs(col - unit.col)) !== 1) return '请选择周围一格内的落点';
    if (unit.state === 'stunned') return '守卫正被控制';
    return this.cellIssue(row, col);
  }

  beginMove() {
    if (this.state === 'playing' && !this.ended && this.selectedUnit && this.moveAvailable) {
      this.moving = true;
      this.emit({ type: 'select' });
    }
  }

  shovelRefund(unit: Unit) {
    const def = UNIT_DEFS[unit.defId];
    return def.merged ? 15 : Math.floor(def.cost / 5);
  }

  shovelUnit(unit: Unit) {
    if (this.state !== 'playing' || this.ended || this.moving
      || unit.id !== this.selectedUnitId || unit.hp <= 0 || !this.units.includes(unit)) return false;
    this.units = this.units.filter((guard) => guard !== unit);
    this.selectedUnitId = null;
    const x = cellCX(unit.col);
    const y = rowCY(unit.row);
    const refund = this.shovelRefund(unit);
    this.addHeat(refund, x, y - 35);
    this.effects.push({ kind: 'poof', x, y: y + 25, t: 0, max: 0.4, color: '#ead8b1' });
    this.sfx.coin();
    this.toast(`已铲除${UNIT_DEFS[unit.defId].name}，返还 ${refund} 热度。`, 'good');
    this.emit({ type: 'select' });
    return true;
  }

  cancelCard() {
    if (this.moving) {
      this.moving = false;
      this.emit({ type: 'select' });
      return;
    }
    this.cardSelected = null;
    this.selectedUnitId = null;
    this.emit({ type: 'select' });
  }

  /** 画布坐标点击（舞台内 1200x620 坐标系） */
  clickAt(x: number, y: number, draggingCard = false) {
    if (this.state !== 'playing' || this.ended) return;
    const marker = draggingCard ? undefined : this.markers.find((m) => Math.hypot(m.x - x, m.y - y) < 34);
    if (marker) return this.slapMarker(marker);
    const pickup = this.cardSelected || this.moving ? undefined
      : this.pickups.find((p) => p.kind !== 'item' && Math.hypot(p.x - x, rowCY(p.row) - y) < 32);
    if (pickup) return this.collectPickup(pickup);
    const col = Math.floor((x - BOARD_X) / CELL);
    const row = Math.floor((y - BOARD_Y) / CELL);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) {
      if (draggingCard && this.cardSelected) {
        this.toast('请把卡牌放到棋盘格内', 'warn');
        return;
      }
      this.cancelCard();
      return;
    }
    if (this.moving) {
      const issue = this.moveIssue(row, col);
      const unit = this.selectedUnit;
      if (issue || !unit) {
        this.toast(issue ?? '请选择一名守卫', 'warn');
        return;
      }
      unit.row = row;
      unit.col = col;
      this.moving = false;
      this.moveAvailable = false;
      this.effects.push({ kind: 'ring', x: cellCX(col), y: rowCY(row), t: 0, max: 0.5, color: '#9ee9ff', r: 48 });
      this.toast('移防完成，下一波恢复次数', 'good');
      this.emit({ type: 'select' });
      return;
    }
    if (this.cardSelected) {
      this.deploy(row, col);
      return;
    }
    if (this.level?.arena === 'pipe' && this.cells[row][col].terrain === 'waterpipe') {
      this.tapPipe();
      return;
    }
    const unit = this.units.find((u) => u.row === row && u.col === col);
    if (unit) {
      this.selectedUnitId = unit.id;
      this.cardSelected = null;
      this.sfx.click();
      this.emit({ type: 'select' });
      return;
    }
    this.cancelCard();
  }

  private cellIssue(row: number, col: number): string | null {
    const cell = this.cells[row]?.[col];
    if (!cell) return '请放在棋盘内';
    if (this.units.some((u) => u.row === row && u.col === col)) {
      return '这一格已经有守卫啦';
    }
    if (cell.terrain === 'water' || cell.terrain === 'wire' || cell.terrain === 'rock'
      || cell.terrain === 'crate' || cell.terrain === 'waterpipe' || cell.terrain === 'toolbox') {
      return `${TERRAIN_INFO[cell.terrain].name}上不能部署`;
    }
    if (this.boss && col === COLS - 1 && row >= 1 && row <= 3) {
      return '首领占据了这一格';
    }
    return null;
  }

  placementIssue(row: number, col: number, id: string): string | null {
    const issue = this.cellIssue(row, col);
    if (issue) return issue;
    const cd = this.cardCds[id] ?? 0;
    if (cd > 0) return `卡牌冷却 ${Math.ceil(cd)} 秒`;
    const missing = UNIT_DEFS[id].cost - this.heat;
    return missing > 0 ? `热度不足，还差 ${Math.ceil(missing)}` : null;
  }

  private deploy(row: number, col: number) {
    const id = this.cardSelected;
    if (!id) return;
    const issue = this.placementIssue(row, col, id);
    if (issue) {
      this.toast(issue, 'warn');
      this.effects.push({ kind: 'text', x: cellCX(col), y: rowCY(row) - 26, t: 0, max: 0.9, text: issue, color: '#ffb4a4' });
      this.sfx.error();
      return;
    }
    const def = UNIT_DEFS[id];
    const cell = this.cells[row][col];
    this.spend(def.cost);
    const u: Unit = {
      id: this.uid++,
      defId: id,
      row,
      col,
      hp: def.hp,
      maxHp: def.hp,
      atkTimer: 0.35,
      skillTimer: 0,
      anim: Math.random() * 4,
      state: 'idle',
      stateT: 0,
      shield: false,
      tear: false,
      haste: 0,
      wetT: 0,
      attackCount: 0,
      supportTimer: 0,
      flash: 0,
      bornT: this.time,
      water: id === 'capybara' ? 0 : undefined,
    };
    this.units.push(u);
    this.cardCds[id] = def.cardCd;
    this.cardSelected = null;
    this.selectedUnitId = u.id;
    this.sfx.deploy(id);
    this.effects.push({ kind: 'arrivalLight', x: cellCX(col), y: rowCY(row) + 33, t: 0,
      delay: .07, max: .48, color: def.accent, r: 43 });
    this.effects.push({ kind: 'poof', x: cellCX(col), y: rowCY(row) + 30, t: 0, delay: 0.07, max: 0.42, color: '#fff0c8' });
    if (this.levelId === 1 && row === 2 && this.waveIdx <= 0) {
      const frogs = this.units.filter((unit) => unit.defId === 'milkfrog' && unit.row === row);
      const shields = this.units.filter((unit) => unit.defId === 'shieldDog' && unit.row === row);
      if ((id === 'milkfrog' && shields.some((unit) => unit.col > col))
        || (id === 'shieldDog' && frogs.some((unit) => unit.col < col))) {
        this.toast('防线摆好了。刀盾堵路，奶蛙从后面打。', 'good');
      } else if (id === 'milkfrog' && frogs.length === 1 && shields.length === 0) {
        this.toast('在奶蛙右边放一只小刀盾，怪来了会先撞上它。', 'info');
      }
    }
    if (cell.terrain === 'ore') {
      this.addHeat(15, cellCX(col), rowCY(row) - 48);
      this.toast('矿区部署：热度 +15', 'good');
    }
    this.emit({ type: 'select' });
  }

  useSkill(unit: Unit | null = this.selectedUnit) {
    if (this.state !== 'playing' || this.ended || !unit || unit.hp <= 0) return;
    const def = UNIT_DEFS[unit.defId];
    if (!def.skill) {
      this.toast(`${def.name} 没有主动技能，被动效果会自动触发`, 'info');
      return;
    }
    if (unit.state === 'stunned') {
      this.toast(`${def.name}被哈气打断了，稍后再戳`, 'warn');
      this.sfx.error();
      return;
    }
    if (unit.skillTimer > 0) {
      this.toast(`${def.skill.name} 冷却中（${Math.ceil(unit.skillTimer)} 秒）`, 'warn');
      return;
    }
    if (isFrog(unit.defId)) {
      if (!this.frogIsReady(unit)) return;
      const target = this.frogTarget(unit, true);
      if (!target) {
        this.toast('右侧没有可锁定的敌人', 'info');
        return;
      }
      this.queueFrogSkill(unit, target);
      this.emit({ type: 'select' });
    }
  }

  private frogIsReady(u: Unit) {
    return isFrog(u.defId) && u.hp > 0 && u.skillTimer <= 0 && u.state !== 'stunned'
      && !u.frogShot?.skill && u.state !== 'skill';
  }

  get readyFrogSkills() {
    if (this.state !== 'playing' || this.ended) return 0;
    return this.units.filter((u) => this.frogIsReady(u) && this.frogTarget(u, true)).length;
  }

  private queueFrogSkill(unit: Unit, target: Enemy) {
    unit.frogShot = { target: target.id, at: this.time + FROG_WINDUP, skill: true,
      hissLock: target.isBoss && this.frogInterrupts(unit, target) };
    unit.state = 'skill';
    unit.stateT = FROG_WINDUP + 0.34;
  }

  castAllFrogs() {
    if (this.state !== 'playing' || this.ended) return;
    let count = 0;
    for (const unit of this.units) {
      if (!this.frogIsReady(unit)) continue;
      const target = this.frogTarget(unit, true);
      if (!target) continue;
      this.queueFrogSkill(unit, target);
      count++;
    }
    if (!count) return;
    this.toast(`${count} 只奶蛙一起憋笑！`, 'good');
    this.emit({ type: 'select' });
  }

  frogTrios(anchor: Unit | null) {
    if (anchor?.defId !== 'milkfrog' || anchor.hp <= 0 || !this.units.includes(anchor)) return [];
    const cells = new Map(this.units.filter((u) => u.defId === 'milkfrog' && u.hp > 0).map((u) => [`${u.row},${u.col}`, u]));
    const trios: FrogTrio[] = [];
    for (const { label, dr, dc } of FROG_LINES) {
      for (let offset = 0; offset < 3; offset++) {
        const units = Array.from({ length: 3 }, (_, i) => cells.get(`${anchor.row + (i - offset) * dr},${anchor.col + (i - offset) * dc}`));
        if (units.every((unit): unit is Unit => unit !== undefined)) trios.push({ label, units });
      }
    }
    const ids = new Set(trios.map(({ units }) => units.map((unit) => unit.id).sort((a, b) => a - b).join(',')));
    const neighbors = (unit: Unit) => [...cells.values()].filter((other) => other !== unit
      && Math.max(Math.abs(other.row - unit.row), Math.abs(other.col - unit.col)) === 1);
    for (const center of [anchor, ...neighbors(anchor)]) {
      const near = neighbors(center);
      for (let a = 0; a < near.length; a++) {
        for (const last of near.slice(a + 1)) {
          const units = [near[a], center, last];
          if (!units.includes(anchor)) continue;
          const key = units.map((unit) => unit.id).sort((x, y) => x - y).join(',');
          if (ids.has(key)) continue;
          ids.add(key);
          trios.push({ label: '折线', units });
        }
      }
    }
    return trios;
  }

  mergeFrogTrio(ids: readonly number[], keepId: number, route: FrogRoute) {
    if (this.ended || (this.state !== 'playing' && this.state !== 'paused')) return false;
    const keep = this.units.find((unit) => unit.id === keepId);
    if (!keep || ids.length !== 3 || new Set(ids).size !== 3) return false;
    const trio = this.frogTrios(keep).find(({ units }) => units.every((unit) => ids.includes(unit.id)));
    if (!trio) return false;
    const chosenOrder = ids.map((id) => trio.units.find((unit) => unit.id === id)!);
    const { units } = this.frogTrios(keep).find((group) => group.units.every((unit, index) => unit === chosenOrder[index])) ?? trio;
    const { row, col } = keep;
    const id = route === 'divine' ? 'divineFrog' : 'demonFrog';
    const def = UNIT_DEFS[id];
    const life = units.reduce((sum, u) => sum + u.hp / u.maxHp, 0) / units.length;
    this.units = this.units.filter((u) => !units.includes(u));
    const unit: Unit = {
      id: this.uid++, defId: id, row, col, hp: Math.round(def.hp * Math.max(0.55, life)), maxHp: def.hp,
      atkTimer: 0.48, skillTimer: 2.5, anim: 0, state: 'skill', stateT: 0.65,
      shield: false, tear: false, haste: 0, wetT: 0, attackCount: 0, supportTimer: 0,
      merged: route, flash: 0, bornT: this.time,
    };
    this.units.push(unit);
    this.selectedUnitId = unit.id;
    this.moving = false;
    this.frogPreview = null;
    this.merges++;
    const x = cellCX(col), y = rowCY(row);
    for (let i = 0; i < 2; i++) {
      const from = units[i], to = units[i + 1];
      this.effects.push({ kind: 'trioLine', x: cellCX(from.col), y: rowCY(from.row), tx: cellCX(to.col), ty: rowCY(to.row), t: 0, max: 0.67, color: def.accent });
    }
    for (const source of units) {
      this.effects.push({ kind: 'frogAscend', x: cellCX(source.col), y: rowCY(source.row), tx: x, ty: y, t: 0, max: 0.74, color: def.accent });
    }
    this.effects.push({ kind: 'frogManifest', x, y, t: 0, delay: 0.30, max: 0.78, color: def.accent });
    this.addHeat(FROG_FUSION_REFUND, x, y - 60);
    this.sfx.appear(id);
    this.toast(`${def.name}合体完成 · 返还 ${FROG_FUSION_REFUND} 热度`, 'good');
    this.emit({ type: 'reaction', key: 'merge' });
    this.emit({ type: 'select' });
    return true;
  }

  private countFeat(key: string, amount = 1) {
    this.feats[key] = (this.feats[key] ?? 0) + amount;
  }

  private castWater(unit: Unit) {
    const x = cellCX(unit.col);
    const y = rowCY(unit.row);
    const reach = 226;
    const targets = this.enemies.filter((e) => e.row === unit.row && this.targetable(e) && e.x >= x - 24 && e.x <= x + reach)
      .sort((a, b) => a.x - b.x);
    const moved = targets.find((e) => !e.isBoss && e.hp > 42);
    const shovedX = moved ? Math.min(SPAWN_X - 18, moved.x + 64) : 0;
    const catcher = moved ? this.units.filter((u) => isFrog(u.defId) && u.hp > 0 && Math.abs(u.row - unit.row) === 1
      && shovedX >= cellCX(u.col) && shovedX - cellCX(u.col) <= UNIT_DEFS[u.defId].range * CELL)
      .sort((a, b) => b.col - a.col || a.row - b.row)[0] : undefined;
    unit.water = 0;
    unit.state = 'skill';
    unit.stateT = 0.6;
    this.effects.push({ kind: 'waterSurge', x, y, tx: x + reach, ty: y, t: 0, max: 0.69, r: 3, color: '#89eaff' });
    this.addShake(4);
    this.countFeat('fullTubs');
    this.emit({ type: 'reaction', key: 'splash' });
    for (const e of targets) {
      if (!e.isBoss) {
        if (e.state === 'charge') {
          this.interruptEnemy(e, 0.95);
          this.countFeat('interrupts');
        }
        e.x = Math.min(SPAWN_X - 18, e.x + 64);
        e.target = undefined;
        e.slowT = Math.max(1.35, e.slowT);
        e.slowMul = Math.min(0.72, e.slowMul);
      }
      this.damageEnemy(e, 42, true, .08, { from: x, timbre: 'water', heavy: true });
    }
    if (moved && moved.hp > 0 && catcher) {
      const row = catcher.row;
      this.interruptEnemy(moved, 0.55);
      moved.row = row;
      moved.target = undefined;
      moved.switchRow = undefined;
      moved.switchFrom = undefined;
      moved.switchAt = undefined;
      moved.washedUntil = this.time + 5;
      moved.frogDelivery = { to: catcher.id, until: this.time + 2.6 };
      this.countFeat('washMoves');
      this.effects.push({ kind: 'waterSurge', x: moved.x, y, tx: moved.x, ty: rowCY(row), t: 0, max: 0.5, r: 2, color: '#b8faff' });
    }
    this.emit({ type: 'select' });
  }

  canMerge(unit: Unit | null): boolean {
    if (!unit || unit.defId !== 'shieldDog') return false;
    return this.units.some(
      (v) => v.id !== unit.id && v.defId === 'shieldDog' && v.row === unit.row && Math.abs(v.col - unit.col) === 1,
    );
  }

  mergeRoute(unit: Unit | null, route: 'rock' | 'wind', keepSelf: boolean) {
    if (!this.canMerge(unit) || !unit) return;
    const partner = this.units.find(
      (v) => v.id !== unit.id && v.defId === 'shieldDog' && v.row === unit.row && Math.abs(v.col - unit.col) === 1,
    );
    if (!partner) return;
    const keepCol = keepSelf ? unit.col : partner.col;
    const mergedDefId = route === 'rock' ? 'rockShield' : 'windShield';
    const def = UNIT_DEFS[mergedDefId];
    const oldHpRatio = Math.max(unit.hp / unit.maxHp, partner.hp / partner.maxHp);
    this.units = this.units.filter((u) => u.id !== unit.id && u.id !== partner.id);
    const m: Unit = {
      id: this.uid++,
      defId: mergedDefId,
      row: unit.row,
      col: keepCol,
      hp: Math.round(def.hp * Math.max(0.65, oldHpRatio)),
      maxHp: def.hp,
      atkTimer: 0.3,
      skillTimer: 0,
      anim: 0,
      state: 'skill',
      stateT: 0.6,
      shield: false,
      tear: false,
      haste: 0,
      wetT: 0,
      attackCount: 0,
      supportTimer: 0,
      merged: route,
      flash: 0,
      bornT: this.time,
    };
    this.units.push(m);
    this.merges++;
    this.emit({ type: 'reaction', key: 'merge' });
    this.selectedUnitId = m.id;
    this.sfx.appear(mergedDefId);
    this.effects.push({ kind: 'ring', x: cellCX(keepCol), y: rowCY(m.row), t: 0, max: 0.8, color: '#ffe08a', r: 78 });
    this.effects.push({ kind: 'text', x: cellCX(keepCol), y: rowCY(m.row) - 76, t: 0, max: 1.4, text: route === 'rock' ? '岩盾进化！' : '疾风进化！', color: '#ffe08a' });
    this.toast(route === 'rock' ? '合成成功：岩盾路线，擅长堵路' : '合成成功：疾风路线，定期反扑', 'good');
    this.emit({ type: 'select' });
  }

  // ---------- 主循环 ----------

  update(dtRaw: number) {
    if (this.state !== 'playing' || this.ended) {
      if (this.ended && this.state === 'playing') {
        this.endTimer -= dtRaw;
        this.updateFx(dtRaw);
        if (this.endTimer <= 0) this.finish();
      }
      return;
    }
    const dt = Math.min(0.05, dtRaw) * this.speed;
    this.time += dt;
    this.shake = Math.max(0, this.shake - dt * 22);

    // 热度自动补充
    this.heatTick += dt;
    while (this.heatTick >= 10) {
      this.heatTick -= 10;
      this.addHeat(25, BOARD_X - 60, BOARD_Y + 10);
    }

    // 卡牌冷却
    for (const k of Object.keys(this.cardCds)) {
      this.cardCds[k] = Math.max(0, this.cardCds[k] - dt);
    }

    this.updateWaves();
    if (this.level?.arena === 'rhythm') this.updateRhythm(dt);
    if (this.level?.arena === 'pipe') this.updatePipe(dt);
    if (this.level?.arena === 'ensemble') this.updateEnsemble(dt);
    this.updateToolboxBlockTime(dt);
    this.updateUnits(dt);
    const entranceWasSafe = this.entranceThreatRow === undefined;
    this.updateEnemies(dt);
    if (this.breach) {
      this.checkEnd();
      return;
    }
    if (entranceWasSafe && this.entranceThreatRow !== undefined) this.emit({ type: 'reaction', key: 'danger' });
    this.updateBalls(dt);
    this.updatePickups(dt);
    this.updatePeels(dt);
    this.updateMarkers(dt);
    this.updateFx(dt);
    this.checkEnd();
  }

  private addEndlessFixtures() {
    const fixtures = new Set(['backboard', 'waterpipe', 'springboard', 'toolbox']);
    for (const [key, terrain] of Object.entries(ENDLESS_LEVEL.terrain)) {
      if (!fixtures.has(terrain)) continue;
      const [row, col] = key.split(',').map(Number);
      const cell = this.cells[row][col];
      if (cell.terrain !== 'grass' || this.units.some((unit) => unit.row === row && unit.col === col)) continue;
      // 续玩旧版棋盘时补充空格上的固定设施。
      cell.terrain = terrain;
      if (terrain === 'toolbox') cell.crateHp = TOOLBOX_MAX_HP * .5;
    }
  }

  private setEndlessArena(arena?: LevelDef['arena']) {
    if (!this.level) return;
    this.level.arena = arena === 'pipe' && !this.cells[2].some((cell) => cell.terrain === 'waterpipe') ? undefined : arena;
    this.nextRhythmBeat = this.time + RHYTHM_INTERVAL;
    this.nextPipePulse = this.time + PIPE_INTERVAL;
    this.nextMusicBeat = this.time + ENSEMBLE_INTERVAL;
  }

  private startWave() {
    const wave = this.nextWave;
    if (!wave) return;
    if (this.isEndless) this.setEndlessArena(this.endlessNext?.arena);
    this.endlessNext = null;
    this.waveIdx++;
    this.itemDropsThisWave = 0;
    if (wave.demoItem !== undefined && wave.demoRow !== undefined) {
      this.pickups.push({ id: this.uid++, row: wave.demoRow, x: cellCX(7), value: 0, life: 40,
        t: 0, kind: 'item', item: wave.demoItem });
      this.itemDropsThisWave++;
    }
    if (this.waveIdx > 0) this.moveAvailable = true;
    this.sfx.wave();
    this.emit({ type: 'banner', text: `${wave.name} 来袭！`, kind: 'warn' });
    if (wave.tip) this.tips.push({ at: this.time + 1.6, text: wave.tip, kind: 'info' });
    for (const s of this.expand(wave.spawns)) {
      this.spawnQueue.push({ defId: s.enemy, row: s.row, at: this.time + (s.delay ?? 0) + 0.01, entryCol: s.entryCol });
    }
    this.spawnQueue.sort((a, b) => a.at - b.at);
    this.allWavesStarted = !this.isEndless && !this.nextWave;
    if (this.allWavesStarted) {
      this.finalWaveAt = this.time;
      this.emit({ type: 'crowd', key: 'final' });
    }
    if (wave.boss) this.spawnBoss(wave.boss, wave.bossHp);
  }

  private updateWaves() {
    if (this.nextWave && this.time >= this.nextWave.at) this.startWave();
    while (this.spawnQueue.length && this.spawnQueue[0].at <= this.time) {
      const s = this.spawnQueue.shift()!;
      this.spawnEnemy(s.defId, s.row, s.entryCol);
    }
    if (this.tips.length) {
      const due = this.tips.filter((t) => t.at <= this.time);
      if (due.length) {
        this.tips = this.tips.filter((t) => t.at > this.time);
        for (const t of due) this.emit({ type: 'banner', text: t.text, kind: t.kind });
      }
    }
  }

  private expand(spawns: WaveSpawn[]): WaveSpawn[] {
    const out: WaveSpawn[] = [];
    for (const s of spawns) {
      for (let i = 0; i < s.count; i++) {
        out.push({ ...s, delay: (s.delay ?? 0) + i * s.gap });
      }
    }
    out.sort((a, b) => (a.delay ?? 0) - (b.delay ?? 0));
    return out;
  }

  private spawnEnemy(defId: string, row: number, entryCol?: number) {
    const base = ENEMY_DEFS[defId];
    if (!base) return;
    const depth = this.isEndless ? Math.max(0, this.waveIdx - 3) : 0;
    const pressure = Math.min(1, depth / 18);
    const def = depth ? {
      ...base,
      hp: Math.round(base.hp * (1 + depth * .08 + pressure * .14)),
      dmg: Math.round(base.dmg * (1 + Math.min(1.65, depth * .034))),
      speed: base.speed * (1 + Math.min(base.flying ? .28 : .57, depth * .021)),
    } : base;
    const e: Enemy = {
      id: this.uid++,
      defId,
      def,
      row: Math.max(0, Math.min(ROWS - 1, row)),
      x: entryCol === undefined ? SPAWN_X : cellCX(entryCol),
      hp: def.hp,
      maxHp: def.hp,
      atkTimer: 0.6,
      anim: Math.random() * 3,
      state: 'walk',
      stateT: 0,
      slowT: 0,
      slowMul: 1,
      chargeT: 0,
      chargeRows: [],
      stolen: 0,
      rewound: false,
      missNext: false,
      altitude: def.flying ? 1 : 0,
      springCooldown: 0,
      beat: 0,
      beatT: 0,
      blockT: 0,
      flash: 0,
      spawnT: 0,
      flying: !!def.flying,
      isBoss: false,
      phase: 1,
      chargeTimer: defId === 'hissCat' ? 2.5 : 3.5,
      weakT: 0,
      markerT: 0,
      attackTimer2: 8,
      addT: 16,
    };
    this.enemies.push(e);
    this.sfx.appear(defId);
    if (defId === 'stinkyPenguin' || defId === 'niulai') {
      this.effects.push({ kind: 'arrivalLight', x: e.x, y: rowCY(row) + 30, t: 0, max: .54,
        r: 48, color: defId === 'stinkyPenguin' ? '#dcb5ff' : '#ffc778' });
      this.effects.push({ kind: 'text', x: Math.min(e.x, BOARD_X + COLS * CELL - 55),
        y: Math.max(66, rowCY(row) - 65), t: 0, max: 1.05,
        text: defId === 'stinkyPenguin' ? '咕咕嘎嘎！' : '妈妈——！', color: defId === 'stinkyPenguin' ? '#e0b9ff' : '#ffe08a' });
    }
    if (defId === 'meowl') e.altitude = 1;
  }

  private spawnBoss(id: NonNullable<LevelDef['boss']>, hpScale = 1) {
    const base = ENEMY_DEFS[id];
    const hp = this.isEndless ? Math.round(base.hp * (0.66 + Math.max(0, this.waveIdx - 4) * 0.065)) : Math.round(base.hp * hpScale);
    const def = { ...base, hp };
    const b: Enemy = {
      id: this.uid++,
      defId: id,
      def,
      row: 2,
      x: BOARD_X + 8.4 * CELL,
      hp: def.hp,
      maxHp: def.hp,
      atkTimer: 1,
      anim: 0,
      state: 'walk',
      stateT: 0,
      slowT: 0,
      slowMul: 1,
      chargeT: 0,
      chargeRows: [],
      stolen: 0,
      rewound: false,
      missNext: false,
      altitude: 0,
      beat: 0,
      beatT: 0,
      blockT: 0,
      flash: 0,
      spawnT: 0,
      flying: false,
      isBoss: true,
      phase: 1,
      chargeTimer: 0,
      weakT: 0,
      markerT: 0,
      attackTimer2: id === 'bossCat' ? 7 : 9,
      addT: 22,
    };
    this.enemies.push(b);
    this.boss = b;
    this.bossSeen = true;
    this.bossArrivedAt = this.time;
    this.sfx.appear(id);
    this.effects.push({ kind: 'arrivalLight', x: b.x, y: rowCY(b.row) + 36, t: 0, max: .86,
      r: 110, color: id === 'bossCat' ? '#ffae9d' : '#ffd588' });
    this.emit({ type: 'crowd', key: 'boss', boss: id });
    this.emit({ type: 'banner', text: `${def.name}堵住了档案馆的裂缝……`, kind: 'warn' });
  }

  // ---------- 单位 ----------

  private updateUnits(dt: number) {
    for (const u of this.units) {
      const def = UNIT_DEFS[u.defId];
      u.anim += dt;
      u.flash = Math.max(0, u.flash - dt * 4);
      u.skillTimer = Math.max(0, u.skillTimer - dt);
      u.wetT = Math.max(0, u.wetT - dt);
      u.haste = Math.max(0, u.haste - dt);
      if (u.stateT > 0 && u.state !== 'channel') {
        u.stateT -= dt;
        if (u.stateT <= 0 && (u.state === 'skill' || u.state === 'attack')) u.state = 'idle';
      }
      if (u.state === 'stunned') {
        u.frogShot = undefined;
        if (u.stateT <= 0) u.state = 'idle';
        continue;
      }
      if (u.state === 'channel') {
        u.stateT -= dt;
        if (u.stateT <= 0) {
          const boxCell = u.channelBox ? this.cells[u.channelBox.row]?.[u.channelBox.col] : undefined;
            if (u.channelBox && boxCell?.terrain === 'toolbox' && boxCell.crateHp < TOOLBOX_MAX_HP
              && Math.abs(u.channelBox.row - u.row) + Math.abs(u.channelBox.col - u.col) <= 3) {
            boxCell.crateHp = Math.min(TOOLBOX_MAX_HP, boxCell.crateHp + 160);
            if (this.level?.arena === 'toolbox' && !this.firstRepairNoted) {
              this.firstRepairNoted = true;
              this.toast('抢修成功！工具箱还能再挡一阵。', 'good');
            }
            this.effects.push({ kind: 'toolboxRepair', x: cellCX(u.channelBox!.col), y: rowCY(u.channelBox!.row), t: 0, max: 0.52 });
            this.effects.push({ kind: 'text', x: cellCX(u.channelBox!.col), y: rowCY(u.channelBox!.row) - 54, t: 0, max: 1, text: '工具箱修好了！', color: '#a7edac' });
          }
          const target = this.units.find((x) => x.id === u.channelTarget);
          if (!u.channelBox && target && target.hp > 0 && Math.abs(target.row - u.row) + Math.abs(target.col - u.col) <= 2) {
            const heal = Math.min(140, target.maxHp - target.hp);
            target.hp += heal;
            this.effects.push({ kind: 'stitches', x: cellCX(u.col), y: rowCY(u.row), tx: cellCX(target.col), ty: rowCY(target.row), t: 0, max: 0.64 });
            this.effects.push({ kind: 'heal', x: cellCX(target.col), y: rowCY(target.row) - 40, t: 0, max: 0.9 });
            this.effects.push({ kind: 'text', x: cellCX(target.col) + 16, y: rowCY(target.row) - 64, t: 0, max: 0.9, text: `+${Math.round(heal)}`, color: '#9cf5b1' });
          }
          u.state = 'idle';
          u.channelTarget = undefined;
          u.channelBox = undefined;
        }
        continue;
      }

      // 特殊被动
      if (u.defId === 'bibiRab') {
        u.atkTimer -= dt;
        if (u.atkTimer <= 0) {
          u.atkTimer = 6;
          this.bibiAssist(u);
        }
        continue;
      }
      if (u.defId === 'capybara') {
        if (u.water === 3) this.castWater(u);
        continue;
      }
      if (u.frogShot) {
        const shot = u.frogShot;
        const target = this.enemies.find((e) => e.id === shot.target && this.frogInRange(u, e, shot.skill, shot.hissLock));
        if (!target) {
          u.frogShot = undefined;
          if (shot.skill) {
            u.state = 'idle';
            u.stateT = 0;
          }
        } else if (this.time >= shot.at) {
          u.frogShot = undefined;
          this.fireFrog(u, target, shot.skill);
        }
      }
      if (u.defId === 'tailorCat') {
        u.atkTimer -= dt;
        if (u.atkTimer <= 0) {
          u.atkTimer = 6;
          this.tailorStart(u);
        }
        continue;
      }

      // 疾风刀盾：每 4 秒反扑一格
      if (u.defId === 'windShield') {
        u.supportTimer -= dt;
        if (u.supportTimer <= 0) {
          u.supportTimer = 4;
          const cx = cellCX(u.col);
          const cy = rowCY(u.row);
          this.effects.push({ kind: 'windCut', x: cx + 14, y: cy + 5, tx: cx + CELL, ty: cy, t: 0, max: 0.42, color: '#8ff0e2' });
          this.effects.push({ kind: 'text', x: cx + 40, y: cy - 66, t: 0, max: 0.9, text: '疾风反扑', color: '#8ff0e2' });
          for (const e of this.enemies) {
            if (!e.isBoss && this.targetable(e) && e.row === u.row && e.x > cx - 20 && e.x < cx + CELL + 70) this.damageEnemy(e, 44, true, .08, { from: cx, timbre: 'metal', heavy: true });
          }
          if (this.boss && Math.abs(this.boss.row - u.row) <= 1 && Math.abs(this.boss.x - (cx + CELL)) < 130) {
            this.damageEnemy(this.boss, 44, true, .08, { from: cx, timbre: 'metal', heavy: true });
          }
        }
      }

      const rate = u.haste > 0 ? 1.9 : 1;
      const wet = u.wetT > 0 ? 0.7 : 1;
      u.atkTimer -= dt * rate * wet;

      // 香蕉猫：给挨打的友军挂泪滴标记
      if (u.defId === 'bananaCat') {
        u.supportTimer -= dt;
        if (u.supportTimer <= 0) {
          u.supportTimer = 4;
          const ally = this.units
            .filter((v) => v.id !== u.id && v.row === u.row && v.hp < v.maxHp && Math.abs(v.col - u.col) <= 3 && !v.tear)
            .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
          if (ally) {
            ally.tear = true;
            this.effects.push({ kind: 'bananaDrop', x: cellCX(u.col), y: rowCY(u.row) - 10, tx: cellCX(ally.col), ty: rowCY(ally.row) - 40, t: 0, max: 0.38 });
            this.effects.push({ kind: 'tear', x: cellCX(ally.col), y: rowCY(ally.row) - 52, t: 0, max: 0.8 });
            this.effects.push({ kind: 'text', x: cellCX(u.col), y: rowCY(u.row) - 64, t: 0, max: 0.9, text: '委屈巴巴', color: '#bfe7ff' });
          }
        }
      }

      if (u.atkTimer <= 0 && !u.frogShot && (!isFrog(u.defId) || u.state !== 'skill')) {
        const target = this.findUnitTarget(u);
        if (target) {
          this.unitAttack(u, target);
        } else {
          u.atkTimer = 0;
        }
      }
    }
    this.units = this.units.filter((u) => u.hp > 0);
    if (this.selectedUnitId && !this.units.some((u) => u.id === this.selectedUnitId)) {
      this.selectedUnitId = null;
      this.emit({ type: 'select' });
    }
  }

  private bibiAssist(u: Unit) {
    const cx = cellCX(u.col);
    const damaged = this.units
      .filter((v) => v.row === u.row && v.hp < v.maxHp && (v.defId === 'shieldDog' || v.defId === 'rockShield' || v.defId === 'windShield'))
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (damaged) {
      const healed = Math.min(80, damaged.maxHp - damaged.hp);
      damaged.hp += healed;
      this.effects.push({ kind: 'bibiTrail', x: cx, y: rowCY(u.row) + 12, tx: cellCX(damaged.col), ty: rowCY(damaged.row) + 12, t: 0, max: 0.55, color: '#ffbcad' });
      this.effects.push({ kind: 'heal', x: cellCX(damaged.col), y: rowCY(damaged.row) - 36, t: 0, max: 0.9 });
      this.effects.push({ kind: 'text', x: cx, y: rowCY(u.row) - 60, t: 0, max: 0.9, text: `修修补补 +${Math.round(healed)}`, color: '#9cf5b1' });
    }
    const drop = this.pickups.find((p) => p.kind !== 'item' && p.row === u.row);
    if (drop) {
      this.effects.push({ kind: 'bibiTrail', x: drop.x, y: rowCY(drop.row), tx: cx, ty: rowCY(u.row) + 12, t: 0, max: 0.55, color: '#ffe38d' });
      this.collectPickup(drop);
      this.effects.push({ kind: 'text', x: cx, y: rowCY(u.row) - 60, t: 0, max: 0.9, text: '捡到热度', color: '#ffe58a' });
      return;
    }
    if (!damaged) {
      this.addHeat(6, cx, rowCY(u.row) - 50);
      this.effects.push({ kind: 'bibiTrail', x: cx, y: rowCY(u.row) + 10, tx: cx + 18, ty: rowCY(u.row) - 48, t: 0, max: 0.55, color: '#ffe38d' });
    }
  }

  private tailorStart(u: Unit) {
    const nearbyBox = this.cells
      .flatMap((row, r) => row.map((cell, c) => ({ cell, row: r, col: c })))
      .filter(({ cell, row, col }) => cell.terrain === 'toolbox' && cell.crateHp < TOOLBOX_MAX_HP
        && Math.abs(row - u.row) + Math.abs(col - u.col) <= 3)
      .sort((a, b) => a.cell.crateHp / TOOLBOX_MAX_HP - b.cell.crateHp / TOOLBOX_MAX_HP)[0];
    if (nearbyBox) {
      u.state = 'channel';
      u.stateT = TAILOR_CHANNEL_TIME;
      u.channelBox = { row: nearbyBox.row, col: nearbyBox.col };
      this.effects.push({ kind: 'text', x: cellCX(u.col), y: rowCY(u.row) - 62, t: 0, max: 1.1, text: '修工具箱…', color: '#d6e4f0' });
      return;
    }
    const cx = cellCX(u.col);
    const candidate = this.units
      .filter((v) => v.id !== u.id && v.hp < v.maxHp && Math.abs(v.row - u.row) + Math.abs(v.col - u.col) <= 2)
      .map((v) => ({ v, d: Math.abs(v.row - u.row) + Math.abs(v.col - u.col), cx: cellCX(v.col) }))
      .sort((a, b) => a.v.hp / a.v.maxHp - b.v.hp / b.v.maxHp)[0];
    if (!candidate) return;
    void cx;
    u.state = 'channel';
    u.stateT = TAILOR_CHANNEL_TIME;
    u.channelTarget = candidate.v.id;
    u.channelBox = undefined;
    this.effects.push({ kind: 'text', x: cellCX(u.col), y: rowCY(u.row) - 62, t: 0, max: 1.1, text: '缝缝补补…', color: '#d6e4f0' });
  }

  private findUnitTarget(u: Unit): Enemy | null {
    const def = UNIT_DEFS[u.defId];
    if (def.attackType === 'none') return null;
    if (isFrog(u.defId)) return this.frogTarget(u);
    const cx = cellCX(u.col);
    let best: Enemy | null = null;
    let bestD = Infinity;
    for (const e of this.enemies) {
      if (!this.inAttackRange(u, e)) continue;
      const d = e.x - cx;
      const priority = d - (u.defId === 'manbo' && this.airborne(e) ? CELL * 5 : 0);
      if (priority < bestD) {
        bestD = priority;
        best = e;
      }
    }
    return best;
  }

  frogTarget(u: Unit, skill = false) {
    const candidates = this.enemies.filter((e) => this.frogInRange(u, e, skill));
    if (skill) {
      const charging = candidates.filter((e) => this.frogInterrupts(u, e)).sort((a, b) => Number(b.isBoss) - Number(a.isBoss) || a.x - b.x);
      if (charging[0]) return charging[0];
    } else {
      const rift = u.frogRift;
      const marked = rift && rift.until >= this.time ? candidates.find((e) => e.id === rift.target) : undefined;
      if (marked) return marked;
      const delivery = candidates.find((e) => e.frogDelivery?.to === u.id && e.frogDelivery.until >= this.time);
      if (delivery) return delivery;
    }
    return candidates.reduce<Enemy | null>((nearest, e) => !nearest || e.x < nearest.x ? e : nearest, null);
  }

  private frogInRange(u: Unit, e: Enemy, skill = false, hissLock = false) {
    const distance = e.x - cellCX(u.col);
    const hiss = skill && e.isBoss && (hissLock || this.frogInterrupts(u, e));
    return this.targetable(e, u.defId) && (e.row === u.row || hiss)
      && distance >= 0 && distance <= UNIT_DEFS[u.defId].range * CELL;
  }

  private frogInterrupts(u: Unit, e: Enemy) {
    return e.isBoss ? e.defId === 'bossCat' && !e.move && e.chargeT > 0 && e.chargeRows.includes(u.row)
      : e.state === 'charge';
  }

  private inAttackRange(u: Unit, e: Enemy) {
    if (!this.targetable(e, u.defId)) return false;
    if (e.row !== u.row && !(e.isBoss && Math.abs(e.row - u.row) <= 1)) return false;
    const def = UNIT_DEFS[u.defId];
    const distance = e.x - cellCX(u.col);
    const reach = def.range * CELL + (e.isBoss ? 70 : 24);
    if (u.defId === 'fatDudu') return e.row === u.row && distance >= 0 && distance <= reach;
    return distance >= -46 && distance <= (def.attackType === 'melee' ? Math.min(118, reach) : reach);
  }

  private airborne(e: Enemy) {
    return e.def.flying && e.altitude >= 0.35;
  }

  private targetable(e: Enemy, attacker?: string) {
    return e.hp > 0 && (!this.airborne(e) || (attacker !== undefined && (isFrog(attacker) || attacker === 'manbo')));
  }

  private unitAttack(u: Unit, target: Enemy) {
    const def = UNIT_DEFS[u.defId];
    u.atkTimer = def.interval;
    u.attackCount++;
    u.haste = 0;
    u.state = 'attack';
    u.stateT = 0.34;
    const cx = cellCX(u.col);
    const cy = rowCY(u.row);

    if (isFrog(u.defId)) {
      u.stateT = 0.52;
      u.frogShot = { target: target.id, at: this.time + 0.13, skill: false };
      return;
    }

    if (u.defId === 'dragon') {
      const sweep = u.attackCount % 3 === 0;
      if (sweep) {
        u.state = 'skill';
        u.stateT = 0.6;
        this.effects.push({ kind: 'text', x: cx, y: cy - 72, t: 0, max: 0.82, text: '优雅谢幕', color: '#ffe9af' });
      }
      const impactX = target.x;
      const victims = sweep ? this.enemies.filter((e) => this.inAttackRange(u, e) && Math.abs(e.x - impactX) <= 65) : [target];
      this.effects.push({ kind: sweep ? 'elegantSweep' : 'elegantTap', x: impactX, y: cy + 14, tx: cx, t: 0,
        max: sweep ? 0.62 : 0.32, color: sweep ? '#ffe9af' : '#c3f0ff' });
      for (const e of victims) {
        const spring = sweep && !e.isBoss && !this.airborne(e) && this.level?.arena === 'spring'
          ? this.cells[e.row].findIndex((cell, col) => cell.terrain === 'springboard' && Math.abs(cellCX(col) - e.x) <= CELL * 1.4)
          : -1;
        if (spring >= 0) {
          e.row = e.row < 2 ? e.row + 1 : e.row - 1;
          e.x = Math.min(SPAWN_X - 18, e.x + 42);
          e.state = 'stun';
          e.stateT = 0.6;
          e.springCooldown = 6;
          this.challengeStats.springBounces++;
          this.effects.push({ kind: 'springBounce', x: e.x, y: rowCY(e.row) + 24, t: 0, max: 0.68, color: '#9bf2cb' });
        }
        if (e.switchAt !== undefined && this.time - e.switchAt <= 3 && !e.switchHit) {
          e.switchHit = true;
          this.challengeStats.switchHits++;
          this.effects.push({ kind: 'text', x: e.x, y: cy - 52, t: 0, max: 0.8, text: '接拍！', color: '#96ffe4' });
        }
        this.damageEnemy(e, sweep ? 46 : def.dmg, true, sweep ? .12 : .07, { from: cx, timbre: 'metal', heavy: sweep });
        if (e !== target) this.effects.push({ kind: 'elegantTap', x: e.x, y: rowCY(e.row) + 16, t: 0, max: 0.3, color: '#c3f0ff' });
      }
      return;
    }

    // 鸡哥：弹跳篮球
    if (u.defId === 'rooster') {
      this.effects.push({ kind: 'courtBounce', x: cx + 18, y: cy + 26, t: 0, max: 0.28 });
      this.fireBall(u, target);
      return;
    }

    // 肥嘟嘟：回弹笑泡，第三击「胆子真肥」
    if (u.defId === 'fatDudu') {
      const sweep = u.attackCount % 3 === 0;
      const reach = sweep ? 92 : 54;
      const victims = this.enemies.filter((e) => this.targetable(e, u.defId) && e.row === u.row
        && e.x >= cx && Math.abs(e.x - target.x) <= reach);
      const flight = Math.max(.14, Math.min(.26, (target.x - cx) / 2000));
      this.effects.push({ kind: 'duduArc', x: cx + 18, y: cy - 14, tx: target.x,
        ty: rowCY(target.row) - 14 - 56 * target.altitude, t: 0, max: flight + (sweep ? .31 : .25),
        r: flight, color: sweep ? '#ffedaa' : '#ffc955' });
      if (sweep) {
        u.state = 'skill';
        u.stateT = 0.55;
        this.effects.push({ kind: 'text', x: cx, y: cy - 72, t: 0, max: 0.9, text: '胆子真肥！', color: '#ffe08a' });
      }
      for (const e of victims) {
        const hit = sweep ? Math.round(def.dmg * 1.5) : def.dmg;
        this.damageEnemy(e, hit, true, flight, { from: cx, timbre: 'metal', heavy: sweep });
        if (e.hp > 0 && !e.isBoss && (e.invincibleUntil ?? 0) <= this.time) {
          e.x = Math.min(SPAWN_X - 18, e.x + (sweep ? 38 : 14));
          if (sweep) {
            e.state = 'stun';
            e.stateT = Math.max(e.stateT, 0.4);
          }
        }
      }
      return;
    }

    // 曼波：第三拍加速相邻远程
    if (u.defId === 'manbo' && u.attackCount % 3 === 0) {
      const nearby = this.units.filter(
        (v) => v.id !== u.id && UNIT_DEFS[v.defId].attackType === 'ranged' && Math.abs(v.row - u.row) <= 1 && Math.abs(v.col - u.col) <= 1,
      );
      for (const v of nearby) {
        v.haste = Math.max(v.haste, 1);
        this.cueFrog(u, v);
      }
      if (nearby.length) {
        this.effects.push({ kind: 'beatRing', x: cx, y: cy + 19, t: 0, max: 0.48 });
        this.effects.push({ kind: 'note', x: cx, y: cy - 70, t: 0, max: 1 });
      }
    }

    const air = this.airborne(target);
    const timbre = u.defId === 'manbo' ? 'beat' : u.defId === 'bananaCat' ? 'water' : 'metal';
    const tx = target.x;
    const ty = rowCY(target.row) - 14 - 56 * target.altitude;
    const travel = def.attackType === 'ranged' ? Math.max(.11, Math.min(.25, (tx - cx) / 1700)) : .08;
    this.damageEnemy(target, air ? Math.round(def.dmg * AIR_DAMAGE) : def.dmg, true,
      travel, { from: cx, timbre, heavy: u.defId === 'rockShield' });
    if (def.attackType === 'ranged') {
      const kind = u.defId === 'manbo' ? 'beatShot' : 'bananaDrop';
      this.effects.push({ kind, x: cx + 18, y: cy - 12, tx, ty, t: 0, max: travel + .15, r: travel,
        color: air ? '#bcefff' : def.accent });
    } else {
      const kind = u.defId === 'rockShield' ? 'rockBash' : 'bladeHit';
      this.effects.push({ kind, x: (cx + tx) / 2, y: cy + 7, t: 0, max: 0.32, color: def.accent });
    }
  }

  private fireFrog(u: Unit, target: Enemy, skill: boolean) {
    const def = UNIT_DEFS[u.defId];
    const divine = u.defId === 'divineFrog';
    const demon = u.defId === 'demonFrog';
    const x = cellCX(u.col) + 14;
    const y = rowCY(u.row) - 31;
    const tx = Math.max(x, target.x);
    const ty = rowCY(target.row) - 12 - target.altitude ** 2 * (3 - 2 * target.altitude) * 72;
    const delay = Math.min(0.16, (tx - x) / 4800);
    const delivered = !skill && target.frogDelivery?.to === u.id && target.frogDelivery.until >= this.time;
    let damage = skill ? divine ? 155 : demon ? 180 : 70 : def.dmg;
    let gold = false;
    if (skill) {
      u.skillTimer = def.skill!.cd;
      u.stateT = 0.34;
      gold = this.frogInterrupts(u, target);
      if (gold) {
        if (target.isBoss) {
          target.chargeT = 0;
          target.attackTimer2 = target.phase === 2 ? 4.5 : 5;
          this.staggerEffect(target, delay);
          this.challengeStats.hissInterrupts++;
          this.emit({ type: 'reaction', key: 'weak' });
          this.emit({ type: 'banner', text: '哈气打断！圆头耄耋露出 4 秒破绽', kind: 'good' });
        } else this.interruptEnemy(target, divine ? 2.4 : 1.8);
        this.countFeat('interrupts');
      }
      if (divine) this.blessFrogNeighbors(u);
      else if (demon) u.frogRift = { target: target.id, hits: 0, until: this.time + 7 };
      else {
        const active = target.laughMark;
        if (!active || active.until < this.time || active.left <= 0 || gold || !active.golden) {
          target.laughMark = { owner: u.id, left: 3, hits: 0, until: this.time + 7, golden: gold, guarded: false };
        }
      }
    } else {
      const rift = u.frogRift;
      if (rift && rift.until >= this.time && rift.target === target.id) {
        damage += DEMON_RIFT_DAMAGE[rift.hits];
        rift.hits++;
        this.effects.push({ kind: 'riftCrack', x: tx, y: ty, t: 0, delay, max: 0.49, r: rift.hits, color: def.accent });
        if (rift.hits >= 3) {
          u.frogRift = undefined;
          this.addShake(5);
        }
      }
      const mark = target.laughMark;
      if (mark && mark.owner === u.id && mark.left > 0 && mark.until >= this.time) {
        mark.left--;
        mark.hits++;
        damage += 10;
        gold = mark.golden;
        if (mark.hits === 3) this.countFeat('frogFullMarks');
        this.effects.push({ kind: 'frogImpact', x: tx, y: ty - 24, t: 0, delay, max: 0.36, color: gold ? '#ffe5a3' : '#baffca' });
      }
      if (delivered) {
        target.frogDelivery = undefined;
      }
    }
    this.damageEnemy(target, this.airborne(target) && !skill ? Math.round(damage * FROG_AIR_DAMAGE) : damage, true, delay,
      { from: x, timbre: divine ? 'holy' : demon ? 'rift' : 'soft', heavy: skill });
    if (skill && gold && target.isBoss && target.hp > 0) target.weakT = 4;
    const color = gold ? '#ffe5a3' : delivered ? '#b2f8ff' : def.accent;
    const effect = divine ? skill ? 'divineJudgment' : 'divineFeather'
      : demon ? skill ? 'demonSeal' : 'demonBlade' : skill ? 'frogFinale' : delivered ? 'frogCatch' : 'frogLaugh';
    this.effects.push({ kind: effect, x, y, tx, ty, t: 0, r: Math.max(0.11, delay),
      max: skill ? 0.88 : 0.42, color });
    this.effects.push({ kind: 'frogImpact', x: tx, y: ty, t: 0, delay, max: skill ? 0.59 : 0.35, color });
  }

  private blessFrogNeighbors(frog: Unit) {
    for (const row of [frog.row - 1, frog.row + 1]) {
      const guard = this.units.filter((u) => u.row === row && u.hp > 0).sort((a, b) => b.col - a.col)[0];
      if (!guard) continue;
      guard.blessingUntil = this.time + 8;
      this.effects.push({ kind: 'frogAscend', x: cellCX(frog.col), y: rowCY(frog.row),
        tx: cellCX(guard.col), ty: rowCY(row) - 17, t: 0, max: 0.62, color: '#ffe4a0' });
      this.effects.push({ kind: 'shield', x: cellCX(guard.col), y: rowCY(row) - 25, t: 0, max: 0.8, color: '#ffe4a0' });
    }
  }

  private cueFrog(manbo: Unit, frog: Unit) {
    const shot = frog.frogShot;
    if (!isFrog(frog.defId) || !shot?.skill || shot.hurried || shot.at <= this.time + 0.06) return;
    shot.hurried = true;
    shot.at = Math.max(this.time + 0.06, shot.at - 0.14);
    this.effects.push({ kind: 'frogBeat', x: cellCX(manbo.col), y: rowCY(manbo.row) + 28,
      tx: cellCX(frog.col), ty: rowCY(frog.row) + 28, t: 0, max: 0.45, color: '#e4c4ff' });
  }

  private fireBall(u: Unit, target: Enemy) {
    const cx = cellCX(u.col);
    const cy = rowCY(u.row);
    const others = this.enemies
      .filter((e) => e.id !== target.id && this.targetable(e) && e.row === target.row && e.x > cx - 40 && e.x < cx + UNIT_DEFS.rooster.range * CELL + 40)
      .sort((a, b) => a.x - b.x);
    const candidates = [target, ...others];
    const points: Ball['points'] = [];
    let mult = 1;
    let used = 0;
    for (const e of candidates) {
      if (used >= 3) break;
      points.push({ x: e.x, y: rowCY(e.row) - 10, dmg: Math.round(UNIT_DEFS.rooster.dmg * mult), enemyId: e.id });
      mult *= 0.68;
      used++;
    }
    const banked = this.addBankShot(u, target, points);
    // 借己方进化刀盾弹向相邻行一次
    const evolved = this.units.find(
      (v) => (v.defId === 'rockShield' || v.defId === 'windShield') && Math.abs(v.row - u.row) <= 1 && Math.abs(cellCX(v.col) - (points[points.length - 1]?.x ?? cx)) < 220,
    );
    if (!banked && evolved && points.length < 4) {
      const nr = evolved.row + (evolved.row === u.row ? (evolved.col < u.col ? -1 : 1) : 0);
      const altRow = Math.max(0, Math.min(ROWS - 1, nr === evolved.row ? evolved.row - 1 : nr));
      if (altRow !== u.row) {
        const extra = this.enemies
          .filter((e) => this.targetable(e) && e.row === altRow && e.x > cx - 40 && e.x < cx + UNIT_DEFS.rooster.range * CELL && !points.some((p) => p.enemyId === e.id))
          .sort((a, b) => b.x - a.x)[0];
        if (extra) {
          points.push({ x: extra.x, y: rowCY(altRow) - 10, dmg: Math.round(UNIT_DEFS.rooster.dmg * 0.5), enemyId: extra.id });
          this.effects.push({ kind: 'text', x: cellCX(evolved.col), y: rowCY(evolved.row) - 60, t: 0, max: 0.9, text: '借盾弹射！', color: '#9fe8ff' });
        }
      }
    }
    if (points.length === 1) {
      const p = points[0];
      this.damageEnemy(target, p.dmg, true, .22, { from: cx, timbre: 'ball' });
      this.effects.push({ kind: 'basketShot', x: cx + 20, y: cy - 14, tx: p.x, ty: p.y, t: 0, max: 0.31 });
      return;
    }
    this.balls.push({ id: this.uid++, row: u.row, x: cx + 16, y: cy - 22, points, idx: 0, t: 0, seg: 0 });
  }

  private addBankShot(u: Unit, target: Enemy, points: Ball['points']) {
    if (this.level?.arena !== 'court') return false;
    const last = points[points.length - 1];
    const col = this.cells[target.row].findIndex((cell, index) => cell.terrain === 'backboard'
      && Math.abs(cellCX(index) - last.x) <= 150);
    if (col < 0) return false;
    const x = cellCX(col);
    const extra = this.enemies
      .filter((e) => this.targetable(e) && Math.abs(e.row - target.row) === 1
        && e.x >= cellCX(u.col) - 40 && Math.abs(e.x - x) <= 215)
      .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    if (!extra) return false;
    points.push({ x, y: rowCY(target.row) + 25, dmg: 0 });
    points.push({ x: extra.x, y: rowCY(extra.row) - 10, dmg: Math.round(UNIT_DEFS.rooster.dmg * 0.8), enemyId: extra.id, bankHit: true });
    return true;
  }

  private updateBalls(dt: number) {
    for (const b of this.balls) {
      const p = b.points[b.idx];
      if (!p) continue;
      b.t += dt * 3.2;
      if (b.t >= 1) {
        b.t = 0;
        if (p.enemyId === undefined) {
          this.effects.push({ kind: 'text', x: p.x, y: p.y - 56, t: 0, max: 0.8, text: '借板！', color: '#ffd38e' });
        } else if (this.damageEnemyById(p.enemyId, p.dmg, { from: b.points[b.idx - 1]?.x ?? b.x, timbre: 'ball', heavy: p.bankHit }) && p.bankHit) {
          this.challengeStats.bankHits++;
        }
        this.effects.push({ kind: 'courtBounce', x: p.x, y: p.y + 13, t: 0, max: 0.27 });
        b.idx++;
        if (b.idx >= b.points.length) b.seg = 99;
      }
    }
    this.balls = this.balls.filter((b) => b.seg !== 99);
  }

  // ---------- 敌人 ----------

  private updateRhythm(dt: number) {
    if (this.time >= this.nextRhythmBeat) {
      for (const e of this.enemies) {
        if (e.switchRow === undefined || e.hp <= 0) continue;
        e.switchFrom = e.row;
        e.row = e.switchRow;
        e.switchRow = undefined;
        e.switchAt = this.time;
        e.switchHit = false;
        if (e.state === 'attack' || e.state === 'charge') {
          e.state = 'walk';
          e.chargeT = 0;
          e.target = undefined;
          e.chargeTimer = Math.max(e.chargeTimer, 1.2);
        }
        this.effects.push({ kind: 'beatRing', x: e.x, y: rowCY(e.row) + 26, t: 0, max: 0.48 });
      }
      this.nextRhythmBeat += RHYTHM_INTERVAL;
      this.sfx.toneBeat();
    }
    const warningAt = this.nextRhythmBeat - RHYTHM_WARNING;
    if (this.time < warningAt || this.time - dt >= warningAt) return;
    const beat = Math.round(this.nextRhythmBeat / RHYTHM_INTERVAL);
    for (const e of this.enemies) {
      if (e.switchRow !== undefined || e.spawnT < 0.6 || e.hp <= 0 || e.isBoss || e.flying
        || e.x > BOARD_X + COLS * CELL - 16 || e.x < BOARD_X + CELL) continue;
      const direction = e.row === 0 ? 1 : e.row === ROWS - 1 ? -1 : (beat + e.id) % 2 === 0 ? 1 : -1;
      e.switchRow = e.row + direction;
    }
  }

  get pipeOccupied() {
    return this.enemies.some((e) => !e.isBoss && !e.flying && e.hp > 0 && e.row === 2
      && this.cells[2][Math.floor((e.x - BOARD_X) / CELL)]?.terrain === 'waterpipe');
  }

  get pipeReady() {
    return this.nextPipePulse - this.time <= PIPE_INTERVAL - 5 && this.pipeOccupied;
  }

  private tapPipe() {
    if (!this.pipeOccupied) {
      this.toast('等地面敌人踩到蓝色水管再放水。', 'info');
      return;
    }
    if (!this.pipeReady) {
      this.toast('水压还没恢复，等一会儿再开。', 'info');
      return;
    }
    this.nextPipePulse = this.time;
    this.updatePipe(0);
  }

  private updatePipe(dt: number) {
    if (this.time >= this.nextPipePulse) {
      const pipeCells = this.cells[2]
        .map((cell, col) => ({ cell, col }))
        .filter(({ cell }) => cell.terrain === 'waterpipe');
      const left = BOARD_X + Math.min(...pipeCells.map((cell) => cell.col)) * CELL;
      const right = BOARD_X + (Math.max(...pipeCells.map((cell) => cell.col)) + 1) * CELL;
      let redirected = 0;
      for (const enemy of this.enemies) {
        if (enemy.isBoss || enemy.flying || enemy.row !== 2 || enemy.x < left || enemy.x > right) continue;
        const hasFrogBelow = this.units.some((unit) => unit.defId === 'milkfrog' && unit.row === 3);
        const hasFrogAbove = this.units.some((unit) => unit.defId === 'milkfrog' && unit.row === 1);
        const nextRow = hasFrogBelow ? 3 : hasFrogAbove ? 1 : enemy.id % 2 === 0 ? 1 : 3;
        redirected++;
        enemy.row = nextRow;
        enemy.state = 'stun';
        enemy.stateT = 0.42;
        enemy.target = undefined;
        if (this.units.some((unit) => unit.defId === 'milkfrog' && unit.row === nextRow)) {
          this.challengeStats.pipeHits++;
        }
        this.effects.push({ kind: 'pipeSplash', x: enemy.x, y: rowCY(nextRow), t: 0, max: 0.58, color: '#95e8ff' });
      }
      for (const unit of this.units) {
        if (unit.row >= 1 && unit.row <= 3 && unit.col >= 2 && unit.col <= 6) unit.wetT = 2;
      }
      this.effects.push({ kind: 'pipeSplash', x: left, y: rowCY(2), tx: right, ty: rowCY(2), t: 0, max: 0.72, color: '#91e6ff' });
      this.effects.push({ kind: 'text', x: (left + right) / 2, y: rowCY(2) - 47, t: 0, max: 1, text: '哗啦——！', color: '#b5f0ff' });
      this.sfx.toneBeat();
      if (redirected > 0) this.toast(`水流把 ${redirected} 只敌人推向邻行！`, 'good');
      this.nextPipePulse += PIPE_INTERVAL;
    }
  }

  private updateEnsemble(dt: number) {
    if (this.time < this.nextMusicBeat) return;
    const boosted = new Set<number>();
    for (const manbo of this.units.filter((unit) => unit.defId === 'manbo')) {
      const nearby = this.units.filter((unit) => unit.id !== manbo.id
        && Math.abs(unit.row - manbo.row) <= 1 && Math.abs(unit.col - manbo.col) <= 1);
      for (const unit of nearby) {
        unit.haste = Math.max(unit.haste, 2.2);
        this.cueFrog(manbo, unit);
        boosted.add(unit.id);
      }
      this.effects.push({ kind: 'beatRing', x: cellCX(manbo.col), y: rowCY(manbo.row) + 20, t: 0, max: 0.72, color: '#a5e8ff' });
    }
    if (boosted.size >= 3) {
      this.challengeStats.musicBursts++;
      for (const unit of this.units) unit.haste = Math.max(unit.haste, 2.8);
      this.effects.push({ kind: 'ensembleBurst', x: BOARD_X + COLS * CELL / 2, y: BOARD_Y + ROWS * CELL / 2, t: 0, max: 0.82, color: '#b9f4ff' });
      this.effects.push({ kind: 'text', x: BOARD_X + COLS * CELL / 2, y: BOARD_Y + 20, t: 0, max: 1, text: '全队快攻！', color: '#b9f4ff' });
    } else if (boosted.size > 0) {
      this.effects.push({ kind: 'text', x: BOARD_X + COLS * CELL / 2, y: BOARD_Y + 20, t: 0, max: 0.8, text: '曼波强拍！', color: '#b9f4ff' });
    }
    this.sfx.toneBeat();
    this.nextMusicBeat += ENSEMBLE_INTERVAL;
  }

  private updateToolboxBlockTime(dt: number) {
    if (this.level?.arena !== 'toolbox') return;
    for (const enemy of this.enemies) {
      const col = Math.floor((enemy.x - BOARD_X) / CELL);
      if (this.cells[enemy.row]?.[col]?.terrain === 'toolbox') this.challengeStats.toolboxBlocks += dt;
    }
  }

  private bounceOnSpringboard(enemy: Enemy) {
    if ((enemy.springCooldown ?? 0) > 0) return;
    const col = Math.floor((enemy.x - BOARD_X) / CELL);
    if (col < 0 || col >= COLS || this.cells[enemy.row][col].terrain !== 'springboard') return;
    enemy.springCooldown = 6;
    enemy.x = Math.min(SPAWN_X - 18, enemy.x + SPRING_KNOCKBACK);
    enemy.state = 'stun';
    enemy.stateT = 0.62;
    enemy.target = undefined;
    this.challengeStats.springBounces++;
    this.effects.push({ kind: 'springBounce', x: enemy.x, y: rowCY(enemy.row) + 22, t: 0, max: 0.68, color: '#9bf2cb' });
    this.effects.push({ kind: 'text', x: enemy.x, y: rowCY(enemy.row) - 52, t: 0, max: 0.9, text: '弹回去！', color: '#a9ffdc' });
  }

  private updateEnemies(dt: number) {
    for (const e of this.enemies) {
      if (this.breach) break;
      if (e.hp <= 0) continue;
      e.springCooldown = Math.max(0, (e.springCooldown ?? 0) - dt);
      e.anim += dt;
      e.flash = Math.max(0, e.flash - dt * 4);
      e.spawnT += dt;
      if (e.isBoss) {
        this.updateBoss(e, dt);
        continue;
      }
      e.weakT = Math.max(0, e.weakT - dt);
      if (e.slowT > 0) {
        e.slowT -= dt;
        if (e.slowT <= 0) e.slowMul = 1;
      }
      if (e.state === 'stun') {
        e.stateT -= dt;
        if (e.stateT <= 0) e.state = 'walk';
        continue;
      }
      if (e.defId === 'meowl') {
        this.updateMeowl(e, dt);
        continue;
      }

      // 道具：为春秋肠保留 3 秒前的位置与血量快照
      const hist = e.history ?? (e.history = []);
      const lastSnap = hist[hist.length - 1];
      if (!lastSnap || this.time - lastSnap.t >= 0.2) {
        hist.push({ t: this.time, x: e.x, hp: e.hp, row: e.row });
        if (hist.length > 20) hist.shift();
      }

      // 牛来：残血喊「妈妈」并加速冲锋
      if (e.defId === 'niulai' && !e.niulaiCharged && e.hp <= e.maxHp * 0.5) {
        e.niulaiCharged = true;
        e.boostedUntil = this.time + 3;
        this.effects.push({ kind: 'text', x: e.x, y: Math.max(60, rowCY(e.row) - 78), t: 0, max: 1, text: '冲锋！', color: '#ffe08a' });
        this.effects.push({ kind: 'ring', x: e.x, y: rowCY(e.row) + 8, t: 0, max: 0.6, color: '#ffd45e', r: 66 });
      }

      if (e.defId === 'stinkyPenguin' && !e.penguinCalled && e.x <= cellCX(6)) {
        e.penguinCalled = true;
        e.boostedUntil = this.time + 2;
        this.effects.push({ kind: 'text', x: e.x, y: Math.max(60, rowCY(e.row) - 65), t: 0, max: 0.9, text: '加速！', color: '#e0b9ff' });
        this.effects.push({ kind: 'penguinEcho', x: e.x, y: rowCY(e.row) + 5, t: 0, max: 0.68, color: '#e0b9ff' });
      }

      // 地形
      const col = Math.floor((e.x - BOARD_X) / CELL);
      let mul = 1;
      if (col >= 0 && col < COLS) {
        const cell = this.cells[e.row][col];
        if (cell.terrain === 'water') mul = 0.65;
        else if (cell.terrain === 'frost') mul = 0.7;
        if (cell.terrain === 'wire') this.damageEnemy(e, 18 * dt, false);
        if ((cell.terrain === 'crate' || cell.terrain === 'toolbox') && cell.crateHp > 0) {
          e.state = 'attack';
          e.atkTimer -= dt;
          if (e.atkTimer <= 0) {
            e.atkTimer = e.def.interval;
            const isToolbox = cell.terrain === 'toolbox';
            cell.crateHp -= e.def.dmg;
            const toolboxBroken = isToolbox && cell.crateHp <= 0;
            if (isToolbox && cell.crateHp > 0) {
              const nextCol = Math.max(0, col - 1);
              const nextCell = this.cells[e.row][nextCol];
              this.effects.push({ kind: 'toolboxRoll', x: cellCX(col), y: rowCY(e.row), tx: cellCX(nextCol), ty: rowCY(e.row), t: 0, max: 0.42 });
              if (nextCol !== col && nextCell.terrain === 'grass'
                && !this.units.some((unit) => unit.row === e.row && unit.col === nextCol)) {
                nextCell.terrain = 'toolbox';
                nextCell.crateHp = cell.crateHp;
                cell.terrain = 'grass';
                cell.crateHp = 0;
                e.x = cellCX(nextCol) + 45;
              }
              e.state = 'stun';
              e.stateT = 0.52;
              e.atkTimer = 0.45;
              this.effects.push({ kind: 'springBounce', x: e.x, y: rowCY(e.row) + 20, t: 0, max: 0.44, color: '#ffd58a' });
            } else {
              this.effects.push({ kind: 'slash', x: e.x - 24, y: rowCY(e.row), t: 0, max: 0.18, color: '#e8c28a' });
            }
            if (isToolbox ? toolboxBroken : cell.crateHp <= 0) {
              cell.terrain = 'grass';
              cell.crateHp = 0;
              this.addHeat(20, cellCX(col), rowCY(e.row) - 40);
              this.toast(isToolbox ? '工具箱坏了，热度 +20' : '障碍被破坏，热度 +20', 'good');
              this.effects.push({ kind: 'ring', x: cellCX(col), y: rowCY(e.row), t: 0, max: 0.5, color: '#e8c28a', r: 60 });
            }
          }
          continue;
        }
      }
      if (e.slowT > 0) mul *= e.slowMul;
      if (e.hp <= 0) continue;

      // 哈气猫蓄力
      if (e.defId === 'hissCat') {
        if (e.state === 'charge') {
          e.stateT -= dt;
          e.chargeT = Math.max(0, e.stateT);
          if (e.stateT <= 0) {
            e.state = 'walk';
            e.chargeTimer = 6;
            e.chargeT = 0;
            this.hissRelease(e);
          }
          continue;
        }
        e.chargeTimer = Math.max(0, e.chargeTimer - dt);
        if (e.chargeTimer <= 0) {
          const guard = this.guardInFront(e, 2.3);
          if (guard) {
            e.state = 'charge';
            e.stateT = 2;
            e.chargeT = 2;
            this.effects.push({ kind: 'text', x: e.x, y: rowCY(e.row) - 78, t: 0, max: 1.6, text: '蓄力…', color: '#ffb3a0' });
            continue;
          }
          e.chargeTimer = 1.2;
        }
      }

      // 镜像刀盾：格挡 → 扑击
      if (e.defId === 'mirrorDog') {
        this.updateMirror(e, dt, mul);
        continue;
      }

      if (e.move === 'roll' || e.move === 'peel') {
        e.stateT -= dt;
        e.chargeT = Math.max(0, e.stateT);
        if (e.stateT <= 0) this.releaseEnemyMove(e);
        continue;
      }
      if (e.defId === 'sticker' && this.levelId !== 1) {
        e.chargeTimer -= dt;
        const victim = e.chargeTimer <= 0 ? this.guardInFront(e, 1.25) : undefined;
        if (victim) {
          this.prepareEnemyMove(e, 'roll', 0.85, victim.col);
          continue;
        }
      }

      // 抢拍曼波
      if (e.defId === 'manboBug') {
        e.beatT += dt;
        if (e.beatT >= 1.4) {
          e.beatT = 0;
          e.beat++;
          if (e.beat % 3 === 0 && !this.guardBlocking(e)) {
            e.x -= 64;
            this.effects.push({ kind: 'text', x: e.x, y: rowCY(e.row) - 66, t: 0, max: 0.7, text: '快步！', color: '#e3b3ff' });
          }
        }
      }

      // 故障香蕉猫：留香蕉皮
      if (e.defId === 'bananaBug') {
        e.beatT += dt;
        if (e.beatT >= 6) {
          e.beatT = 0;
          const landing = Math.min(COLS - 1, Math.floor((e.x - 90 - BOARD_X) / CELL));
          if (landing >= 0) {
            const dir = e.row === 0 ? 1 : e.row === ROWS - 1 ? -1 : e.id % 2 ? -1 : 1;
            this.prepareEnemyMove(e, 'peel', 0.9, landing);
            e.chargeRows = [e.row + dir];
            continue;
          }
        }
      }

      const guard = this.guardBlocking(e);
      if (guard) {
        e.state = 'attack';
        if (!e.target || e.target !== guard.id) {
          e.target = guard.id;
          e.atkTimer = Math.min(e.atkTimer, 0.45);
        }
        e.atkTimer -= dt;
        if (e.atkTimer <= 0) {
          e.atkTimer = e.def.interval;
          this.enemyHitGuard(e, guard);
        }
        continue;
      }
      e.target = undefined;
      e.state = 'walk';
      const boost = (e.boostedUntil ?? 0) > this.time ? (e.defId === 'niulai' ? 1.7 : 1.3) : 1;
      e.x -= e.def.speed * mul * boost * dt;
      if (e.defId === 'niulai' && boost > 1 && Math.floor(this.time * 10) !== Math.floor((this.time - dt) * 10)) {
        this.effects.push({ kind: 'cowDust', x: e.x + 20, y: rowCY(e.row) + 35, t: 0, max: 0.42, color: '#ffc778' });
      }
      if (this.level?.arena === 'spring') this.bounceOnSpringboard(e);
      if (e.x < BOARD_X - 16) {
        this.leak(e);
      }
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0 && e.x > -100);
  }

  private prepareEnemyMove(e: Enemy, move: 'roll' | 'peel' | 'counter', windup: number, col: number) {
    e.move = move;
    e.state = 'charge';
    e.stateT = e.chargeT = windup;
    e.moveCells = [{ row: e.row, col }];
  }

  private releaseEnemyMove(e: Enemy) {
    const cell = e.moveCells?.[0];
    if (cell && e.move === 'peel') {
      const x = cellCX(cell.col);
      this.peels.push({ id: this.uid++, row: e.row, x, dir: e.chargeRows[0] - e.row, t: 0, used: false });
      this.effects.push({ kind: 'bananaDrop', x: e.x, y: rowCY(e.row) - 10, tx: x, ty: rowCY(e.row) + 25, t: 0, max: 0.35 });
    } else if (cell) {
      const guard = this.units.find((u) => u.row === cell.row && u.col === cell.col);
      if (guard) this.hitGuardSpecial(guard, 30, e);
      this.effects.push({ kind: 'dragonCrash', x: cellCX(cell.col), y: rowCY(cell.row), t: 0, max: 0.38, color: '#f3a4ff' });
    }
    e.move = undefined;
    e.moveCells = undefined;
    e.state = 'walk';
    e.chargeTimer = 9;
    e.atkTimer = e.def.interval;
    e.cueUntil = this.time + 0.32;
  }

  private updateMirror(e: Enemy, dt: number, mul: number) {
    if (e.state !== 'charge') e.blockT = Math.max(0, e.blockT - dt);
    const guard = this.guardBlocking(e);
    if (!guard) {
      e.state = 'walk';
      e.move = undefined;
      e.moveCells = undefined;
      e.chargeT = 0;
      e.x -= e.def.speed * mul * dt;
      if (e.x < BOARD_X - 16) this.leak(e);
      return;
    }
    e.target = guard.id;
    if (e.blockT <= 0 && e.state !== 'charge') {
      e.state = 'charge';
      e.stateT = 1.1;
      e.blockT = 1.1;
      e.shieldHits = 0;
      this.effects.push({ kind: 'text', x: e.x, y: rowCY(e.row) - 76, t: 0, max: 0.65, text: '举盾', color: '#9fe8ff' });
      return;
    }
    if (e.state === 'charge') {
      const wasBlocking = !e.move && e.stateT > MIRROR_OPEN_TIME;
      e.stateT -= dt;
      e.blockT -= dt;
      if (e.move === 'counter') e.chargeT = Math.max(0, e.stateT);
      if (wasBlocking && e.stateT <= MIRROR_OPEN_TIME) {
        this.effects.push({ kind: 'text', x: e.x, y: rowCY(e.row) - 76, t: 0, max: 0.65, text: '破绽！', color: '#ffd080' });
      }
      if (e.stateT <= 0) {
        e.state = 'walk';
        e.blockT = 6;
        e.weakT = e.move === 'counter' ? 0.9 : 0;
        const cell = e.moveCells?.[0];
        const victim = cell ? this.units.find((u) => u.row === cell.row && u.col === cell.col) : guard;
        e.move = undefined;
        e.moveCells = undefined;
        e.chargeT = 0;
        e.cueUntil = this.time + 0.3;
        if (victim) this.hitGuardSpecial(victim, cell ? 48 : 40, e);
        this.effects.push({ kind: 'bladeHit', x: e.x - 30, y: rowCY(e.row), t: 0, max: 0.28, color: '#ffa48f', r: -1 });
      }
      return;
    }
    e.atkTimer -= dt;
    if (e.atkTimer <= 0) {
      e.atkTimer = e.def.interval;
      this.enemyHitGuard(e, guard);
    }
  }

  private guardBlocking(e: Enemy): Unit | undefined {
    const cands = this.units.filter((u) => u.row === e.row);
    let best: Unit | undefined;
    for (const u of cands) {
      const cx = cellCX(u.col);
      if (e.x > cx - 26 && e.x < cx + 74) {
        if (!best || cx > cellCX(best.col)) best = u;
      }
    }
    return best;
  }

  private guardInFront(e: Enemy, cells: number): Unit | undefined {
    let best: Unit | undefined;
    for (const u of this.units) {
      if (u.row !== e.row) continue;
      const cx = cellCX(u.col);
      if (cx < e.x && e.x - cx < cells * CELL) {
        if (!best || cx > cellCX(best.col)) best = u;
      }
    }
    return best;
  }

  private enemyHitGuard(e: Enemy, u: Unit) {
    let dmg = e.def.dmg;
    if (e.missNext) {
      e.missNext = false;
      dmg = 0;
      this.effects.push({ kind: 'text', x: cellCX(u.col), y: rowCY(u.row) - 72, t: 0, max: 0.9, text: '落空！', color: '#bfe7ff' });
    }
    if (u.tear && dmg > 0) {
      u.tear = false;
      e.missNext = true;
      this.effects.push({ kind: 'tear', x: cellCX(u.col), y: rowCY(u.row) - 46, t: 0, max: 0.7 });
    }
    if (u.defId === 'rockShield') dmg *= 0.75 * this.frogGuard(e, u, dmg);
    if (dmg > 0) {
      this.hurtGuard(u, dmg);
      const kind = e.defId === 'stinkyPenguin' ? 'penguinEcho' : e.defId === 'niulai' ? 'cowDust' : 'slash';
      this.effects.push({ kind, x: cellCX(u.col) + 30, y: rowCY(u.row) + 8, t: 0, max: 0.3,
        color: e.defId === 'stinkyPenguin' ? '#e0b9ff' : e.defId === 'niulai' ? '#ffc778' : '#ff9b8a' });
    }
    if (u.state === 'channel' && dmg > 0) {
      u.state = 'idle';
      u.channelTarget = undefined;
      this.effects.push({ kind: 'text', x: cellCX(u.col), y: rowCY(u.row) - 70, t: 0, max: 1, text: '读条被打断', color: '#ff9b8a' });
    }
    this.checkUnitDeath(u);
  }

  private frogGuard(enemy: Enemy, unit: Unit, damage: number) {
    const mark = enemy.laughMark;
    if (damage <= 0 || !mark || mark.guarded || mark.left <= 0 || mark.until < this.time) return 1;
    mark.left--;
    mark.guarded = true;
    this.effects.push({ kind: 'frogGuard', x: cellCX(unit.col) + 18, y: rowCY(unit.row) - 8,
      tx: enemy.x, ty: rowCY(enemy.row) - 25, t: 0, max: 0.5, color: '#ffe6a9' });
    return 0.55;
  }

  private hurtGuard(u: Unit, damage: number) {
    if (damage > 0 && (u.blessingUntil ?? -1) >= this.time) {
      const blocked = Math.min(140, damage);
      u.blessingUntil = undefined;
      damage -= blocked;
      this.effects.push({ kind: 'divineWard', x: cellCX(u.col), y: rowCY(u.row) - 23, t: 0, max: 0.68, color: '#ffe4a0' });
      this.effects.push({ kind: 'text', x: cellCX(u.col), y: rowCY(u.row) - 74, t: 0, max: 0.9,
        color: '#ffe4a0', text: `神盾 · ${Math.round(blocked)}` });
    }
    u.hp -= damage;
    if (damage > 0) {
      u.flash = 1;
      this.contactEffect(cellCX(u.col), rowCY(u.row) - 10, damage, 0,
        { from: cellCX(u.col) + CELL, timbre: 'enemy', heavy: damage >= 48 });
    }
    if (u.defId !== 'capybara' || damage <= 0 || u.hp <= 0
      || this.time - (u.lastWaterHit ?? -Infinity) < 1 || (u.water ?? 0) >= 3) return;
    u.lastWaterHit = this.time;
    u.water = (u.water ?? 0) + 1;
    this.effects.push({ kind: 'capyRipple', x: cellCX(u.col), y: rowCY(u.row) + 22, t: 0, max: 0.52 });
  }

  private hitGuardSpecial(u: Unit, baseDamage: number, source?: Enemy) {
    const defense = u.defId === 'rockShield' ? 0.75 * (source ? this.frogGuard(source, u, baseDamage) : 1) : 1;
    const damage = baseDamage * defense;
    this.hurtGuard(u, damage);
    this.effects.push({ kind: 'text', x: cellCX(u.col), y: rowCY(u.row) - 65, t: 0, max: 0.85, text: `-${Math.round(damage)}`, color: '#ff9b8a' });
    if (u.state === 'channel') {
      u.state = 'idle';
      u.channelBox = undefined;
      u.channelTarget = undefined;
    }
    this.checkUnitDeath(u);
  }

  private checkUnitDeath(u: Unit) {
    if (u.hp > 0) return;
    this.effects.push({ kind: 'poof', x: cellCX(u.col), y: rowCY(u.row), t: 0, max: 0.6, color: '#ffe1c9' });
    this.sfx.error();
    if (this.selectedUnitId === u.id) {
      this.selectedUnitId = null;
      this.moving = false;
    }
  }

  private hissRelease(e: Enemy) {
    e.cueUntil = this.time + 0.36;
    const guard = this.guardInFront(e, 2.3);
    if (!guard) return;
    this.effects.push({ kind: 'ring', x: guard ? cellCX(guard.col) : e.x, y: rowCY(e.row), t: 0, max: 0.5, color: '#ffd0b8', r: 70 });
    this.effects.push({ kind: 'text', x: e.x, y: rowCY(e.row) - 80, t: 0, max: 1, text: '哈——气！', color: '#ffb3a0' });
    if (guard.shield) {
      guard.shield = false;
      this.effects.push({ kind: 'shield', x: cellCX(guard.col), y: rowCY(guard.row) - 44, t: 0, max: 0.9 });
      this.effects.push({ kind: 'text', x: cellCX(guard.col), y: rowCY(guard.row) - 76, t: 0, max: 1, text: '情绪稳定！', color: '#cfe8d8' });
      return;
    }
    guard.state = 'stunned';
    guard.stateT = 1.3;
    guard.atkTimer = Math.max(guard.atkTimer, 0.6);
    this.effects.push({ kind: 'text', x: cellCX(guard.col), y: rowCY(guard.row) - 72, t: 0, max: 1.1, text: '暂停一拍', color: '#ffd0b8' });
  }

  private interruptEnemy(e: Enemy, stun: number) {
    e.move = undefined;
    e.moveCells = undefined;
    e.state = 'stun';
    e.stateT = stun;
    e.chargeT = 0;
    e.chargeTimer = 6;
    e.flash = 1;
    this.staggerEffect(e);
    if (e.defId === 'manboBug') e.beat = 0;
    this.effects.push({ kind: 'text', x: e.x, y: rowCY(e.row) - 74, t: 0, max: 1.1, text: '被打断！', color: '#ffe08a' });
  }

  private staggerEffect(e: Enemy, delay = 0) {
    this.effects.push({ kind: 'staggerBreak', x: e.x, y: rowCY(e.row) - 25 - e.altitude * 56,
      t: 0, delay, max: .48, r: e.isBoss ? 72 : 42, color: '#ffe3a6' });
  }

  private updateMeowl(e: Enemy, dt: number) {
    if (e.state === 'dive') {
      e.altitude = Math.max(0, e.altitude - dt / 0.55);
      if (e.altitude <= 0) {
        // 落地：叼走热度
        const amt = Math.min(20, Math.floor(this.heat));
        if (amt > 0) {
          this.spend(amt);
          e.stolen += amt;
          this.effects.push({ kind: 'text', x: e.x, y: rowCY(e.row) - 70, t: 0, max: 1.2, text: `-${amt} 热度`, color: '#ff9b8a' });
          this.toast(`Meowl 俯冲叼走了 ${amt} 热度！打退它能拿回来`, 'warn');
        }
        e.state = 'ground';
        e.stateT = MEOWL_GROUND_TIME;
        this.effects.push({ kind: 'owlLanding', x: e.x, y: rowCY(e.row) + 28, t: 0, max: 0.48, color: '#d8c9ff' });
      }
      return;
    }
    if (e.state === 'ground') {
      e.stateT -= dt;
      if (e.stateT <= 0) {
        e.state = 'climb';
        e.stateT = MEOWL_LOW_FLIGHT_TIME + MEOWL_CLIMB_TIME;
      }
      return;
    }
    if (e.state === 'climb') {
      e.stateT -= dt;
      const climb = Math.max(0, Math.min(1, 1 - e.stateT / MEOWL_CLIMB_TIME));
      const flight = Math.min(1, 1 - e.stateT / (MEOWL_LOW_FLIGHT_TIME + MEOWL_CLIMB_TIME));
      if (e.landingX !== undefined) e.x = e.landingX - MEOWL_ESCAPE_STEP * flight;
      if (e.x < BOARD_X - 16) {
        this.leak(e);
        return;
      }
      e.altitude = 0.18 + 0.82 * climb;
      if (e.stateT <= 0) {
        e.state = 'walk';
        e.altitude = 1;
        e.chargeTimer = 5.2;
        e.row = e.nextFlightRow ?? e.row;
        e.nextFlightRow = undefined;
        e.landingX = undefined;
      }
      return;
    }
    const speed = e.def.speed * 0.75;
    e.chargeTimer = Math.max(0, e.chargeTimer - dt);
    e.x -= speed * dt;
    if (e.x < BOARD_X - 16) {
      this.leak(e);
      return;
    }
    if (e.landingX === undefined && e.chargeTimer <= MEOWL_WARNING_TIME) {
      const landingX = e.x - e.chargeTimer * speed;
      if (landingX < BOARD_X - 16) return;
      e.landingX = landingX;
      const direction = e.row === 0 ? 1 : e.row === ROWS - 1 ? -1 : e.id % 2 === 0 ? 1 : -1;
      e.nextFlightRow = e.row + direction;
    }
    if (e.chargeTimer <= 0) {
      e.x = e.landingX ?? e.x;
      e.state = 'dive';
    }
  }

  private updateBoss(b: Enemy, dt: number) {
    if (b.defId === 'bossCat') {
      this.updateBossCat(b, dt);
      return;
    }
    b.anim += dt;
    b.weakT = Math.max(0, b.weakT - dt);
    if (b.phase === 1 && b.hp <= b.maxHp * 0.5) {
      b.phase = 2;
      b.markerT = 0;
      b.attackTimer2 = 4;
      b.chargeT = 0;
      b.move = undefined;
      b.moveCells = undefined;
      this.toast('巨型奶蛙进入第二阶段！', 'warn');
      this.emit({ type: 'banner', text: '半血了！首领鼓着腮盯上了你的守卫……', kind: 'warn' });
      this.effects.push({ kind: 'bossPhase', x: b.x, y: rowCY(b.row) - 25, t: 0, max: .82, r: 105, color: '#ffd874' });
      this.addShake(9);
    }
    if (b.weakT > 0) {
      b.chargeT = 0;
      return;
    }
    b.attackTimer2 -= dt;
    if (b.chargeT > 0) {
      b.chargeT -= dt;
      if (b.chargeT <= 0) this.releaseBossAttack(b);
      return;
    }
    if (b.attackTimer2 <= 0) {
      b.attackTimer2 = b.phase === 2 ? 9.5 : 12;
      b.chargeT = 2.8;
      const rows = [...Array(ROWS).keys()]
        .map((r) => ({ r, n: this.units.filter((u) => u.row === r).length }))
        .sort((a, c) => c.n - a.n);
      b.chargeRows = [rows[0].r, rows[1]?.r ?? ((rows[0].r + 2) % ROWS)];
      if (rows[0].n === 0 && rows[1].n === 0) b.chargeRows = [1, 3];
      if (this.tryBossMove(b)) return;
      const label = b.chargeRows.map((r) => `第 ${r + 1} 行`).join(' 和 ');
      this.emit({ type: 'banner', text: `巨型奶蛙鼓腮：${label} 即将被笑声波及！`, kind: 'warn' });
      this.addShake(5);
      return;
    }
    // 半血阶段
    if (b.phase === 2 && b.markerT <= 0 && this.markers.length === 0) {
      this.spawnMarkers(b);
      b.markerT = 13;
    }
    b.addT -= dt;
    if (b.addT <= 0) {
      b.addT = 18;
      if (this.time > 30) this.spawnEnemy('sticker', Math.floor(Math.random() * ROWS));
    }
  }

  private updateBossCat(b: Enemy, dt: number) {
    const wasWeak = b.weakT > 0;
    b.weakT = Math.max(0, b.weakT - dt);
    if (b.phase === 1 && b.hp <= b.maxHp * 0.5) {
      b.phase = 2;
      this.toast('圆头耄耋进入第二阶段！哈气更频繁了', 'warn');
      this.effects.push({ kind: 'bossPhase', x: b.x, y: rowCY(b.row) - 36, t: 0, max: .7, r: 115, text: b.defId, color: '#ff9c91' });
      this.addShake(6);
    }
    if (wasWeak) return;
    if (b.chargeT > 0) {
      b.chargeT = Math.max(0, b.chargeT - dt);
      if (b.chargeT === 0) this.releaseBossAttack(b);
      return;
    }
    b.attackTimer2 -= dt;
    if (b.attackTimer2 > 0) return;
    b.attackTimer2 = b.phase === 2 ? 7.2 : b.def.interval;
    b.chargeT = HISS_CHARGE_TIME;
    const rows = Array.from({ length: ROWS }, (_, row) => ({
      row, guards: this.units.filter((u) => u.row === row).length,
    })).sort((a, c) => c.guards - a.guards);
    b.chargeRows = [rows[0].row, rows[1].row];
    if (this.tryBossMove(b)) return;
    const lanes = b.chargeRows.map((row) => row + 1).join('、');
    this.emit({ type: 'banner', text: `圆头耄耋准备哈气！第 ${lanes} 行的奶蛙可以打断`, kind: 'warn' });
  }

  private releaseBossAttack(b: Enemy) {
    if (b.move) {
      this.releaseBossMove(b);
      return;
    }
    const hiss = b.defId === 'bossCat';
    b.chargeT = 0;
    b.cueUntil = this.time + 0.65;
    this.addShake(10);
    for (const row of b.chargeRows) {
      this.effects.push({ kind: 'laughRow', x: BOARD_X, y: rowCY(row), t: 0, max: 0.8, r: COLS * CELL, color: hiss ? '#ff937b' : undefined });
      for (const u of this.units.filter((u) => u.row === row)) {
        const baseDamage = hiss ? b.def.dmg : 75;
        const damage = baseDamage * (u.defId === 'rockShield' ? 0.75 * this.frogGuard(b, u, baseDamage) : 1);
        this.hurtGuard(u, damage);
        if (u.shield) {
          u.shield = false;
          this.effects.push({ kind: 'shield', x: cellCX(u.col), y: rowCY(u.row) - 28, t: 0, max: 0.6 });
        } else {
          u.state = 'stunned';
          u.stateT = hiss ? 1.35 : 0.85;
          u.channelTarget = undefined;
        }
        this.effects.push({ kind: 'text', x: cellCX(u.col), y: rowCY(u.row) - 70, t: 0, max: 0.9, text: `-${Math.round(damage)}`, color: '#ff9b8a' });
        this.checkUnitDeath(u);
      }
    }
    this.toast(hiss ? '哈气扫过了两条预警行！' : '笑声攻击命中了两行守卫！', 'warn');
    if (!hiss) b.attackTimer2 = b.phase === 2 ? 7.8 : 10;
  }

  private tryBossMove(b: Enemy) {
    if (b.phase < 2 || !this.units.length) return false;
    b.specialCount = (b.specialCount ?? 0) + 1;
    if (b.specialCount % 2 === 0) return false;
    const cat = b.defId === 'bossCat';
    const alternate = b.specialCount % 4 === 3;
    b.move = cat ? alternate ? 'backSwipe' : 'pounce' : alternate ? 'bubbleRoll' : 'bubble';
    b.chargeT = alternate ? 2.7 : cat ? 2.25 : 2.5;
    const guards = this.units.filter((u) => u.hp > 0);
    if (b.move === 'pounce' || b.move === 'bubbleRoll') {
      const row = b.move === 'pounce' ? b.chargeRows[0] : guards.reduce((best, u) => u.col > best.col ? u : best).row;
      b.chargeRows = [row];
    } else {
      const density = (u: Unit) => guards.filter((v) => v.row === u.row && Math.abs(v.col - u.col) <= 1).length;
      const ordered = guards.sort((a, v) => b.move === 'backSwipe'
        ? a.col - v.col : density(v) - density(a) || v.col - a.col);
      b.moveCells = ordered.slice(0, 2).map(({ row, col }) => ({ row, col }));
      b.chargeRows = [];
    }
    const warning = b.move === 'backSwipe' ? '回身抓！把守卫移出标出的格子'
      : b.move === 'bubble' ? '鼓腮砸泡！留意圈出的格子'
        : `${cat ? '贴地猫扑' : '滚泡'}！第 ${b.chargeRows[0] + 1} 行只命中最前面的守卫`;
    this.emit({ type: 'banner', text: warning, kind: 'warn' });
    return true;
  }

  private releaseBossMove(b: Enemy) {
    const cat = b.defId === 'bossCat';
    const pounce = b.move === 'pounce';
    const sweep = b.move === 'backSwipe';
    b.chargeT = 0;
    b.cueUntil = this.time + 0.65;
    if (pounce || b.move === 'bubbleRoll') {
      const row = b.chargeRows[0];
      const victim = this.units.filter((u) => u.row === row && u.hp > 0).sort((a, v) => v.col - a.col)[0];
      const end = victim ? cellCX(victim.col) : BOARD_X + 60;
      if (victim) this.hitGuardSpecial(victim, pounce ? 90 : 78, b);
      this.effects.push({ kind: pounce ? 'catPounce' : 'waterSurge', x: BOARD_X + COLS * CELL, y: rowCY(row),
        tx: end, ty: rowCY(row), t: 0, max: 0.52, color: pounce ? '#ff967e' : '#aaffb8', r: 3 });
      this.effects.push({ kind: 'impactBurst', x: end, y: rowCY(row) + 16, t: 0, delay: 0.12, max: 0.42,
        color: pounce ? '#ffc6a0' : '#d3ffb9', r: 82 });
      b.weakT = pounce ? 1.5 : .95;
      this.emit({ type: 'reaction', key: 'weak' });
    } else {
      for (const { row, col } of b.moveCells ?? []) {
        const victim = this.units.find((u) => u.row === row && u.col === col);
        if (victim) {
          this.hitGuardSpecial(victim, sweep ? 52 : 55, b);
          if (!sweep) victim.wetT = Math.max(victim.wetT, 2);
        }
        this.effects.push({ kind: sweep ? 'bladeHit' : 'waterSurge', x: cellCX(col), y: rowCY(row) + 20,
          tx: cellCX(col) + 36, ty: rowCY(row) + 4, t: 0, max: 0.58, color: sweep ? '#ffae9d' : '#aaffb8', r: sweep ? -1 : 3 });
        this.effects.push({ kind: 'impactBurst', x: cellCX(col), y: rowCY(row) + 20, t: 0, max: 0.53, color: '#d3ffb9', r: 72 });
      }
    }
    b.attackTimer2 = cat ? 6.5 : 7.8;
    b.move = undefined;
    b.moveCells = undefined;
    this.addShake(cat ? 6 : 7);
  }

  private spawnMarkers(b: Enemy) {
    this.markers = [];
    const baseY = rowCY(2);
    const spots = [
      { x: b.x - 66, y: baseY - 26 },
      { x: b.x + 6, y: baseY - 96 },
      { x: b.x + 52, y: baseY + 38 },
    ];
    const designated = Math.floor(Math.random() * 3);
    spots.forEach((s, i) => {
      this.markers.push({ id: this.uid++, x: s.x, y: s.y, designated: i === designated, life: 8, t: 0 });
    });
    this.toast('三个拍打标记出现：8 秒内只拍金色的那个！', 'warn');
    this.emit({ type: 'banner', text: '首领露出三个拍打标记，只拍金色那个！', kind: 'warn' });
  }

  private updateMarkers(dt: number) {
    if (!this.markers.length) return;
    let timeout = false;
    for (const m of this.markers) {
      m.t += dt;
      m.life -= dt;
      if (m.life <= 0) timeout = true;
    }
    if (timeout) {
      const damage = 40;
      this.markers = [];
      this.toast('拍打标记消失了……首领狂暴大笑！', 'warn');
      this.emit({ type: 'banner', text: `首领狂暴大笑：全体守卫受到 ${damage} 伤害`, kind: 'warn' });
      this.addShake(12);
      for (const u of this.units) {
        this.hurtGuard(u, u.defId === 'rockShield' ? damage * 0.75 : damage);
        this.checkUnitDeath(u);
      }
      if (this.boss) this.boss.markerT = 13;
    }
  }

  private slapMarker(m: Marker) {
    if (!m.designated) {
      this.toast('拍错位置了，再仔细看看金色标记！', 'warn');
      this.sfx.error();
      m.life = Math.max(1, m.life - 1.5);
      return;
    }
    this.markers = [];
    if (this.boss) {
      this.boss.chargeT = 0;
      this.boss.move = undefined;
      this.boss.moveCells = undefined;
      this.boss.weakT = 6;
      this.boss.markerT = 14;
      this.boss.attackTimer2 = this.boss.phase === 2 ? 6.5 : 9;
      this.staggerEffect(this.boss);
      this.emit({ type: 'banner', text: '拍中了！巨型奶蛙露出破绽，6 秒内伤害翻倍！', kind: 'good' });
      this.countFeat('goldSlaps');
      this.emit({ type: 'reaction', key: 'weak' });
    }
    this.effects.push({ kind: 'ring', x: m.x, y: m.y, t: 0, max: 0.7, color: '#ffe08a', r: 100 });
    this.effects.push({ kind: 'text', x: m.x, y: m.y - 30, t: 0, max: 1.3, text: '破绽！', color: '#ffe08a' });
  }

  private leak(e: Enemy) {
    if (this.breach) return;
    this.breach = { row: e.row, enemy: e.def.name };
    e.hp = 0;
    this.effects.push({ kind: 'text', x: BOARD_X - 54, y: rowCY(e.row), t: 0, max: 1.2, text: '入口失守', color: '#ff7b6b' });
    this.addShake(8);
    this.sfx.error();
  }

  get entranceThreatRow() {
    const closest = this.enemies.reduce<Enemy | undefined>((nearest, e) =>
      e.hp > 0 && e.x <= BOARD_X + CELL * 1.55 && (!nearest || e.x < nearest.x) ? e : nearest, undefined);
    return closest?.row;
  }

  private updatePickups(dt: number) {
    for (const p of this.pickups) {
      p.t += dt;
      if (p.kind === 'item' && p.item) {
        const carrier = this.enemies.find((e) => e.hp > 0 && !e.isBoss && !e.flying && !e.usedBattleItem
          && e.row === p.row && Math.abs(e.x - p.x) < 32
          && (p.item !== 'sausage' || (e.history?.[0]?.t ?? Infinity) <= this.time - 3));
        if (carrier) {
          this.useItem(carrier, p.item);
          p.life = 0;
        } else {
          p.life -= dt;
        }
        continue;
      }
      p.life -= dt;
      if (p.life <= 0) this.collectPickup(p);
    }
    this.pickups = this.pickups.filter((p) => p.life > 0 && (p.value > 0 || p.kind === 'item'));
  }

  private useItem(e: Enemy, item: ItemId) {
    e.usedBattleItem = true;
    e.itemGlow = ITEM_INFO[item].fill;
    if (item === 'dogMilk') {
      e.invincibleUntil = this.time + 3;
      e.itemGlowUntil = this.time + 3;
      this.effects.push({ kind: 'arrivalLight', x: e.x, y: rowCY(e.row) + 32, t: 0, max: .7, color: ITEM_INFO[item].fill, r: 57 });
      this.effects.push({ kind: 'text', x: e.x, y: Math.max(60, rowCY(e.row) - 74), t: 0, max: 1.4, text: '野生狗奶 · 无敌 3 秒', color: '#b9f7c9' });
    } else if (item === 'sausage') {
      const hist = e.history ?? [];
      const targetT = this.time - 3;
      let snap: { t: number; x: number; hp: number; row: number } | undefined;
      for (const h of hist) if (h.t <= targetT) snap = h;
      const fromX = e.x;
      if (snap) {
        e.x = Math.min(SPAWN_X - 18, snap.x);
        e.hp = Math.max(1, Math.min(e.maxHp, snap.hp));
        e.row = snap.row;
      }
      e.itemGlowUntil = this.time + 1.4;
      this.effects.push({ kind: 'rewindTrail', x: e.x, y: rowCY(e.row) - 8, tx: fromX, t: 0, max: 0.7, color: '#b3c7ff' });
      this.effects.push({ kind: 'text', x: e.x, y: Math.max(60, rowCY(e.row) - 74), t: 0, max: 1.4, text: '春秋肠 · 回到 3 秒前', color: '#b3c7ff' });
    } else {
      const fromX = e.x;
      e.x = Math.max(BOARD_X - 10, e.x - 150);
      for (const x of [fromX, e.x]) {
        this.effects.push({ kind: 'ring', x, y: rowCY(e.row) + 6, t: 0, max: 0.42, color: ITEM_INFO[item].fill, r: 44 });
      }
      e.itemGlowUntil = this.time + 1.4;
      this.effects.push({ kind: 'itemWarp', x: fromX, y: rowCY(e.row) - 8, tx: e.x, t: 0, max: .51, color: '#ffd45e' });
      this.effects.push({ kind: 'text', x: e.x, y: Math.max(60, rowCY(e.row) - 74), t: 0, max: 1.4, text: '菊花饮料 · 向前位移', color: '#ffd45e' });
    }
    this.sfx.itemJingle(item);
  }

  private collectPickup(p: Pickup) {
    if (p.value <= 0) return;
    this.addHeat(p.value, p.x, rowCY(p.row) - 30);
    this.sfx.coin();
    p.value = 0;
    this.pickups = this.pickups.filter((x) => x.id !== p.id);
  }

  private updatePeels(dt: number) {
    for (const peel of this.peels) {
      peel.t += dt;
      if (peel.used) continue;
      for (const e of this.enemies) {
        if (e.isBoss || e.flying || e.defId === 'bananaBug') continue;
        if (e.row !== peel.row) continue;
        if (Math.abs(e.x - peel.x) < 34) {
          const nr = peel.row + peel.dir;
          peel.used = true;
          if (nr >= 0 && nr < ROWS) {
            e.row = nr;
            e.switchRow = undefined;
            e.switchFrom = undefined;
            e.switchAt = undefined;
            e.state = 'stun';
            e.stateT = 0.7;
            e.x -= 10;
            this.effects.push({ kind: 'text', x: e.x, y: rowCY(nr) - 60, t: 0, max: 1, text: '滑倒换行！', color: '#ffe08a' });
          }
          break;
        }
      }
    }
    this.peels = this.peels.filter((p) => p.t < 14 && !p.used);
  }

  // ---------- 伤害 / 死亡 ----------

  private contactEffect(x: number, y: number, damage: number, delay: number, impact: Impact, color = HIT_COLORS[impact.timbre]) {
    const heavy = impact.heavy === true;
    const contact: Effect = { kind: heavy ? 'heavyContact' : 'lightContact', x, y, tx: impact.from,
      t: 0, delay, max: heavy ? .46 : .25, r: Math.min(100, Math.max(20, damage)), color, text: impact.timbre };
    this.effects.push(contact);
    return contact;
  }

  private damageEnemy(e: Enemy, dmg: number, showText = true, delay = 0, impact?: Impact) {
    if (e.hp <= 0) return;
    if ((e.invincibleUntil ?? -1) > this.time) {
      if (showText) this.effects.push({ kind: 'text', x: e.x, y: rowCY(e.row) - 58, t: 0, delay, max: 0.45, text: '无敌', color: '#b9f7c9' });
      return;
    }
    let d = dmg;
    if (e.isBoss && e.weakT > 0) d *= 2;
    if (e.defId === 'mirrorDog') {
      if (e.state === 'charge') {
        const blocking = e.stateT > MIRROR_OPEN_TIME && !e.move;
        d *= blocking ? 0.7 : 1.65;
        if (blocking && showText) e.shieldHits = (e.shieldHits ?? 0) + 1;
        if (blocking && (e.shieldHits ?? 0) >= 2) {
          const guard = this.guardBlocking(e);
          if (guard) this.prepareEnemyMove(e, 'counter', 0.52, guard.col);
        }
      } else if (e.weakT > 0) d *= 1.35;
    }
    e.hp -= d;
    if (showText) {
      const weakHit = e.isBoss && e.weakT > 0;
      const hitColor = weakHit ? '#ffe08a' : e.defId === 'meowl' && e.altitude > 0.05 ? '#bcefff' : undefined;
      const pos = rowCY(e.row) - e.altitude * 56;
      const heavy = weakHit || impact?.heavy === true;
      const number: Effect = { kind: 'damageText', x: e.x, y: pos - 46, t: 0, delay, r: heavy ? 1 : 0,
        max: heavy ? .66 : .5, text: `${Math.round(d)}`, color: hitColor ?? '#fff7e5' };
      const contact = this.contactEffect(e.x, pos - 14, d, delay, { from: e.x - CELL, timbre: 'soft', ...impact, heavy }, hitColor);
      this.effects.push(number);
      if (e.hp > 0) this.hitTargets.set(contact, { enemy: e, number });
    }
    if (e.hp <= 0) {
      if (e.defId === 'rewindFrog' && !e.rewound) {
        e.rewound = true;
        const from = e.x;
        e.x += CELL;
        e.cueUntil = this.time + 0.32;
        e.hp = Math.round(e.maxHp * 0.35);
        e.state = 'stun';
        e.stateT = 0.8;
        this.effects.push({ kind: 'rewindTrail', x: e.x, y: rowCY(e.row) - 11, tx: from, t: 0, max: 0.64, color: '#b3c7ff' });
        this.effects.push({ kind: 'text', x: e.x, y: rowCY(e.row) - 76, t: 0, max: 1.2, text: '倒带！', color: '#b3c7ff' });
        return;
      }
      this.killEnemy(e, delay);
    }
  }

  private damageEnemyById(id: number, dmg: number, impact?: Impact) {
    const e = this.enemies.find((x) => x.id === id);
    if (!e || e.hp <= 0) return false;
    this.damageEnemy(e, dmg, true, 0, impact);
    return true;
  }

  private killEnemy(e: Enemy, delay = 0) {
    e.hp = 0;
    this.kills++;
    if ((e.washedUntil ?? -1) >= this.time) this.countFeat('washFinishes');
    const reward = e.def.reward;
    const y = rowCY(e.row);
    const color = e.defId === 'bossCat' ? '#ffab99' : e.isBoss ? '#ffe08a' : e.defId === 'meowl' ? '#bfddff' : '#d8c7ff';
    this.effects.push({ kind: 'poof', x: e.x, y: y - e.altitude * 56, t: 0, delay, max: 0.55, color });
    const burst: Effect = { kind: 'defeatBurst', x: e.x, y: y - 14 - e.altitude * 56, t: 0, delay,
      max: e.isBoss ? .95 : .45, r: e.isBoss ? 117 : 41, text: e.defId,
      color };
    this.effects.push(burst);
    this.defeatPoses.set(burst, e);
    if (e.defId === 'meowl') this.meowlKnockdowns++;
    if (e.defId === 'meowl') this.emit({ type: 'reaction', key: 'down' });
    if (e.defId === 'meowl' && e.stolen > 0) {
      this.meowlRecoveredHeat += e.stolen;
      this.addHeat(e.stolen, e.x, y - 50);
      this.effects.push({ kind: 'text', x: e.x, y: y - 80, t: 0, max: 1.3, text: `夺回 ${e.stolen} 热度`, color: '#ffe58a' });
      this.toast(`夺回了被 Meowl 叼走的 ${e.stolen} 热度`, 'good');
      e.stolen = 0;
    }
    if (e.isBoss) {
      this.boss = null;
      this.markers = [];
      this.emit({ type: 'banner', text: `${e.def.name}被击退了！继续守住档案馆`, kind: 'good' });
    } else {
      this.pickups.push({ id: this.uid++, row: e.row, x: e.x, value: reward, life: 8, t: 0 });
      this.maybeDropBattleItem(e);
    }
    if (e.isBoss) this.addHeat(reward, e.x - 74, y - 60);
    this.enemies = this.enemies.filter((x) => x.id !== e.id);
  }

  private maybeDropBattleItem(e: Enemy) {
    if (e.flying || (!this.isEndless && !this.level?.waves[this.waveIdx]?.battleItems)) return;
    const rules = this.isEndless ? ITEM_DROP_RULES.endless : ITEM_DROP_RULES.campaign;
    // 按敌人编号分布掉落，保证同一场模拟和存档续玩可复现。
    if (this.itemDropsThisWave >= rules.limit || ((e.id * 61 + e.row * 7) % 100) >= rules.chance * 100) return;
    const item = ITEM_IDS[(e.id + e.row) % ITEM_IDS.length];
    this.itemDropsThisWave++;
    this.pickups.push({ id: this.uid++, row: e.row, x: e.x + 20, value: 0, life: 16, t: 0, kind: 'item', item });
  }

  // ---------- 结束判定 ----------

  private checkEnd() {
    if (this.ended) return;
    if (this.breach) {
      this.ended = true;
      this.endTimer = 0.9;
      this.winPending = false;
      this.sfx.lose();
      this.emit({ type: 'banner', text: `第 ${this.breach.row + 1} 行失守！${this.breach.enemy}闯进了档案馆`, kind: 'warn' });
      return;
    }
    const bossAlive = this.enemies.some((e) => e.isBoss);
    if (this.isEndless) {
      if (!this.endlessNext && this.waveIdx >= 0 && !this.spawnQueue.length && !this.enemies.length && !bossAlive) {
        this.endlessCompleted = this.waveIdx + 1;
        this.endlessNext = createEndlessWave(this.endlessCompleted + 1, this.time + 7);
        this.addHeat(40, BOARD_X - 57, BOARD_Y + 42);
        this.emit({ type: 'endless-clear', waves: this.endlessCompleted });
        this.emit({ type: 'banner', text: `第 ${this.endlessCompleted} 波守住了 · 热度 +40`, kind: 'good' });
      }
      return;
    }
    const cleared = this.allWavesStarted && this.spawnQueue.length === 0 && this.enemies.length === 0 && !bossAlive;
    if (cleared) {
      this.ended = true;
      this.endTimer = 1.1;
      this.winPending = true;
      this.sfx.win();
      this.emit({ type: 'banner', text: '防线守住了！', kind: 'good' });
    }
  }

  private resultData(win: boolean): ResultData {
    return {
      win,
      level: this.levelId,
      stars: win ? 3 : 0,
      time: this.time,
      kills: this.kills,
      heatEarned: this.heatEarned,
      meowlKnockdowns: this.meowlKnockdowns,
      meowlRecoveredHeat: this.meowlRecoveredHeat,
      challengeStats: { ...this.challengeStats },
      merges: this.merges,
      feats: { ...this.feats },
      breach: this.breach,
      endlessWaves: this.isEndless ? this.endlessCompleted : undefined,
    };
  }

  private finish() {
    const win = this.winPending;
    this.state = 'result';
    this.emit({ type: 'state' });
    this.emit({ type: 'result', data: this.resultData(win) });
  }

  /** 测试/调试用：立即结束本局 */
  debugWin() {
    if (this.state !== 'playing') return;
    this.ended = true;
    this.winPending = true;
    this.endTimer = 0.05;
  }

  debugLose() {
    if (this.state !== 'playing') return;
    this.breach = { row: 2, enemy: '敌人' };
  }

  // ---------- 特效 ----------

  private updateFx(dt: number) {
    for (const f of this.effects) {
      const arrival = f.delay ?? 0;
      if (f.t <= arrival && f.t + dt > arrival) {
        if (f.kind === 'heavyContact' || f.kind === 'lightContact') {
          const heavy = f.kind === 'heavyContact';
          const hit = this.hitTargets.get(f);
          if (hit && hit.enemy.hp > 0) {
            const { enemy, number } = hit;
            enemy.flash = Math.max(enemy.flash, heavy ? 1 : .56);
            f.x = number.x = enemy.x;
            f.y = rowCY(enemy.row) - 14 - enemy.altitude * 56;
            number.y = f.y - 32;
          }
          if (heavy) this.addShake(Math.min(3.8, (f.r ?? 38) / 18));
        }
        if (f.kind === 'defeatBurst') {
          const boss = (f.r ?? 0) > 100;
          if (boss) this.addShake(9);
        }
      }
      if ((f.kind === 'frogFinale' || f.kind === 'divineJudgment' || f.kind === 'demonSeal') && f.r !== undefined && f.t < f.r && f.t + dt >= f.r) {
        this.addShake(f.color === '#ffe5a3' ? 7 : 4);
      }
      if (f.kind === 'frogManifest' && f.t < 0.37 && f.t + dt >= 0.37) this.addShake(5);
      f.t += dt;
    }
    this.effects = this.effects.filter((f) => f.t < f.max + (f.delay ?? 0));
  }
}

export type EndlessCheckpoint = NonNullable<ReturnType<Game['createEndlessCheckpoint']>>;
