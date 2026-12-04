/**
 * 无渲染逻辑仿真测试：用假 Sfx 驱动 Game，验证部署、技能、合成、Meowl、首领、暂停、结算与存档。
 * 运行：npx esbuild sim/simtest.ts --bundle --platform=node --format=esm --outfile=sim/simtest.mjs && node sim/simtest.mjs
 */
import { Game, cellCX, rowCY } from '../src/game/game';
import { AIR_DAMAGE, DEMON_RIFT_DAMAGE, ENEMY_DEFS, FROG_AIR_DAMAGE, FROG_FUSION_REFUND, FROG_WINDUP, LEVELS, MEOWL_GROUND_TIME, TAILOR_CHANNEL_TIME, UNIT_DEFS } from '../src/game/data';
import { createEndlessWave, ENDLESS_LEVEL } from '../src/game/endless';
import { loadEndlessCheckpoint, loadSave, parseSave, writeEndlessCheckpoint, writeSave } from '../src/game/save';
import { BOARD_X } from '../src/game/types';
import type { GameEvent } from '../src/game/game';
import type { Enemy, Unit } from '../src/game/types';
import {
  ARCADE_DEFS, ARCADE_IDS, BOUNCE_LAUNCHER, CATCH_DURATION, MATCH_MOVES, MATCH_SIZE,
  MATCH_TARGET_SCORE, PIPE_FLOW_TIME, PIPE_SIZE, REVERSE_ENEMY_INFO, REVERSE_GUARD_INFO, applyArcadeInput,
  createArcade, findMatchCells, hasMatchMove, rotatePipeMask, tracePipes, updateArcade,
  type ArcadeState, type MatchState,
} from '../src/game/arcade';

// localStorage 桩，用于测试存档
const memory: Record<string, string> = {};
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => (k in memory ? memory[k] : null),
  setItem: (k: string, v: string) => {
    memory[k] = v;
  },
  removeItem: (k: string) => {
    delete memory[k];
  },
  clear: () => {
    for (const k of Object.keys(memory)) delete memory[k];
  },
  key: () => null,
  length: 0,
} as unknown as Storage;

const noop = () => {};
const fakeSfx = new Proxy(
  {},
  {
    get: () => noop,
  },
) as unknown as Game['sfx'];

let failures = 0;
function check(name: string, cond: boolean, extra = '') {
  if (cond) console.log(`  PASS ${name}`);
  else {
    failures++;
    console.log(`  FAIL ${name} ${extra}`);
  }
}

function newGame(): { g: Game; events: GameEvent[] } {
  const events: GameEvent[] = [];
  const g = new Game(fakeSfx);
  g.onEvent = (e) => events.push(e);
  return { g, events };
}

function run(g: Game, seconds: number, step = 1 / 60, onTick?: (t: number) => void) {
  let t = 0;
  while (t < seconds && g.state === 'playing') {
    g.update(step);
    t += step;
    onTick?.(t);
  }
  return t;
}

function deploy(g: Game, id: string, row: number, col: number) {
  if (g.cardSelected !== id) g.selectCard(id);
  g.clickAt(cellCX(col), rowCY(row));
}

/* ---------------------------------- 基础用例 ---------------------------------- */

console.log('\n[1] 部署 / 热度 / 冷却反馈');
{
  const { g, events } = newGame();
  g.startLevel(1);
  const startingHeat = g.heat;
  check('首关开局可放一只奶蛙和三只小刀盾', startingHeat >= UNIT_DEFS.milkfrog.cost + 3 * UNIT_DEFS.shieldDog.cost);
  deploy(g, 'milkfrog', 2, 2);
  check('奶蛙部署成功', g.units.length === 1 && g.units[0].defId === 'milkfrog');
  check('部署扣除奶蛙费用', g.heat === startingHeat - UNIT_DEFS.milkfrog.cost, `heat=${g.heat}`);
  check('卡牌进入冷却', (g.cardCds.milkfrog ?? 0) > 0);
  events.length = 0;
  deploy(g, 'shieldDog', 2, 2);
  const toast = events.find((e) => e.type === 'toast');
  check('同格部署给出反馈', !!toast && toast.type === 'toast' && toast.text.includes('已经有守卫'));
  g.addHeat(100);
  deploy(g, 'shieldDog', 1, 1);
  check('第二只守卫部署成功', g.units.length === 2);
  check('失败部署免扣费，成功部署只扣一次', g.heat === startingHeat + 100 - UNIT_DEFS.milkfrog.cost - UNIT_DEFS.shieldDog.cost, `heat=${g.heat}`);
  g.restart();
  check('重开后清空单位', g.units.length === 0);
  check('重开后热度复位', g.heat === startingHeat && g.time === 0);
}

console.log('\n[2] 奶蛙技能打断与冷却防连点');
{
  const { g, events } = newGame();
  g.startLevel(1);
  g.addHeat(500);
  deploy(g, 'milkfrog', 2, 2);
  const frog = g.units[0];
  const e = (g as unknown as { spawnEnemy: (id: string, row: number) => void });
  e.spawnEnemy('hissCat', 2);
  const cat = g.enemies[g.enemies.length - 1];
  cat.x = cellCX(4);
  cat.state = 'charge';
  cat.stateT = 1.8;
  cat.chargeT = 1.8;
  g.selectedUnitId = frog.id;
  g.useSkill(frog);
  check('大招先锁定目标并蓄力', frog.frogShot?.skill === true && frog.frogShot.target === cat.id && cat.hp === cat.maxHp);
  run(g, FROG_WINDUP + 0.05);
  check('蓄力敌人被打断', cat.state === 'stun', cat.state);
  check('技能进入冷却', frog.skillTimer > 10);
  const cdBefore = frog.skillTimer;
  events.length = 0;
  g.useSkill(frog);
  const t = events.find((x) => x.type === 'toast' && x.text.includes('冷却'));
  check('冷却中点击有反馈', !!t);
  check('冷却时间未被重置', Math.abs(frog.skillTimer - cdBefore) < 0.001);
}

console.log('\n[奶蛙右向单体攻击与联动]');
{
  const { g } = newGame();
  g.startLevel(1);
  deploy(g, 'milkfrog', 2, 4);
  const frog = g.units[0];
  const setup = g as unknown as {
    spawnEnemy: (id: string, row: number) => void;
    fireFrog: (u: Unit, e: Enemy, skill: boolean) => void;
    cueFrog: (manbo: Unit, frog: Unit) => void;
    enemyHitGuard: (e: Enemy, unit: Unit) => void;
    resultData: (win: boolean) => { feats: Record<string, number> };
  };
  const makeEnemy = (id: string, row: number, x: number) => {
    setup.spawnEnemy(id, row);
    const enemy = g.enemies.at(-1)!;
    enemy.x = x;
    return enemy;
  };
  const behind = makeEnemy('sticker', 2, cellCX(0));
  const far = makeEnemy('hissCat', 2, cellCX(8));
  const side = makeEnemy('sticker', 1, cellCX(4));
  const owl = makeEnemy('meowl', 2, cellCX(7));
  run(g, 0.4);
  check('奶蛙先转向蓄力并锁定前方单个敌人', frog.state === 'attack' && frog.frogShot?.target === owl.id);
  run(g, 0.16);
  const damage = UNIT_DEFS.milkfrog.dmg;
  check('普攻不会击中身后或其他行', behind.hp === behind.maxHp && side.hp === side.maxHp);
  check('普攻只打前方最近一个目标，空中伤害为 75%', far.hp === far.maxHp && owl.maxHp - owl.hp === Math.round(damage * FROG_AIR_DAMAGE));
  far.state = 'charge';
  far.stateT = 2;
  g.useSkill(frog);
  check('主动技优先锁定蓄力目标', frog.frogShot?.target === far.id);
  const firstRelease = frog.frogShot!.at;
  setup.cueFrog({ ...frog, id: 999, defId: 'manbo' }, frog);
  setup.cueFrog({ ...frog, id: 998, defId: 'manbo' }, frog);
  check('曼波仅催笑一次', Math.abs(firstRelease - frog.frogShot!.at - 0.14) < 0.001);
  run(g, FROG_WINDUP + 0.04);
  check('主动技只打断一个目标并挂金色笑泡', far.laughMark?.left === 3 && far.laughMark.golden
    && far.maxHp - far.hp === 70 && behind.hp === behind.maxHp && owl.maxHp - owl.hp === Math.round(damage * FROG_AIR_DAMAGE));
  const guard = { ...frog, defId: 'rockShield', hp: 1000 };
  setup.enemyHitGuard(far, guard);
  setup.enemyHitGuard(far, guard);
  check('岩盾借泡一次减伤，同一标记不会重复触发', Math.abs(1000 - guard.hp - far.def.dmg * 0.75 * 1.55) < 0.001
    && Number(far.laughMark?.left) === 2 && g.effects.some((effect) => effect.kind === 'frogGuard'));
  far.laughMark!.left = 3;
  for (let i = 0; i < 3; i++) setup.fireFrog(frog, far, false);
  check('同一目标连续引爆三粒笑泡计入成就', setup.resultData(false).feats.frogFullMarks === 1);
  frog.skillTimer = 0;
  frog.state = 'idle';
  far.state = 'charge';
  g.useSkill(frog);
  far.x = cellCX(0);
  run(g, 0.04);
  check('锁定目标绕到左侧后大招取消并保留冷却', !frog.frogShot && frog.skillTimer === 0);
}

