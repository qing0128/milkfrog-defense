import { ENCORE_LEVELS } from './encore';
import type { EnemyDef, ItemId, LevelDef, TerrainId, UnitDef } from './types';

export const AIR_DAMAGE = 0.6;
export const FROG_AIR_DAMAGE = 0.75;
export const FROG_WINDUP = 0.36;
export const FROG_FUSION_REFUND = 75;
export const DEMON_RIFT_DAMAGE = [24, 48, 150] as const;
export const isFrog = (id: string) => id === 'milkfrog' || id === 'divineFrog' || id === 'demonFrog';
export const MEOWL_GROUND_TIME = 3.5;
export const MEOWL_WARNING_TIME = 1.4;
export const MEOWL_LOW_FLIGHT_TIME = 0.9;
export const MEOWL_CLIMB_TIME = 0.55;
export const MEOWL_ESCAPE_STEP = 30;
export const MEOWL_CHALLENGE = { level: 2, knockdowns: 2, recoveredHeat: 20 };
export const HISS_CHARGE_TIME = 3;
export const RHYTHM_INTERVAL = 7;
export const RHYTHM_WARNING = 1.4;
export const RHYTHM_SLIDE = 0.3;
export const SPRING_KNOCKBACK = 78;
export const PIPE_WARNING = 1.5;
export const PIPE_INTERVAL = 16;
export const TOOLBOX_MAX_HP = 440;
export const ENSEMBLE_INTERVAL = 6;
export const TAILOR_CHANNEL_TIME = 1.2;
export const MIRROR_OPEN_TIME = 0.38;

/** 可部署角色配置表（首版 9 名 + 2 条合成进化） */
export const ITEM_INFO: Record<ItemId, { name: string; desc: string; fill: string; ink: string }> = {
  dogMilk: { name: '野生狗奶', desc: '使用者免疫伤害 3 秒。', fill: '#b9f7c9', ink: '#2f6b4a' },
  sausage: { name: '春秋肠', desc: '使用者恢复到约 3 秒前的位置和血量。', fill: '#b3c7ff', ink: '#3a4a86' },
  chrysanthemum: { name: '菊花饮料', desc: '使用者朝档案馆前冲 1.5 格，受入口边界限制。', fill: '#ffd45e', ink: '#7c4f13' },
};
export const ITEM_IDS = Object.keys(ITEM_INFO) as ItemId[];
export const ITEM_DROP_RULES = {
  campaign: { chance: 0.15, limit: 2 },
  endless: { chance: 0.22, limit: 3 },
};

