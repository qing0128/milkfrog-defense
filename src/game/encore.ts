import type { LevelDef, Wave, WaveSpawn } from './types';

const enemy = (id: string, row: number, count: number, gap = 2.8, delay = 0): WaveSpawn =>
  ({ enemy: id, row, count, gap, delay });

const supply = { '0,2': 'ore', '2,1': 'ore', '4,2': 'ore' } as const;
const cards = ['milkfrog', 'shieldDog', 'fatDudu', 'rooster', 'manbo', 'tailorCat'];
const bases = { cards, terrain: supply, legend: ['ore'] as LevelDef['legend'] };
const wave = (at: number, name: string, spawns: WaveSpawn[], details: Partial<Wave> = {}): Wave =>
  ({ at, name, spawns, ...details });

export const ENCORE_LEVELS: LevelDef[] = [
  {
    ...bases, id: 11, name: '回旋球场', subtitle: '第三击把成团的敌人打散', startHeat: 770,
    arena: 'court', tags: ['肥嘟嘟', '抱团敌人'],
    intro: ['把肥嘟嘟放在中路后排。敌人排成一串时，第三个笑泡会打到更多目标。'],
    waves: [
      wave(7, '中路试投', [enemy('sticker', 2, 5, 1.5)]),
      wave(32, '双边夹击', [enemy('bananaBug', 1, 3), enemy('sticker', 3, 5, 1.6)]),
      wave(64, '拥挤的球场', [enemy('mirrorDog', 2, 2, 5), enemy('sticker', 2, 6, 1.3, 2), enemy('bananaBug', 0, 2), enemy('hissCat', 4, 2)]),
    ],
  },
  {
    ...bases, id: 12, name: '牛来冲线', subtitle: '看见牛来半血就准备接冲锋', startHeat: 820,
    tags: ['牛来', '残血冲锋'], intro: ['牛来半血会加速 3 秒。让远程先打掉一半生命，用前排截住冲刺。'],
    waves: [
      wave(8, '一声妈妈', [enemy('niulai', 2, 1), enemy('sticker', 1, 3), enemy('sticker', 3, 3, 2.8, 5)]),
      wave(37, '两路冲刺', [enemy('niulai', 1, 1), enemy('niulai', 3, 1, 3, 7), enemy('bananaBug', 2, 3)]),
      wave(68, '外线冲锋', [enemy('niulai', 0, 1), enemy('niulai', 4, 1), enemy('hissCat', 2, 2, 4), enemy('sticker', 3, 4, 1.7)]),
    ],
  },
  {
    ...bases, id: 13, name: '企鹅入场', subtitle: '看到紫色波纹，凑企鹅就要加速', startHeat: 800,
    tags: ['凑企鹅', '进场加速'], intro: ['凑企鹅出场喊「咕咕嘎嘎」，走到第七列附近才加速。把阻挡布在加速点的后方。'],
    waves: [
      wave(7, '企鹅先到', [enemy('stinkyPenguin', 2, 3, 5)]),
      wave(30, '鹅鸣接力', [enemy('stinkyPenguin', 1, 3), enemy('stinkyPenguin', 3, 3, 3, 4), enemy('sticker', 2, 2)]),
      wave(59, '左右散开', [enemy('stinkyPenguin', 0, 2), enemy('stinkyPenguin', 4, 2, 3.5, 2), enemy('bananaBug', 2, 3), enemy('hissCat', 3, 2)]),
    ],
  },
  {
    ...bases, id: 14, name: '狗奶护送', subtitle: '先识别无敌光环，再打首领', startHeat: 1000,
    tags: ['野生狗奶', '首领'], intro: ['第一波会演示野生狗奶。看到绿光，等 3 秒无敌结束再集中输出。末波留意巨型奶蛙的金色标记。'],
    waves: [
      wave(8, '绿光示范', [enemy('sticker', 2, 4, 3)], { demoItem: 'dogMilk', demoRow: 2 }),
      wave(35, '护盾接力', [enemy('stinkyPenguin', 1, 2), enemy('niulai', 3, 1), enemy('sticker', 2, 4)], { battleItems: true }),
      wave(66, '巨型奶蛙督战', [enemy('sticker', 0, 3), enemy('bananaBug', 4, 2)], { boss: 'bossFrog', bossHp: .72, battleItems: true }),
    ],
  },
  {
    ...bases, id: 15, name: '春秋倒带', subtitle: '回溯只影响拾取道具的敌人', startHeat: 840,
    tags: ['春秋肠', '回溯血量'], intro: ['蓝光敌人会回到约 3 秒前的位置和血量。让远程在同一行续上输出。'],
    waves: [
      wave(8, '第一次倒带', [enemy('stinkyPenguin', 2, 3, 4)], { demoItem: 'sausage', demoRow: 2 }),
      wave(33, '错开两线', [enemy('rewindFrog', 1, 2, 4), enemy('sticker', 3, 4, 2.4)], { battleItems: true }),
      wave(63, '倒带夹击', [enemy('rewindFrog', 2, 3, 3.5), enemy('mirrorDog', 3, 2), enemy('stinkyPenguin', 0, 2), enemy('bananaBug', 4, 2)], { battleItems: true }),
    ],
  },
  {
    ...bases, id: 16, name: '菊花跃迁', subtitle: '入口附近也要留防线', startHeat: 860,
    tags: ['菊花饮料', '位移'], intro: ['金光意味着敌人会朝档案馆前冲 1.5 格。把第二道防线留在前排身后。'],
    waves: [
      wave(7, '金光示范', [enemy('sticker', 2, 4)], { demoItem: 'chrysanthemum', demoRow: 2 }),
      wave(32, '双路突进', [enemy('niulai', 1, 1), enemy('stinkyPenguin', 3, 3), enemy('sticker', 2, 4)], { battleItems: true }),
      wave(61, '贴近入口', [enemy('bananaBug', 0, 3), enemy('stinkyPenguin', 4, 3), enemy('mirrorDog', 2, 2), enemy('sticker', 2, 4, 2, 4)], { battleItems: true }),
    ],
  },
  {
    ...bases, id: 17, name: '空地夹击', subtitle: '先看高空，再留奶蛙技能打断哈气', startHeat: 1080,
    tags: ['Meowl', '首领'], intro: ['奶蛙和曼波都能打高空。首领登场后，预警行里的奶蛙可以打断两行哈气。'],
    waves: [
      wave(8, '先练防空', [enemy('meowl', 2, 2, 6), enemy('sticker', 1, 3)]),
      wave(33, '地面跟进', [enemy('meowl', 1, 2, 8), enemy('stinkyPenguin', 3, 3), enemy('bananaBug', 4, 2)]),
      wave(66, '耄耋与空袭', [enemy('meowl', 2, 2, 8), enemy('sticker', 0, 3)], { boss: 'bossCat', bossHp: .76, battleItems: true }),
    ],
  },
  {
    ...bases, id: 18, name: '水管换线', subtitle: '用水流重新分配敌人的路线', startHeat: 1000,
    arena: 'pipe', tags: ['水管', '换线'], legend: ['ore', 'waterpipe'],
    terrain: { ...supply, '2,4': 'waterpipe', '2,5': 'waterpipe', '2,6': 'waterpipe' },
    intro: ['蓝色水管定期冲水。敌人走到管面、冷却就绪时，空手点水管可提前把它冲到有火力的邻行。'],
    waves: [
      wave(8, '入管练习', [{ ...enemy('sticker', 2, 5), entryCol: 7 }]),
      wave(34, '两边接应', [enemy('stinkyPenguin', 2, 4), enemy('hissCat', 1, 2), enemy('bananaBug', 3, 2)]),
      wave(66, '水流抢道', [enemy('niulai', 2, 2, 8), enemy('rewindFrog', 3, 2), enemy('sticker', 0, 4), enemy('sticker', 4, 4, 2, 3)], { battleItems: true }),
    ],
  },
  {
    ...bases, id: 19, name: '冰面夜班', subtitle: '趁冰面拖慢地面怪，腾手处理标记', startHeat: 1130,
    tags: ['冰面', '首领'], legend: ['ore', 'frost'],
    terrain: { ...supply, '0,5': 'frost', '1,6': 'frost', '2,6': 'frost', '3,6': 'frost', '4,5': 'frost' },
    intro: ['冰面让地面敌人减速。末波巨型奶蛙会预警滚泡与砸泡，留一次移防给被点名的守卫。'],
    waves: [
      wave(8, '滑进夜班', [enemy('niulai', 0, 1), enemy('stinkyPenguin', 2, 3), enemy('niulai', 4, 1)]),
      wave(35, '冰线混战', [enemy('rewindFrog', 1, 2), enemy('meowl', 3, 2, 7), enemy('mirrorDog', 2, 2)], { battleItems: true }),
      wave(67, '冰面巨蛙', [enemy('sticker', 1, 4), enemy('stinkyPenguin', 4, 2, 4, 5)], { boss: 'bossFrog', bossHp: .95, battleItems: true }),
    ],
  },
  {
    ...bases, id: 20, name: '档案馆总攻', subtitle: '四波混编，最后迎战圆头耄耋', startHeat: 1260,
    tags: ['全路混编', '首领'], legend: ['ore', 'frost', 'crate'],
    terrain: { ...supply, '0,6': 'crate', '4,6': 'crate', '1,5': 'frost', '3,5': 'frost' },
    intro: ['开场铺三条中路，再往外补。敌人会交替使用道具，最后一波拿奶蛙打断耄耋哈气。'],
    waves: [
      wave(8, '三路试探', [enemy('sticker', 1, 4), enemy('stinkyPenguin', 2, 3), enemy('bananaBug', 3, 3)]),
      wave(32, '外线突围', [enemy('niulai', 0, 1), enemy('niulai', 4, 1), enemy('meowl', 2, 2, 7)], { battleItems: true }),
      wave(59, '故障混编', [enemy('mirrorDog', 1, 2), enemy('rewindFrog', 3, 2), enemy('manboBug', 2, 3), enemy('stinkyPenguin', 4, 2)], { battleItems: true }),
      wave(91, '档案馆决战', [enemy('meowl', 1, 2, 8), enemy('stinkyPenguin', 3, 2), enemy('hissCat', 0, 2, 4, 7)], { boss: 'bossCat', bossHp: 1.06, battleItems: true }),
    ],
  },
];