console.log('\n[卡皮巴拉三档水浪与成就迁移]');
{
  const { g, events } = newGame();
  g.startLevel(3);
  deploy(g, 'milkfrog', 1, 4);
  deploy(g, 'capybara', 2, 4);
  const [frog, capy] = g.units;
  const setup = g as unknown as {
    spawnEnemy: (id: string, row: number) => void;
    hurtGuard: (u: Unit, damage: number) => void;
    damageEnemy: (e: Enemy, damage: number) => void;
    resultData: (win: boolean) => { feats: Record<string, number> };
  };
  setup.spawnEnemy('mirrorDog', 2);
  const enemy = g.enemies.at(-1)!;
  enemy.x = cellCX(5);
  enemy.state = 'charge';
  setup.hurtGuard(capy, 16);
  setup.hurtGuard(capy, 16);
  check('同秒连击只蓄一格水', capy.water === 1);
  g.useSkill(capy);
  check('卡皮巴拉没有主动技能，未满水不会泼浪', !UNIT_DEFS.capybara.skill && capy.water === 1);
  g.time += 1.01;
  setup.hurtGuard(capy, 16);
  g.time += 1.01;
  setup.hurtGuard(capy, 16);
  const before = enemy.x;
  g.update(1 / 60);
  check('满三格后自动喷出并击退，邻行奶蛙接应时自动换行',
    enemy.x > before && Number(enemy.row) === 1 && Number(capy.water) === 0);
  check('满水送来的敌人优先分给右向奶蛙', enemy.frogDelivery?.to === frog.id && g.frogTarget(frog)?.id === enemy.id);
  setup.damageEnemy(enemy, 999);
  check('换行后及时击杀计入联动', setup.resultData(false).feats.washFinishes === 1
    && events.some((event) => event.type === 'reaction' && event.key === 'splash'));
  const oldSave = parseSave({ v: 1, best: { 3: 3, 6: 3 }, challenges: { 2: true } });
  check('旧存档补记双首领与挑战成就进度', oldSave.achievements?.unlocked.includes('boss-pair') === true
    && oldSave.achievements.challenges === 1 && oldSave.achievements.threeStars === 2);
}

console.log('\n[两场首领重招]');
for (const level of [3, 6]) {
  const { g } = newGame();
  g.startLevel(level);
  deploy(g, 'shieldDog', 2, 3);
  g.addHeat(150);
  deploy(g, 'dragon', 2, 4);
  const back = g.units[0];
  const front = g.units[1];
  const setup = g as unknown as {
    spawnBoss: (id: string) => void;
    tryBossMove: (boss: Enemy) => boolean;
    releaseBossAttack: (boss: Enemy) => void;
  };
  setup.spawnBoss(level === 3 ? 'bossFrog' : 'bossCat');
  const boss = g.boss!;
  boss.phase = 2;
  boss.chargeRows = [2, 1];
  check('半血重招预警至少两秒', setup.tryBossMove(boss) && boss.chargeT >= 2);
  const health = [back.hp, front.hp];
  setup.releaseBossAttack(boss);
  if (level === 3) check('砸泡命中两个预警格并短时减速', health[0] - back.hp === 55 && health[1] - front.hp === 55 && back.wetT > 0);
  else check('猫扑只伤最前面的守卫并露出破绽', back.hp === health[0] && health[1] - front.hp === 90 && boss.weakT > 0);
  boss.chargeRows = [2, 1];
  check('两个重招之间穿插普通攻击', !setup.tryBossMove(boss));
  check('新招预警至少 2.5 秒', setup.tryBossMove(boss) && boss.chargeT >= 2.5
    && boss.move === (level === 3 ? 'bubbleRoll' : 'backSwipe'));
  const beforeNewMove = [back.hp, front.hp];
  if (level === 6) {
    g.selectedUnitId = back.id;
    g.beginMove();
    g.clickAt(cellCX(back.col + 1), rowCY(back.row - 1));
  }
  setup.releaseBossAttack(boss);
  check(level === 3 ? '滚泡只命中预警行最前排' : '斜向移防可躲回身抓',
    back.hp === beforeNewMove[0] && front.hp === beforeNewMove[1] - (level === 3 ? 78 : 52));
}

console.log('\n[3] 小刀盾双路线合成');
{
  const { g } = newGame();
  g.startLevel(1);
  g.addHeat(500);
  deploy(g, 'shieldDog', 1, 3);
  run(g, 5);
  deploy(g, 'shieldDog', 1, 4);
  const a = g.units.find((u) => u.col === 3)!;
  check('可合成判定', g.canMerge(a));
  g.mergeRoute(a, 'rock', true);
  const rock = g.units.find((u) => u.defId === 'rockShield');
  check('岩盾生成在保留格', !!rock && rock.row === 1 && rock.col === 3);
  check('另一格腾空', !g.units.some((u) => u.col === 4));
  g.addHeat(500);
  run(g, 6);
  deploy(g, 'shieldDog', 3, 3);
  run(g, 5);
  deploy(g, 'shieldDog', 3, 4);
  const b = g.units.find((u) => u.row === 3 && u.col === 4)!;
  g.mergeRoute(b, 'wind', false);
  const wind = g.units.find((u) => u.defId === 'windShield');
  check('疾风生成在相邻格', !!wind && wind.col === 3);
  check('岩盾减伤属性', UNIT_DEFS.rockShield.hp === 1800);
}

console.log('\n[4] Meowl 俯冲偷热度与击杀返还');
{
  const { g } = newGame();
  g.startLevel(2);
  g.addHeat(100);
  const e = (g as unknown as { spawnEnemy: (id: string, row: number) => void });
  e.spawnEnemy('meowl', 2);
  const owl = g.enemies[g.enemies.length - 1];
  owl.x = 800;
  owl.chargeTimer = 0;
  const heatBefore = g.heat;
  g.update(1 / 60);
  run(g, 2);
  check('Meowl 进入俯冲/落地', owl.state === 'ground' || owl.state === 'dive', owl.state);
  check('热度被叼走', g.heat < heatBefore, `heat=${g.heat} before=${heatBefore}`);
  check('记录被偷热度', owl.stolen > 0, `stolen=${owl.stolen}`);
  const stolen = owl.stolen;
  const heatNow = g.heat;
  (g as unknown as { damageEnemy: (e: Enemy, d: number, s?: boolean) => void }).damageEnemy(owl, 9999);
  check('击杀 Meowl 返还热度', g.heat === heatNow + stolen, `heat=${g.heat}`);
  check('Meowl 已移除', !g.enemies.some((x) => x.id === owl.id));
}

console.log('\n[防空打法]');
for (const support of ['shieldDog', 'manbo']) {
  const { g } = newGame();
  g.startLevel(2);
  g.level!.waves = [];
  const row = 1;
  deploy(g, 'milkfrog', row, 6);
  deploy(g, support, row, 7);
  check(`${support} 防空阵容成功部署`, g.units.length === 2);
  const setup = g as unknown as { spawnEnemy: (id: string, row: number) => void };
  setup.spawnEnemy('meowl', row);
  const owl = g.enemies[0];
  const heatBefore = g.heat;
  run(g, 0.56);
  const openingDamage = Math.round(UNIT_DEFS.milkfrog.dmg * FROG_AIR_DAMAGE)
    + (support === 'manbo' ? Math.round(UNIT_DEFS.manbo.dmg * AIR_DAMAGE) : 0);
  check(`${support} 高空命中规则`, owl.maxHp - owl.hp === openingDamage);
  run(g, 3.54);
  check(`${support} 落点与换行路线提前确定`, owl.state === 'ground'
    && owl.stateT > MEOWL_GROUND_TIME - 0.3 && Math.abs((owl.nextFlightRow ?? row) - row) === 1);
  run(g, 4);
  check(support === 'shieldDog' ? '奶蛙配合刀盾守落点可击落' : '两名防空守卫协同可击落', owl.hp <= 0, `hp=${owl.hp}`);
  check(`${support} 击落返还被叼走的热度`, g.heat >= heatBefore);
}

console.log('\n[铲除返还与补位]');
{
  const { g } = newGame();
  g.startLevel(1);
  deploy(g, 'milkfrog', 2, 2);
  const frog = g.selectedUnit!;
  const heat = g.heat;
  const cooldown = g.cardCds.milkfrog;
  g.togglePause();
  check('暂停时不能铲除', !g.shovelUnit(frog) && g.heat === heat);
  g.togglePause();
  check('铲除奶蛙返还 20 热度且只返还一次', g.shovelUnit(frog) && !g.shovelUnit(frog) && g.heat === heat + 20);
  check('铲除立即腾空格子，保留原卡冷却与移防次数', !g.placementIssue(2, 2, 'shieldDog')
    && g.cardCds.milkfrog === cooldown && g.moveAvailable && !g.selectedUnit);
  deploy(g, 'shieldDog', 2, 2);
  check('能在原格立即补另一张卡', g.selectedUnit?.defId === 'shieldDog');
  check('合成守卫返还固定 15 热度', g.shovelRefund({ ...frog, defId: 'demonFrog' }) === 15);
}

console.log('\n[移防与提前迎战]');
{
  const { g } = newGame();
  g.startLevel(1);
  deploy(g, 'milkfrog', 2, 2);
  const unit = g.units[0];
  unit.hp -= 75;
  unit.skillTimer = 4;
  check('中央空位支持八方向移防', [-1, 0, 1].flatMap((r) => [-1, 0, 1].map((c) => [r, c]))
    .filter(([r, c]) => !g.moveIssue(unit.row + r, unit.col + c)).length === 8);
  g.beginMove();
  g.clickAt(cellCX(4), rowCY(1));
  check('错格不会消耗移防次数', unit.row === 2 && g.moveAvailable);
  g.clickAt(cellCX(3), rowCY(1));
  check('斜向移防保留生命与冷却', unit.row === 1 && unit.col === 3 && unit.hp === unit.maxHp - 75 && unit.skillTimer === 4 && !g.moveAvailable);
  g.beginMove();
  check('本波不能再移防', !g.moving);
  g.advanceWave();
  check('可提前开第一波且不会重复入队', g.waveIdx === 0 && g.spawnQueue.length === 2 && !g.canAdvanceWave);
  g.advanceWave();
  check('敌人未清除时不可重复开波', g.waveIdx === 0 && g.spawnQueue.length === 2);
  run(g, (g.level?.waves[1].at ?? 0) + .2);
  check('第二波开始恢复移防次数', g.waveIdx === 1 && g.moveAvailable);
  g.restart();
  check('重开清空移防与开波状态', !g.moving && g.moveAvailable && g.waveIdx === -1);
}