export const UNIT_DEFS: Record<string, UnitDef> = {
  milkfrog: {
    id: 'milkfrog',
    name: '奶蛙',
    cost: 100,
    hp: 500,
    dmg: 36,
    range: 9,
    interval: 1.05,
    cardCd: 5,
    role: '点杀 / 防空',
    desc: '朝右大笑，攻击同行前方单个敌人。对空伤害为 75%。优先接住卡皮巴拉冲来的敌人。',
    skill: { name: '憋笑失败', desc: '锁定一名右侧敌人，造成 70 点伤害并打断蓄力。留下三粒笑泡，普攻引爆时追加 10 点伤害。', cd: 11 },
    attackType: 'ranged',
    accent: '#7fd6a4',
  },
  divineFrog: {
    id: 'divineFrog', name: '神奶蛙', cost: 0, hp: 1560, dmg: 99, range: 9, interval: 0.95, cardCd: 0,
    role: '天羽点杀 / 邻行护盾', desc: '由三只连续成线的奶蛙合成。金色羽刃向右打击单个目标，保留防空。',
    skill: { name: '天羽裁决', desc: '落羽重击一个右侧目标，打断蓄力。上下邻行最前排各得一面盾，8 秒内可抵挡一次、最多 140 点伤害。', cd: 13 },
    attackType: 'ranged', accent: '#ffe298', merged: 'divine',
  },
  demonFrog: {
    id: 'demonFrog', name: '魔奶蛙', cost: 0, hp: 1280, dmg: 124, range: 9, interval: 0.9, cardCd: 0,
    role: '裂刃点杀 / 首领爆发', desc: '由三只连续成线的奶蛙合成。紫红裂刃向右打击单个目标，优先追击自己的裂印目标。',
    skill: { name: '三裂终焉', desc: '对一名右侧敌人打下裂印，7 秒内接续的三次普攻分别追加 24、48、150 点伤害，最后一击粉碎裂印。', cd: 14 },
    attackType: 'ranged', accent: '#f792cb', merged: 'demon',
  },
  shieldDog: {
    id: 'shieldDog',
    name: '小刀盾',
    cost: 75,
    hp: 760,
    dmg: 30,
    range: 0.95,
    interval: 1.05,
    cardCd: 4,
    role: '近战 / 阻挡',
    desc: '「我的刀盾」里的小狗。两只同行相邻的小刀盾可以合成，选择岩盾（堵路）或疾风（反扑）。',
    attackType: 'melee',
    accent: '#d99a5b',
  },
  rockShield: {
    id: 'rockShield',
    name: '岩盾刀盾',
    cost: 0,
    hp: 1800,
    dmg: 26,
    range: 0.95,
    interval: 1.4,
    cardCd: 0,
    role: '重装 / 堵路',
    desc: '合成进化：减免 25% 伤害。带笑泡的敌人首次击打岩盾时，岩盾借一粒泡再减免 45%。',
    attackType: 'melee',
    accent: '#8b8f9a',
    merged: 'rock',
  },
  windShield: {
    id: 'windShield',
    name: '疾风刀盾',
    cost: 0,
    hp: 900,
    dmg: 36,
    range: 1.0,
    interval: 0.9,
    cardCd: 0,
    role: '突进 / 反扑',
    desc: '合成进化：疾风路线。每 4 秒向本行前方反扑一格，造成范围伤害后回位。',
    attackType: 'melee',
    accent: '#5fb7c9',
    merged: 'wind',
  },
  dragon: {
    id: 'dragon',
    name: '高雅人士',
    cost: 125,
    hp: 660,
    dmg: 36,
    range: 1.5,
    interval: 0.95,
    cardCd: 7,
    role: '近战 / 范围',
    desc: '「礼帽点到」近身打击一名敌人。每第三击「优雅谢幕」滑步横扫，命中落点附近的敌人。在弹簧垫附近还能把普通地面敌人送到邻行。',
    attackType: 'melee',
    accent: '#a8e3ec',
  },
  bananaCat: {
    id: 'bananaCat',
    name: '香蕉猫',
    cost: 75,
    hp: 420,
    dmg: 14,
    range: 2.2,
    interval: 1.4,
    cardCd: 6,
    role: '护盾 / 辅助',
    desc: '套着香蕉壳，委屈掉泪。为挨打的友军挂泪滴标记：敌人打破标记后，其下一次普攻落空。',
    attackType: 'ranged',
    accent: '#f5d34b',
  },
  bibiRab: {
    id: 'bibiRab',
    name: '比比拉布',
    cost: 50,
    hp: 340,
    dmg: 0,
    range: 0,
    interval: 1,
    cardCd: 5,
    role: '拾荒 / 修复',
    desc: '每 6 秒修复本行受损的刀盾并捡取热度。两件事都做不了时，额外产出 6 热度。',
    attackType: 'none',
    accent: '#f0a8c0',
  },
  manbo: {
    id: 'manbo',
    name: '曼波',
    cost: 100,
    hp: 450,
    dmg: 29,
    range: 3.0,
    interval: 1.6,
    cardCd: 6,
    role: '防空 / 节拍',
    desc: '优先防空，空中伤害为六成。每第三拍加速邻近远程，还能让正在憋笑的奶蛙提前出招。',
    attackType: 'ranged',
    accent: '#c99be0',
  },
  capybara: {
    id: 'capybara',
    name: '卡皮巴拉',
    cost: 100,
    hp: 1400,
    dmg: 0,
    range: 0,
    interval: 1,
    cardCd: 8,
    role: '重装 / 蓄水',
    desc: '受击蓄水，每秒最多一格。蓄满三格便自动泼浪，可打断、击退前方地面怪。有邻行奶蛙能接应时，会送过去一只。',
    attackType: 'none',
    accent: '#b98a63',
  },
  tailorCat: {
    id: 'tailorCat',
    name: '猫师傅',
    cost: 85,
    hp: 380,
    dmg: 0,
    range: 0,
    interval: 1,
    cardCd: 7,
    role: '治疗 / 读条',
    desc: '猫咪低头走针。定期修复附近最缺血的守卫，读条 1.2 秒可被敌方打断。',
    attackType: 'none',
    accent: '#9aa7b6',
  },
  rooster: {
    id: 'rooster',
    name: '鸡哥',
    cost: 125,
    hp: 520,
    dmg: 36,
    range: 3.6,
    interval: 1.4,
    cardCd: 8,
    role: '远程 / 弹跳',
    desc: '穿背带裤的篮球手。篮球沿本行多段弹跳，后续命中伤害递减；篮球遇到己方进化刀盾可借盾弹向相邻行一次。',
    attackType: 'ranged',
    accent: '#e86f4f',
  },
  fatDudu: {
    id: 'fatDudu',
    name: '肥嘟嘟',
    cost: 110,
    hp: 520,
    dmg: 38,
    range: 4.8,
    interval: 1.3,
    cardCd: 6,
    role: '远程 / 回弹击退',
    desc: '黄色袋鼠。把笑泡当回旋镖甩向本行前方，命中范围敌人并把他们往右顶回去。每第三击扩大范围，造成 1.5 倍伤害，并使地面普通敌人眩晕 0.4 秒。',
    attackType: 'ranged',
    accent: '#f4c74f',
  },

};

