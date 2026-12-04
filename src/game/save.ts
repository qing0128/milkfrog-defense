import type { Settings } from './types';
import type { AchievementProgress } from './types';
import { CAMPAIGN_ORDER, campaignBosses, ENEMY_DEFS, LEVELS, TERRAIN_INFO, UNIT_DEFS } from './data';
import { ENDLESS_LEVEL } from './endless';
import type { EndlessCheckpoint } from './game';
import { ROWS, COLS } from './types';
import { ACHIEVEMENTS, createAchievementProgress, unlockAchievements } from './achievements';
import { ARCADE_IDS, type ArcadeId } from './arcade';

export type ArcadeSave = Record<ArcadeId, { best: number; stars: number }>;

function emptyArcadeSave(): ArcadeSave {
  return Object.fromEntries(ARCADE_IDS.map((id) => [id, { best: 0, stars: 0 }])) as ArcadeSave;
}

const KEY = 'milkfrog_defense_save_v1';
const VERSION = 1;
const endlessKey = (key: string) => `${key}:endless_run`;

export function loadEndlessCheckpoint(key: string): EndlessCheckpoint | null {
  try {
    const raw = localStorage.getItem(endlessKey(key));
    if (!raw) return null;
    const checkpoint = JSON.parse(raw) as EndlessCheckpoint;
    if (checkpoint?.version !== 1) return null;
    const { battle, cards, nextAt, uid, meowlKnockdowns, meowlRecoveredHeat } = checkpoint;
    const eligible = [...ENDLESS_LEVEL.cards, ...(ENDLESS_LEVEL.selectableCards ?? [])];
    if (Array.isArray(cards) && cards.includes('fragrantPenguin') && battle?.cardCds && Array.isArray(battle.units)) {
      const replacement = eligible.find((id) => !cards.includes(id))!;
      cards[cards.indexOf('fragrantPenguin')] = replacement;
      battle.cardCds[replacement] = battle.cardCds.fragrantPenguin ?? 0;
      delete battle.cardCds.fragrantPenguin;
      for (const unit of battle.units) {
        if (unit?.defId !== 'fragrantPenguin') continue;
        const hpRatio = unit.maxHp > 0 ? unit.hp / unit.maxHp : 0;
        unit.defId = replacement;
        unit.maxHp = UNIT_DEFS[replacement].hp;
        unit.hp = Math.max(0, Math.min(unit.maxHp, Math.round(hpRatio * unit.maxHp)));
        unit.atkTimer = UNIT_DEFS[replacement].interval;
        unit.attackCount = 0;
        unit.supportTimer = 0;
      }
    }
    const hasNumber = (value: number) => Number.isFinite(value) && value >= 0;
    const inGrid = (row: number, col: number) => Number.isInteger(row) && row >= 0 && row < ROWS
      && Number.isInteger(col) && col >= 0 && col < COLS;
    if (!battle || !Array.isArray(cards) || cards.length !== ENDLESS_LEVEL.deckSize || new Set(cards).size !== cards.length
      || !cards.every((card) => eligible.includes(card)) || !Number.isSafeInteger(uid) || uid < 1
      || (nextAt !== null && !hasNumber(nextAt))
      || (checkpoint.itemDropsThisWave !== undefined && (!Number.isSafeInteger(checkpoint.itemDropsThisWave)
        || checkpoint.itemDropsThisWave < 0))
      || (checkpoint.arenaClock !== undefined && (!checkpoint.arenaClock
        || ![checkpoint.arenaClock.rhythm, checkpoint.arenaClock.pipe, checkpoint.arenaClock.music].every(hasNumber)))
      || ![battle.time, battle.heat, battle.heatTick, battle.heatEarned, battle.kills, battle.merges,
        meowlKnockdowns, meowlRecoveredHeat].every(hasNumber)
      || !Number.isSafeInteger(battle.waveIdx) || battle.waveIdx < -1
      || !Number.isSafeInteger(battle.endlessCompleted) || battle.endlessCompleted < 0
      || battle.endlessCompleted !== battle.waveIdx + (nextAt === null ? 0 : 1)
      || ![1, 2].includes(battle.speed) || typeof battle.moveAvailable !== 'boolean' || typeof battle.bossSeen !== 'boolean'
      || !battle.cardCds || !cards.every((card) => hasNumber(battle.cardCds[card]))
      || !checkpoint.challengeStats || !checkpoint.feats || !Array.isArray(checkpoint.tips)
      || !Array.isArray(battle.cells) || battle.cells.length !== ROWS
      || !battle.cells.every((row) => Array.isArray(row) && row.length === COLS
        && row.every((cell) => cell && Object.hasOwn(TERRAIN_INFO, cell.terrain) && hasNumber(cell.crateHp)))
      || !Array.isArray(battle.units) || !battle.units.every((unit) => unit && Object.hasOwn(UNIT_DEFS, unit.defId)
        && inGrid(unit.row, unit.col) && hasNumber(unit.hp))
      || !Array.isArray(battle.enemies) || !battle.enemies.every((enemy) => enemy && Object.hasOwn(ENEMY_DEFS, enemy.defId)
        && inGrid(enemy.row, 0) && enemy.def?.id === enemy.defId && hasNumber(enemy.hp) && Number.isFinite(enemy.x))
      || !Array.isArray(battle.spawnQueue) || !battle.spawnQueue.every((enemy) => enemy
        && Object.hasOwn(ENEMY_DEFS, enemy.defId) && inGrid(enemy.row, 0) && hasNumber(enemy.at))
      || ![battle.balls, battle.markers, battle.peels, battle.pickups].every((items) =>
        Array.isArray(items) && items.every((item) => item && typeof item === 'object'))) return null;
    return checkpoint;
  } catch {
    return null;
  }
}