console.log('\n[机制关开场]');
{
  const { g, events } = newGame();
  g.startLevel(1);
  deploy(g, 'milkfrog', 2, 2);
  deploy(g, 'shieldDog', 2, 5);
  check('推荐阵形摆好后立即给出反馈', events.some((event) => event.type === 'toast' && event.text.startsWith('防线摆好了')));
  run(g, (g.level?.waves[0].at ?? 0) + .2);
  check('第一只演练敌人从第 3 行近处入场', g.enemies.length === 1 && g.enemies[0].row === 2 && g.enemies[0].x < cellCX(8));
  g.startLevel(8);
  deploy(g, 'milkfrog', 3, 1);
  const setup = g as unknown as { spawnEnemy: (id: string, row: number, entryCol?: number) => void };
  g.clickAt(cellCX(4), rowCY(2));
  check('水管空转不会消耗机会', g.nextPipePulse === 16);
  g.time = 6;
  setup.spawnEnemy('sticker', 2, 4);
  const first = g.enemies[0];
  g.clickAt(cellCX(4), rowCY(2));
  check('手动放水立刻推入邻行并重新计时', first.row === 3 && Number(g.nextPipePulse) === 22);
  setup.spawnEnemy('sticker', 2, 4);
  const next = g.enemies[1];
  g.clickAt(cellCX(4), rowCY(2));
  check('恢复水压前不能连续放水', next.row === 2);
  g.startLevel(9);
  const box = g.cells[2][5];
  const startingHp = box.crateHp;
  deploy(g, 'tailorCat', 2, 4);
  run(g, 2);
  check('工具箱开局受损，与猫师傅配合可在第一波前完成抢修', box.crateHp > startingHp
    && events.some((event) => event.type === 'toast' && event.text.startsWith('抢修成功')));
}

console.log('\n[辅助计时与镜像刀盾]');
{
  const { g } = newGame();
  g.startLevel(3);
  deploy(g, 'shieldDog', 3, 2);
  deploy(g, 'tailorCat', 3, 1);
  const [dog, cat] = g.units;
  dog.hp -= 200;
  run(g, 0.4);
  check('猫师傅开始读条', cat.state === 'channel' && cat.stateT > TAILOR_CHANNEL_TIME - 0.12);
  run(g, 0.7);
  check('治疗不会在 0.7 秒后提前完成', cat.state === 'channel' && dog.hp === dog.maxHp - 200);
  run(g, 0.55);
  check('读完治疗生效', dog.hp === dog.maxHp - 60);
  const setup = g as unknown as { spawnEnemy: (id: string, row: number) => void };
  setup.spawnEnemy('mirrorDog', 3);
  const mirror = g.enemies.at(-1)!;
  mirror.x = cellCX(2) + 60;
  mirror.hp = 10000;
  run(g, 1.25);
  check('镜像刀盾第一次扑击后进入冷却', mirror.blockT > 5.5 && mirror.state !== 'charge');
  run(g, 6);
  check('冷却后镜像刀盾能再次举盾', mirror.state === 'charge');
}

console.log('\n[5] 首领两阶段 / 拍打标记 / 破绽');
{
  const { g } = newGame();
  g.startLevel(3);
  g.addHeat(2000);
  deploy(g, 'milkfrog', 1, 6);
  deploy(g, 'rooster', 2, 6);
  const boss = g.boss!;
  check('首领存在', !!boss && boss.hp === 3500);
  (g as unknown as { damageEnemy: (e: Enemy, d: number, s?: boolean) => void }).damageEnemy(boss, 1800);
  g.update(1 / 60);
  check('半血进入第二阶段', boss.phase === 2);
  run(g, 1.5);
  check('出现三个拍打标记', g.markers.length === 3, `markers=${g.markers.length}`);
  const gold = g.markers.find((m) => m.designated)!;
  const hpBefore = boss.hp;
  boss.move = 'bubble';
  boss.chargeT = 1.1;
  g.clickAt(gold.x, gold.y);
  check('拍中金色标记取消砸泡并进入破绽', boss.weakT > 5.5 && boss.chargeT === 0 && boss.move === undefined);
  (g as unknown as { damageEnemy: (e: Enemy, d: number, s?: boolean) => void }).damageEnemy(boss, 100, false);
  check('破绽期间伤害翻倍', Math.abs(hpBefore - 200 - boss.hp) < 0.01, `hp=${boss.hp}`);
}
/* 输出最多 5 个用例的中间结果，再继续 */

console.log('\n[6] 暂停冻结 / 结算 / 存档');
{
  const { g, events } = newGame();
  g.startLevel(1);
  run(g, 1);
  const timeBefore = g.time;
  g.togglePause();
  run(g, 3);
  check('暂停冻结战斗计时', Math.abs(g.time - timeBefore) < 1e-6, `${g.time} vs ${timeBefore}`);
  g.togglePause();
  run(g, 0.5);
  check('恢复后计时继续', g.time > timeBefore);
  const enemies = g as unknown as { spawnEnemy: (id: string, row: number) => void };
  enemies.spawnEnemy('sticker', 1);
  g.enemies[0].x = BOARD_X - 15;
  run(g, 1.5);
  const lose = events.find((e) => e.type === 'result');
  check('第一只地面敌人进门判负并标出失守行', lose?.type === 'result' && !lose.data.win && lose.data.breach?.row === 1);
  g.restart();
  enemies.spawnEnemy('meowl', 3);
  g.enemies[0].x = BOARD_X - 15;
  run(g, 1.5);
  const flewIn = events.filter((e) => e.type === 'result').pop();
  check('飞行怪越过入口同样判负', flewIn?.type === 'result' && !flewIn.data.win && flewIn.data.breach?.enemy === 'Meowl');
  g.restart();
  g.debugWin();
  run(g, 1.5);
  const win = events.filter((e) => e.type === 'result').pop();
  check('清空后判胜并获三星', win?.type === 'result' && win.data.win && win.data.stars === 3);

  writeSave({ v: 1, unlocked: 3, best: { 1: 3, 2: 2 }, settings: { volume: 0.4, reduceFlash: true } });
  const loaded = loadSave();
  check('存档读写一致', loaded.data.unlocked === LEVELS.length && loaded.data.unlockedIds?.includes(3) === true
    && loaded.data.unlockedIds?.includes(4) === true && loaded.data.best[2] === 2 && loaded.data.settings.reduceFlash === true,
  JSON.stringify(loaded.data));
  writeSave({ v: 1, unlocked: 3, best: { 3: 2 }, settings: { volume: 0.4, reduceFlash: true } });
  const expanded = loadSave().data;
  check('旧版第三关通关存档解锁新关并保留星级', expanded.unlocked === LEVELS.length && expanded.best[3] === 2);
  writeSave({ ...expanded, unlocked: 6, unlockedIds: [1, 2, 4, 7, 8, 5], challenges: { 4: true, 5: true } });
  check('新关解锁和挑战勋章可重新读取', loadSave().data.unlocked === LEVELS.length && loadSave().data.unlockedIds?.includes(5) === true && loadSave().data.challenges?.[5] === true,
    JSON.stringify(loadSave().data));
  memory['milkfrog_defense_save_v1'] = '{"v":99,"unlocked":"x"}';
  const broken = loadSave();
  check('版本不符回退默认', broken.data.unlocked === LEVELS.length && broken.recovered === true);
  memory['milkfrog_defense_save_v1'] = 'not-json';
  const broken2 = loadSave();
  check('损坏存档回退默认', broken2.recovered === true && broken2.data.best && typeof broken2.data.best === 'object');
}

/* ---------------------------------- 自动通关 ---------------------------------- */

interface Plan {
  id: string;
  row: number;
  col: number;
}