export const ENEMY_DEFS: Record<string, EnemyDef> = {
  sticker: {
    id: 'sticker',
    name: '旋转哈基米',
    hp: 130,
    speed: 26,
    dmg: 22,
    interval: 1.2,
    reward: 10,
    size: 76,
    desc: '沿本行旋转前进。教学关只用普攻，之后会圈出前方一格，蓄力滚撞。',
  },
  hissCat: {
    id: 'hissCat',
    name: '圆头耄耋',
    hp: 300,
    speed: 30,
    dmg: 18,
    interval: 1.4,
    reward: 18,
    size: 82,
    desc: '压耳张嘴蓄力，随后向前哈气，让守卫暂停攻击一拍。奶蛙可以打断。',
  },
  meowl: {
    id: 'meowl',
    name: 'Meowl',
    hp: 175,
    speed: 52,
    dmg: 18,
    interval: 1.5,
    reward: 14,
    size: 80,
    flying: true,
    desc: '奶蛙和曼波可以对空。俯冲前会标出落点和换行路线。叼走热度后，趁它落地或低飞时用近战追击，击落即可夺回热度。',
  },
  rewindFrog: {
    id: 'rewindFrog',
    name: '倒带奶蛙',
    hp: 340,
    speed: 26,
    dmg: 26,
    interval: 1.3,
    reward: 18,
    size: 82,
    desc: '第一次受到致命伤时退回一格并恢复少量生命，倒带标记随即熄灭。',
  },
  bananaBug: {
    id: 'bananaBug',
    name: '故障香蕉猫',
    hp: 260,
    speed: 28,
    dmg: 20,
    interval: 1.3,
    reward: 18,
    size: 82,
    desc: '把香蕉皮丢到前方格子，落点和滑行方向会提前亮起。踩皮的小怪会滑入相邻行。',
  },
  manboBug: {
    id: 'manboBug',
    name: '抢拍曼波',
    hp: 280,
    speed: 32,
    dmg: 24,
    interval: 1.2,
    reward: 18,
    size: 82,
    desc: '每第三拍快走一格，被打断时跳过这一轮快步。',
  },
  mirrorDog: {
    id: 'mirrorDog',
    name: '镜像刀盾狗',
    hp: 400,
    speed: 28,
    dmg: 30,
    interval: 1.4,
    reward: 18,
    size: 84,
    desc: '举盾时减伤，连续挨打会触发单格反击。收盾和反击后会露出破绽，蓄力可被打断。',
  },
  bossFrog: {
    id: 'bossFrog',
    name: '巨型奶蛙',
    hp: 3500,
    speed: 0,
    dmg: 0,
    interval: 1,
    reward: 120,
    size: 210,
    boss: true,
    desc: '预警两行笑声。半血后加入定点砸泡和单行滚泡。金色标记可取消蓄力并打开弱点。',
  },
  bossCat: {
    id: 'bossCat',
    name: '圆头耄耋',
    hp: 3350,
    speed: 0,
    dmg: 68,
    interval: 10.5,
    reward: 140,
    size: 200,
    boss: true,
    desc: '两行哈气可被奶蛙打断。半血后加入单行猫扑和标记后排的回身抓。',
  },
  niulai: {
    id: 'niulai',
    name: '牛来',
    hp: 680,
    speed: 16,
    dmg: 28,
    interval: 1.3,
    reward: 65,
    size: 112,
    desc: '黄色小牛，登场会喊「妈妈——」。生命降至一半时贴地冲锋 3 秒，移动速度为平时的 1.7 倍。',
  },
  stinkyPenguin: {
    id: 'stinkyPenguin',
    name: '凑企鹅',
    hp: 265,
    speed: 24,
    dmg: 24,
    interval: 1.25,
    reward: 21,
    size: 88,
    desc: '登场吼一声「咕咕嘎嘎」。迈小碎步进入棋盘内侧后，加快脚步 2 秒。',
  },
};

export const TERRAIN_INFO: Record<TerrainId, { name: string; desc: string; color: string }> = {
  grass: { name: '草地', desc: '正常部署守卫', color: '#8ed49b' },
  water: { name: '水面', desc: '无法部署；敌人经过减速 35%', color: '#6bc4dc' },
  ore: { name: '矿区', desc: '部署其上立即 +15 热度，之后每 10 秒 +6', color: '#c2a36b' },
  frost: { name: '冻土', desc: '敌人经过减速 30%', color: '#cfe8f2' },
  wire: { name: '电网', desc: '敌人停留时每秒受到 18 点伤害；无法部署', color: '#f0cf5e' },
  rock: { name: '障碍', desc: '无法部署守卫', color: '#8c9499' },
  crate: { name: '可破坏物', desc: '敌人会攻击它；被破坏后变成草地并掉落 20 热度', color: '#b5804f' },
  backboard: { name: '球场弹板', desc: '鸡哥的球在附近命中后可借弹板打到邻行。可以部署守卫', color: '#ef995f' },
  springboard: { name: '蹦蹦垫', desc: '地面敌人踩到后会被弹回去。高雅人士第三击可把附近的敌人弹到邻行', color: '#8ee3be' },
  waterpipe: { name: '漏水管道', desc: '每隔一阵会提前蓄水，随后把管道附近的敌人冲到邻行，附近守卫短暂变慢', color: '#70ccea' },
  toolbox: { name: '滚动工具箱', desc: '敌人撞上会推着工具箱滚向档案馆。猫师傅可以修复工具箱', color: '#e2ae61' },
};

const L1_TERRAIN: Record<string, TerrainId> = {};

const L2_TERRAIN: Record<string, TerrainId> = {
  '2,4': 'water',
  '2,5': 'water',
  '4,1': 'ore',
  '0,6': 'frost',
  '0,7': 'frost',
  '3,3': 'rock',
};

