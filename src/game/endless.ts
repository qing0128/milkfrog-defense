import { ITEM_DROP_RULES, UNIT_DEFS } from './data';
import { ENCORE_LEVELS } from './encore';
import type { LevelDef, Wave, WaveSpawn } from './types';

export const ENDLESS_LEVEL: LevelDef = {
  id: 1001,
  name: '档案馆通宵班',
  subtitle: '搭好防线，看看档案馆能撑到第几波',
  startHeat: 500,
  cards: ['milkfrog', 'shieldDog', 'manbo', 'capybara', 'tailorCat', 'dragon'],
  selectableCards: Object.values(UNIT_DEFS).filter((unit) => !unit.merged).map((unit) => unit.id),
  deckSize: 6,
  waves: [],
  terrain: { '0,2': 'ore', '2,1': 'ore', '4,2': 'ore', '1,5': 'frost', '3,5': 'frost',
    '1,7': 'backboard', '3,7': 'backboard', '2,7': 'waterpipe', '2,8': 'waterpipe',
    '0,6': 'springboard', '4,6': 'springboard', '4,7': 'toolbox' },
  legend: ['ore', 'frost', 'backboard', 'waterpipe', 'springboard', 'toolbox'],
  intro: [
    '任选 6 名守卫。每波清场后有短暂补防时间，也可提前开波。',
    '每 5 波会遇到一位首领。第五波起会有错峰支援，后续还有空地混编。先看预警再补防。',
    '暂停退出时可以保存当前波、阵容和热度，下次从无尽入口继续。',
    `地面怪物可能掉落战场道具，每波最多 ${ITEM_DROP_RULES.endless.limit} 件。其他地面怪物可以拾取。`,
    '第七波起轮换主线主题。按波次提示利用篮板、水管、弹板或节拍。' ,
    '最高完整清场波数实时保存。一只敌人闯入档案馆即失败，可用原卡组重新挑战。',
  ],
};

interface EndlessWave extends Wave {
  arena?: LevelDef['arena'];
  theme?: string;
}

export function endlessTheme(number: number) {
  return number >= 7 ? ENCORE_LEVELS[(number - 7) % ENCORE_LEVELS.length] : undefined;
}

export function createEndlessWave(number: number, at: number): EndlessWave {
  const boss = number % 5 === 0 ? (number % 10 === 0 ? 'bossCat' : 'bossFrog') : undefined;
  const lanes = Math.min(5, 1 + Math.ceil(number / 2));
  const waves = Math.min(9, 2 + Math.floor(number / 3));
  const types = ['sticker', 'hissCat', 'bananaBug', 'rewindFrog', 'mirrorDog', 'manboBug', 'meowl', 'niulai', 'stinkyPenguin'];
  const usable = Math.min(types.length, 1 + Math.floor(number / 2));
  const spawns: WaveSpawn[] = Array.from({ length: lanes }, (_, i) => {
    const row = (number * 2 + i * 2) % 5;
    const enemy = types[(number + i * 3) % usable];
    return { enemy, row, count: boss ? Math.max(1, waves - 2) : waves, gap: Math.max(1.1, 2.9 - number * 0.08), delay: i * 0.92 };
  });
  if (number >= 3 && !spawns.some((s) => s.enemy === 'meowl') && number % 3 === 0) {
    spawns.push({ enemy: 'meowl', row: (number + 1) % 5, count: Math.min(4, 1 + Math.floor(number / 9)), gap: 2.9, delay: 3.7 });
  }
  if (number >= 5) {
    const row = (number * 3 + 1) % 5;
    spawns.push({ enemy: number >= 11 ? 'mirrorDog' : 'sticker', row,
      count: boss ? 1 : Math.min(3, 1 + Math.floor(number / 9)), gap: 2.6, delay: boss ? 10.5 : 7.5 });
    if (number >= 8 && !boss && !spawns.some((spawn) => spawn.enemy === 'meowl')) {
      spawns.push({ enemy: 'meowl', row: (row + 2) % 5, count: number >= 18 ? 2 : 1, gap: 4.2, delay: 9.5 });
    }
  }
  const theme = endlessTheme(number);
  if (theme) {
    const featured = theme.waves.at(-1)!.spawns;
    const spawn = featured[(number - 7) % featured.length];
    spawns.push({ ...spawn, count: boss ? 1 : Math.min(number >= 15 ? 3 : 2, spawn.count),
      delay: boss ? 12 : 8, gap: Math.max(2.5, spawn.gap), entryCol: undefined });
  }
  const arena = theme?.arena ?? (theme?.id === 13 ? 'rhythm' : theme?.id === 17 ? 'spring'
    : theme?.id === 19 ? 'toolbox' : theme?.id === 20 ? 'ensemble' : undefined);
  const arenaTip = arena ? {
    court: '篮球撞到边路篮板后可以借板打进邻行。',
    pipe: '中央水管进入冲水轮换。敌人站在管面且冷却就绪时，可提前放水。',
    rhythm: '留意即将换行的箭头，别把火力放在一条路上。',
    spring: '外侧弹板会把地面敌人弹回去。',
    toolbox: '猫师傅可以修理边路的工具箱。',
    ensemble: '曼波附近多放几名守卫，强拍时能触发全队快攻。',
  }[arena] : undefined;
  const demo = theme?.waves.find((wave) => wave.demoItem !== undefined);
  const demoRow = spawns.find((spawn) => spawn.enemy !== 'meowl')?.row;
  return { arena, theme: theme?.name, demoItem: demo?.demoItem, demoRow, name: `无尽第 ${number} 波${boss ? ' · 首领' : ''}${theme ? ` · ${theme.name}` : ''}`, at, spawns, boss,
    tip: [arenaTip ?? theme?.intro[0], boss ? '首领波有错峰支援。留一次移防。' : ''].filter(Boolean).join(' ') || undefined };
}