const PLANS: Record<number, { steps: Plan[]; merge?: 'rock' | 'wind' }> = {
  1: {
    steps: [
      { id: 'milkfrog', row: 2, col: 2 },
      { id: 'shieldDog', row: 1, col: 5 },
      { id: 'shieldDog', row: 3, col: 5 },
      { id: 'shieldDog', row: 0, col: 5 },
      { id: 'shieldDog', row: 4, col: 5 },
      { id: 'shieldDog', row: 2, col: 5 },
      { id: 'shieldDog', row: 1, col: 4 },
      { id: 'shieldDog', row: 3, col: 4 },
      { id: 'shieldDog', row: 0, col: 4 },
      { id: 'shieldDog', row: 4, col: 4 },
    ],
  },
  2: {
    steps: [
      { id: 'milkfrog', row: 2, col: 2 },
      { id: 'bananaCat', row: 2, col: 3 },
      { id: 'shieldDog', row: 3, col: 5 },
      { id: 'manbo', row: 2, col: 6 },
      { id: 'shieldDog', row: 4, col: 5 },
      { id: 'shieldDog', row: 0, col: 5 },
      { id: 'bibiRab', row: 2, col: 1 },
      { id: 'shieldDog', row: 1, col: 7 },
      { id: 'shieldDog', row: 0, col: 6 },
      { id: 'shieldDog', row: 3, col: 6 },
      { id: 'shieldDog', row: 2, col: 7 },
      { id: 'shieldDog', row: 4, col: 6 },
      { id: 'shieldDog', row: 1, col: 6 },
    ],
  },
  3: {
    steps: [
      { id: 'milkfrog', row: 1, col: 6 },
      { id: 'rooster', row: 2, col: 4 },
      { id: 'dragon', row: 2, col: 7 },
      { id: 'shieldDog', row: 3, col: 5 },
      { id: 'shieldDog', row: 4, col: 5 },
      { id: 'capybara', row: 3, col: 4 },
      { id: 'manbo', row: 2, col: 6 },
      { id: 'tailorCat', row: 0, col: 5 },
      { id: 'bananaCat', row: 0, col: 3 },
      { id: 'shieldDog', row: 2, col: 3 },
      { id: 'shieldDog', row: 4, col: 3 },
      { id: 'shieldDog', row: 0, col: 7 },
      { id: 'shieldDog', row: 1, col: 5 },
    ],
  },
  4: {
    steps: [
      { id: 'shieldDog', row: 2, col: 6 },
      { id: 'rooster', row: 2, col: 4 },
      { id: 'shieldDog', row: 1, col: 6 },
      { id: 'milkfrog', row: 0, col: 2 },
      { id: 'shieldDog', row: 3, col: 6 },
      { id: 'rooster', row: 3, col: 4 },
      { id: 'rooster', row: 1, col: 4 },
      { id: 'milkfrog', row: 4, col: 2 },
      { id: 'tailorCat', row: 2, col: 5 },
      { id: 'shieldDog', row: 4, col: 5 },
      { id: 'milkfrog', row: 2, col: 2 },
    ],
  },
  5: {
    steps: [
      { id: 'dragon', row: 1, col: 6 },
      { id: 'milkfrog', row: 1, col: 3 },
      { id: 'dragon', row: 3, col: 6 },
      { id: 'milkfrog', row: 3, col: 3 },
      { id: 'shieldDog', row: 2, col: 5 },
      { id: 'dragon', row: 2, col: 6 },
      { id: 'milkfrog', row: 4, col: 2 },
      { id: 'dragon', row: 4, col: 6 },
      { id: 'milkfrog', row: 0, col: 2 },
      { id: 'dragon', row: 0, col: 6 },
      { id: 'milkfrog', row: 2, col: 1 },
    ],
  },
  6: {
    steps: [
      { id: 'milkfrog', row: 2, col: 3 },
      { id: 'dragon', row: 2, col: 7 },
      { id: 'milkfrog', row: 1, col: 3 },
      { id: 'shieldDog', row: 1, col: 6 },
      { id: 'shieldDog', row: 0, col: 5 },
      { id: 'milkfrog', row: 3, col: 3 },
      { id: 'shieldDog', row: 3, col: 6 },
      { id: 'milkfrog', row: 4, col: 4 },
      { id: 'dragon', row: 3, col: 7 },
      { id: 'capybara', row: 2, col: 6 },
      { id: 'milkfrog', row: 0, col: 3 },
      { id: 'tailorCat', row: 2, col: 5 },
    ],
  },
  7: {
    steps: [
      { id: 'dragon', row: 1, col: 2 },
      { id: 'shieldDog', row: 1, col: 3 },
      { id: 'dragon', row: 3, col: 2 },
      { id: 'shieldDog', row: 3, col: 3 },
      { id: 'milkfrog', row: 0, col: 2 },
      { id: 'milkfrog', row: 4, col: 2 },
      { id: 'shieldDog', row: 0, col: 5 },
      { id: 'shieldDog', row: 4, col: 5 },
      { id: 'milkfrog', row: 2, col: 1 },
      { id: 'shieldDog', row: 2, col: 2 },
    ],
  },
  8: {
    steps: [
      { id: 'milkfrog', row: 1, col: 2 },
      { id: 'shieldDog', row: 1, col: 6 },
      { id: 'milkfrog', row: 3, col: 2 },
      { id: 'shieldDog', row: 3, col: 6 },
      { id: 'bananaCat', row: 2, col: 1 },
      { id: 'manbo', row: 2, col: 7 },
      { id: 'milkfrog', row: 0, col: 2 },
      { id: 'tailorCat', row: 0, col: 4 },
      { id: 'shieldDog', row: 0, col: 6 },
      { id: 'shieldDog', row: 4, col: 6 },
    ],
  },
  9: {
    steps: [
      { id: 'tailorCat', row: 2, col: 2 },
      { id: 'shieldDog', row: 1, col: 5 },
      { id: 'shieldDog', row: 3, col: 5 },
      { id: 'rooster', row: 2, col: 3 },
      { id: 'milkfrog', row: 1, col: 2 },
      { id: 'rooster', row: 3, col: 3 },
      { id: 'bananaCat', row: 0, col: 4 },
      { id: 'shieldDog', row: 0, col: 6 },
      { id: 'milkfrog', row: 4, col: 2 },
    ],
  },
  10: {
    steps: [
      { id: 'manbo', row: 2, col: 4 },
      { id: 'milkfrog', row: 1, col: 3 },
      { id: 'dragon', row: 1, col: 5 },
      { id: 'shieldDog', row: 2, col: 3 },
      { id: 'rooster', row: 3, col: 3 },
      { id: 'milkfrog', row: 3, col: 2 },
      { id: 'milkfrog', row: 2, col: 2 },
      { id: 'milkfrog', row: 0, col: 2 },
      { id: 'shieldDog', row: 4, col: 5 },
      { id: 'dragon', row: 2, col: 6 },
      { id: 'milkfrog', row: 4, col: 2 },
    ],
  },
};

const MERGE_PLAN_1: Plan[] = [
  { id: 'milkfrog', row: 2, col: 2 },
  { id: 'shieldDog', row: 1, col: 5 },
  { id: 'shieldDog', row: 1, col: 4 },
  { id: 'shieldDog', row: 3, col: 5 },
  { id: 'shieldDog', row: 0, col: 5 },
  { id: 'shieldDog', row: 4, col: 5 },
  { id: 'shieldDog', row: 2, col: 5 },
  { id: 'shieldDog', row: 3, col: 4 },
  { id: 'shieldDog', row: 0, col: 4 },
  { id: 'shieldDog', row: 4, col: 4 },
];

function playthrough(level: number, opts: { allowMerge?: boolean; useSkills?: boolean; label?: string; plan?: Plan[]; mergeAfter?: number } = {}) {
  const allowMerge = opts.allowMerge !== false;
  console.log(`\n[自动通关] 第 ${level} 关 ${LEVELS[level - 1].name}${opts.label ? ` · ${opts.label}` : ''}`);
  const { g, events } = newGame();
  g.startLevel(level);
  if (level === 2) {
    const orig = (g as unknown as { leak: (e: Enemy) => void }).leak.bind(g);
    (g as unknown as { leak: (e: Enemy) => void }).leak = (e: Enemy) => {
      console.log(`  LEAK t=${g.time.toFixed(1)} ${e.defId} row=${e.row} x=${e.x.toFixed(0)}`);
      orig(e);
    };
  }
  const plan: Plan[] = opts.plan ?? PLANS[level].steps;
  const mergeAfter = opts.mergeAfter ?? 6;
  let stepIdx = 0;
  let acc = 0;
  let mergeTries = 0;
  const result = { t: 0, win: false, kills: 0, heat: 0, stars: 0, wave: 0 };

  const tryDeploy = (id: string, row: number, col: number) => {
    if ((g.cardCds[id] ?? 0) > 0) return false;
    const def = UNIT_DEFS[id];
    if (g.heat < def.cost) return false;
    if (g.units.some((u) => u.row === row && u.col === col)) return false;
    if (g.cells[row][col].terrain === 'water' || g.cells[row][col].terrain === 'wire') return false;
    g.selectCard(id);
    if (g.cardSelected !== id) return false;
    g.clickAt(cellCX(col), rowCY(row));
    return true;
  };

  const t0 = Date.now();
  let step = 1 / 30;
  while (g.state === 'playing' && g.time < 420) {
    g.update(step);
    acc += step;
    if (acc >= 0.4) {
      acc = 0;
      // 点击首领金色标记
      const gold = g.markers.find((m) => m.designated);
      if (gold) g.clickAt(gold.x, gold.y);
      // 拾取热度
      for (const p of [...g.pickups]) g.clickAt(p.x, rowCY(p.row));
      // 技能：有蓄力敌人就用奶蛙
      const cat = g.boss?.defId === 'bossCat' ? g.boss : null;
      const frog = g.units.find((u) => u.defId === 'milkfrog' && u.skillTimer <= 0 && u.state !== 'stunned'
        && (cat ? cat.chargeT > 0 && cat.chargeRows.includes(u.row)
          : g.enemies.some((e) => !e.isBoss && e.row === u.row && e.state === 'charge')));
      if (frog && opts.useSkills !== false) g.useSkill(frog);
      // 合成：先铺开防线，再把相邻狗合成
      if (allowMerge && mergeTries < 3 && stepIdx >= mergeAfter) {
        const dog = g.units.find(
          (u) => u.defId === 'shieldDog' && g.units.some((v) => v.id !== u.id && v.defId === 'shieldDog' && v.row === u.row && Math.abs(v.col - u.col) === 1),
        );
        if (dog) {
          const route = level === 3 ? 'rock' : level === 2 ? 'wind' : 'rock';
          g.mergeRoute(dog, route, true);
          mergeTries++;
        }
      }
      // 应急补防：某行有敌人却完全没人守，立刻补一只刀盾
      let emergency = false;
      for (let r = 0; r < 5; r++) {
        const incoming = g.enemies.some((e) => e.row === r && !e.isBoss && e.x < 1000);
        const hasGuard = g.units.some((u) => u.row === r);
        if (incoming && !hasGuard) {
          for (const c of [6, 5, 7, 4, 3]) {
            if (tryDeploy('shieldDog', r, c)) {
              emergency = true;
              break;
            }
          }
        }
        if (emergency) break;
      }
      // 按计划部署
      if (!emergency && stepIdx < plan.length) {
        const s = plan[stepIdx];
        if (tryDeploy(s.id, s.row, s.col)) stepIdx++;
      } else if (!emergency) {
        // 计划完成后补防线
        for (let r = 0; r < 5; r++) {
          if (g.enemies.some((e) => e.row === r) && g.units.filter((u) => u.row === r).length < 2) {
            for (const c of [6, 7, 4, 3, 2]) {
              if (!g.units.some((u) => u.row === r && u.col === c) && tryDeploy('shieldDog', r, c)) break;
            }
            break;
          }
        }
      }
    }
    step = 1 / 30;
  }
  const res = events.filter((e) => e.type === 'result').pop();
  result.t = g.time;
  result.kills = g.kills;
  result.heat = g.heatEarned;
  result.stars = res && res.type === 'result' ? res.data.stars : 0;
  result.win = !!(res && res.type === 'result' && res.data.win);
  result.wave = g.waveIdx + 1;
  console.log(
    `  结果: ${result.win ? '胜利' : '失败'} · 用时 ${result.t.toFixed(1)}s · 到达第 ${result.wave} 波 · 击杀 ${result.kills} · 热度收入 ${result.heat.toFixed(0)} · ${result.stars} 星 · 真实耗时 ${Date.now() - t0}ms`,
  );
  console.log(`  剩余单位: ${g.units.map((u) => `${UNIT_DEFS[u.defId].name}@${u.row},${u.col}`).join(' / ') || '无'}`);
  if (g.breach) console.log("  BREACH", g.breach, "remaining heat", g.heat);
  return { ...result, challenges: res?.data.challengeStats };
}