const L3_TERRAIN: Record<string, TerrainId> = {
  '0,4': 'wire',
  '4,4': 'wire',
  '2,5': 'crate',
  '1,6': 'frost',
  '3,6': 'frost',
  '0,2': 'rock',
  '4,7': 'rock',
  '4,6': 'water',
  '0,6': 'water',
  '2,2': 'ore',
};

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: '奶蛙来了',
    subtitle: '先摆出盾在前、蛙在后的防线，再亲手打断一次哈气',
    startHeat: 325,
    cards: ['milkfrog', 'shieldDog'],
    waves: [
      {
        name: '第一课 · 盾在前，蛙在后',
        at: 7,
        tip: '先守第 3 行。奶蛙放在刀盾左边，它会朝右笑。',
        spawns: [
          { enemy: 'sticker', row: 2, count: 2, gap: 4, entryCol: 6 },
        ],
      },
      {
        name: '第二课 · 哈到一半',
        at: 25,
        tip: '盯住第 3 行。出现哈气预警时，点奶蛙再点技能，桌面也可按 E。',
        spawns: [
          { enemy: 'hissCat', row: 2, count: 1, gap: 1, entryCol: 7 },
        ],
      },
      {
        name: '第三课 · 把盾补上',
        at: 49,
        tip: '先补第 1 行，再补第 4 行。两只小刀盾横向相邻时可以合成。',
        spawns: [
          { enemy: 'sticker', row: 0, count: 2, gap: 4 },
          { enemy: 'sticker', row: 3, count: 2, gap: 4, delay: 6 },
          { enemy: 'sticker', row: 2, count: 1, gap: 1, delay: 8 },
        ],
      },
      {
        name: '第四波 · 最后一波',
        at: 77,
        tip: '最后一波先来第 2 行，接着是第 1 和第 4 行。留些热度补刀盾。',
        spawns: [
          { enemy: 'mirrorDog', row: 1, count: 1, gap: 1 },
          { enemy: 'sticker', row: 1, count: 1, gap: 1, delay: 4 },
          { enemy: 'sticker', row: 0, count: 2, gap: 4, delay: 6 },
          { enemy: 'sticker', row: 3, count: 2, gap: 4, delay: 11 },
        ],
      },
    ],
    terrain: L1_TERRAIN,
    legend: [],
    intro: [
      '初始 325 热度，够布置一只奶蛙和三只小刀盾。每 10 秒自动获得 25 热度。',
      '开局先守第 3 行，推荐奶蛙第 3 列，小刀盾第 6 列。其他位置照样可以部署。',
    ],
  },
  {
    id: 2,
    name: '刀盾去钓鱼',
    subtitle: '先认俯冲落点，再埋伏偷热度的飞贼',
    startHeat: 440,
    cards: ['milkfrog', 'shieldDog', 'bananaCat', 'bibiRab', 'manbo'],
    waves: [
      {
        name: '第一条线索 · 空中飞贼',
        at: 4,
        tip: '先看第 3 行的俯冲圈。奶蛙能对空，刀盾等它落地再打。',
        spawns: [
          { enemy: 'meowl', row: 2, count: 1, gap: 1, entryCol: 8 },
          { enemy: 'sticker', row: 3, count: 2, gap: 3.4, delay: 9 },
        ],
      },
      {
        name: '第二波',
        at: 34,
        tip: '实线圈是 Meowl 的落点，虚线是起飞路线。刀盾可在落点前一格埋伏。',
        spawns: [
          { enemy: 'meowl', row: 1, count: 1, gap: 1 },
          { enemy: 'manboBug', row: 3, count: 1, gap: 1 },
          { enemy: 'sticker', row: 4, count: 2, gap: 3, delay: 4 },
          { enemy: 'bananaBug', row: 0, count: 1, gap: 1, delay: 8 },
        ],
      },
      {
        name: '第三波',
        at: 68,
        tip: 'Meowl 叼走热度后，趁它贴地逃跑时补刀。也可用本波的移防把刀盾调到落点所在行。',
        spawns: [
          { enemy: 'meowl', row: 2, count: 1, gap: 1 },
          { enemy: 'mirrorDog', row: 1, count: 1, gap: 1, delay: 2 },
          { enemy: 'manboBug', row: 4, count: 1, gap: 1, delay: 3 },
          { enemy: 'sticker', row: 2, count: 2, gap: 2.8, delay: 5 },
          { enemy: 'rewindFrog', row: 3, count: 1, gap: 1, delay: 7 },
        ],
      },
      {
        name: '第四波 · 最后一波',
        at: 102,
        tip: '钓鱼佬的最后反扑！水面上没法放守卫，注意分配行数。',
        spawns: [
          { enemy: 'meowl', row: 2, count: 2, gap: 6 },
          { enemy: 'mirrorDog', row: 1, count: 1, gap: 1, delay: 2 },
          { enemy: 'mirrorDog', row: 3, count: 1, gap: 1, delay: 4 },
          { enemy: 'bananaBug', row: 0, count: 1, gap: 1, delay: 6 },
          { enemy: 'manboBug', row: 4, count: 2, gap: 5, delay: 8 },
        ],
      },
    ],
    terrain: L2_TERRAIN,
    legend: ['water', 'ore', 'frost', 'rock'],
    intro: [
      '新地形：水面无法部署且会减速敌人，矿区部署额外产出热度，冻土减速，障碍不可部署。',
      '看到 Meowl 的落点圈后，可在落点前部署刀盾，或用每波一次的移防调守卫过来。它叼走热度后，落地和低飞时都能被近战打到。',
    ],
  },
  {
    id: 3,
    boss: 'bossFrog',
    name: '巨型奶蛙',
    subtitle: '首领战 · 两阶段笑声攻击',
    startHeat: 525,
    cards: ['milkfrog', 'shieldDog', 'dragon', 'bananaCat', 'bibiRab', 'manbo', 'capybara', 'tailorCat', 'rooster'],
    waves: [
      {
        name: '序幕',
        at: 2,
        tip: '巨型奶蛙鼓腮时会预警两行。分散布阵，避免多名守卫同时受伤。',
        spawns: [
          { enemy: 'sticker', row: 1, count: 2, gap: 3.4 },
          { enemy: 'sticker', row: 3, count: 2, gap: 3.4, delay: 2 },
        ],
      },
      {
        name: '第二波',
        at: 26,
        tip: '卡皮巴拉挨打蓄水，猫师傅能读条治疗，鸡哥的篮球会弹跳。',
        spawns: [
          { enemy: 'hissCat', row: 2, count: 1, gap: 1 },
          { enemy: 'meowl', row: 1, count: 1, gap: 1, delay: 4 },
          { enemy: 'sticker', row: 4, count: 2, gap: 3, delay: 6 },
        ],
      },
      {
        name: '第三波',
        at: 54,
        tip: '首领半血后会亮出三个拍打标记，只拍金色那个！',
        spawns: [
          { enemy: 'mirrorDog', row: 1, count: 1, gap: 1 },
          { enemy: 'manboBug', row: 3, count: 1, gap: 1, delay: 2 },
          { enemy: 'bananaBug', row: 0, count: 1, gap: 1, delay: 4 },
          { enemy: 'rewindFrog', row: 4, count: 1, gap: 1, delay: 6 },
          { enemy: 'sticker', row: 2, count: 2, gap: 3, delay: 8 },
        ],
      },
      {
        name: '决战',
        at: 84,
        tip: '把岩盾留在受压路线，趁首领露出破绽打双倍伤害。',
        spawns: [
          { enemy: 'meowl', row: 2, count: 2, gap: 7, delay: 4 },
          { enemy: 'mirrorDog', row: 3, count: 1, gap: 1, delay: 3 },
          { enemy: 'hissCat', row: 1, count: 1, gap: 1, delay: 5 },
          { enemy: 'sticker', row: 0, count: 2, gap: 3, delay: 7 },
          { enemy: 'sticker', row: 4, count: 2, gap: 3, delay: 9 },
        ],
      },
    ],
    terrain: L3_TERRAIN,
    legend: ['wire', 'crate', 'frost', 'water', 'ore', 'rock'],
    intro: [
      '首领「巨型奶蛙」盘踞右侧：鼓腮 3 秒后对预警的两行发出笑声攻击。',
      '半血后会轮换砸泡和滚泡。砸泡打标出的格，滚泡只打预警行最前面的守卫。',
      '半血后出现三个拍打标记，8 秒内拍中金色标记可让它露出破绽（伤害翻倍 6 秒）。',
    ],
  },
  {
    id: 4,
    name: '鸡哥的午夜球场',
    subtitle: '把敌群堵在弹板附近，让篮球弹进另一行',
    tags: ['篮球弹射', '扎堆进场'],
    arena: 'court',
    startHeat: 500,
    cards: ['rooster', 'shieldDog', 'milkfrog', 'bananaCat', 'tailorCat', 'fatDudu'],
    waves: [
      { name: '热身赛', at: 4, tip: '把刀盾放在弹板格，鸡哥放在后方两三格。', spawns: [
        { enemy: 'sticker', row: 2, count: 3, gap: 1.2 },
        { enemy: 'sticker', row: 1, count: 2, gap: 1.8, delay: 2 },
      ] },
      { name: '双人包夹', at: 30, spawns: [
        { enemy: 'mirrorDog', row: 3, count: 1, gap: 1 },
        { enemy: 'sticker', row: 3, count: 3, gap: 1.2, delay: 1 },
        { enemy: 'bananaBug', row: 2, count: 2, gap: 3 },
        { enemy: 'sticker', row: 0, count: 2, gap: 2, delay: 6 },
      ] },
      { name: '抢篮板', at: 59, tip: '同一球最多借一次弹板。多让邻行敌人同时进入射程。', spawns: [
        { enemy: 'rewindFrog', row: 1, count: 1, gap: 1 },
        { enemy: 'sticker', row: 1, count: 3, gap: 1, delay: 1 },
        { enemy: 'mirrorDog', row: 2, count: 2, gap: 5 },
        { enemy: 'manboBug', row: 4, count: 2, gap: 2, delay: 5 },
      ] },
      { name: '终场绝杀', at: 92, spawns: [
        { enemy: 'mirrorDog', row: 2, count: 2, gap: 4 },
        { enemy: 'rewindFrog', row: 3, count: 2, gap: 4, delay: 1 },
        { enemy: 'sticker', row: 2, count: 4, gap: 1, delay: 1.5 },
        { enemy: 'bananaBug', row: 1, count: 3, gap: 2, delay: 3 },
      ] },
    ],
    terrain: { '1,6': 'backboard', '2,6': 'backboard', '3,6': 'backboard', '0,2': 'ore', '4,2': 'ore' },
    legend: ['backboard', 'ore'],
    intro: [
      '橙色弹板可部署刀盾堵路。鸡哥的球在弹板附近命中后，会经过弹板再去打邻行。',
      '先守中间两条来袭路线，边路会在后续波次加入。',
    ],
    challenge: { name: '隔壁也在打球', description: '通关时用弹板跨行命中至少 5 次。', stat: 'bankHits', target: 5, unit: '次弹板命中' },
  },
  {
    id: 5,
    name: '曼波，换线！',
    subtitle: '每七秒一拍，跟着箭头截住换行的敌人',
    tags: ['节拍换行', '近战拦截'],
    arena: 'rhythm',
    startHeat: 530,
    cards: ['milkfrog', 'dragon', 'shieldDog', 'manbo', 'bananaCat'],
    waves: [
      { name: '起拍', at: 4, tip: '青色箭头标着换行方向。先在箭头终点布置高雅人士。', spawns: [
        { enemy: 'sticker', row: 0, count: 2, gap: 2 },
        { enemy: 'manboBug', row: 2, count: 2, gap: 2, delay: 2 },
      ] },
      { name: '左右换拍', at: 29, spawns: [
        { enemy: 'mirrorDog', row: 3, count: 2, gap: 4 },
        { enemy: 'bananaBug', row: 4, count: 2, gap: 3 },
        { enemy: 'sticker', row: 1, count: 3, gap: 2, delay: 3 },
      ] },
      { name: '切分节奏', at: 58, tip: '换线前可以移防，把刀盾和高雅人士留在容易汇合的路线。', spawns: [
        { enemy: 'manboBug', row: 0, count: 3, gap: 2 },
        { enemy: 'rewindFrog', row: 2, count: 2, gap: 4 },
        { enemy: 'hissCat', row: 4, count: 2, gap: 5, delay: 3 },
      ] },
      { name: '最后一拍', at: 91, spawns: [
        { enemy: 'mirrorDog', row: 1, count: 2, gap: 4 },
        { enemy: 'manboBug', row: 3, count: 4, gap: 2 },
        { enemy: 'rewindFrog', row: 4, count: 2, gap: 4, delay: 3 },
        { enemy: 'sticker', row: 0, count: 3, gap: 2, delay: 5 },
      ] },
    ],
    terrain: { '1,4': 'frost', '3,4': 'frost', '0,2': 'ore', '4,2': 'ore', '2,3': 'crate' },
    legend: ['frost', 'ore', 'crate'],
    intro: [
      '每隔七秒，带箭头的地面敌人会向相邻一行移动。箭头出现后，去向就已确定。',
      '高雅人士在敌人换线后的 3 秒内命中，就算一次接拍拦截。同一名敌人每次换线只计一次。',
    ],
    challenge: { name: '舞步都接住', description: '通关时用高雅人士拦截至少 4 次刚换线的敌人。', stat: 'switchHits', target: 4, unit: '次接拍拦截' },
  },
  {
    id: 6,
    name: '圆头耄耋半夜查房',
    subtitle: '用奶蛙打断两行哈气，给近战打开破绽',
    tags: ['首领', '哈气打断', '近战爆发'],
    boss: 'bossCat',
    startHeat: 540,
    cards: ['milkfrog', 'dragon', 'shieldDog', 'manbo', 'capybara', 'tailorCat'],
    waves: [
      { name: '门外有动静', at: 4, tip: '在首领附近部署高雅人士，奶蛙分两行放。', spawns: [
        { enemy: 'sticker', row: 0, count: 2, gap: 3 },
        { enemy: 'sticker', row: 4, count: 2, gap: 4, delay: 2 },
      ] },
      { name: '走廊回声', at: 31, spawns: [
        { enemy: 'hissCat', row: 1, count: 2, gap: 5 },
        { enemy: 'mirrorDog', row: 3, count: 2, gap: 5, delay: 2 },
        { enemy: 'bananaBug', row: 2, count: 2, gap: 3, delay: 4 },
      ] },
      { name: '醒都醒了', at: 62, tip: '红色预警行上的奶蛙才能打断首领，留意技能冷却。', spawns: [
        { enemy: 'rewindFrog', row: 2, count: 2, gap: 5 },
        { enemy: 'hissCat', row: 4, count: 2, gap: 4, delay: 1 },
        { enemy: 'manboBug', row: 0, count: 2, gap: 3, delay: 4 },
      ] },
      { name: '最后一次查房', at: 95, spawns: [
        { enemy: 'mirrorDog', row: 1, count: 2, gap: 5 },
        { enemy: 'hissCat', row: 3, count: 2, gap: 5 },
        { enemy: 'sticker', row: 2, count: 3, gap: 2, delay: 3 },
        { enemy: 'meowl', row: 4, count: 1, gap: 1, delay: 6 },
        { enemy: 'niulai', row: 0, count: 1, gap: 1, delay: 9 },
      ] },
    ],
    terrain: { '0,4': 'frost', '4,4': 'frost', '0,1': 'ore', '4,1': 'ore' },
    legend: ['frost', 'ore'],
    intro: [
      '圆头耄耋会提前亮出两条哈气路线。在任一红色预警行上点奶蛙技能，即可打断两行哈气。',
      '半血后会交替使出贴地猫扑。让耐打的守卫挡在最前面，等它扑完再追打破绽。',
      '打断后有 4 秒双倍伤害。让高雅人士和刀盾靠近首领，半血后留好技能应对更频繁的哈气。',
    ],
    challenge: { name: '今晚别哈气', description: '通关时用奶蛙打断首领至少 2 次。', stat: 'hissInterrupts', target: 2, unit: '次哈气打断' },
  },
  {
    id: 7,
    name: '高雅人士请走这边',
    subtitle: '借弹簧垫滑步谢幕，把客人送往隔壁路线',
    tags: ['弹簧垫', '滑步换线'],
    arena: 'spring',
    startHeat: 595,
    fixedCards: ['dragon', 'shieldDog'],
    cards: ['dragon', 'shieldDog', 'milkfrog', 'bananaCat', 'manbo'],
    selectableCards: ['milkfrog', 'bananaCat', 'bibiRab', 'manbo', 'capybara', 'tailorCat', 'rooster'],
    deckSize: 5,
    waves: [
      { name: '试试弹力', at: 4, tip: '薄荷色弹簧垫会把踩中的敌人弹回去。高雅人士第三击能把敌人送往邻行。', spawns: [
        { enemy: 'sticker', row: 1, count: 3, gap: 1.7 },
        { enemy: 'sticker', row: 3, count: 3, gap: 1.7, delay: 1 },
      ] },
      { name: '弹到隔壁', at: 32, spawns: [
        { enemy: 'bananaBug', row: 2, count: 2, gap: 3 },
        { enemy: 'mirrorDog', row: 1, count: 1, gap: 1, delay: 2 },
        { enemy: 'sticker', row: 0, count: 3, gap: 1.8, delay: 4 },
      ] },
      { name: '反弹再反弹', at: 62, tip: '高雅人士第三击能同时扫到成团敌人。在弹簧垫附近，记得让邻行的守卫接应。', spawns: [
        { enemy: 'rewindFrog', row: 3, count: 2, gap: 4 },
        { enemy: 'sticker', row: 3, count: 3, gap: 2, delay: 1 },
        { enemy: 'hissCat', row: 0, count: 2, gap: 4, delay: 3 },
      ] },
      { name: '弹力极限', at: 103, spawns: [
        { enemy: 'mirrorDog', row: 2, count: 2, gap: 4 },
        { enemy: 'sticker', row: 1, count: 4, gap: 1.2 },
        { enemy: 'manboBug', row: 4, count: 3, gap: 2, delay: 2 },
        { enemy: 'rewindFrog', row: 0, count: 1, gap: 1, delay: 5 },
      ] },
    ],
    terrain: { '1,4': 'springboard', '2,5': 'springboard', '3,4': 'springboard', '0,2': 'ore', '4,2': 'ore' },
    legend: ['springboard', 'ore'],
    intro: ['敌人踩中弹簧垫会被向右弹回并眩晕。「优雅谢幕」命中弹簧垫附近的敌人时，可以把它们送往邻行。',
      '高雅人士守住弹簧垫落点，刀盾去邻行接应。',],
    challenge: { name: '弹飞全场', description: '通关时累计弹飞至少 8 只敌人。', stat: 'springBounces', target: 8, unit: '次弹飞' },
  },
  {
    id: 8,
    name: '香蕉猫的眼泪攻势',
    subtitle: '点击中央水管提前放水，把敌人冲进奶蛙的攻击线',
    tags: ['水管冲流', '时机布防'],
    arena: 'pipe',
    startHeat: 600,
    fixedCards: ['bananaCat', 'milkfrog'],
    cards: ['bananaCat', 'milkfrog', 'shieldDog', 'manbo', 'tailorCat'],
    selectableCards: ['shieldDog', 'dragon', 'bibiRab', 'manbo', 'capybara', 'tailorCat', 'rooster'],
    deckSize: 5,
    waves: [
      { name: '试水 · 放一只看看', at: 4, tip: '等敌人走上蓝色水管，空手点击管面提前放水。邻行摆奶蛙接住它。', spawns: [
        { enemy: 'sticker', row: 2, count: 5, gap: 2.8, entryCol: 7 },
        { enemy: 'bananaBug', row: 1, count: 2, gap: 4, delay: 14 },
      ] },
      { name: '淋成落汤鸡', at: 33, spawns: [
        { enemy: 'sticker', row: 2, count: 3, gap: 3.5 },
        { enemy: 'mirrorDog', row: 0, count: 2, gap: 4, delay: 2 },
        { enemy: 'sticker', row: 3, count: 3, gap: 3, delay: 8 },
      ] },
      { name: '借水冲线', at: 72, tip: '冲水也会淋湿水管旁的守卫，让他们短暂慢下来。', spawns: [
        { enemy: 'rewindFrog', row: 2, count: 2, gap: 5 },
        { enemy: 'bananaBug', row: 2, count: 2, gap: 4, delay: 2 },
        { enemy: 'hissCat', row: 0, count: 2, gap: 4, delay: 5 },
      ] },
      { name: '水龙头全开', at: 97, spawns: [
        { enemy: 'mirrorDog', row: 2, count: 2, gap: 5 },
        { enemy: 'sticker', row: 1, count: 4, gap: 1.5 },
        { enemy: 'meowl', row: 3, count: 2, gap: 8, delay: 5 },
      ] },
    ],
    terrain: { '2,2': 'waterpipe', '2,3': 'waterpipe', '2,4': 'waterpipe', '2,5': 'waterpipe', '2,6': 'waterpipe', '0,1': 'ore', '4,1': 'ore' },
    legend: ['waterpipe', 'ore'],
    intro: ['中央水管约每 16 秒自动冲水。管上有敌人时，空手点击蓝色管面可提前放水，随后重新计时。',
      '水流会把管道附近的敌人冲到相邻行。利用水流汇线，让奶蛙在后方逐个击破。'],
    challenge: { name: '一冲冲一排', description: '通关时用水流把至少 5 只敌人冲进奶蛙的攻击行。', stat: 'pipeHits', target: 5, unit: '次水流命中' },
  },
  {
    id: 9,
    name: '猫师傅赶工中',
    subtitle: '先救一只破工具箱，再靠维修顶住加急订单',
    tags: ['工具箱滚动', '猫师傅维修'],
    arena: 'toolbox',
    startHeat: 540,
    fixedCards: ['tailorCat', 'shieldDog'],
    cards: ['tailorCat', 'shieldDog', 'rooster', 'milkfrog', 'bananaCat'],
    selectableCards: ['milkfrog', 'dragon', 'bananaCat', 'bibiRab', 'manbo', 'capybara', 'rooster'],
    deckSize: 5,
    waves: [
      { name: '抢修 · 中路漏油', at: 5, tip: '中路工具箱已损坏。在它旁边放猫师傅，等修好再接冲来的敌人。', spawns: [
        { enemy: 'sticker', row: 2, count: 3, gap: 3, entryCol: 7 },
        { enemy: 'sticker', row: 1, count: 3, gap: 3, delay: 10 },
        { enemy: 'sticker', row: 3, count: 2, gap: 3, delay: 13 },
      ] },
      { name: '加急订单', at: 34, spawns: [
        { enemy: 'mirrorDog', row: 2, count: 2, gap: 5 },
        { enemy: 'rewindFrog', row: 1, count: 2, gap: 4, delay: 2 },
        { enemy: 'bananaBug', row: 3, count: 2, gap: 4, delay: 4 },
      ] },
      { name: '工具箱快没血了', at: 65, tip: '把猫师傅放在工具箱两格内，它会优先修好工具箱，再治疗守卫。', spawns: [
        { enemy: 'manboBug', row: 2, count: 3, gap: 3 },
        { enemy: 'sticker', row: 0, count: 3, gap: 2 },
        { enemy: 'hissCat', row: 4, count: 2, gap: 4, delay: 3 },
      ] },
      { name: '今日最后一单', at: 98, spawns: [
        { enemy: 'mirrorDog', row: 2, count: 2, gap: 5 },
        { enemy: 'rewindFrog', row: 3, count: 2, gap: 4 },
        { enemy: 'sticker', row: 1, count: 4, gap: 1.4, delay: 2 },
        { enemy: 'sticker', row: 2, count: 2, gap: 2.5, delay: 5 },
      ] },
    ],
    terrain: { '1,6': 'toolbox', '3,6': 'toolbox', '2,5': 'toolbox', '0,1': 'ore', '4,1': 'ore' },
    legend: ['toolbox', 'ore'],
    intro: ['中央工具箱开局只有一半耐久。工具箱被撞时会向档案馆滚动，也会震退敌人。',
      '猫师傅会先修附近损坏的工具箱，再修复守卫。鸡哥的球可以隔着工具箱攻击。'],
    challenge: { name: '箱子立大功', description: '通关时让工具箱累计挡住敌人至少 10 秒。', stat: 'toolboxBlocks', target: 10, unit: '秒阻挡时间' },
  },
  {
    id: 10,
    name: '全场都在曼波',
    subtitle: '听节拍布阵，让曼波带着全队一起快攻',
    tags: ['全队快攻', '节拍配合'],
    arena: 'ensemble',
    startHeat: 675,
    fixedCards: ['manbo'],
    cards: ['manbo', 'milkfrog', 'dragon', 'shieldDog', 'rooster', 'bananaCat'],
    selectableCards: ['milkfrog', 'dragon', 'shieldDog', 'bananaCat', 'bibiRab', 'capybara', 'tailorCat', 'rooster'],
    deckSize: 6,
    waves: [
      { name: '四四拍', at: 4, tip: '每六秒一个强拍。强拍时曼波会给附近守卫加速，攒满三人就触发全队快攻。', spawns: [
        { enemy: 'sticker', row: 1, count: 3, gap: 2 },
        { enemy: 'sticker', row: 3, count: 3, gap: 2, delay: 2 },
      ] },
      { name: '副歌来了', at: 33, spawns: [
        { enemy: 'manboBug', row: 2, count: 3, gap: 3 },
        { enemy: 'mirrorDog', row: 0, count: 2, gap: 5, delay: 3 },
        { enemy: 'bananaBug', row: 4, count: 2, gap: 4, delay: 5 },
      ] },
      { name: '全场合唱', at: 64, battleItems: true, tip: '曼波附近的守卫越多，强拍时触发全队快攻越容易。', spawns: [
        { enemy: 'rewindFrog', row: 1, count: 2, gap: 5 },
        { enemy: 'hissCat', row: 3, count: 1, gap: 5 },
        { enemy: 'stinkyPenguin', row: 3, count: 1, gap: 1, delay: 5 },
        { enemy: 'meowl', row: 1, count: 1, gap: 1, delay: 7 },
      ] },
      { name: '返场安可', at: 106, battleItems: true, spawns: [
        { enemy: 'mirrorDog', row: 2, count: 2, gap: 4 },
        { enemy: 'manboBug', row: 0, count: 3, gap: 2 },
        { enemy: 'sticker', row: 4, count: 5, gap: 1.5, delay: 2 },
        { enemy: 'rewindFrog', row: 1, count: 3, gap: 4, delay: 4 },
      ] },
    ],
    terrain: { '0,2': 'ore', '4,2': 'ore' },
    legend: ['ore'],
    intro: ['每隔六秒一个强拍，曼波会让相邻一格内的守卫加速。',
      '一次强拍至少加速三名守卫时，全队获得一段更强的短时快攻。把阵容围着曼波摆开。',
      '后两波普通地面敌人可能掉落战场道具。只有经过的普通地面敌人能拾取，每波最多掉落两件。'],
    challenge: { name: '全场一起快攻', description: '通关时触发至少 3 次曼波全队快攻。', stat: 'musicBursts', target: 3, unit: '次全队快攻' },
  },
  ...ENCORE_LEVELS,
];

/** Campaign order keeps stable level IDs so existing stars, medals, and decks stay attached. */
export const CAMPAIGN_ORDER = [1, 2, 4, 7, 8, 5, 9, 10, 3, 6, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] as const;

export function campaignBosses(level: LevelDef) {
  return level.boss ? [level.boss] : level.waves.flatMap((wave) => wave.boss ? [wave.boss] : []);
}

export function campaignLevel(order: number) {
  const id = CAMPAIGN_ORDER[order - 1];
  return LEVELS.find((level) => level.id === id);
}

export function campaignPosition(levelId: number) {
  return CAMPAIGN_ORDER.indexOf(levelId as (typeof CAMPAIGN_ORDER)[number]) + 1;
}

/** 后续扩展预留：正式版 12+ 角色 / 12+ 普通敌人 / 5 章 20 关 */
export const ROADMAP = [
  '后续关卡：引入飞行阻挡、跳格与潜伏敌人，扩充地形组合。',
  '失控进化刀盾首领战：岩盾扛伤 + 召狗，半血切疾风扑标记行。',
  '巨型 Meowl 首领战：两行盘旋偷热度，俯冲落地打标记返还资源。',
  '无尽模式、限定挑战、单位试炼与三星条件复盘。',
];