export function writeEndlessCheckpoint(key: string, checkpoint: EndlessCheckpoint | null) {
  const storageKey = endlessKey(key);
  if (checkpoint) localStorage.setItem(storageKey, JSON.stringify(checkpoint));
  else localStorage.removeItem(storageKey);
}

export interface SaveData {
  v: number;
  unlocked: number;
  unlockedIds?: number[];
  best: Record<string, number>;
  challenges?: Record<string, boolean>;
  decks?: Record<string, string[]>;
  achievements?: AchievementProgress;
  endlessBest?: number;
  pokeBest?: number;
  arcade: ArcadeSave;
  settings: Settings;
}

const DEFAULT: SaveData = {
  v: VERSION,
  unlocked: CAMPAIGN_ORDER.length,
  unlockedIds: [...CAMPAIGN_ORDER],
  best: {},
  pokeBest: 0,
  arcade: emptyArcadeSave(),
  settings: { volume: 0.6, reduceFlash: false },
};

export function createDefaultSave(): SaveData {
  return structuredClone(DEFAULT);
}

export function writeSave(save: SaveData, key = KEY) {
  localStorage.setItem(key, JSON.stringify(save));
}

export function loadSave(key = KEY): { data: SaveData; recovered: boolean } {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { data: structuredClone(DEFAULT), recovered: false };
    return { data: parseSave(JSON.parse(raw)), recovered: false };
  } catch {
    return { data: structuredClone(DEFAULT), recovered: true };
  }
}