const r1 = playthrough(1);
const r1b = playthrough(1, { allowMerge: false, useSkills: false, label: '基础卡·不合成、不放主动技能' });
const r1m = playthrough(1, { allowMerge: true, plan: MERGE_PLAN_1, mergeAfter: 2, label: '合成进化路线' });
const r2 = playthrough(2);
const r3 = playthrough(3);

console.log('\n[结果汇总]');
check('第一关（默认）可通关', r1.win, JSON.stringify(r1));
check('第一关（纯双防线）可通关', r1b.win, JSON.stringify(r1b));
check('第一关（合成进化路线）可通关', r1m.win, JSON.stringify(r1m));
check('第二关可通关', r2.win, JSON.stringify(r2));
check('第三关首领战可通关', r3.win, JSON.stringify(r3));
for (const level of [3, 6]) {
  const plan = PLANS[level].steps.filter((placement) => placement.id !== 'capybara');
  const result = playthrough(level, { label: '无卡皮巴拉', plan });
  check(`首领关 ${level} 不部署卡皮巴拉也可通关`, result.win, JSON.stringify(result));
}
for (const lv of LEVELS.filter((level) => level.challenge)) {
  const result = playthrough(lv.id);
  const challenge = lv.challenge!;
  check(`第 ${lv.id} 关可通关`, result.win, JSON.stringify(result));
  check(`「${challenge.name}」可在完整通关中完成`, (result.challenges?.[challenge.stat] ?? 0) >= challenge.target, JSON.stringify(result.challenges));
}
for (const level of LEVELS.filter((entry) => entry.id >= 11)) {
  const plan: Plan[] = [
    { id: 'fatDudu', row: 2, col: 3 }, { id: 'milkfrog', row: 1, col: 3 },
    { id: 'milkfrog', row: 3, col: 3 }, { id: 'shieldDog', row: 2, col: 3 + (level.id === 18 ? 4 : 2) },
    { id: 'milkfrog', row: 2, col: 2 }, { id: 'fatDudu', row: 0, col: 3 },
    { id: 'fatDudu', row: 4, col: 3 }, { id: 'shieldDog', row: 1, col: 5 },
    { id: 'shieldDog', row: 3, col: 5 }, { id: 'milkfrog', row: 0, col: 2 },
    { id: 'milkfrog', row: 4, col: 2 }, { id: 'milkfrog', row: 2, col: 0 },
  ];
  const result = playthrough(level.id, { plan });
  check(`新增第 ${level.id} 关可通关`, result.win, JSON.stringify(result));
}
for (const { id: level } of LEVELS) {
  const { g, events } = newGame();
  g.startLevel(level);
  run(g, 240, 1 / 30);
  check(`第 ${level} 关挂机会失守`, events.some((event) => event.type === 'result' && !event.data.win));
}

console.log('\n[无尽模式]');
{
  const { g, events } = newGame();
  g.startLevel(ENDLESS_LEVEL.id, ['rooster', 'milkfrog', 'milkfrog', 'unknown']);
  check('新档可直接开无尽且卡组选满六名有效守卫', g.isEndless && g.canAdvanceWave
    && g.level?.cards.length === 6 && new Set(g.level.cards).size === 6 && g.level.cards[0] === 'rooster');
  const orderedDeck = [...g.level!.cards];
  for (let wave = 1; wave <= 6; wave++) {
    g.advanceWave();
    g.advanceWave();
    g.update(1 / 30);
    check(`第 ${wave} 波开波后等待清场`, g.waveIdx + 1 === wave && !g.canAdvanceWave);
    if (wave === 5) {
      check('第 5 波生成巨型奶蛙', g.boss?.defId === 'bossFrog');
      g.enemies = [g.boss!];
      g.spawnQueue = [];
      g.update(1 / 30);
      check('首领仍存活时该波未完成', g.endlessCompleted === 4 && !g.canAdvanceWave);
    }
    g.enemies = [];
    g.boss = null;
    g.spawnQueue = [];
    g.update(1 / 30);
    check(`第 ${wave} 波完整清场可继续准备`, g.endlessCompleted === wave && g.canAdvanceWave && g.state === 'playing');
  }
  check('第十波更换首领并继续生成后续波次', createEndlessWave(10, 0).boss === 'bossCat'
    && createEndlessWave(51, 0).spawns.length >= 5);
  const opening = createEndlessWave(4, 0);
  const fifth = createEndlessWave(5, 0);
  const later = createEndlessWave(11, 0);
  check('首领波错峰支援，后续波空地混编', opening.spawns.every((spawn) => (spawn.delay ?? 0) < 7)
    && fifth.spawns.some((spawn) => (spawn.delay ?? 0) >= 10)
    && later.spawns.some((spawn) => spawn.enemy === 'meowl')
    && later.spawns.some((spawn) => spawn.enemy === 'mirrorDog' && (spawn.delay ?? 0) >= 7));
  check('每波只记录一次最高完成进度', events.filter((event) => event.type === 'endless-clear').length === 6);
  g.debugLose();
  run(g, 1.1);
  check('失守结算报告最后完整清场的波数', events.some((event) => event.type === 'result' && event.data.endlessWaves === 6));
  const profile = parseSave({ v: 1, best: {}, endlessBest: 6 });
  writeSave(profile, 'endless-test');
  check('纪录吸收进独立存档且主线进度兼容', loadSave('endless-test').data.endlessBest === 6 && profile.unlocked === LEVELS.length);
  g.restart();
  check('重开保留无尽自选卡组并重置本局波数', g.level?.cards.join(',') === orderedDeck.join(',') && Number(g.endlessCompleted) === 0);
}

console.log('\n[无尽续玩存档]');
{
  const { g } = newGame();
  g.startLevel(ENDLESS_LEVEL.id);
  deploy(g, 'milkfrog', 2, 2);
  g.togglePause();
  writeEndlessCheckpoint('endless-checkpoint-test', g.createEndlessCheckpoint());
  const opening = loadEndlessCheckpoint('endless-checkpoint-test');
  const { g: restored } = newGame();
  if (opening) restored.restoreEndlessCheckpoint(opening);
  check('第一波前可保存并恢复已部署守卫', opening !== null && restored.units[0]?.defId === 'milkfrog'
    && restored.heat === g.heat && restored.nextWave?.at === g.nextWave?.at);
  g.togglePause();
  for (let i = 0; i < 4; i++) {
    g.advanceWave();
    g.spawnQueue = [];
    g.update(1 / 30);
  }
  g.advanceWave();
  g.update(1 / 30);
  const boss = g.boss!;
  boss.hp -= 800;
  boss.move = 'bubbleRoll';
  boss.chargeT = 1.9;
  boss.chargeRows = [2];
  g.units[0].skillTimer = 4.5;
  g.moveAvailable = false;
  g.speed = 2;
  g.togglePause();
  writeEndlessCheckpoint('endless-checkpoint-test', g.createEndlessCheckpoint());
  const midWave = loadEndlessCheckpoint('endless-checkpoint-test');
  if (midWave) restored.restoreEndlessCheckpoint(midWave);
  check('本地续玩还原首领蓄力、守卫冷却、待出场敌人与剩余移防',
    !!midWave && restored.state === 'playing' && restored.waveIdx === 4 && restored.endlessCompleted === 4
    && restored.boss === restored.enemies.find((enemy) => enemy.isBoss)
    && restored.boss?.hp === boss.hp && restored.boss?.chargeT === 1.9
    && restored.units[0]?.skillTimer === 4.5 && JSON.stringify(restored.spawnQueue) === JSON.stringify(g.spawnQueue)
    && !restored.moveAvailable && restored.speed === 2);
  check('续玩存档按玩家隔离', loadEndlessCheckpoint('another-player') === null);
  writeSave(parseSave({ v: 1, endlessBest: 4 }), 'endless-checkpoint-test');
  writeEndlessCheckpoint('endless-checkpoint-test', null);
  check('放弃续玩存档仍保留最高纪录', loadEndlessCheckpoint('endless-checkpoint-test') === null
    && loadSave('endless-checkpoint-test').data.endlessBest === 4);
  localStorage.setItem('endless-checkpoint-test:endless_run', '{"version":1,"cards":[]}');
  check('无效续玩存档安全回到新局入口', loadEndlessCheckpoint('endless-checkpoint-test') === null);
}

