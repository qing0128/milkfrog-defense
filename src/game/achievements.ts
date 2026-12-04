import { campaignBosses, LEVELS } from './data';
import type { AchievementProgress, ResultData } from './types';
import type { SaveData } from './save';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  metric: Exclude<keyof AchievementProgress, 'unlocked' | 'feats'>;
  target: number;
  icon: string;
}

type FeatAchievement = Omit<Achievement, 'metric'> & { feat: string };
export const ACHIEVEMENTS: (Achievement | FeatAchievement)[] = [
  { id: 'first-win', name: '首战告捷', description: '守住任意一关。', metric: 'wins', target: 1, icon: '🏆' },
  { id: 'heavy-work', name: '双倍努力', description: '累计完成两次合成。', metric: 'merges', target: 2, icon: '🛡️' },
  { id: 'fifty-kills', name: '梗图清洁工', description: '累计击败 50 个敌人。', metric: 'kills', target: 50, icon: '✨' },
  { id: 'meowl-hunter', name: '钓鱼佬克星', description: '累计击落 5 只 Meowl。', metric: 'meowlKnockdowns', target: 5, icon: '🪶' },
  { id: 'fusion-master', name: '这盾能合', description: '累计完成 5 次刀盾合成。', metric: 'merges', target: 5, icon: '⚔️' },
  { id: 'challenge-collector', name: '支线全勤', description: '完成 3 个不同关卡挑战。', metric: 'challenges', target: 3, icon: '🎯' },
  { id: 'boss-beater', name: '首领不许动', description: '击败任意首领。', metric: 'bossWins', target: 1, icon: '👑' },
  { id: 'three-star-five', name: '完美主义', description: '累计获得 5 次三星评价。', metric: 'threeStars', target: 5, icon: '⭐' },
  { id: 'all-levels', name: '档案馆馆长', description: `通关全部 ${LEVELS.length} 关。`, metric: 'levelsCleared', target: LEVELS.length, icon: '🏛️' },
  { id: 'ten-wins', name: '档案馆老员工', description: '累计胜利 10 局。', metric: 'wins', target: 10, icon: '📂' },
  { id: 'two-hundred', name: '今天也在清理梗图', description: '累计击败 200 个敌人。', metric: 'kills', target: 200, icon: '🧹' },
  { id: 'air-clear', name: '空战清场', description: '累计击落 15 只 Meowl。', metric: 'meowlKnockdowns', target: 15, icon: '🪽' },
  { id: 'six-challenges', name: '六路全勤', description: '完成 6 个不同关卡挑战。', metric: 'challenges', target: 6, icon: '📍' },
  { id: 'five-levels', name: '半夜也有人值班', description: '通关 5 个不同关卡。', metric: 'levelsCleared', target: 5, icon: '🌙' },
  { id: 'boss-pair', name: '两个都很安静', description: '击败两位不同的首领。', feat: 'bossVariety', target: 2, icon: '👑' },
  { id: 'hiss-stop', name: '有话别哈', description: '打断圆头耄耋的首领哈气 3 次。', feat: 'hissInterrupts', target: 3, icon: '🐱' },
  { id: 'golden-target', name: '只拍金的', description: '拍中巨型奶蛙的金色标记 3 次。', feat: 'goldSlaps', target: 3, icon: '🎯' },
  { id: 'interrupts', name: '台词给我咽回去', description: '累计打断 12 次敌人蓄力。', feat: 'interrupts', target: 12, icon: '🛑' },
  { id: 'frog-crowd', name: '笑到第三声', description: '让同一只奶蛙在一个目标上用普攻打满三粒笑泡。', feat: 'frogFullMarks', target: 1, icon: '🫧' },
  { id: 'full-tub', name: '水豚救场', description: '用满水施放「盆给你端了」3 次。', feat: 'fullTubs', target: 3, icon: '🛁' },
  { id: 'wash-move', name: '隔壁接一下', description: '用水浪把 3 名敌人冲到相邻行。', feat: 'washMoves', target: 3, icon: '🌊' },
  { id: 'wash-finish', name: '泡完顺手清个场', description: '把敌人冲到邻行后，5 秒内在该行击败它。', feat: 'washFinishes', target: 1, icon: '🏄' },
  { id: 'kills-500', name: '梗图焚化炉', description: '累计击败 500 个敌人。', metric: 'kills', target: 500, icon: '🔥' },
  { id: 'merges-15', name: '合成流水线', description: '累计完成 15 次合成。', metric: 'merges', target: 15, icon: '🧩' },
  { id: 'meowl-30', name: '夜班空管', description: '累计击落 30 只 Meowl。', metric: 'meowlKnockdowns', target: 30, icon: '🛫' },
  { id: 'challenges-10', name: '支线狂魔', description: '完成 10 个不同关卡挑战。', metric: 'challenges', target: 10, icon: '🗂️' },
  { id: 'wins-25', name: '全勤夜班', description: '累计胜利 25 局。', metric: 'wins', target: 25, icon: '📅' },
  { id: 'three-star-15', name: '三星收藏家', description: '累计获得 15 次三星评价。', metric: 'threeStars', target: 15, icon: '🌟' },
  { id: 'boss-6', name: '首领收容所', description: '累计击败 6 次首领。', metric: 'bossWins', target: 6, icon: '🏯' },
  { id: 'egg-poke', name: '手欠', description: '在主界面连戳战斗演示 5 次。', feat: 'demoPokes', target: 5, icon: '👆' },
  { id: 'egg-moon', name: '摘月亮的人', description: '连点主界面的月亮 3 次。', feat: 'moonClicks', target: 3, icon: '🌕' },
  { id: 'egg-seal', name: '暗号对上了', description: '连点主界面的“守”字水印 3 次。', feat: 'sealClicks', target: 3, icon: '🔐' },
  { id: 'egg-whisper', name: '偷听奶蛙', description: '连点主界面的夜班低语 5 次。', feat: 'whisperClicks', target: 5, icon: '👂' },
  { id: 'egg-music', name: '夜班点歌台', description: '在主界面打开一次音乐。', feat: 'musicPlayed', target: 1, icon: '🎵' },
  { id: 'egg-poke-game', name: '别戳成瘾', description: '累计进入 3 次「别戳挑战」。', feat: 'pokePlays', target: 3, icon: '🎯' },
  { id: 'poke-easy', name: '摸鱼入门', description: '轻松难度单局得分达到 120。', feat: 'pokeEasyScore', target: 120, icon: '🐣' },
  { id: 'poke-normal', name: '夜班主力', description: '标准难度单局得分达到 240。', feat: 'pokeNormalScore', target: 240, icon: '🐸' },
  { id: 'poke-hard', name: '地狱手速', description: '地狱难度单局得分达到 400。', feat: 'pokeHardScore', target: 400, icon: '🔥' },
  { id: 'poke-music', name: '跟着朋友的酒', description: '完成一次音乐节拍特色关。', feat: 'pokeMusicRuns', target: 1, icon: '🎧' },
  { id: 'poke-perfect', name: '节拍大师', description: '单局打出 30 个 PERFECT。', feat: 'pokePerfectRun', target: 30, icon: '💫' },
  { id: 'poke-fever', name: '狂热夜班', description: '累计进入 3 次狂热状态。', feat: 'pokeFevers', target: 3, icon: '🌋' },
];