export function parseSave(value: unknown): SaveData {
  const parsed = value as Partial<SaveData>;
  if (typeof parsed !== 'object' || parsed === null) throw new Error('bad save');
  if (parsed.v !== VERSION) throw new Error('version mismatch');
  const best = typeof parsed.best === 'object' && parsed.best ? parsed.best : {};
  const challenges = typeof parsed.challenges === 'object' && parsed.challenges ? parsed.challenges : {};
  const achievements = parseAchievements(parsed.achievements);
  const cleared = LEVELS.filter((level) => Number(best[level.id]) > 0);
  achievements.levelsCleared = [...new Set([...achievements.levelsCleared, ...cleared.map((level) => level.id)])];
  achievements.wins = Math.max(achievements.wins, achievements.levelsCleared.length);
  achievements.threeStars = Math.max(achievements.threeStars, cleared.filter((level) => Number(best[level.id]) === 3).length);
  achievements.feats.bossVariety = new Set(LEVELS.filter((level) => achievements.levelsCleared.includes(level.id)).flatMap(campaignBosses)).size;
  achievements.bossWins = Math.max(achievements.bossWins, achievements.feats.bossVariety);
  achievements.challenges = Math.max(achievements.challenges, LEVELS.filter((level) => challenges[level.id] === true).length);
  unlockAchievements(achievements);
  const arcade = emptyArcadeSave();
  const rawArcade: Partial<ArcadeSave> = typeof parsed.arcade === 'object' && parsed.arcade ? parsed.arcade : {};
  for (const id of ARCADE_IDS) {
    const record = rawArcade[id];
    const best = typeof record?.best === 'number' ? record.best : Number.NaN;
    const stars = typeof record?.stars === 'number' ? record.stars : Number.NaN;
    arcade[id] = {
      best: Number.isSafeInteger(best) ? Math.max(0, best) : 0,
      stars: Number.isFinite(stars) ? Math.min(3, Math.max(0, Math.floor(stars))) : 0,
    };
  }
  return {
    v: VERSION,
    unlocked: CAMPAIGN_ORDER.length,
    unlockedIds: [...CAMPAIGN_ORDER],
    best,
    challenges,
    decks: typeof parsed.decks === 'object' && parsed.decks
      ? Object.fromEntries(Object.entries(parsed.decks)
        .filter(([, deck]) => Array.isArray(deck))
        .map(([level, deck]) => [level, deck.filter((card): card is string => typeof card === 'string' && Object.hasOwn(UNIT_DEFS, card))]))
      : {},
    achievements,
    endlessBest: typeof parsed.endlessBest === 'number' && Number.isSafeInteger(parsed.endlessBest) ? Math.max(0, parsed.endlessBest) : 0,
    pokeBest: typeof parsed.pokeBest === 'number' && Number.isSafeInteger(parsed.pokeBest) ? Math.max(0, parsed.pokeBest) : 0,
    arcade,
    settings: {
      volume: clamp01(Number(parsed.settings?.volume ?? 0.6)),
      reduceFlash: Boolean(parsed.settings?.reduceFlash),
      danmaku: parsed.settings?.danmaku !== false,
    },
  };
}

function parseAchievements(value: unknown): AchievementProgress {
  const empty = createAchievementProgress();
  if (typeof value !== 'object' || value === null) return empty;
  const progress = value as Partial<AchievementProgress>;
  const known = new Set(ACHIEVEMENTS.map((a) => a.id));
  return {
      kills: Math.max(0, Number(progress.kills) || 0),
      merges: Math.max(0, Number(progress.merges) || 0),
      meowlKnockdowns: Math.max(0, Number(progress.meowlKnockdowns) || 0),
      challenges: Math.max(0, Number(progress.challenges) || 0),
      wins: Math.max(0, Number(progress.wins) || 0),
      levelsCleared: Array.isArray(progress.levelsCleared)
        ? progress.levelsCleared.filter((id): id is number => typeof id === 'number' && LEVELS.some((level) => level.id === id))
        : [],
      bossWins: Math.max(0, Number(progress.bossWins) || 0),
      threeStars: Math.max(0, Number(progress.threeStars) || 0),
      unlocked: Array.isArray(progress.unlocked)
        ? [...new Set(progress.unlocked.filter((id) => known.has(id)))]
        : [],
      feats: Object.fromEntries(ACHIEVEMENTS.flatMap((a) => {
        if (!('feat' in a)) return [];
        const count = Number(progress.feats?.[a.feat]);
        return [[a.feat, Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0]];
      })),
  };
}

function clamp01(n: number) {
  if (!Number.isFinite(n)) return 0.6;
  return Math.max(0, Math.min(1, n));
}