console.log('\n[奶蛙齐放与两种三连合体]');
{
  const { g, events } = newGame();
  g.startLevel(6);
  g.addHeat(1800);
  for (let row = 0; row < 5; row++) {
    g.cardCds.milkfrog = 0;
    deploy(g, 'milkfrog', row, 2);
  }
  const setup = g as unknown as {
    spawnBoss: (id: string) => void;
    spawnEnemy: (id: string, row: number) => void;
    hurtGuard: (unit: Unit, damage: number) => void;
    fireFrog: (unit: Unit, enemy: Enemy, skill: boolean) => void;
    resultData: (win: boolean) => { challengeStats: { hissInterrupts: number } };
  };
  if (!g.boss) setup.spawnBoss('bossCat');
  g.boss!.chargeRows = [1, 2];
  g.boss!.chargeT = 2;
  check('齐放仅包含有目标的两只奶蛙', g.readyFrogSkills === 2);
  g.castAllFrogs();
  check('同一个按钮锁定两个技能', g.units.filter((unit) => unit.frogShot?.skill).length === 2);
  run(g, FROG_WINDUP + 0.05);
  check('齐放命中两次但首领只记一次打断', g.units.filter((unit) => unit.skillTimer > 0).length === 2
    && setup.resultData(false).challengeStats.hissInterrupts === 1 && g.boss!.hp <= g.boss!.maxHp - 140);
  check('开战发出首领专属弹幕事件', events.some((event) => event.type === 'crowd' && event.key === 'boss' && event.boss === 'bossCat'));
  const center = g.units.find((u) => u.row === 2)!;
  const groups = g.frogTrios(center);
  const heatBeforeFusion = g.heat;
  check('连续五只可选三个互相重叠的纵向三连', groups.length === 3);
  check('拒绝重复格，选择三连合体保留落点，返还热度', !g.mergeFrogTrio([center.id, center.id, center.id], center.id, 'divine')
    && g.mergeFrogTrio(groups[1].units.map((u) => u.id), center.id, 'divine') && g.units.length === 3
    && g.selectedUnit?.defId === 'divineFrog' && g.selectedUnit.row === 2 && g.heat - heatBeforeFusion === FROG_FUSION_REFUND);
  check('合体产生三格连线与显形特效', g.effects.some((effect) => effect.kind === 'trioLine') && g.effects.some((effect) => effect.kind === 'frogManifest'));
  g.cardCds.shieldDog = 0;
  deploy(g, 'shieldDog', 1, 5);
  g.cardCds.shieldDog = 0;
  deploy(g, 'shieldDog', 3, 5);
  const god = g.units.find((unit) => unit.defId === 'divineFrog')!;
  setup.fireFrog(god, g.boss!, true);
  const guards = g.units.filter((unit) => unit.defId === 'shieldDog');
  check('两侧前排获得护盾', guards.length === 2 && guards.every((guard) => (guard.blessingUntil ?? 0) > g.time));
  const hp = guards[0].hp;
  setup.hurtGuard(guards[0], 160);
  setup.hurtGuard(guards[0], 40);
  check('神盾单次最多吸收 140 点，随后正常受伤', hp - guards[0].hp === 60 && !guards[0].blessingUntil);
  for (const col of [2, 3, 4]) {
    g.cardCds.milkfrog = 0;
    deploy(g, 'milkfrog', 4, col);
  }
  const match = g.frogTrios(g.units.find((u) => u.col === 3 && u.row === 4)!)[0];
  check('同排可独立合成魔奶蛙', match?.label === '横向' && g.mergeFrogTrio(match.units.map((u) => u.id), match.units[1].id, 'demon'));
  const demon = g.selectedUnit!;
  const boss = g.boss!;
  boss.weakT = 0;
  setup.fireFrog(demon, boss, true);
  const before = boss.hp;
  for (let i = 0; i < 3; i++) setup.fireFrog(demon, boss, false);
  check('魔奶蛙第三击引爆后清除裂纹', before - boss.hp === 3 * UNIT_DEFS.demonFrog.dmg + DEMON_RIFT_DAMAGE.reduce((sum, x) => sum + x, 0)
    && !demon.frogRift && g.effects.some((effect) => effect.kind === 'riftCrack' && effect.r === 3));
}
for (const dc of [-1, 1]) {
  const { g } = newGame();
  g.startLevel(1);
  g.addHeat(450);
  for (const row of [0, 1, 2]) {
    g.cardCds.milkfrog = 0;
    deploy(g, 'milkfrog', row, 4 + row * dc);
  }
  const anchor = g.units[1];
  const groups = g.frogTrios(anchor);
  check(`${dc > 0 ? '右下' : '左下'}斜线可以合成`, groups.length === 1 && g.mergeFrogTrio(groups[0].units.map((u) => u.id), anchor.id, 'demon'));
}
{
  const { g } = newGame();
  g.startLevel(1);
  g.addHeat(400);
  for (const [row, col] of [[1, 1], [1, 2], [2, 2], [4, 8]]) {
    g.cardCds.milkfrog = 0;
    deploy(g, 'milkfrog', row, col);
  }
  const [a, b, c, distant] = g.units;
  const trio = g.frogTrios(a).find((match) => match.units.includes(c));
  check('相邻三格支持折线，隔空组合仍然无效', trio?.label === '折线'
    && !g.mergeFrogTrio([a.id, b.id, distant.id], a.id, 'divine')
    && g.mergeFrogTrio(trio.units.map((u) => u.id), c.id, 'divine')
    && g.effects.filter((effect) => effect.kind === 'trioLine').length === 2);
}

console.log('\n[娱乐值班：存档与确定性]');
{
  const oldSave = parseSave({ v: 1, best: { 1: 3 }, endlessBest: 6, pokeBest: 88 });
  check('旧存档自动补齐五个娱乐纪录', ARCADE_IDS.every((id) => oldSave.arcade[id].best === 0 && oldSave.arcade[id].stars === 0));
  check('娱乐纪录不改动主线、无尽和别戳', oldSave.best[1] === 3 && oldSave.endlessBest === 6 && oldSave.pokeBest === 88);
  const filtered = parseSave({
    v: 1,
    arcade: {
      reverse: { best: 1200, stars: 2 }, bounce: { best: -20, stars: 99 },
      catch: { best: 1.5, stars: '3' }, match: { best: '900', stars: -1 }, pipes: null,
      unknown: { best: 9999, stars: 3 },
    },
  });
  check('娱乐坏数据被过滤并限制星数', filtered.arcade.reverse.best === 1200 && filtered.arcade.reverse.stars === 2
    && filtered.arcade.bounce.best === 0 && filtered.arcade.bounce.stars === 3
    && filtered.arcade.catch.best === 0 && filtered.arcade.catch.stars === 0
    && filtered.arcade.match.best === 0 && filtered.arcade.match.stars === 0
    && filtered.arcade.pipes.best === 0 && !('unknown' in filtered.arcade));
  for (const id of ARCADE_IDS) {
    const a = createArcade(id, 307);
    const b = createArcade(id, 307);
    check(`${id} 同种子初盘一致`, JSON.stringify(a) === JSON.stringify(b));
    updateArcade(a, 0.25);
    updateArcade(b, 0.25);
    check(`${id} 同种子同步长结果一致`, JSON.stringify(a) === JSON.stringify(b));
  }
}

