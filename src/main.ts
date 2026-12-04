import './style.css';
import { Game } from './game/game';
import { Renderer } from './game/render';
import { Sfx } from './game/audio';
import { UI } from './ui';
import { loadSave, parseSave, writeSave } from './game/save';
import { loadCharacterArt } from './game/art';
import { Accounts } from './game/accounts';

await loadCharacterArt();
const canvas = document.getElementById('game') as HTMLCanvasElement;
const sfx = new Sfx();
const game = new Game(sfx);
const renderer = new Renderer(canvas);
const accounts = new Accounts();
try {
  await accounts.initialize();
} catch (error) {
  console.warn('[账号] 暂时无法连接云端，继续使用本地存档。', error);
}
let store = loadSave(accounts.localKey);
if (accounts.user) {
  try {
    const remoteSave = await accounts.readCloudSave();
    if (remoteSave) {
      store = { data: parseSave(remoteSave), recovered: false };
      writeSave(store.data, accounts.localKey);
    } else {
      const cachedAccountSave = loadSave(accounts.localKey);
      if (localStorage.getItem(accounts.localKey)) store = cachedAccountSave;
      else store = loadSave();
    }
  } catch (error) {
    accounts.cloudSaveExists = null;
    accounts.lastError = error instanceof Error ? error.message : '云端存档读取失败。';
    console.warn('[存档] 暂时无法读取云端进度，已载入本机缓存。', error);
  }
}
const ui = new UI(game, sfx, store.data, (save) => {
  writeSave(save, accounts.localKey);
  accounts.scheduleSave(save);
}, accounts);
game.onEvent = (e) => ui.handleEvent(e);

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.06, Math.max(0, (now - last) / 1000));
  last = now;
  game.update(dt);
  const battleMusic = game.boss || game.time - game.finalWaveAt < 15 ? 'final' : 'battle';
  sfx.updateMusic(document.hidden || game.state === 'paused' || game.state === 'result'
    ? null : game.state === 'playing' ? battleMusic : 'menu');
  ui.tick(dt);
  const hover = game.units.find((u) => u.row === game.hoverRow && u.col === game.hoverCol);
  renderer.render(game, hover ? hover.id : null, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

if (store.recovered) {
  console.warn('[存档] 本地存档损坏或版本不符，已回退到默认进度。');
}

// 便于自动化测试与排查的调试入口（不参与玩法逻辑）
(window as unknown as { __game: unknown }).__game = {
  game,
  ui,
  sfx,
  save: store.data,
};