export function createAchievementProgress(): AchievementProgress {
  return { kills: 0, merges: 0, meowlKnockdowns: 0, challenges: 0, wins: 0, levelsCleared: [], bossWins: 0, threeStars: 0, unlocked: [], feats: {} };
}

export function achievementValue(progress: AchievementProgress, achievement: (typeof ACHIEVEMENTS)[number]) {
  if ('feat' in achievement) return progress.feats[achievement.feat] ?? 0;
  return achievement.metric === 'levelsCleared' ? progress.levelsCleared.length : progress[achievement.metric];
}

export function unlockAchievements(progress: AchievementProgress) {
  const previous = new Set(progress.unlocked);
  const unlocked = ACHIEVEMENTS.filter((a) => !previous.has(a.id) && achievementValue(progress, a) >= a.target);
  progress.unlocked.push(...unlocked.map((a) => a.id));
  return unlocked;
}

export function recordAchievements(save: SaveData, result: ResultData, challengeComplete: boolean) {
  const progress = save.achievements ??= createAchievementProgress();
  progress.kills += result.kills;
  progress.merges += result.merges;
  progress.meowlKnockdowns += result.meowlKnockdowns;
  for (const [feat, value] of Object.entries(result.feats ?? {})) progress.feats[feat] = (progress.feats[feat] ?? 0) + value;
  progress.feats.hissInterrupts = (progress.feats.hissInterrupts ?? 0) + result.challengeStats.hissInterrupts;
  if (challengeComplete && save.challenges?.[result.level] !== true) progress.challenges++;
  if (result.win) {
    progress.wins++;
    if (!progress.levelsCleared.includes(result.level)) progress.levelsCleared.push(result.level);
    if (result.stars === 3) progress.threeStars++;
    const level = LEVELS.find((entry) => entry.id === result.level);
    if (level && campaignBosses(level).length) progress.bossWins++;
    progress.feats.bossVariety = new Set(LEVELS.filter((entry) => progress.levelsCleared.includes(entry.id)).flatMap(campaignBosses)).size;
  }
  return unlockAchievements(progress);
}