console.log('\n[娱乐值班：反向夜班]');
{
  const state = createArcade('reverse', 11);
  if (state.id !== 'reverse') throw new Error('reverse type');
  applyArcadeInput(state, { type: 'reverseSelect', enemy: 'meowl' });
  const initialEnergy = state.energy;
  applyArcadeInput(state, { type: 'reverseSpawn', row: 2 });
  check('有效派怪只扣一次费用', state.energy === initialEnergy - REVERSE_ENEMY_INFO.meowl.cost && state.enemies.length === 1);
  applyArcadeInput(state, { type: 'reverseSpawn', row: 2 });
  state.energy = REVERSE_ENEMY_INFO.meowl.cost - 1;
  const energy = state.energy;
  applyArcadeInput(state, { type: 'reverseSpawn', row: 2 });
  check('捣蛋值不足时不扣费也不派怪', state.energy === energy && state.enemies.length === 2);
  applyArcadeInput(state, { type: 'reverseSpawn', row: 8 });
  check('非法路线不会扣费', state.energy === energy && state.enemies.length === 2);

  const plants = createArcade('reverse', 16);
  if (plants.id !== 'reverse') throw new Error('reverse type');
  check('守方植物扩展到六种', new Set(plants.guards.map((guard) => guard.kind)).size === 6);
  check('反向夜班怪物已加强', REVERSE_ENEMY_INFO.sticker.hp > ENEMY_DEFS.sticker.hp
    && REVERSE_ENEMY_INFO.hissCat.hp > ENEMY_DEFS.hissCat.hp
    && REVERSE_ENEMY_INFO.meowl.hp > ENEMY_DEFS.meowl.hp);
  const wall = plants.guards.find((guard) => guard.kind === 'capybara')!;
  check('卡皮巴拉是高血量肉盾', wall.maxHp === REVERSE_GUARD_INFO.capybara.hp && wall.maxHp >= 1400);
  const cat = plants.guards.find((guard) => guard.kind === 'tailorCat')!;
  const patient = plants.guards.find((guard) => guard.kind === 'shieldDog' && guard.row === cat.row)!;
  patient.hp -= 300;
  for (let tick = 0; tick < 240 && patient.hp < patient.maxHp; tick++) updateArcade(plants, 1 / 30);
  check('猫师傅会修复同行的受伤植物', patient.hp > patient.maxHp - 300);

  const melee = createArcade('reverse', 17);
  if (melee.id !== 'reverse') throw new Error('reverse type');
  const dragon = melee.guards.find((guard) => guard.kind === 'dragon')!;
  dragon.attackTimer = 0;
  melee.enemies.push({ id: 900, kind: 'meowl', row: dragon.row, x: dragon.x + 60, hp: 300, maxHp: 300, attackTimer: 99, flash: 0 });
  updateArcade(melee, 0.02);
  check('近战植物不会攻击飞行怪', melee.enemies[0].hp === 300);
  melee.enemies = [{ id: 901, kind: 'sticker', row: dragon.row, x: dragon.x + 60, hp: 210, maxHp: 210, attackTimer: 99, flash: 0 }];
  dragon.attackTimer = 0;
  updateArcade(melee, 0.02);
  check('近战植物会攻击靠近的地面怪', melee.enemies[0].hp < 210);

  const auto = createArcade('reverse', 12);
  if (auto.id !== 'reverse') throw new Error('reverse type');
  for (let tick = 0; tick < 90 * 30 && !auto.result; tick++) {
    if (auto.energy >= REVERSE_ENEMY_INFO.meowl.cost) applyArcadeInput(auto, { type: 'reverseSpawn', row: 2, enemy: 'meowl' });
    updateArcade(auto, 1 / 30);
  }
  check('反向夜班存在可赢策略', auto.result?.win === true, `core=${auto.coreHp} score=${auto.score}`);
  check('反向夜班集中突破可达三星', auto.result?.stars === 3, `score=${auto.score}`);
  const strategies: [string, (spawned: number) => { enemy: 'sticker' | 'hissCat' | 'meowl'; row: number }][] = [
    ['单路旋转哈基米', () => ({ enemy: 'sticker', row: 2 })],
    ['单路圆头耄耋', () => ({ enemy: 'hissCat', row: 2 })],
    ['双路 Meowl', (spawned) => ({ enemy: 'meowl', row: [1, 3][spawned % 2] })],
    ['单路混合派怪', (spawned) => ({ enemy: (['sticker', 'meowl', 'hissCat'] as const)[spawned % 3], row: 2 })],
  ];
  for (const [name, strategy] of strategies) {
    const attempt = createArcade('reverse', 14);
    let spawned = 0;
    for (let tick = 0; tick < 90 * 30 && !attempt.result; tick++) {
      const before = attempt.id === 'reverse' ? attempt.enemies.length : 0;
      applyArcadeInput(attempt, { type: 'reverseSpawn', ...strategy(spawned) });
      if (attempt.id === 'reverse' && attempt.enemies.length > before) spawned++;
      updateArcade(attempt, 1 / 30);
    }
    check(`${name}在新平衡下可赢`, attempt.result?.win === true, `time=${attempt.elapsed.toFixed(1)} score=${attempt.score}`);
  }
  const snapshot = JSON.stringify(auto);
  applyArcadeInput(auto, { type: 'reverseSpawn', row: 0, enemy: 'sticker' });
  updateArcade(auto, 2);
  check('反向夜班终局锁定输入和时钟', JSON.stringify(auto) === snapshot);
  const idle = createArcade('reverse', 13);
  updateArcade(idle, 91);
  check('反向夜班超时失败', idle.result?.win === false && idle.result.stars === 0);
}

console.log('\n[娱乐值班：笑泡弹弹台]');
{
  const state = createArcade('bounce', 21);
  if (state.id !== 'bounce') throw new Error('bounce type');
  applyArcadeInput(state, { type: 'bounceStart', ...BOUNCE_LAUNCHER });
  applyArcadeInput(state, { type: 'bounceRelease', x: BOUNCE_LAUNCHER.x + 4, y: BOUNCE_LAUNCHER.y - 4 });
  check('短拖取消且不耗笑泡', state.ballsLeft === 6 && state.shotsFired === 0 && !state.ball);
  applyArcadeInput(state, { type: 'bounceStart', ...BOUNCE_LAUNCHER });
  const target = state.targets[0];
  applyArcadeInput(state, { type: 'bounceRelease', x: target.x, y: target.y + 43 });
  check('有效发射只耗一枚笑泡', state.ballsLeft === 5 && state.shotsFired === 1 && !!state.ball);

  const last = createArcade('bounce', 22);
  if (last.id !== 'bounce') throw new Error('bounce type');
  last.targets = last.targets.slice(0, 8);
  last.ballsLeft = 1;
  applyArcadeInput(last, { type: 'bounceStart', ...BOUNCE_LAUNCHER });
  applyArcadeInput(last, { type: 'bounceRelease', x: 600, y: 200 });
  updateArcade(last, 0.5);
  check('最后一泡仍在飞时不会提前判负', last.ballsLeft === 0 && !!last.ball && last.result === null);

  const auto = createArcade('bounce', 23);
  if (auto.id !== 'bounce') throw new Error('bounce type');
  for (let tick = 0; tick < 20000 && !auto.result; tick++) {
    if (!auto.ball && auto.ballsLeft > 0) {
      const next = auto.targets[0];
      applyArcadeInput(auto, { type: 'bounceStart', ...BOUNCE_LAUNCHER });
      applyArcadeInput(auto, { type: 'bounceRelease', x: next.x, y: next.y + 43 });
    }
    updateArcade(auto, 1 / 120);
  }
  check('弹弹台存在六泡内可赢策略', auto.result?.win === true, `targets=${auto.targets.length} shots=${auto.shotsFired} score=${auto.score}`);
  const snapshot = JSON.stringify(auto);
  applyArcadeInput(auto, { type: 'bounceStart', ...BOUNCE_LAUNCHER });
  updateArcade(auto, 1);
  check('弹弹台终局锁定', JSON.stringify(auto) === snapshot);
}

console.log('\n[娱乐值班：月下接热度]');
{
  const a = createArcade('catch', 31);
  const b = createArcade('catch', 31);
  for (let tick = 0; tick < 300; tick++) {
    if (tick % 60 === 0) {
      applyArcadeInput(a, { type: 'catchMove', x: 180 });
      applyArcadeInput(b, { type: 'catchMove', x: 180 });
    }
    updateArcade(a, 1 / 60);
    updateArcade(b, 1 / 60);
  }
  check('接物同种子同输入完全确定', JSON.stringify(a) === JSON.stringify(b));
  const idle = createArcade('catch', 32);
  updateArcade(idle, CATCH_DURATION + 1);
  check('接物未达到目标分或生命归零会失败', idle.result?.win === false);

  const auto = createArcade('catch', 33);
  if (auto.id !== 'catch') throw new Error('catch type');
  for (let tick = 0; tick < CATCH_DURATION * 60 && !auto.result; tick++) {
    const danger = auto.items.find((item) => item.kind === 'hazard' && item.y > 410 && Math.abs(item.x - auto.playerX) < 95);
    const target = auto.items.filter((item) => item.kind !== 'hazard' && item.y < 540).sort((x, y) => y.y - x.y)[0];
    const x = danger ? Math.max(54, Math.min(1146, auto.playerX + (danger.x >= auto.playerX ? -190 : 190))) : target?.x;
    if (x !== undefined) applyArcadeInput(auto, { type: 'catchMove', x });
    updateArcade(auto, 1 / 60);
  }
  updateArcade(auto, 0.1);
  check('接物存在达到目标分的可赢策略', auto.result?.win === true, `score=${auto.score} lives=${auto.id === 'catch' ? auto.lives : 0}`);
}

console.log('\n[娱乐值班：梗图三消]');
const legalMatchSwap = (state: MatchState): [number, number] | null => {
  for (let from = 0; from < state.board.length; from++) {
    const row = Math.floor(from / MATCH_SIZE);
    const col = from % MATCH_SIZE;
    for (const to of [col + 1 < MATCH_SIZE ? from + 1 : -1, row + 1 < MATCH_SIZE ? from + MATCH_SIZE : -1]) {
      if (to < 0) continue;
      const board = state.board.slice();
      [board[from], board[to]] = [board[to], board[from]];
      if (findMatchCells(board).size > 0) return [from, to];
    }
  }
  return null;
};
{
  for (let seed = 0; seed < 20; seed++) {
    const state = createArcade('match', seed);
    if (state.id !== 'match') throw new Error('match type');
    check(`三消初盘 ${seed} 无三连且有解`, findMatchCells(state.board).size === 0 && hasMatchMove(state.board));
  }
  const state = createArcade('match', 41);
  if (state.id !== 'match') throw new Error('match type');
  let invalid: [number, number] | null = null;
  for (let from = 0; from < 36 && !invalid; from++) {
    const to = from % 6 < 5 ? from + 1 : from - 1;
    const board = state.board.slice();
    [board[from], board[to]] = [board[to], board[from]];
    if (findMatchCells(board).size === 0) invalid = [from, to];
  }
  const before = state.board.slice();
  if (invalid) applyArcadeInput(state, { type: 'matchSwap', from: invalid[0], to: invalid[1] });
  check('无三连交换还原且不扣步', !!invalid && state.movesLeft === MATCH_MOVES && JSON.stringify(state.board) === JSON.stringify(before));
  applyArcadeInput(state, { type: 'matchSwap', from: 0, to: 12 });
  check('非相邻交换不扣步', state.movesLeft === MATCH_MOVES && JSON.stringify(state.board) === JSON.stringify(before));
  const valid = legalMatchSwap(state)!;
  applyArcadeInput(state, { type: 'matchSwap', from: valid[0], to: valid[1] });
  check('有效交换只扣一步并完成连锁', state.movesLeft === MATCH_MOVES - 1 && state.movesUsed === 1
    && findMatchCells(state.board).size === 0 && hasMatchMove(state.board));

  const auto = createArcade('match', 42);
  if (auto.id !== 'match') throw new Error('match type');
  while (!auto.result) {
    const move = legalMatchSwap(auto);
    if (!move) break;
    applyArcadeInput(auto, { type: 'matchSwap', from: move[0], to: move[1] });
  }
  check('三消固定种子可在 24 步内获胜', auto.result?.win === true && auto.score >= MATCH_TARGET_SCORE,
    `moves=${auto.movesUsed} score=${auto.score}`);
  const snapshot = JSON.stringify(auto);
  applyArcadeInput(auto, { type: 'matchSwap', from: 0, to: 1 });
  check('三消终局锁定输入', JSON.stringify(auto) === snapshot);
}

console.log('\n[娱乐值班：猫师傅水管抢修]');
{
  check('管块顺时针旋转 bitmask 正确', rotatePipeMask(1) === 2 && rotatePipeMask(8) === 1 && rotatePipeMask(5, 2) === 5);
  for (let seed = 0; seed < 20; seed++) {
    const state = createArcade('pipes', seed);
    if (state.id !== 'pipes') throw new Error('pipes type');
    check(`水管初盘 ${seed} 未连通且标准解有效`, !tracePipes(state.board, state.entryRow, state.exitRow).connected
      && tracePipes(state.solution, state.entryRow, state.exitRow).connected);
  }
  const auto = createArcade('pipes', 51);
  if (auto.id !== 'pipes') throw new Error('pipes type');
  for (let index = 0; index < PIPE_SIZE * PIPE_SIZE && !auto.connected; index++) {
    for (let turn = 0; turn < 4 && auto.board[index] !== auto.solution[index] && !auto.connected; turn++) {
      applyArcadeInput(auto, { type: 'pipeRotate', index });
    }
  }
  check('按标准解操作可连通并锁定旋转', auto.connected && auto.rotations > 0);
  const rotations = auto.rotations;
  applyArcadeInput(auto, { type: 'pipeRotate', index: 0 });
  check('连通后继续点击不增加旋转数', auto.rotations === rotations);
  updateArcade(auto, PIPE_FLOW_TIME - 0.02);
  check('通水动画未结束时不会提前胜利', auto.result === null);
  updateArcade(auto, 0.03);
  check('通水完成后胜利且计分', auto.result?.win === true && auto.score > 0);
  check('水管三星分数线实际可达', ARCADE_DEFS.pipes.starScores[1] <= 2600);
  const idle = createArcade('pipes', 52);
  updateArcade(idle, 61);
  check('水管六十秒未完成会失败', idle.result?.win === false);
}

console.log('\n[梗角色与战场道具]');
{
  const { g } = newGame();
  const setup = g as unknown as {
    spawnEnemy: (id: string, row: number, entryCol?: number) => void;
    damageEnemy: (enemy: Enemy, amount: number) => void;
    updatePickups: (dt: number) => void;
    maybeDropBattleItem: (enemy: Enemy) => void;
  };
  g.startLevel(ENDLESS_LEVEL.id, ['fatDudu', 'milkfrog', 'shieldDog', 'manbo', 'dragon', 'rooster']);
  deploy(g, 'fatDudu', 2, 2);
  setup.spawnEnemy('stinkyPenguin', 2, 5);
  const penguin = g.enemies[0];
  run(g, .1);
  check('凑企鹅入场后叫一次并加速', penguin.penguinCalled === true && (penguin.boostedUntil ?? 0) > g.time
    && g.effects.some((e) => e.text === '咕咕嘎嘎！'));
  run(g, 3.65);
  check('肥嘟嘟完成三次回旋攻击', (g.units[0]?.attackCount ?? 0) >= 3 && penguin.hp < penguin.maxHp);
  check('无尽中后段可遇到凑企鹅', Array.from({ length: 5 }, (_, i) => createEndlessWave(16 + i, 0))
    .some((wave) => wave.spawns.some((spawn) => spawn.enemy === 'stinkyPenguin')));

  g.startLevel(10);
  setup.spawnEnemy('niulai', 0, 5);
  const cow = g.enemies[0];
  setup.damageEnemy(cow, cow.maxHp / 2);
  run(g, .1);
  check('牛来半血触发 3 秒冲锋', cow.niulaiCharged === true && (cow.boostedUntil ?? 0) - g.time > 2.8);

  g.startLevel(10);
  setup.spawnEnemy('sticker', 2, 5);
  const carrier = g.enemies[0];
  const putItem = (item: 'dogMilk' | 'sausage' | 'chrysanthemum') =>
    g.pickups.push({ id: g.pickups.length + 4000, row: carrier.row, x: carrier.x, value: 0, life: 10, t: 0, kind: 'item', item });
  putItem('dogMilk');
  putItem('chrysanthemum');
  setup.updatePickups(.01);
  const hpBefore = carrier.hp;
  setup.damageEnemy(carrier, 80);
  check('狗奶无敌生效，单只怪物无法连捡', carrier.hp === hpBefore && carrier.usedBattleItem === true
    && g.pickups.some((p) => p.item === 'chrysanthemum'));
  g.pickups = [];
  carrier.usedBattleItem = false;
  carrier.invincibleUntil = 0;
  run(g, 3.2);
  const past = carrier.history?.findLast((snap) => snap.t <= g.time - 3);
  setup.damageEnemy(carrier, 50);
  putItem('sausage');
  setup.updatePickups(0);
  check('春秋肠按历史位置和血量回溯', !!past && carrier.x === past.x && carrier.hp === past.hp);
  carrier.usedBattleItem = false;
  const position = carrier.x;
  putItem('chrysanthemum');
  setup.updatePickups(0);
  check('菊花饮料使敌人朝入口前冲', carrier.x === position - 150);

  g.pickups = [];
  g.waveIdx = 1;
  for (let id = 1; id <= 100; id++) setup.maybeDropBattleItem({ ...carrier, id });
  check('主线前两波不掉道具', g.pickups.length === 0);
  g.waveIdx = 2;
  for (let id = 1; id <= 100; id++) setup.maybeDropBattleItem({ ...carrier, id });
  check('试开波次最多掉落两件道具', g.pickups.length === 2);

  g.startLevel(ENDLESS_LEVEL.id);
  for (let id = 1; id <= 100; id++) setup.maybeDropBattleItem({ ...carrier, id });
  check('无尽每波最多掉落三件道具', g.pickups.length === 3);
  g.setState('paused');
  const checkpoint = g.createEndlessCheckpoint();
  if (!checkpoint) throw new Error('缺少道具测试存档');
  const resumed = newGame().g;
  resumed.restoreEndlessCheckpoint(checkpoint);
  check('续玩后仍保留当前波的道具掉落计数', checkpoint.itemDropsThisWave === 3
    && (resumed as unknown as { itemDropsThisWave: number }).itemDropsThisWave === 3);
}

console.log('\n[新关、轮换与存档迁移]');
{
  const expanded = LEVELS.filter((level) => level.id >= 11);
  check('新十关包含四场末波首领战', expanded.length === 10
    && expanded.filter((level) => !!level.waves.at(-1)?.boss).length === 4);
  const { g } = newGame();
  g.startLevel(14);
  g.advanceWave();
  check('教学波会预放指定道具', g.pickups.some((item) => item.item === 'dogMilk' && item.row === 2));
  const themes = Array.from({ length: 10 }, (_, i) => createEndlessWave(7 + i, 0));
  check('无尽十个主题不同，覆盖六种场地机制', new Set(themes.map((wave) => wave.theme)).size === 10
    && new Set(themes.map((wave) => wave.arena).filter(Boolean)).size === 6);
  check('无尽轮换包含三个道具示范', new Set(themes.map((wave) => wave.demoItem).filter(Boolean)).size === 3);

  g.startLevel(ENDLESS_LEVEL.id);
  deploy(g, 'dragon', 1, 1);
  g.setState('paused');
  const old = g.createEndlessCheckpoint();
  if (!old) throw new Error('缺少迁移测试存档');
  const slot = old.cards.indexOf('dragon');
  old.cards[slot] = 'fragrantPenguin';
  old.battle.units[0].defId = 'fragrantPenguin';
  old.battle.cardCds.fragrantPenguin = old.battle.cardCds.dragon;
  delete old.battle.cardCds.dragon;
  writeEndlessCheckpoint('old-penguin', old);
  const migrated = loadEndlessCheckpoint('old-penguin');
  check('旧无尽卡组与已部署的香企鹅可迁移', migrated?.cards.length === 6
    && !migrated.cards.includes('fragrantPenguin') && migrated.battle.units[0].defId === migrated.cards[slot]);
  if (migrated) {
    const resumed = newGame().g;
    resumed.restoreEndlessCheckpoint(migrated);
    resumed.setState('playing');
    run(resumed, .1);
    check('迁移阵容能继续战斗', resumed.units.length === 1);
  }
}

console.log(`\n失败用例：${failures}`);
process.exit(failures > 0 ? 1 : 0);
