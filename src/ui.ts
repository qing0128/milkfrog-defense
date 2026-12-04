import { CAMPAIGN_ORDER, campaignBosses, campaignLevel, campaignPosition, ENEMY_DEFS, isFrog, ITEM_DROP_RULES, ITEM_IDS, ITEM_INFO, LEVELS, MEOWL_CHALLENGE, TERRAIN_INFO, UNIT_DEFS } from './game/data';
import { drawAllyArt, drawEnemyArt, itemImage, portrait } from './game/art';
import type { EndlessCheckpoint, Game, GameEvent } from './game/game';
import { hasCharacterVoice, type MusicChoice, type Sfx } from './game/audio';
import type { FrogRoute, ResultData, TerrainId, Unit } from './game/types';
import { createDefaultSave, loadEndlessCheckpoint, loadSave, parseSave, writeEndlessCheckpoint, type SaveData } from './game/save';
import type { User } from '@supabase/supabase-js';
import { Accounts } from './game/accounts';
import { ACHIEVEMENTS, achievementValue, createAchievementProgress, recordAchievements, unlockAchievements } from './game/achievements';
import { ARENA_CHAT, CHAT_THREADS, CROWD_LINES, DANMAKU, REACTIONS, type ChatLine } from './game/danmaku';
import { ENDLESS_LEVEL } from './game/endless';
import { SCENERY, sceneryForLevel } from './game/scenery';
import { BOARD_X, BOARD_Y, CANVAS_H, CANVAS_W, CELL, COLS, ROWS } from './game/types';
import {
  ARCADE_DEFS, ARCADE_H, ARCADE_IDS, ARCADE_W, MATCH_TILE_NAMES, PIPE_MASK, PIPE_SIZE,
  REVERSE_ENEMY_INFO, REVERSE_ENEMY_KINDS, REVERSE_LAYOUT, applyArcadeInput, createArcade,
  rotatePipeMask, updateArcade, type ArcadeId, type ArcadeState,
} from './game/arcade';
import { renderArcade } from './game/arcade-render';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const DANMAKU_LANES = [0.5, 3.3, 90.4, 93.4, 96.4];
const DANMAKU_SPEED = 70;
type PokeDifficulty = 'easy' | 'normal' | 'hard';

const CARD_TAGS: Record<string, string> = {
  milkfrog: '单体防空', shieldDog: '阻挡合成', dragon: '近战范围', bananaCat: '泪滴保护',
  bibiRab: '拾取修复', manbo: '节拍加速', capybara: '挨打蓄水', tailorCat: '治疗维修', rooster: '弹跳投球',
  fatDudu: '回弹击退',
};

const CARD_COMBOS: Record<string, string> = {
  milkfrog: '右侧单体打断并留下三粒笑泡 · 水豚送怪优先接招 · 岩盾借泡减伤 · 曼波催笑',
  shieldDog: '同行相邻可合成，岩盾能借奶蛙笑泡减伤',
  capybara: '满水自动打断和击退，邻行有奶蛙时会自动送怪',
  manbo: '第三拍让邻近远程加速，奶蛙憋笑时可提前出招',
};

export class UI {
  overlay = $('overlay');
  cardbar = $('cardbar');
  unitPanel = $('unitPanel');
  bannerEl = $('banner');
  toastsEl = $('toasts');
  heatPill = $('heatPill');
  heatVal = $('heatVal');
  archiveStatus = $('archiveStatus');
  waveLabel = $('waveLabel');
  bossBar = $('bossBar');
  bossFill = $('bossFill');
  bossName = this.bossBar.querySelector<HTMLElement>('.boss-name')!;
  bossPhase = $('bossPhase');
  btnPause = $<HTMLButtonElement>('btnPause');
  btnSpeed = $<HTMLButtonElement>('btnSpeed');
  btnSound = $<HTMLButtonElement>('btnSound');
  canvas = $<HTMLCanvasElement>('game');
  placementHint = $('placementHint');
  advanceWaveBtn = $<HTMLButtonElement>('advanceWave');
  frogSalvo = $<HTMLButtonElement>('frogSalvo');
  placementText = $('placementText');
  placementDesc = $('placementDesc');
  cardGhost = $('cardGhost');

  private save: SaveData;
  private persist: (s: SaveData) => void;
  private cardEls = new Map<string, HTMLElement>();
  private bannerQueue: { text: string; kind: 'info' | 'warn' | 'good' }[] = [];
  private bannerActive = false;
  private bannerTimer = 0;
  private bannerGap = 0;
  private selected = -1;
  private skillBtn: HTMLButtonElement | null = null;
  private moveBtn: HTMLButtonElement | null = null;
  private mergeBtn: HTMLButtonElement | null = null;
  private shovelBtn: HTMLButtonElement | null = null;
  private shovelUntil = 0;
  private modalOpen = false;
  private settingsReturn: 'menu' | 'pause' = 'menu';
  private lastHeat = -1;
  private resultShown = false;
  private endlessPreviousBest = 0;
  private briefingDeck: string[] = [];
  private inGame = false;
  private danmakuTimer = 0;
  private seenDanmaku = new Set<string>();
  private reactionTimer = 0;
  private chatTimer = 6;
  private chatReplies: readonly ChatLine[] = [];
  private seenThreads = new Set<readonly ChatLine[]>();
  private crowdQueue: { text: string; kind: 'final' | 'boss' }[] = [];
  private achievementQueue: (typeof ACHIEVEMENTS)[number][] = [];
  private achievementTimer = 0;
  private drag: { pointer: number; x: number; y: number; started: boolean } | null = null;
  private lastPlacementText = '';
  private stageScale = 1;
  private emulatedLandscape = false;
  private pokeCleanup: (() => void) | null = null;
  private arcadeCleanup: (() => void) | null = null;
  private menuWhisperTimer = 7;
  private menuWhisperIndex = 0;
  private readonly menuWhispers = [
    '奶蛙小声说：别戳。',
    '小刀盾正在给盾牌上蜡。',
    'Meowl 今晚也在加班偷热度。',
    '曼波说第三拍马上到。',
    '卡皮巴拉泡在水里假装没看见。',
    '香蕉猫把眼泪存进了夜班补贴。',
    '档案室的老灯又闪了一下。',
    '听说连点月亮，或者那个「守」字，会有回应。',
  ];
  private starCanvas: HTMLCanvasElement | null = null;
  private starCtx: CanvasRenderingContext2D | null = null;
  private starW = 0;
  private starH = 0;
  private shooting: { x: number; y: number; vx: number; vy: number; life: number; max: number } | null = null;
  private shootIn = 3;

  constructor(
    private game: Game,
    private sfx: Sfx,
    save: SaveData,
    persist: (s: SaveData) => void,
    private accounts: Accounts,
  ) {
    this.save = save;
    this.persist = persist;
    this.sfx.setVolume(save.settings.volume);
    this.game.reduceFlash = save.settings.reduceFlash;
    this.bind();
    this.showEntry();
  }

  handleEvent(e: GameEvent) {
    switch (e.type) {
      case 'state':
        this.onState();
        break;
      case 'toast':
        this.toast(e.text, e.kind);
        break;
      case 'banner':
        this.bannerQueue.push({ text: e.text, kind: e.kind ?? 'info' });
        if (this.bannerQueue.length > 3) this.bannerQueue.splice(0, this.bannerQueue.length - 3);
        break;
      case 'result':
        this.onResult(e.data);
        break;
      case 'endless-clear':
        this.rememberEndless(e.waves);
        break;
      case 'reaction':
        if (this.reactionTimer <= 0 && this.pushRandomDanmaku(REACTIONS[e.key], 'reaction')) this.reactionTimer = 5;
        break;
      case 'crowd':
        this.showCrowd(e.key === 'final' ? 'final' : e.boss === 'bossCat' ? 'bossCat' : 'bossFrog');
        break;
      case 'select':
        this.refreshSelection();
        break;
      default:
        break;
    }
  }

  private onState() {
    const s = this.game.state;
    $('danmaku').classList.toggle('paused', s === 'paused');
    if (s !== 'playing' && s !== 'paused') this.resetDanmaku();
    if (s === 'playing') {
      this.hideOverlay();
      this.modalOpen = false;
    } else if (s === 'paused') {
      if (!this.modalOpen && this.overlay.classList.contains('hidden')) this.showPause();
    } else if (s === 'menu') {
      this.showMenu();
    } else if (s === 'levelselect') {
      this.showLevelSelect();
    }
    if (s !== 'playing') {
      this.shovelUntil = 0;
      this.drag = null;
      this.cardbar.querySelector('.picked-up')?.classList.remove('picked-up');
      this.cardGhost.hidden = true;
      this.updateHover(-1, -1);
    }
    this.btnPause.textContent = s === 'paused' ? '继续' : '暂停';
  }

  /* ------------------------- 绑定 ------------------------- */

  private bind() {
    if (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window) {
      document.documentElement.classList.add('touch');
    }
    const togglePause = () => {
      this.sfx.init();
      this.sfx.click();
      if (this.game.state === 'playing' || this.game.state === 'paused') this.game.togglePause();
    };
    this.btnPause.addEventListener('click', togglePause);
    this.btnPause.addEventListener('touchend', (ev) => {
      const touch = ev.changedTouches[0];
      if (!touch || ev.touches.length || !this.btnPause.contains(document.elementFromPoint(touch.clientX, touch.clientY))) return;
      ev.preventDefault();
      togglePause();
    }, { passive: false });
    this.btnSpeed.addEventListener('click', () => {
      this.sfx.init();
      this.toggleSpeed();
    });
    this.btnSound.addEventListener('click', () => {
      this.sfx.init();
      this.sfx.muted = !this.sfx.muted;
      this.sfx.setMuted(this.sfx.muted);
      this.btnSound.textContent = this.sfx.muted ? '静音' : '音效';
      this.btnSound.classList.toggle('active', !this.sfx.muted);
    });

    this.canvas.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0 || !ev.isPrimary) return;
      ev.preventDefault();
      this.sfx.init();
      if (this.game.state !== 'playing') return;
      const p = this.toCanvas(ev);
      this.updateHover(p.x, p.y);
      this.game.clickAt(p.x, p.y);
      this.refreshSelection();
      this.updatePlacementHint();
    });
    this.canvas.addEventListener('pointermove', (ev) => {
      if (ev.pointerType === 'touch') return;
      const p = this.toCanvas(ev);
      this.updateHover(p.x, p.y);
    });
    this.canvas.addEventListener('pointerleave', () => {
      this.game.hoverRow = -1;
      this.game.hoverCol = -1;
    });
    this.canvas.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      if (this.game.state === 'playing') this.game.cancelCard();
    });
    $('cancelPlacement').addEventListener('click', () => this.game.cancelCard());
    this.frogSalvo.addEventListener('click', () => {
      this.sfx.init();
      this.game.castAllFrogs();
    });
    this.advanceWaveBtn.addEventListener('click', () => {
      this.sfx.init();
      this.game.advanceWave();
    });

    const fullscreenBtn = $<HTMLButtonElement>('btnFullscreen');
    fullscreenBtn.addEventListener('click', () => void this.toggleFullscreen());
    $('rotateFullscreen').addEventListener('click', () => {
      void this.toggleFullscreen();
      window.setTimeout(() => {
        if (!window.matchMedia('(orientation: portrait)').matches) return;
        const tip = $('rotateTip');
        tip.textContent = '请手动把手机横过来，或打开自动旋转开关。';
        tip.classList.add('warn');
      }, 700);
    });
    document.addEventListener('fullscreenchange', () => {
      this.syncFullscreenLabel();
      this.fitStage();
    });

    const portrait = window.matchMedia('(orientation: portrait)');
    portrait.addEventListener?.('change', () => {
      if (portrait.matches && document.documentElement.classList.contains('touch') && this.game.state === 'playing') {
        this.game.togglePause();
      }
      window.setTimeout(() => this.fitStage(), 140);
    });
    const fit = () => this.fitStage();
    window.visualViewport?.addEventListener('resize', fit);
    window.visualViewport?.addEventListener('scroll', fit);

    window.addEventListener('keydown', (ev) => this.onKey(ev));
    window.addEventListener('resize', fit);
    this.fitStage();
  }

  private async toggleFullscreen() {
    this.sfx.init();
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen?.();
        const orientation = window.screen.orientation as ScreenOrientation & {
          lock?: (value: string) => Promise<void>;
        };
        if (typeof orientation?.lock === 'function') {
          try {
            await orientation.lock('landscape');
          } catch {
            /* 部分浏览器不支持方向锁定，旋转手机即可 */
          }
        }
      }
    } catch {
      /* 浏览器不支持全屏时，仍可手动横屏游玩 */
    }
    this.syncFullscreenLabel();
    this.fitStage();
  }

  private syncFullscreenLabel() {
    const btn = $<HTMLButtonElement>('btnFullscreen');
    const active = !!document.fullscreenElement;
    btn.textContent = active ? '退出' : '全屏';
    btn.classList.toggle('active', active);
  }

  private fitStage() {
    const stage = $('stage');
    const app = $('app');
    const viewport = window.visualViewport;
    const viewportWidth = Math.max(1, viewport?.width ?? window.innerWidth);
    const viewportHeight = Math.max(1, viewport?.height ?? window.innerHeight);

    // 对齐手机浏览器实际可视区域，避免地址栏收起后舞台偏移或被裁切。
    app.style.width = `${viewportWidth}px`;
    app.style.height = `${viewportHeight}px`;
    app.style.left = `${viewport?.offsetLeft ?? 0}px`;
    app.style.top = `${viewport?.offsetTop ?? 0}px`;

    // 微信锁定竖屏时，将横屏舞台旋转到竖屏窗口中；手机横过来即可阅读。
    const touch = document.documentElement.classList.contains('touch');
    const phone = touch && (stage.classList.contains('phone-layout') || Math.min(viewportWidth, viewportHeight) <= 600);
    const upright = viewportHeight >= viewportWidth;
    stage.classList.toggle('phone-layout', phone);
    stage.classList.toggle('phone-portrait', phone && upright);
    const wechat = /MicroMessenger/i.test(window.navigator.userAgent);
    const emulated = !phone && touch && wechat && upright;
    this.emulatedLandscape = emulated;
    document.documentElement.classList.toggle('emulated-landscape', emulated);
    stage.classList.toggle('emulated-landscape', emulated);
    const compact = !phone && (emulated || (viewportHeight <= 560 && !upright));
    stage.classList.toggle('compact', compact);
    const style = getComputedStyle(app);
    const safeWidth = viewportWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const safeHeight = viewportHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    if (phone) {
      stage.style.setProperty('--usable-height', `${Math.max(1, safeHeight)}px`);
      stage.style.setProperty('--usable-width', `${Math.max(1, safeWidth)}px`);
      stage.classList.toggle('phone-keyboard', upright && safeHeight < 500 && viewportHeight < window.innerHeight * .82);
      this.stageScale = 1;
      stage.style.transform = 'none';
      return;
    }
    const stageHeight = compact ? 684 : 800;
    const s = emulated
      ? Math.min(safeWidth / stageHeight, safeHeight / 1280, 2)
      : Math.min(safeWidth / 1280, safeHeight / stageHeight, 2);
    this.stageScale = s;
    stage.style.transform = emulated ? `rotate(90deg) scale(${s})` : `scale(${s})`;
  }

  private toStage(ev: PointerEvent) {
    const stage = $('stage');
    const rect = stage.getBoundingClientRect();
    if (this.emulatedLandscape) {
      const dx = ev.clientX - (rect.left + rect.width / 2);
      const dy = ev.clientY - (rect.top + rect.height / 2);
      return {
        x: stage.offsetWidth / 2 + dy / this.stageScale,
        y: stage.offsetHeight / 2 - dx / this.stageScale,
      };
    }
    return {
      x: (ev.clientX - rect.left) / this.stageScale,
      y: (ev.clientY - rect.top) / this.stageScale,
    };
  }

  private toCanvas(ev: PointerEvent) {
    if (!this.emulatedLandscape) {
      const rect = this.canvas.getBoundingClientRect();
      return { x: (ev.clientX - rect.left) / rect.width * CANVAS_W,
        y: (ev.clientY - rect.top) / rect.height * CANVAS_H };
    }
    const stage = $('stage');
    const point = this.toStage(ev);
    const compact = stage.classList.contains('compact');
    const left = this.canvas.offsetLeft - (compact ? this.canvas.offsetWidth / 2 : 0);
    const x = ((point.x - left) / this.canvas.offsetWidth) * CANVAS_W;
    const y = ((point.y - this.canvas.offsetTop) / this.canvas.offsetHeight) * CANVAS_H;
    return { x, y };
  }

  private updateHover(x: number, y: number) {
    const col = Math.floor((x - BOARD_X) / CELL);
    const row = Math.floor((y - BOARD_Y) / CELL);
    if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
      this.game.hoverRow = row;
      this.game.hoverCol = col;
    } else {
      this.game.hoverRow = -1;
      this.game.hoverCol = -1;
    }
  }

  private onKey(ev: KeyboardEvent) {
    if (ev.key === 'Escape' && this.game.frogPreview) {
      $('frogMergeCancel')?.click();
      ev.preventDefault();
      return;
    }
    if (ev.repeat || ev.altKey || ev.ctrlKey || ev.metaKey || this.modalOpen) return;
    const tag = (ev.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (this.game.state === 'playing' || this.game.state === 'paused') {
      if (ev.key.toLowerCase() === 'g' && this.game.state === 'playing') {
        this.sfx.init();
        this.game.castAllFrogs();
        ev.preventDefault();
        return;
      }
      if (/^[1-9]$/.test(ev.key) && this.game.state === 'playing') {
        const id = this.game.level?.cards[Number(ev.key) - 1];
        if (id) this.game.selectCard(id);
        ev.preventDefault();
      } else if (ev.code === 'Space') {
        if (tag === 'BUTTON') return;
        ev.preventDefault();
        this.game.togglePause();
      } else if (ev.key === 'Escape') {
        if (this.modalOpen) return;
        if (this.game.cardSelected || this.game.selectedUnitId) this.game.cancelCard();
        else this.game.togglePause();
      } else if (ev.key === 'f' || ev.key === 'F') {
        this.toggleSpeed();
      } else if (ev.code === 'KeyE' && this.game.state === 'playing' && this.game.selectedUnit) {
        ev.preventDefault();
        this.sfx.init();
        this.game.useSkill();
      } else if (ev.key === 'r' || ev.key === 'R') {
        if (this.game.state === 'paused' && !this.modalOpen) this.restartLevel();
      }
    }
  }

  private toggleSpeed() {
    this.game.speed = this.game.speed === 1 ? 2 : 1;
    this.btnSpeed.textContent = `${this.game.speed}×`;
    this.btnSpeed.classList.toggle('active', this.game.speed === 2);
    this.sfx.click();
  }

  /* ------------------------- 每帧刷新 ------------------------- */

  tick(dt: number) {
    this.updateAchievementNotice(dt);
    this.updateMenuWhisper(dt);
    this.updateStarfield(dt);
    this.updateHud();
    this.updateCards();
    this.updateUnitPanel();
    this.updatePlacementHint();
    this.updateBossBar();
    this.updateBanner(dt);
    this.updateDanmaku(dt);
  }

  private updateDanmaku(dt: number) {
    if (this.game.state !== 'playing' || this.save.settings.danmaku === false) return;
    this.danmakuTimer -= dt;
    this.reactionTimer -= dt;
    this.chatTimer -= dt;
    if (this.danmakuTimer > 0) return;
    if (this.crowdQueue.length) {
      const { text, kind } = this.crowdQueue[0];
      if (this.pushDanmaku(text, kind)) {
        this.seenDanmaku.add(text);
        this.crowdQueue.shift();
      }
      this.danmakuTimer = .68;
      return;
    }
    if (this.game.boss?.chargeT) return;
    if (this.chatTimer <= 0 && !this.chatReplies.length) {
      const arena = this.game.level?.arena;
      const local = arena ? ARENA_CHAT[arena] ?? [] : [];
      const localChoices = local.filter((thread) => !this.seenThreads.has(thread));
      const globalChoices = CHAT_THREADS.filter((thread) => !this.seenThreads.has(thread));
      const choices = localChoices.length && (!globalChoices.length || Math.random() < .48)
        ? localChoices : globalChoices;
      const pool = choices.length ? choices : CHAT_THREADS;
      if (!choices.length) CHAT_THREADS.forEach((thread) => this.seenThreads.delete(thread));
      this.chatReplies = pool[Math.floor(Math.random() * pool.length)];
      this.seenThreads.add(this.chatReplies);
    }
    const reply = this.chatReplies[0];
    if (reply) {
      const [speaker, text] = reply;
      if (this.pushDanmaku(text, '', speaker)) {
        this.chatReplies = this.chatReplies.slice(1);
        if (!this.chatReplies.length) this.chatTimer = 14 + Math.random() * 8;
      }
      this.danmakuTimer = 1.55 + Math.random() * .6;
      return;
    }
    this.pushRandomDanmaku(DANMAKU);
    this.danmakuTimer = 1.65 + Math.random() * .9;
  }

  private unseenDanmaku(lines: readonly string[]) {
    const unseen = lines.filter((line) => !this.seenDanmaku.has(line));
    if (unseen.length) return unseen;
    for (const line of lines) this.seenDanmaku.delete(line);
    return [...lines];
  }

  private pushRandomDanmaku(lines: readonly string[], kind: '' | 'reaction' = '') {
    const candidates = this.unseenDanmaku(lines);
    const line = candidates[Math.floor(Math.random() * candidates.length)];
    if (!this.pushDanmaku(line, kind)) return false;
    this.seenDanmaku.add(line);
    return true;
  }

  private pushDanmaku(text: string, kind: '' | 'reaction' | 'final' | 'boss' = '', speaker?: string) {
    if (this.save.settings.danmaku === false || this.game.state !== 'playing') return false;
    const layer = $('danmaku');
    const quiet = this.game.reduceFlash || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lanes = quiet ? [0.5, 90.4, 93.4, 96.4] : DANMAKU_LANES;
    const lane = lanes.find((top) => {
      const messages = layer.querySelectorAll<HTMLElement>(`[data-lane="${top}"]`);
      const last = messages[messages.length - 1];
      if (!last) return true;
      if (quiet) return false;
      const time = Number(last.getAnimations()[0]?.currentTime ?? 0);
      return time * DANMAKU_SPEED / 1000 >= last.offsetWidth + 30;
    });
    if (lane === undefined) return false;
    const el = document.createElement('div');
    el.className = `dmk edge ${kind}${quiet ? ' quiet' : ''}`;
    el.dataset.lane = String(lane);
    el.style.top = `${lane}%`;
    if (speaker) {
      const name = document.createElement('span');
      name.className = 'dmk-speaker';
      name.textContent = `${speaker}：`;
      el.append(name);
    }
    el.append(text);
    el.addEventListener('animationend', () => el.remove(), { once: true });
    layer.appendChild(el);
    if (!quiet) {
      const distance = layer.clientWidth + el.offsetWidth + 4;
      el.style.setProperty('--dmk-travel', `${-distance}px`);
      el.style.animationDuration = `${distance / DANMAKU_SPEED}s`;
    }
    return true;
  }

  private showCrowd(kind: keyof typeof CROWD_LINES) {
    if (this.save.settings.danmaku === false || this.game.state !== 'playing') return;
    const lines = CROWD_LINES[kind];
    const quiet = this.game.reduceFlash || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const style = kind === 'final' ? 'final' : 'boss';
    const candidates = this.unseenDanmaku(lines);
    const next: typeof this.crowdQueue = [];
    while (candidates.length && next.length < (quiet ? 4 : 8)) {
      const [text] = candidates.splice(Math.floor(Math.random() * candidates.length), 1);
      next.push({ text, kind: style });
    }
    const backlog = this.crowdQueue.filter((line) => line.kind !== style).slice(0, quiet ? 1 : 3);
    this.crowdQueue = [...next, ...backlog];
    this.danmakuTimer = 0;
  }

  private resetDanmaku() {
    $('danmaku').replaceChildren();
    this.crowdQueue = [];
    this.chatReplies = [];
    this.chatTimer = 8;
    this.danmakuTimer = .4;
    this.reactionTimer = 0;
  }

  private updateAchievementNotice(dt: number) {
    if (this.achievementTimer <= 0 && !this.achievementQueue.length) return;
    const notice = $('achievementNotice');
    this.achievementTimer -= dt;
    if (this.achievementTimer > 0) return;
    const achievement = this.achievementQueue.shift();
    notice.hidden = !achievement;
    if (!achievement) {
      notice.replaceChildren();
      return;
    }
    notice.innerHTML = `<span aria-hidden="true">${achievement.icon}</span><div><small>成就解锁</small><strong>${achievement.name}</strong></div>`;
    notice.classList.remove('pop');
    if (!this.game.reduceFlash) {
      void notice.offsetWidth;
      notice.classList.add('pop');
    }
    this.sfx.achievement();
    this.achievementTimer = 2.6;
  }

  private updateMenuWhisper(dt: number) {
    const el = document.getElementById('menuWhisper');
    if (this.game.state !== 'menu' || !el) {
      this.menuWhisperTimer = 7;
      return;
    }
    this.menuWhisperTimer -= dt;
    if (this.menuWhisperTimer > 0) return;
    this.menuWhisperTimer = 9;
    this.menuWhisperIndex = (this.menuWhisperIndex + 1) % this.menuWhispers.length;
    el.textContent = `夜班低语 · ${this.menuWhispers[this.menuWhisperIndex]}`;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  private menuEgg(feat: string, amount = 1, toastText?: string) {
    const progress = this.save.achievements ??= createAchievementProgress();
    progress.feats[feat] = (progress.feats[feat] ?? 0) + amount;
    const unlocked = unlockAchievements(progress);
    this.persist(this.save);
    if (unlocked.length) this.achievementQueue.push(...unlocked);
    const count = $('mAchievements')?.querySelector('small');
    if (count) count.textContent = `${progress.unlocked.length} / ${ACHIEVEMENTS.length}`;
    if (toastText) this.toast(toastText, 'good');
  }

  private initStarfield() {
    const canvas = document.getElementById('menuStarfield') as HTMLCanvasElement | null;
    this.starCanvas = canvas;
    this.starCtx = canvas?.getContext('2d') ?? null;
    this.shooting = null;
    this.shootIn = 5 + Math.random() * 4;
  }

  private updateStarfield(dt: number) {
    const canvas = this.starCanvas;
    const ctx = this.starCtx;
    if (!canvas?.isConnected || !ctx || this.game.state !== 'menu') return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pixelW = Math.round(w * dpr);
    const pixelH = Math.round(h * dpr);
    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
      this.starW = w;
      this.starH = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (this.game.reduceFlash || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ctx.save();
    this.shootIn -= dt;
    if (!this.shooting && this.shootIn <= 0) {
      const fromLeft = Math.random() < .5;
      this.shooting = {
        x: fromLeft ? w * .12 : w * .78,
        y: h * .08,
        vx: (fromLeft ? 1 : -1) * (360 + Math.random() * 170),
        vy: 140 + Math.random() * 90,
        life: 1.1,
        max: 1.1,
      };
      this.shootIn = 11 + Math.random() * 8;
    }
    if (this.shooting) {
      const shot = this.shooting;
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      shot.life -= dt;
      const alpha = Math.max(0, shot.life / shot.max);
      const tailX = shot.x - shot.vx * .18;
      const tailY = shot.y - shot.vy * .18;
      const trail = ctx.createLinearGradient(shot.x, shot.y, tailX, tailY);
      trail.addColorStop(0, `rgba(222,236,255,${(alpha * .7).toFixed(3)})`);
      trail.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.strokeStyle = trail;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(shot.x, shot.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
      if (shot.life <= 0) this.shooting = null;
    }
    ctx.restore();
  }

  private menuEggMax(feat: string, value: number, toastText?: string) {
    const progress = this.save.achievements ??= createAchievementProgress();
    progress.feats[feat] = Math.max(progress.feats[feat] ?? 0, Math.round(value));
    const unlocked = unlockAchievements(progress);
    this.persist(this.save);
    if (unlocked.length) this.achievementQueue.push(...unlocked);
    const count = $('mAchievements')?.querySelector('small');
    if (count) count.textContent = `${progress.unlocked.length} / ${ACHIEVEMENTS.length}`;
    if (toastText) this.toast(toastText, 'good');
  }

  private updateHud() {
    const g = this.game;
    this.advanceWaveBtn.hidden = !g.canAdvanceWave;
    const available = g.readyFrogSkills;
    this.frogSalvo.hidden = g.state !== 'playing' || !g.units.some((u) => isFrog(u.defId) && u.hp > 0);
    this.frogSalvo.disabled = available === 0;
    const count = $('frogSalvoCount');
    if (count.textContent !== String(available)) count.textContent = String(available);
    if (g.heat !== this.lastHeat) {
      this.heatVal.textContent = String(Math.floor(g.heat));
      if (this.lastHeat >= 0 && g.heat > this.lastHeat) {
        this.heatPill.classList.remove('bump');
        void this.heatPill.offsetWidth;
        this.heatPill.classList.add('bump');
        setTimeout(() => this.heatPill.classList.remove('bump'), 140);
      }
      this.lastHeat = g.heat;
    }
    const row = g.entranceThreatRow;
    const status = g.breach ? `第 ${g.breach.row + 1} 行失守` : row === undefined ? '入口安全' : `第 ${row + 1} 行告急`;
    if (this.archiveStatus.textContent !== status) this.archiveStatus.textContent = status;
    this.archiveStatus.classList.toggle('danger', !!g.breach || row !== undefined);
    if (g.level) {
      const total = g.level.waves.length;
      const next = g.nextWave;
      const rows = next ? [...new Set(next.spawns.map((s) => s.row + 1))].sort((a, b) => a - b) : [];
      const label = g.isEndless
        ? next ? `无尽 · 第 ${g.waveIdx + 2} 波 · ${Math.max(0, Math.ceil(next.at - g.time))} 秒 · ${rows.join('、')} 行`
          : `无尽 · 第 ${g.waveIdx + 1} 波 · 已守住 ${g.endlessCompleted}`
        : next
        ? `第 ${g.waveIdx + 2}/${total} 波 · ${Math.max(0, Math.ceil(next.at - g.time))} 秒 · ${rows.join('、')} 行`
        : `第 ${total}/${total} 波 · 最终波`;
      if (this.waveLabel.textContent !== label) this.waveLabel.textContent = label;
      this.waveLabel.style.setProperty('--wave-progress', String(g.isEndless ? (g.waveIdx + 1) % 5 / 5 : (g.waveIdx + 1) / total));
    }
  }

  private updateCards() {
    if (!this.game.level) return;
    for (const [id, el] of this.cardEls) {
      const def = UNIT_DEFS[id];
      const cd = this.game.cardCds[id] ?? 0;
      el.classList.toggle('selected', this.game.cardSelected === id);
      el.setAttribute('aria-pressed', String(this.game.cardSelected === id));
      el.classList.toggle('poor', this.game.heat < def.cost);
      el.classList.toggle('cooling', cd > 0);
      const p = def.cardCd > 0 ? cd / def.cardCd : 0;
      el.style.setProperty('--p', String(Math.max(0, Math.min(1, p))));
      const txt = el.querySelector<HTMLElement>('.cdtext');
      if (txt) txt.textContent = cd > 0 ? cd.toFixed(1) : '';
    }
  }

  private updatePlacementHint() {
    const { cardSelected: id, hoverRow: row, hoverCol: col, state, moving } = this.game;
    this.placementHint.hidden = (!id && !moving) || state !== 'playing';
    this.unitPanel.classList.toggle('moving', moving);
    if ((!id && !moving) || state !== 'playing') return;
    const issue = row < 0 || col < 0 ? null : moving
      ? this.game.moveIssue(row, col)
      : this.game.placementIssue(row, col, id!);
    const def = id && UNIT_DEFS[id];
    this.placementDesc.hidden = !def;
    if (def) {
      const desc = [def.skill ? `${def.skill.name} · ${def.skill.cd} 秒` : def.desc, CARD_COMBOS[id!]].filter(Boolean).join('　|　');
      if (this.placementDesc.textContent !== desc) this.placementDesc.textContent = desc;
    }
    const text = issue ?? (moving ? '移防 · 点击周围一格内的高亮空格'
      : `${def ? def.name : ''} · ${id === 'milkfrog' ? '向右点杀 / 防空 75%' : def ? CARD_TAGS[id!] ?? def.role : ''}${row >= 0 ? '　可部署' : ''}`);
    $('cancelPlacement').textContent = moving ? '取消移防' : '取消放置';
    this.placementHint.classList.toggle('blocked', Boolean(issue));
    if (text === this.lastPlacementText) return;
    this.lastPlacementText = text;
    this.placementText.textContent = text;
  }

  private updateUnitPanel() {
    const u = this.game.selectedUnit;
    if (!u) {
      if (!this.unitPanel.classList.contains('hidden')) {
        this.unitPanel.classList.add('hidden');
        this.selected = -1;
      }
      return;
    }
    if (this.selected !== u.id) this.renderUnitPanel(u.id);
    if (this.shovelBtn) {
      this.shovelBtn.disabled = this.game.state !== 'playing' || this.game.ended || this.game.moving;
      const armed = this.shovelUntil > performance.now();
      const label = armed ? `确认铲除 +${this.game.shovelRefund(u)}` : '铲除';
      if (this.shovelBtn.textContent !== label) this.shovelBtn.textContent = label;
    }
    if (this.moveBtn) {
      this.moveBtn.disabled = !this.game.moveAvailable || u.state === 'stunned';
      const label = this.game.moveAvailable ? '移防' : '移防已用';
      if (this.moveBtn.textContent !== label) this.moveBtn.textContent = label;
    }
    if (this.skillBtn) {
      const def = UNIT_DEFS[u.defId];
      if (def.skill) {
        const cd = Math.ceil(u.skillTimer);
        const label = u.state === 'stunned' ? '被哈气打断' : u.frogShot?.skill ? '憋笑中…' : cd > 0 ? `${def.skill.name} · ${cd}s`
          : `${def.skill.name} · E`;
        this.skillBtn.disabled = cd > 0 || u.state === 'stunned' || u.frogShot?.skill === true;
        if (this.skillBtn.textContent !== label) this.skillBtn.textContent = label;
      }
    }
    const hp = this.unitPanel.querySelector<HTMLElement>('.up-hp i');
    const hpText = this.unitPanel.querySelector<HTMLElement>('.up-hp span');
    if (hp) hp.style.width = `${Math.max(0, (u.hp / u.maxHp) * 100)}%`;
    const health = `${Math.ceil(u.hp)} / ${u.maxHp}`;
    if (hpText && hpText.textContent !== health) hpText.textContent = health;
    if (this.mergeBtn) {
      if (u.defId === 'milkfrog') {
        const total = this.game.frogTrios(u).length;
        this.mergeBtn.disabled = total === 0;
        this.mergeBtn.textContent = total ? `三蛙合体 · ${total} 组` : '三蛙合体';
        this.mergeBtn.title = '三只普通奶蛙可沿横、竖、斜或折线连接合体';
      } else {
        this.mergeBtn.disabled = !this.game.canMerge(u);
        this.mergeBtn.title = this.game.canMerge(u) ? '两只同行相邻的小刀盾可以合成' : '需要同一行相邻的另一只小刀盾';
      }
    }
  }

  private updateBossBar() {
    const b = this.game.boss;
    const active = this.game.state === 'playing' || this.game.state === 'paused';
    if (!b || !active) {
      this.bossBar.classList.add('hidden');
      return;
    }
    this.bossBar.classList.remove('hidden');
    this.bossName.textContent = b.def.name;
    this.bossFill.style.width = `${Math.max(0, (b.hp / b.maxHp) * 100)}%`;
    if (b.defId === 'bossCat') {
      this.bossPhase.textContent = b.weakT > 0 ? `破绽 ${b.weakT.toFixed(1)} 秒`
        : b.chargeT > 0 ? '蓄力 · 奶蛙可打断' : b.phase === 2 ? '第二阶段 · 加速哈气' : '第一阶段 · 两行哈气';
    } else {
      this.bossPhase.textContent = b.phase === 2 ? '第二阶段 · 拍打标记' : '第一阶段 · 鼓腮笑声';
    }
  }

  private updateBanner(dt: number) {
    if (this.bannerActive) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerActive = false;
        this.bannerEl.classList.add('hidden');
        this.bannerGap = 0.45;
      }
      return;
    }
    if (this.bannerGap > 0) {
      this.bannerGap -= dt;
      return;
    }
    const next = this.bannerQueue.shift();
    if (!next) return;
    this.bannerEl.textContent = next.text;
    this.bannerEl.className = `banner ${next.kind}`;
    this.bannerActive = true;
    this.bannerTimer = 4.4;
  }

  private toast(text: string, kind: 'info' | 'warn' | 'good') {
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    el.textContent = text;
    this.toastsEl.appendChild(el);
    while (this.toastsEl.children.length > 4) this.toastsEl.firstElementChild?.remove();
    setTimeout(() => el.remove(), 3100);
  }

  /* ------------------------- 卡牌 / 单位面板 ------------------------- */

  private buildCards() {
    this.cardEls.clear();
    this.cardbar.innerHTML = '';
    if (!this.game.level) return;
    this.game.level.cards.forEach((id, i) => {
      const def = UNIT_DEFS[id];
      const el = document.createElement('button');
      el.className = 'card';
      el.dataset.id = id;
      const tag = CARD_TAGS[id] ?? def.role;
      el.title = [`${def.name} · ${tag} · ${def.cost} 热度 · 快捷键 ${i + 1}`, def.desc, def.skill?.desc, CARD_COMBOS[id]].filter(Boolean).join('\n');
      el.setAttribute('aria-label', `${def.name}，${tag}，${def.cost} 热度`);
      el.innerHTML = `
        <img src="${portrait(id)}" alt="${def.name}" draggable="false" />
        <span class="key">${i + 1}</span>
        <span class="cost">${def.cost}</span>
        <span class="name">${def.name}</span>
        <span class="card-role">${tag}</span>
        <span class="cd"></span>
        <span class="cdtext"></span>`;
      this.bindCardDrag(el, id);
      this.cardbar.appendChild(el);
      this.cardEls.set(id, el);
    });
  }

  private bindCardDrag(card: HTMLButtonElement, id: string) {
    let ignoreClick = false;
    card.addEventListener('click', (ev) => {
      if (ignoreClick && ev.detail > 0) {
        ignoreClick = false;
        return;
      }
      this.sfx.init();
      this.game.selectCard(id);
    });
    card.addEventListener('pointerdown', (ev) => {
      if (!ev.isPrimary || ev.button !== 0 || this.game.state !== 'playing') return;
      ignoreClick = false;
      this.drag = { pointer: ev.pointerId, x: ev.clientX, y: ev.clientY, started: false };
      card.setPointerCapture(ev.pointerId);
    });
    card.addEventListener('pointermove', (ev) => {
      const drag = this.drag;
      if (!drag || drag.pointer !== ev.pointerId || this.game.state !== 'playing') return;
      if (!drag.started) {
        if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 6) return;
        drag.started = true;
        this.sfx.init();
        this.game.selectCard(id, true);
        if (this.game.cardSelected === id) {
          this.cardGhost.querySelector('img')!.src = portrait(id);
          card.classList.add('picked-up');
        }
      }
      const { x, y } = this.toCanvas(ev);
      this.updateHover(x, y);
      if (this.game.cardSelected === id) {
        const point = this.toStage(ev);
        this.cardGhost.style.transform = `translate(${point.x - 37}px,${point.y - 46}px)`;
        this.cardGhost.hidden = this.game.hoverRow >= 0;
      }
    });
    card.addEventListener('pointerup', (ev) => {
      const drag = this.drag;
      if (drag?.pointer !== ev.pointerId) return;
      this.drag = null;
      card.classList.remove('picked-up');
      this.cardGhost.hidden = true;
      if (!drag.started) return;
      // The captured pointerup can still generate a click on the card.
      ignoreClick = true;
      if (this.game.cardSelected === id) {
        const { x, y } = this.toCanvas(ev);
        this.updateHover(x, y);
        this.game.clickAt(x, y, true);
      }
      if (this.game.cardSelected !== id) this.updateHover(-1, -1);
      this.updatePlacementHint();
    });
    card.addEventListener('lostpointercapture', (ev) => {
      if (this.drag?.pointer !== ev.pointerId) return;
      this.drag = null;
      card.classList.remove('picked-up');
      this.cardGhost.hidden = true;
      this.updateHover(-1, -1);
    });
  }

  private renderUnitPanel(id: number) {
    const u = this.game.units.find((x) => x.id === id);
    if (!u) return;
    const def = UNIT_DEFS[u.defId];
    this.selected = id;
    this.shovelUntil = 0;
    this.unitPanel.innerHTML = `
      <div class="up-head">
        <img src="${portrait(u.defId)}" alt="${def.name}" />
        <div class="up-title"><b>${def.name}</b><span>${def.role}</span></div>
        <button class="up-close" aria-label="关闭">×</button>
      </div>
      <div class="up-hp"><i style="width:${(u.hp / u.maxHp) * 100}%"></i><span>${Math.ceil(u.hp)} / ${u.maxHp}</span></div>
      <div class="up-actions">
        <button class="btn" data-act="move" title="每波一次，可移到周围八格内的合法空位">移防</button>
        ${
          def.skill
            ? `<button class="btn btn-primary" data-act="skill" title="${def.skill.desc}">${def.skill.name}</button>`
            : ''
        }
        ${
          u.defId === 'shieldDog' || u.defId === 'milkfrog'
            ? `<button class="btn btn-green" data-act="merge">合成</button>`
            : ''
        }
        <button class="btn btn-coral" type="button" data-act="shovel" title="铲除守卫，返还 ${this.game.shovelRefund(u)} 热度">铲除</button>
      </div>`;
    this.unitPanel.classList.remove('hidden');
    this.skillBtn = this.unitPanel.querySelector<HTMLButtonElement>('[data-act="skill"]');
    this.moveBtn = this.unitPanel.querySelector<HTMLButtonElement>('[data-act="move"]');
    this.moveBtn?.addEventListener('click', () => this.game.beginMove());
    this.mergeBtn = this.unitPanel.querySelector<HTMLButtonElement>('[data-act="merge"]');
    this.shovelBtn = this.unitPanel.querySelector<HTMLButtonElement>('[data-act="shovel"]');
    this.shovelBtn?.addEventListener('click', () => {
      if (this.game.state !== 'playing' || this.game.ended || this.game.selectedUnit !== u) return;
      if (this.shovelUntil > performance.now()) {
        this.shovelUntil = 0;
        this.game.shovelUnit(u);
      } else {
        this.sfx.init();
        this.sfx.click();
        this.shovelUntil = performance.now() + 3500;
        this.updateUnitPanel();
      }
    });
    this.skillBtn?.addEventListener('click', () => {
      this.sfx.init();
      this.game.useSkill();
      this.refreshSelection();
    });
    this.mergeBtn?.addEventListener('click', () => u.defId === 'milkfrog' ? this.openFrogMerge(u) : this.openMerge());
    this.unitPanel.querySelector('.up-close')?.addEventListener('click', () => {
      this.game.cancelCard();
    });
  }

  private refreshSelection() {
    this.shovelUntil = 0;
    this.updateCards();
    this.updatePlacementHint();
    const u = this.game.selectedUnit;
    if (!u) {
      this.unitPanel.classList.add('hidden');
      this.selected = -1;
      return;
    }
    if (this.selected !== u.id) this.renderUnitPanel(u.id);
  }

  /* ------------------------- 主菜单 ------------------------- */

  private hideOverlay() {
    this.overlay.className = 'overlay hidden';
    this.overlay.innerHTML = '';
  }

  private showEntry() {
    this.stopPoke();
    this.stopArcade();
    this.inGame = false;
    this.unitPanel.classList.add('hidden');
    this.cardbar.innerHTML = '';
    this.cardEls.clear();
    this.bossBar.classList.add('hidden');
    this.modalOpen = true;
    this.overlay.className = 'overlay menu-bg';
    const user = this.accounts.user;
    const guestLabel = this.hasProgress(loadSave().data) ? '继续游客存档' : '游客试玩';
    this.overlay.innerHTML = `
      <div class="screen identity-screen archive-gate ${this.game.reduceFlash ? 'quiet-scene' : ''}">
        <div class="cinema-landscape" aria-hidden="true"></div>
        <div class="gate-cinema">
          <div class="gate-hero">
            <p class="archive-sign"><span aria-hidden="true">守</span> 梗图档案馆</p>
            <h1 class="game-title"><span>别戳！</span><br />奶蛙在守家</h1>
            <p class="gate-tagline">今夜值班 · 别让热度归零</p>
          </div>
          <div class="duty-zone">
            <section class="entry-controls" aria-labelledby="dutyTitle">
              <div class="duty-pass-top">
                <div class="duty-avatar"><img src="${portrait('milkfrog', false, 256)}" alt="" /></div>
                <div class="duty-pass-title">
                  <h2 id="dutyTitle">夜班签到</h2>
                  <p>选一个存档开始值班</p>
                </div>
              </div>
              <p class="duty-no"><span>编号</span><b>0307</b></p>
              <div class="identity-options" id="identityOptions"></div>
              <div class="entry-music">
                <span id="entryMusicHint" role="status"></span>
                <button type="button" id="entryMusic" aria-describedby="entryMusicHint"></button>
              </div>
              <p class="identity-footnote">游客进度保存在本浏览器。 <a href="./scenery-credits.html" target="_blank" rel="noopener">场景素材</a></p>
            </section>
          </div>
        </div>
      </div>`;
    const options = $('identityOptions');
    const musicButton = $<HTMLButtonElement>('entryMusic');
    const musicHint = $('entryMusicHint');
    const refreshMusicPrompt = () => {
      const enabled = this.sfx.musicEnabled && this.sfx.music.choice === 'dj';
      musicButton.textContent = enabled ? '关闭音乐' : '开启音乐';
      musicHint.textContent = enabled ? '正在播放《朋友的酒 DJ》' : '点此播放《朋友的酒 DJ》，其他曲目可在设置切换。';
    };
    refreshMusicPrompt();
    musicButton.addEventListener('click', async () => {
      if (this.sfx.musicEnabled && this.sfx.music.choice === 'dj') {
        this.sfx.setMusic('off', this.sfx.music.volume);
        refreshMusicPrompt();
        return;
      }
      musicButton.disabled = true;
      const enabled = await this.sfx.enableTrack('dj');
      musicButton.disabled = false;
      refreshMusicPrompt();
      if (!enabled) musicHint.textContent = '暂时无法播放，点「开启音乐」重试。';
    });
    if (user) {
      const accountLabel = this.accounts.cloudSaveExists === true
        ? `继续为 ${this.escapeHtml(user.email ?? '账号')} 守家`
        : this.accounts.cloudSaveExists === false
          ? '设置账号存档'
          : '连接账号存档';
      const accountAction = this.accounts.cloudSaveExists === true
        ? 'enterAccount'
        : this.accounts.cloudSaveExists === false
          ? 'chooseAccountSave'
          : 'retryAccountSave';
      options.innerHTML = `
        <button class="btn btn-primary" id="${accountAction}">${accountLabel}</button>
        <button class="btn" id="enterGuest">${guestLabel}</button>
        <button class="identity-link" id="switchAccount">切换账号或注册</button>`;
      if (accountAction === 'enterAccount') $('enterAccount').addEventListener('click', () => this.enterAccount());
      else if (accountAction === 'chooseAccountSave') $('chooseAccountSave').addEventListener('click', () => this.showAccount());
      else $('retryAccountSave').addEventListener('click', () => void this.retryCloud().then(() => this.showEntry()));
      $('enterGuest').addEventListener('click', () => this.enterGuest());
      $('switchAccount').addEventListener('click', () => void this.switchAccount());
    } else {
      options.innerHTML = `
        <button class="btn btn-primary" id="enterGuest">${guestLabel}<span aria-hidden="true">→</span></button>
        <div class="archive-account-actions">
          <button class="btn" id="enterLogin">登录账号</button>
          <button class="btn" id="enterRegister">注册账号</button>
        </div>`;
      $('enterLogin').addEventListener('click', () => this.showAccount());
      $('enterRegister').addEventListener('click', () => this.showAccount('', 'register'));
      $('enterGuest').addEventListener('click', () => this.enterGuest());
    }
    if (!this.accounts.isConfigured) {
      const note = document.createElement('p');
      note.className = 'identity-setup-note';
      note.textContent = '云端账号尚未配置，可以先用游客模式游玩。';
      options.append(note);
    }
  }

  private escapeHtml(value: string) {
    const node = document.createElement('span');
    node.textContent = value;
    return node.innerHTML;
  }

  private enterGuest() {
    this.sfx.init();
    this.accounts.useGuestProfile();
    this.loadProfile(loadSave().data);
    this.showMenu(true);
  }

  private enterAccount() {
    this.sfx.init();
    this.accounts.useAccountProfile();
    if (this.accounts.cloudSaveExists === false) {
      this.showAccount();
      return;
    }
    const profile = localStorage.getItem(this.accounts.localKey)
      ? loadSave(this.accounts.localKey).data
      : loadSave().data;
    this.loadProfile(profile);
    this.showMenu(true);
  }

  private async switchAccount() {
    try {
      await this.accounts.signOut();
      this.save = loadSave().data;
      this.applySettings(this.save);
      this.showEntry();
    } catch (error) {
      this.toast(this.accountError(error), 'warn');
    }
  }

  private loadProfile(save: SaveData) {
    this.save = save;
    this.save.achievements ??= createAchievementProgress();
    this.applySettings(save);
    this.persist(save);
  }

  private applySettings(save: SaveData) {
    this.sfx.setVolume(save.settings.volume);
    this.game.reduceFlash = save.settings.reduceFlash;
  }

  private showMenu(fromGate = false) {
    this.stopPoke();
    this.stopArcade();
    this.inGame = true;
    this.modalOpen = false;
    this.unitPanel.classList.add('hidden');
    this.cardbar.innerHTML = '';
    this.cardEls.clear();
    const dmk = $('danmaku');
    if (dmk) dmk.innerHTML = '';
    this.bossBar.classList.add('hidden');
    this.bannerEl.classList.add('hidden');
    this.bannerQueue = [];
    this.bannerActive = false;
    this.overlay.className = 'overlay menu-bg';
    const next = this.continueLevel();
    const endlessCheckpoint = loadEndlessCheckpoint(this.accounts.localKey);
    const stageNo = campaignPosition(next.id);
    const startLabel = Object.values(this.save.best).some((stars) => stars > 0) ? '继续闯关' : '开始第一关';
    const terrain = Array.from({ length: ROWS * COLS }, (_, i) => {
      const key = `${Math.floor(i / COLS)},${i % COLS}`;
      const kind = next.terrain[key] as TerrainId | undefined;
      return `<i${kind ? ` style="--tile:${TERRAIN_INFO[kind].color}"` : ''}></i>`;
    }).join('');
    this.overlay.innerHTML = `
      <div class="screen menu archive-command ${fromGate ? 'from-gate' : ''} ${this.game.reduceFlash ? 'quiet-scene' : ''}">
        <div class="cinema-landscape" aria-hidden="true"></div>
        <canvas class="menu-starfield" id="menuStarfield" aria-hidden="true"></canvas>
        <button class="menu-moon" type="button" aria-label="月亮"></button>
        <header class="command-header">
          <p class="archive-sign"><button type="button" id="menuWatermark" aria-label="档案馆印章">守</button> <b>别戳！奶蛙在守家</b></p>
          <div>
            <button id="mMusic">电台</button>
            <button id="mSettings">设置</button>
            <button id="mIdentity" title="${this.escapeHtml(this.accounts.isUsingAccountProfile ? this.accounts.user?.email ?? '云端账号' : '游客存档')}">
              <img src="${portrait('milkfrog')}" alt="">${this.accounts.isUsingAccountProfile ? '云端账号' : '游客存档'}
            </button>
          </div>
        </header>
        <div class="command-copy">
          <h1>夜班作战台</h1>
          <button class="mission-card" id="mStart">
            <span class="mission-info"><small>主线 · 第 ${stageNo} 关</small><b>${next.name}</b></span>
            <span class="mission-map" aria-hidden="true">${terrain}</span>
            <span class="mission-action">${startLabel}<i aria-hidden="true">→</i></span>
          </button>
          <button class="endless-card" id="mEndless"><b>无尽挑战</b><small>${endlessCheckpoint
            ? `可续玩 · 第 ${endlessCheckpoint.battle.endlessCompleted + 1} 波`
            : this.save.endlessBest ? `最高第 ${this.save.endlessBest} 波` : '直接挑战'}</small><span aria-hidden="true">↗</span></button>
          <button class="endless-card" id="mArcade"><b>娱乐值班</b><small>${Object.values(this.save.arcade).reduce((sum, record) => sum + record.stars, 0)} / 15 星 · 五种玩法</small><span aria-hidden="true">↗</span></button>
          <p class="menu-whisper" id="menuWhisper" role="status">夜班低语 · 奶蛙小声说：别戳。</p>
        </div>
        <figure class="command-stage" aria-label="战斗演示，奶蛙朝右发射笑泡，小刀盾在前排挡住来敌">
          <div class="command-board" aria-hidden="true">${terrain}</div>
          <canvas id="commandDemo" width="900" height="480" aria-hidden="true"></canvas>
          <figcaption><a href="./scenery-credits.html" target="_blank" rel="noopener">银河摄影 · ESO/S. Brunier</a></figcaption>
        </figure>
        <nav class="command-nav" aria-label="游戏信息">
          <button id="mLevels">关卡选择</button>
          <button id="mGallery">图鉴</button>
          <button id="mPoke">别戳挑战 <small>${this.save.pokeBest ? `最高 ${this.save.pokeBest}` : '40 秒'}</small></button>
          <button id="mAchievements">成就 <small>${this.save.achievements?.unlocked.length ?? 0} / ${ACHIEVEMENTS.length}</small></button>
          <button id="mHelp">玩法</button>
        </nav>
        <div class="menu-secret hidden" id="menuSecret" role="dialog" aria-modal="true" aria-labelledby="menuSecretTitle">
          <small>夜班暗号 · 已对上</small>
          <b id="menuSecretTitle">奶蛙不睡，刀盾不下班。</b>
          <p>你发现了档案馆的隐藏角落。这个彩蛋不影响战斗，只会让奶蛙多看你一眼。</p>
          <button class="btn btn-primary" id="menuSecretClose">收好暗号</button>
        </div>
      </div>`;
    this.drawCommandDemo($<HTMLCanvasElement>('commandDemo'));
    $('mStart').addEventListener('click', () => {
      this.sfx.init();
      this.openBriefing(next.id);
    });
    $('mEndless').addEventListener('click', () => {
      this.sfx.init();
      const checkpoint = loadEndlessCheckpoint(this.accounts.localKey);
      if (checkpoint) this.showEndlessContinue(checkpoint);
      else this.openBriefing(ENDLESS_LEVEL.id);
    });
    $('mLevels').addEventListener('click', () => {
      this.sfx.init();
      this.showLevelSelect();
    });
    $('mAchievements').addEventListener('click', () => {
      this.sfx.init();
      this.showAchievements();
    });
    $('mIdentity').addEventListener('click', () => {
      this.sfx.click();
      this.showEntry();
    });
    $('mGallery').addEventListener('click', () => {
      this.sfx.init();
      this.showGallery();
    });
    $('mPoke').addEventListener('click', () => {
      this.sfx.init();
      this.showPokeSetup();
    });
    $('mArcade').addEventListener('click', () => {
      this.sfx.init();
      this.showArcadeSelect();
    });
    $('mHelp').addEventListener('click', () => {
      this.sfx.init();
      this.showHelp();
    });
    $('mSettings').addEventListener('click', () => {
      this.sfx.init();
      this.settingsReturn = 'menu';
      this.showSettings();
    });

    this.initStarfield();

    const syncRadio = () => {
      const button = $('mMusic');
      const on = this.sfx.musicEnabled && this.sfx.music.choice === 'dj';
      button.textContent = on ? '关电台' : '电台';
      button.classList.toggle('active', on);
    };
    $('mMusic').addEventListener('click', async () => {
      this.sfx.init();
      if (this.sfx.musicEnabled && this.sfx.music.choice === 'dj') {
        this.sfx.setMusic('off', this.sfx.music.volume);
      } else {
        const enabled = await this.sfx.enableTrack('dj');
        if (enabled) this.menuEgg('musicPlayed', 1, '夜班电台：朋友的酒 DJ');
      }
      syncRadio();
    });
    syncRadio();

    $('menuWhisper').addEventListener('click', () => {
      this.sfx.click();
      this.menuWhisperTimer = 9;
      this.menuWhisperIndex = (this.menuWhisperIndex + 1) % this.menuWhispers.length;
      const el = $('menuWhisper');
      el.textContent = `夜班低语 · ${this.menuWhispers[this.menuWhisperIndex]}`;
      el.classList.remove('pop');
      void el.offsetWidth;
      el.classList.add('pop');
      this.menuEgg('whisperClicks', 1);
    });

    let moonClicks = 0;
    this.overlay.querySelector<HTMLElement>('.menu-moon')?.addEventListener('click', (ev) => {
      ev.preventDefault();
      this.sfx.click();
      moonClicks++;
      this.menuEgg('moonClicks', 1);
      const moon = ev.currentTarget as HTMLElement;
      moon.classList.remove('ping');
      void moon.offsetWidth;
      moon.classList.add('ping');
      this.toast(moonClicks >= 3 ? '月亮：好吧，今晚归你守。' : '月亮：别戳，我在值班。', moonClicks >= 3 ? 'good' : 'info');
    });

    let sealClicks = 0;
    $('menuWatermark').addEventListener('click', () => {
      this.sfx.click();
      sealClicks++;
      this.menuEgg('sealClicks', 1);
      if (sealClicks >= 3) {
        $('menuSecret').classList.remove('hidden');
        this.sfx.achievement();
      } else {
        this.toast(sealClicks === 1 ? '「守」字轻轻亮了一下……' : '再点一下，暗号快对上了。', 'info');
      }
    });
    $('menuSecretClose').addEventListener('click', () => {
      this.sfx.click();
      $('menuSecret').classList.add('hidden');
    });

    $('commandDemo').addEventListener('pointerdown', () => {
      this.sfx.click();
      const stage = this.overlay.querySelector('.command-stage');
      stage?.classList.remove('prod');
      if (stage instanceof HTMLElement) void stage.offsetWidth;
      stage?.classList.add('prod');
      this.menuEgg('demoPokes', 1);
      const count = this.save.achievements?.feats.demoPokes ?? 1;
      if (count === 1 || count % 3 === 0) {
        this.toast(['奶蛙：别戳！', '小刀盾：我在守家！', '再戳要收加班费了。'][count % 3], 'good');
      }
    });
  }

  private accountButtonLabel() {
    if (!this.accounts.user) return '登录 / 注册';
    if (this.accounts.lastError) return '账号 · 同步异常';
    return this.accounts.cloudSaveExists === false ? '账号 · 选存档' : '账号 · 已登录';
  }

  private identityLabel() {
    return this.accounts.isUsingAccountProfile
      ? `云端账号 · ${this.accounts.user?.email ?? '已登录'}`
      : '游客存档';
  }

  private drawCommandDemo(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const start = performance.now();
    let last = -Infinity;
    const groundShadow = (x: number, y: number, radius: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, .28);
      const shadow = ctx.createRadialGradient(0, 0, 1, 0, 0, radius);
      shadow.addColorStop(0, '#080e16ab');
      shadow.addColorStop(1, '#080e1600');
      ctx.fillStyle = shadow;
      ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
      ctx.restore();
    };
    const paint = (now: number) => {
      if (!canvas.isConnected) return;
      const quiet = this.game.reduceFlash || reduced.matches;
      if (now - last > 31) {
        last = now;
        const t = quiet ? 1.4 : (now - start) / 1000;
        const cycle = t % 4.6;
        const launch = cycle > 1 && cycle < 1.45;
        const impact = cycle >= 2.15 && cycle < 2.65;
        ctx.clearRect(0, 0, 900, 480);
        const enemyX = 758 - Math.min(cycle, 2.15) * 48 + (impact ? 11 : 0);
        groundShadow(275, 354, 95);
        groundShadow(515, 357, 80);
        groundShadow(enemyX, 354, 64);
        ctx.save();
        ctx.translate(275, 325);
        ctx.scale(1.46, 1.46);
        drawAllyArt(ctx, 'milkfrog', t, launch ? 'shoot' : 'idle', 0, quiet ? undefined : 4);
        ctx.restore();
        ctx.save();
        ctx.translate(515, 325);
        ctx.scale(1.37, 1.37);
        drawAllyArt(ctx, 'shieldDog', t, 'idle', impact ? Math.sin((cycle - 2.15) * Math.PI / .5) * .65 : 0);
        ctx.restore();
        ctx.save();
        ctx.translate(enemyX, 316);
        ctx.scale(1.4, 1.4);
        drawEnemyArt(ctx, 'sticker', t, impact ? 'puff' : 'idle');
        ctx.restore();
        ctx.save();
        ctx.translate(757 - (quiet ? 0 : (cycle / 4.6) * 130), 152 + Math.sin(t * 3) * 12);
        ctx.scale(1.12, 1.12);
        drawEnemyArt(ctx, 'meowl', quiet ? 0 : t, 'idle');
        ctx.restore();
        if (cycle > 1.18 && cycle < 2.63) {
          const flight = Math.min(1, (cycle - 1.18) / .97);
          for (let i = 0; i < 3; i++) {
            const p = Math.max(0, flight - i * .06);
            ctx.globalAlpha = (1 - i * .24) * (cycle > 2.15 ? (2.63 - cycle) / .48 : 1);
            ctx.beginPath();
            ctx.arc(318 + (enemyX - 320) * p, 288 - Math.sin(p * Math.PI) * 37, 13 - i * 2, 0, Math.PI * 2);
            ctx.fillStyle = '#b9f0af64';
            ctx.strokeStyle = '#e1ffcb';
            ctx.lineWidth = 2;
            ctx.fill();
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
      }
      if (!quiet) requestAnimationFrame(paint);
    };
    paint(start);
  }

  private showAccount(message = '', initialMode: 'login' | 'register' = 'login') {
    this.modalOpen = true;
    this.overlay.className = 'overlay';
    const user = this.accounts.user;
    if (user) {
      if (this.accounts.cloudSaveExists === null) {
        this.overlay.innerHTML = `
          <div class="screen modal account-modal">
            <span class="account-orb" aria-hidden="true">档</span>
            <h2 class="modal-title">账号已登录</h2>
            <p class="modal-sub">云端存档暂时无法读取。请检查 Supabase 数据表和访问策略。</p>
            <div class="account-email" id="accountEmail"></div>
            <div class="account-status" id="accountStatus" role="status"></div>
            <div class="modal-actions">
              <button class="btn btn-ghost" id="accountBack">返回</button>
              <button class="btn" id="accountRetry">重新连接</button>
              <button class="btn btn-coral" id="accountSignOut">退出登录</button>
            </div>
          </div>`;
        $('accountEmail').textContent = user.email ?? '已登录账号';
        $('accountStatus').textContent = this.accounts.lastError ?? '检查云端连接中。';
        $('accountBack').addEventListener('click', () => {
          this.modalOpen = false;
          this.showMenu();
        });
        $('accountRetry').addEventListener('click', () => void this.retryCloud());
        $('accountSignOut').addEventListener('click', () => void this.signOut());
        return;
      }
      if (this.accounts.cloudSaveExists === false) {
        this.overlay.innerHTML = `
          <div class="screen modal account-modal">
            <span class="account-orb" aria-hidden="true">档</span>
            <h2 class="modal-title">选择账号初始存档</h2>
            <p class="modal-sub">此账号还没有云端记录。选好后，之后的进度会自动同步。</p>
            <div class="account-email" id="accountEmail"></div>
            <div class="account-setup-note">
              <b>当前设备的进度不会自动覆盖云端</b>
              <span>确认后，可把这台设备当前使用的存档上传到账号，或从空白进度开始。</span>
            </div>
            <div class="account-status" id="accountStatus" role="status"></div>
            <div class="modal-actions account-actions">
              <button class="btn btn-ghost" id="accountBack">稍后再选</button>
              <button class="btn" id="accountFresh">空白开始</button>
              <button class="btn btn-primary" id="accountImport">上传当前进度</button>
            </div>
          </div>`;
        $('accountEmail').textContent = user.email ?? '已登录账号';
        $('accountBack').addEventListener('click', () => {
          this.modalOpen = false;
          this.showMenu();
        });
        $('accountImport').addEventListener('click', () => void this.activateInitialCloudSave(this.save));
        $('accountFresh').addEventListener('click', () => void this.activateInitialCloudSave(createDefaultSave()));
        return;
      }
      this.overlay.innerHTML = `
        <div class="screen modal account-modal">
          <span class="account-orb" aria-hidden="true">档</span>
          <h2 class="modal-title">档案已云端同步</h2>
          <p class="modal-sub">登录账号即可在其他设备继续这份进度。</p>
          <div class="account-email" id="accountEmail"></div>
          <div class="account-status" id="accountStatus"></div>
          <div class="modal-actions">
            <button class="btn btn-ghost" id="accountBack">返回</button>
            <button class="btn btn-coral" id="accountSignOut">退出登录</button>
          </div>
        </div>`;
      $('accountEmail').textContent = user.email ?? '已登录账号';
      $('accountStatus').textContent = this.accounts.lastError
        ? `同步遇到问题：${this.accounts.lastError}。本机缓存仍已保存。`
        : '关卡、星级、挑战和卡组会自动保存。';
      $('accountBack').addEventListener('click', () => {
        this.sfx.click();
        this.modalOpen = false;
        this.showMenu();
      });
      $('accountSignOut').addEventListener('click', () => void this.signOut());
      return;
    }
    if (!this.accounts.isConfigured) {
      this.overlay.innerHTML = `
        <div class="screen modal account-modal">
          <span class="account-orb" aria-hidden="true">档</span>
          <h2 class="modal-title">账号云存档</h2>
          <p class="modal-sub">注册账号后，可在不同设备继续游戏。</p>
          <div class="account-setup-note">
            <b>云端服务还未连接</b>
            <span>管理员需先配置 Supabase 项目地址和公开密钥，并创建存档数据表。当前可继续游客试玩。</span>
          </div>
          <div class="modal-actions"><button class="btn btn-primary" id="accountBack">返回游戏</button></div>
        </div>`;
      $('accountBack').addEventListener('click', () => {
        this.modalOpen = false;
        this.showMenu();
      });
      return;
    }
    this.overlay.innerHTML = `
      <form class="screen modal account-modal" id="accountForm">
        <span class="account-orb" aria-hidden="true">档</span>
        <h2 class="modal-title">保存你的守家记录</h2>
        <p class="modal-sub">注册或登录后，进度会在不同设备间同步。</p>
        <label class="account-field">
          <span>邮箱</span>
          <input id="accountEmail" type="email" autocomplete="email" required maxlength="254" placeholder="name@example.com" />
        </label>
        <label class="account-field">
          <span>密码</span>
          <input id="accountPassword" type="password" autocomplete="current-password" required minlength="8" maxlength="128" placeholder="至少 8 位" />
        </label>
        <div class="account-status" id="accountStatus" role="status">${message || '登录后可跨设备保存关卡、星级、挑战和卡组。'}</div>
        <div class="account-mode-switch">
          <button type="button" id="accountModeLogin" class="${initialMode === 'login' ? 'active' : ''}">登录</button>
          <button type="button" id="accountModeRegister" class="${initialMode === 'register' ? 'active' : ''}">注册</button>
        </div>
        <div class="modal-actions account-actions">
          <button class="btn btn-ghost" type="button" id="accountBack">返回身份选择</button>
          <button class="btn btn-primary" type="submit" id="accountLogin">${initialMode === 'register' ? '创建账号' : '登录'}</button>
        </div>
      </form>`;
    const form = $<HTMLFormElement>('accountForm');
    const email = $<HTMLInputElement>('accountEmail');
    const password = $<HTMLInputElement>('accountPassword');
    const status = $('accountStatus');
    let register = initialMode === 'register';
    const modeLogin = $('accountModeLogin');
    const modeRegister = $('accountModeRegister');
    const submit = $<HTMLButtonElement>('accountLogin');
    const setMode = (value: boolean) => {
      register = value;
      modeLogin.classList.toggle('active', !value);
      modeRegister.classList.toggle('active', value);
      password.autocomplete = value ? 'new-password' : 'current-password';
      submit.textContent = value ? '创建账号' : '登录';
      status.textContent = value ? '使用邮箱创建独立的云端存档。' : '登录后将载入此账号的云端存档。';
    };
    modeLogin.addEventListener('click', () => setMode(false));
    modeRegister.addEventListener('click', () => setMode(true));
    $('accountBack').addEventListener('click', () => this.showEntry());
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      void this.submitAccount(email.value, password.value, register, status);
    });
  }

  private async submitAccount(email: string, password: string, register: boolean, status: HTMLElement) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || password.length < 8) {
      status.textContent = '请填写有效邮箱和至少 8 位密码。';
      return;
    }
    status.textContent = register ? '正在创建账号…' : '正在登录…';
    try {
      if (register) {
        const result = await this.accounts.signUp(normalizedEmail, password);
        if (result.needsEmailConfirmation) {
          status.textContent = '账号已创建。请先到邮箱点击确认链接，再返回这里登录。';
          return;
        }
        if (result.user) await this.activateAccount(result.user);
      } else {
        const user = await this.accounts.signIn(normalizedEmail, password);
        await this.activateAccount(user);
      }
    } catch (error) {
      status.textContent = this.accountError(error);
    }
  }

  private async activateAccount(user: User) {
    const guestSave = this.inGame ? structuredClone(this.save) : loadSave().data;
    const profileKey = this.accounts.localKey;
    const hasDeviceProfile = localStorage.getItem(profileKey) !== null;
    const deviceSave = loadSave(profileKey).data;
    let cloudSave: SaveData | null;
    try {
      const remote = await this.accounts.readCloudSave();
      cloudSave = remote ? parseSave(remote) : null;
    } catch (error) {
      if (!hasDeviceProfile) throw error;
      cloudSave = deviceSave;
      this.toast('云端暂时不可用，已载入此设备的账号缓存', 'warn');
    }
    if (!cloudSave && !this.accounts.lastError) {
      this.accounts.useAccountProfile();
      this.loadProfile(hasDeviceProfile ? deviceSave : guestSave);
      this.showEntry();
      this.toast('选择上传当前存档，或从空白进度开始', 'info');
      return;
    }
    let selectedSave = guestSave;
    if (cloudSave) {
      const useCloud = window.confirm(
        `已登录 ${user.email ?? '账号'}。确定使用该账号的云端存档吗？\n\n选择“确定”载入云端记录；选择“取消”则使用此设备的游客记录并更新云端。`,
      );
      selectedSave = useCloud ? cloudSave : guestSave;
    } else if (hasDeviceProfile && this.hasProgress(deviceSave)) {
      const useDevice = window.confirm(
        '该账号在此设备已有本地缓存。确定使用账号缓存吗？\n\n选择“取消”会为账号创建空白存档。',
      );
      selectedSave = useDevice ? deviceSave : createDefaultSave();
    } else if (hasDeviceProfile) {
      selectedSave = deviceSave;
    } else {
      selectedSave = createDefaultSave();
    }
    this.accounts.useAccountProfile();
    this.loadProfile(selectedSave);
    await this.accounts.flushSave();
    this.modalOpen = false;
    this.showMenu();
    this.toast(
      this.accounts.cloudSaveExists
        ? '账号已登录，存档同步已开启'
        : '账号已登录，请选择要创建的云存档',
      'good',
    );
  }

  private async activateInitialCloudSave(save: SaveData) {
    const status = $('accountStatus');
    status.textContent = '正在保存账号初始进度…';
    try {
      this.save = structuredClone(save);
      this.sfx.setVolume(save.settings.volume);
      this.game.reduceFlash = save.settings.reduceFlash;
      this.accounts.useAccountProfile();
      this.accounts.allowCloudSave();
      this.persist(this.save);
      await this.accounts.flushSave();
      this.modalOpen = false;
      this.showMenu();
      this.toast('账号云存档已创建', 'good');
    } catch (error) {
      status.textContent = this.accountError(error);
    }
  }

  private async retryCloud() {
    try {
      await this.accounts.readCloudSave();
      this.showAccount();
    } catch (error) {
      $('accountStatus').textContent = this.accountError(error);
    }
  }

  private hasProgress(save: SaveData) {
    return Object.keys(save.best).length > 0
      || Object.keys(save.challenges ?? {}).length > 0
      || (save.endlessBest ?? 0) > 0
      || (save.pokeBest ?? 0) > 0
      || Object.values(save.arcade ?? {}).some((record) => record.best > 0 || record.stars > 0);
  }

  private async signOut() {
    try {
      await this.accounts.signOut();
      this.accounts.useGuestProfile();
      this.loadProfile(loadSave().data);
      this.showEntry();
      this.toast('已退出账号，正在使用游客存档', 'info');
    } catch (error) {
      $('accountStatus').textContent = this.accountError(error);
    }
  }

  private accountError(error: unknown) {
    if (error instanceof Error) return error.message;
    return '账号操作失败，请检查网络后重试。';
  }

  /* ------------------------- 关卡选择 ------------------------- */

  private showLevelSelect() {
    this.game.state = 'levelselect';
    this.overlay.className = 'overlay menu-bg';
    const cards = CAMPAIGN_ORDER.map((id) => LEVELS.find((level) => level.id === id)!)
      .map((lv) => {
      const best = this.save.best[lv.id] ?? 0;
      const stageNo = String(campaignPosition(lv.id)).padStart(2, '0');
      const stars = '★★★'.slice(0, best) + '☆☆☆'.slice(0, 3 - best);
      const tags = lv.tags ?? (lv.id === 1 ? ['教学', '打断'] : lv.id === 2 ? ['飞行', '夺回热度'] : ['首领', '拍打标记']);
      return `
      <button class="level-card ${campaignBosses(lv).length ? 'boss' : ''}" data-lv="${lv.id}">
        <span class="lv-no">STAGE ${stageNo}</span>
        <span class="lv-stars">${stars}</span>
        <h3>${lv.name}</h3>
        <p class="lv-sub"><strong>${SCENERY[sceneryForLevel(lv.id)].name}</strong> · ${lv.subtitle}</p>
        <div class="level-tags">${tags.map((t) => `<span>${t}</span>`).join('')}</div>
        <div class="lv-status">${best > 0 ? `最佳评价 ${best} 星` : '可挑战'}${this.save.challenges?.[lv.id] === true ? ' · 挑战已完成' : ''}</div>
      </button>`;
    }).join('');
    this.overlay.innerHTML = `
      <div class="screen level-screen">
        <div class="screen-head">
          <div>
            <h2>选择关卡</h2>
            <p>全部 ${LEVELS.length} 关开放 · 守住入口并清场即可获三星</p>
          </div>
          <button class="btn btn-ghost" id="backMenu">返回主菜单</button>
        </div>
        <div class="level-grid">${cards}</div>
      </div>`;
    $('backMenu').addEventListener('click', () => {
      this.sfx.click();
      this.game.setState('menu');
    });
    this.overlay.querySelectorAll<HTMLButtonElement>('.level-card').forEach((el) => {
      el.addEventListener('click', () => {
        const id = Number(el.dataset.lv);
        this.sfx.init();
        this.openBriefing(id);
      });
    });
  }

  /* ------------------------- 关卡简报 ------------------------- */

  private openBriefing(levelId: number) {
    const lv = levelId === ENDLESS_LEVEL.id ? ENDLESS_LEVEL : LEVELS.find((l) => l.id === levelId)!;
    this.modalOpen = true;
    this.overlay.className = 'overlay';
    const legend = lv.legend
      .map((t: TerrainId) => {
        const info = TERRAIN_INFO[t];
        return `<span class="legend-chip"><i style="background:${info.color}"></i>${info.name}：${info.desc}</span>`;
      })
      .join('');
    const challenge = MEOWL_CHALLENGE;
    const fixedCards = lv.fixedCards ?? [];
    const cardPool = [...new Set([...lv.cards, ...(lv.selectableCards ?? [])])];
    const selectedDeck = this.getLevelDeck(lv);
    const selectedCards = selectedDeck.filter((card) => !fixedCards.includes(card));
    this.briefingDeck = selectedDeck;
    const freeSlots = Math.max(0, (lv.deckSize ?? lv.cards.length) - fixedCards.length);
    this.overlay.innerHTML = `
      <div class="screen modal" style="max-width:820px">
        <div class="brief-head"><h2>${lv.name}</h2><span>${lv.id === ENDLESS_LEVEL.id
          ? '六张战场随主题轮换' : SCENERY[sceneryForLevel(lv.id)].name} · ${lv.subtitle}</span></div>
        <ul class="brief-list">
          ${lv.intro.map((t) => `<li>${t}</li>`).join('')}
          ${lv.id === challenge.level ? `<li><b>可选挑战 · 热度抢回来</b><br>通关时击落至少 ${challenge.knockdowns} 只 Meowl，并夺回至少 ${challenge.recoveredHeat} 热度。</li>` : ''}
          ${lv.challenge ? `<li><b>可选挑战 · ${lv.challenge.name}</b><br>${lv.challenge.description}</li>` : ''}
        </ul>
        ${legend ? `<div class="legend-row">${legend}</div>` : ''}
        ${lv.deckSize ? `
          <section class="deck-builder">
            <div class="deck-heading">
              <b>${lv.id === ENDLESS_LEVEL.id ? '通宵班阵容' : `本关卡组 · ${fixedCards.length} 张固定 + ${freeSlots} 张自选`}</b>
              <span id="deckCount">已选 ${selectedCards.length} / ${freeSlots}</span>
            </div>
            <div class="brief-cards fixed-deck">
              ${fixedCards.map((card) => `<div class="brief-card fixed"><img src="${portrait(card)}" alt="${UNIT_DEFS[card].name}" /><b>${UNIT_DEFS[card].name}</b><span>固定卡</span></div>`).join('')}
            </div>
            <div class="deck-options" id="deckOptions">
              ${cardPool.filter((card) => !fixedCards.includes(card)).map((card) => `
                <button type="button" class="deck-option ${selectedDeck.includes(card) ? 'selected' : ''}" data-card="${card}" aria-pressed="${selectedDeck.includes(card)}">
                  <img src="${portrait(card)}" alt="" />
                  <b>${UNIT_DEFS[card].name}</b>
                  <span>${UNIT_DEFS[card].cost} 热度</span>
                </button>`).join('')}
            </div>
            <p class="deck-note">点选角色调整卡组，选满 ${freeSlots} 张后即可开战。选择会按关保存。</p>
          </section>` : `
            <div class="brief-cards">
              ${lv.cards
            .map(
              (c) =>
                `<div class="brief-card"><img src="${portrait(c)}" alt="${UNIT_DEFS[c].name}" /><b>${UNIT_DEFS[c].name}</b><span>${UNIT_DEFS[c].cost} 热度</span></div>`,
            )
            .join('')}
            </div>`}
        <div class="brief-actions">
          <button class="btn btn-ghost" id="briefBack">返回</button>
          <button class="btn btn-primary" id="briefStart" ${lv.deckSize && selectedCards.length !== freeSlots ? 'disabled' : ''}>开始守卫</button>
        </div>
      </div>`;
    $('briefBack').addEventListener('click', () => {
      this.modalOpen = false;
      this.sfx.click();
      if (lv.id === ENDLESS_LEVEL.id) this.showMenu();
      else this.showLevelSelect();
    });
    if (lv.deckSize) {
      this.overlay.querySelectorAll<HTMLButtonElement>('.deck-option').forEach((button) => {
        button.addEventListener('click', () => {
          const card = button.dataset.card!;
          const chosen = this.briefingDeck.filter((id) => !fixedCards.includes(id));
          const index = chosen.indexOf(card);
          if (index >= 0) chosen.splice(index, 1);
          else if (chosen.length < freeSlots) chosen.push(card);
          else {
            this.toast(`本关只能自选 ${freeSlots} 张卡`, 'info');
            this.sfx.error();
            return;
          }
          this.briefingDeck = [...fixedCards, ...chosen];
          button.classList.toggle('selected', index < 0);
          button.setAttribute('aria-pressed', String(index < 0));
          $('deckCount').textContent = `已选 ${chosen.length} / ${freeSlots}`;
          ($('briefStart') as HTMLButtonElement).disabled = chosen.length !== freeSlots;
          this.sfx.click();
        });
      });
    }
    $('briefStart').addEventListener('click', () => {
      const deck = lv.deckSize ? this.briefingDeck : lv.cards;
      if (lv.deckSize) {
        (this.save.decks ??= {})[lv.id] = deck;
        this.persist(this.save);
      }
      this.modalOpen = false;
      this.startLevel(lv.id, deck);
    });
  }

  private getLevelDeck(level: (typeof LEVELS)[number]) {
    const fixed = level.fixedCards ?? [];
    if (!level.deckSize) return level.cards;
    const pool = [...new Set([...level.cards, ...(level.selectableCards ?? [])])]
      .filter((card) => !fixed.includes(card));
    const requested = this.save.decks?.[level.id]?.filter((card) => pool.includes(card)) ?? [];
    const defaults = level.cards.filter((card) => pool.includes(card));
    const picked = [...new Set(requested)];
    for (const card of defaults) {
      if (picked.length >= level.deckSize - fixed.length) break;
      if (!picked.includes(card)) picked.push(card);
    }
    for (const card of pool) {
      if (picked.length >= level.deckSize - fixed.length) break;
      if (!picked.includes(card)) picked.push(card);
    }
    return [...fixed, ...picked].slice(0, level.deckSize);
  }

  private continueLevel() {
    const campaign = CAMPAIGN_ORDER.map((id) => LEVELS.find((level) => level.id === id)!);
    return campaign.find((level) => !(this.save.best[level.id] > 0)) ?? campaign[campaign.length - 1];
  }

  private startLevel(id: number, cards?: string[], checkpoint?: EndlessCheckpoint) {
    if (id === ENDLESS_LEVEL.id && !checkpoint && !this.storeEndless(null)) return;
    this.sfx.init();
    this.sfx.click();
    this.resultShown = false;
    this.resetDanmaku();
    this.endlessPreviousBest = this.save.endlessBest ?? 0;
    this.hideOverlay();
    this.toastsEl.innerHTML = '';
    this.bannerEl.classList.add('hidden');
    this.bannerQueue = [];
    this.bannerActive = false;
    this.unitPanel.classList.add('hidden');
    this.selected = -1;
    this.lastHeat = -1;
    const level = id === ENDLESS_LEVEL.id ? ENDLESS_LEVEL : LEVELS.find((item) => item.id === id)!;
    if (checkpoint) this.game.restoreEndlessCheckpoint(checkpoint);
    else this.game.startLevel(id, cards ?? this.getLevelDeck(level));
    this.buildCards();
    this.btnSpeed.textContent = `${this.game.speed}×`;
    this.btnSpeed.classList.toggle('active', this.game.speed === 2);
    this.sfx.wave();
  }

  private restartLevel() {
    this.startLevel(this.game.levelId, this.game.isEndless ? this.game.level?.cards : undefined);
    this.toast('已重开本关', 'info');
  }

  /* ------------------------- 暂停 / 设置 / 帮助 ------------------------- */

  private showPause() {
    this.modalOpen = false;
    this.overlay.className = 'overlay';
    this.overlay.innerHTML = `
      <div class="screen modal" style="max-width:420px;text-align:center">
        <h2 class="modal-title" style="text-align:center">暂停中</h2>
        <p class="modal-sub" style="text-align:center">所有战斗计时已冻结</p>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:20px">
          <button class="btn btn-primary" id="pResume">继续</button>
          <button class="btn" id="pRestart">重开本关</button>
          <button class="btn btn-ghost" id="pSettings">设置</button>
          <button class="btn btn-ghost" id="pLevels">回关卡选择</button>
          <button class="btn btn-ghost" id="pMenu">回主菜单</button>
        </div>
      </div>`;
    $('pResume').addEventListener('click', () => {
      this.sfx.click();
      this.game.togglePause();
    });
    $('pRestart').addEventListener('click', () => {
      this.sfx.click();
      if (this.game.isEndless && !window.confirm('重开会放弃当前无尽进度，最高纪录会保留。确定重开？')) return;
      this.restartLevel();
    });
    $('pSettings').addEventListener('click', () => {
      this.sfx.click();
      this.settingsReturn = 'pause';
      this.showSettings();
    });
    $('pLevels').addEventListener('click', () => {
      this.sfx.click();
      this.leavePausedRun(() => this.game.setState('levelselect'));
    });
    $('pMenu').addEventListener('click', () => {
      this.sfx.click();
      this.leavePausedRun(() => this.game.quitToMenu());
    });
  }

  private storeEndless(checkpoint: EndlessCheckpoint | null) {
    try {
      writeEndlessCheckpoint(this.accounts.localKey, checkpoint);
      return true;
    } catch {
      this.toast('无法更新无尽存档。请检查浏览器存储空间后重试。', 'warn');
      return false;
    }
  }

  private leavePausedRun(leave: () => void) {
    const checkpoint = this.game.createEndlessCheckpoint();
    if (!checkpoint) {
      leave();
      return;
    }
    this.modalOpen = true;
    this.overlay.className = 'overlay';
    this.overlay.innerHTML = `
      <div class="screen modal endless-options">
        <h2 class="modal-title">退出无尽挑战</h2>
        <p class="modal-sub">可以保存当前波和阵容，之后在这台设备继续。最高纪录会保留。</p>
        <button class="btn btn-primary" id="endlessSaveExit">保存并退出</button>
        <button class="btn btn-coral" id="endlessDiscardExit">放弃本局</button>
        <button class="btn btn-ghost" id="endlessExitCancel">取消</button>
      </div>`;
    $('endlessSaveExit').addEventListener('click', () => { if (this.storeEndless(checkpoint)) leave(); });
    $('endlessDiscardExit').addEventListener('click', () => { if (this.storeEndless(null)) leave(); });
    $('endlessExitCancel').addEventListener('click', () => this.showPause());
  }

  private showEndlessContinue(checkpoint: EndlessCheckpoint) {
    this.modalOpen = true;
    this.overlay.className = 'overlay';
    const { time, endlessCompleted, heat } = checkpoint.battle;
    const clock = `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`;
    this.overlay.innerHTML = `
      <div class="screen modal endless-options endless-menu-options">
        <h2 class="modal-title">无尽挑战</h2>
        <p class="modal-sub">第 ${endlessCompleted + 1} 波 · 已守住 ${endlessCompleted} 波 · ${Math.floor(heat)} 热度 · ${clock}</p>
        <button class="btn btn-primary" id="endlessContinue">继续上局</button>
        <button class="btn" id="endlessNew">开始新局</button>
        <button class="btn btn-ghost" id="endlessContinueBack">返回</button>
      </div>`;
    $('endlessContinue').addEventListener('click', () => this.startLevel(ENDLESS_LEVEL.id, checkpoint.cards, checkpoint));
    $('endlessNew').addEventListener('click', () => {
      if (window.confirm('开战后会替换已保存的无尽进度，最高纪录会保留。继续选卡？')) this.openBriefing(ENDLESS_LEVEL.id);
    });
    $('endlessContinueBack').addEventListener('click', () => this.showMenu());
  }

  private showSettings() {
    const s = this.save.settings;
    const music = this.sfx.music;
    this.modalOpen = true;
    this.overlay.className = 'overlay';
    this.overlay.innerHTML = `
      <div class="screen modal settings-screen ${this.settingsReturn === 'menu' ? 'menu-settings' : ''}">
        <h2 class="modal-title">设置</h2>
        <p class="modal-sub">设置会立即生效并保存在本地</p>
        <div class="settings-row">
          <div><label for="vol">游戏音效</label><small>角色语音与战斗音效</small></div>
          <input id="vol" type="range" min="0" max="100" value="${Math.round(s.volume * 100)}" />
        </div>
        <div class="settings-row">
          <div><label for="musicChoice">背景音乐</label><small>可选 · <a href="https://www.bilibili.com/video/BV1kFar6KE4t/" target="_blank" rel="noopener noreferrer">朋友的酒 DJ</a> / <a href="https://music.163.com/song?id=461167040" target="_blank" rel="noopener noreferrer">Revenge</a></small></div>
          <select id="musicChoice">
            <option value="dj" ${music.choice === 'dj' ? 'selected' : ''}>朋友的酒 DJ</option>
            <option value="revenge" ${music.choice === 'revenge' ? 'selected' : ''}>Revenge</option>
            <option value="original" ${music.choice === 'original' ? 'selected' : ''}>原版配乐</option>
            <option value="off" ${music.choice === 'off' ? 'selected' : ''}>关闭</option>
          </select>
        </div>
        <div class="settings-row">
          <div><label for="musicVolume">音乐音量</label><small><output id="musicPercent" for="musicVolume">${Math.round(music.volume * 100)}%</output></small></div>
          <input id="musicVolume" type="range" min="0" max="100" value="${Math.round(music.volume * 100)}" />
        </div>
        <div class="settings-row">
          <div><label>减少高频闪烁</label><small>关闭屏幕震动与强烈闪烁</small></div>
          <div class="switch ${s.reduceFlash ? 'on' : ''}" id="flashSwitch" role="button" tabindex="0"></div>
        </div>
        <div class="settings-row">
          <div><label for="danmakuSwitch">战斗弹幕</label><small>在棋盘边缘显示短评</small></div>
          <input id="danmakuSwitch" type="checkbox" ${s.danmaku !== false ? 'checked' : ''} />
        </div>
        <div class="settings-row">
          <div><label>操作</label><small>1-9 选卡 · E 施放技能 · Esc 取消 · 空格暂停 · F 加速</small></div>
        </div>
        <div class="settings-row">
          <div><label>重置进度</label><small>清空主线解锁与最佳评价，设置与无尽纪录保留</small></div>
          <button class="btn btn-coral btn-sm" id="resetSave">重置</button>
        </div>
        <div class="modal-actions settings-actions">
          <button class="btn btn-primary" id="setBack">返回</button>
        </div>
      </div>`;
    const vol = $<HTMLInputElement>('vol');
    const musicChoice = $<HTMLSelectElement>('musicChoice');
    const musicVolume = $<HTMLInputElement>('musicVolume');
    const updateMusicSettings = () => {
      this.sfx.setMusic(musicChoice.value as MusicChoice, Number(musicVolume.value) / 100);
      $('musicPercent').textContent = `${musicVolume.value}%`;
    };
    musicChoice.addEventListener('change', updateMusicSettings);
    musicVolume.addEventListener('input', updateMusicSettings);
    const danmakuSwitch = $<HTMLInputElement>('danmakuSwitch');
    danmakuSwitch.addEventListener('change', () => {
      this.save.settings.danmaku = danmakuSwitch.checked;
      if (!danmakuSwitch.checked) this.resetDanmaku();
      this.persist(this.save);
      this.sfx.click();
    });
    vol.addEventListener('input', () => {
      const v = Number(vol.value) / 100;
      this.sfx.setVolume(v);
      this.save.settings.volume = v;
      this.persist(this.save);
    });
    $('flashSwitch').addEventListener('click', () => {
      const el = $('flashSwitch');
      this.save.settings.reduceFlash = !this.save.settings.reduceFlash;
      this.game.reduceFlash = this.save.settings.reduceFlash;
      el.classList.toggle('on', this.save.settings.reduceFlash);
      this.persist(this.save);
      this.sfx.click();
    });
    $('resetSave').addEventListener('click', () => {
      if (!window.confirm('确定要重置闯关进度吗？')) return;
      this.save.unlocked = CAMPAIGN_ORDER.length;
      this.save.unlockedIds = [...CAMPAIGN_ORDER];
      this.save.best = {};
      this.save.challenges = {};
      this.save.decks = {};
      this.persist(this.save);
      this.toast('进度已重置', 'info');
      this.sfx.click();
    });
    $('setBack').addEventListener('click', () => {
      this.sfx.click();
      this.modalOpen = false;
      if (this.settingsReturn === 'pause') this.showPause();
      else this.showMenu();
    });
  }

  private showHelp() {
    this.modalOpen = true;
    this.overlay.className = 'overlay';
    this.overlay.innerHTML = `
      <div class="screen modal" style="max-width:680px">
        <h2 class="modal-title">玩法说明</h2>
        <p class="modal-sub">拦住从右边来的敌人。只要有一只走或飞进左侧档案馆，本局就失败。</p>
        <h3>第一局怎么开</h3>
        <ul class="brief-list">
          <li><b>先守第 3 行。</b> 点卡后点格子，也能拖卡部署。奶蛙放左边朝右攻击，小刀盾放右边挡怪。</li>
          <li><b>看箭头补防。</b> 波次栏和右侧箭头会预告来袭路线。热度每 10 秒增加 25，敌人掉的热度可以捡，矿区还会额外产出。</li>
          <li><b>盯住入口。</b> 听到或看到来袭预警后先补空行。HUD 会提示哪一行有怪逼近。主线清完所有波次就拿三星。</li>
        </ul>
        <h3>摆错了怎么救</h3>
        <ul class="brief-list">
          <li><b>移防。</b> 点守卫再点「移防」，选周围八格内高亮空位。每波全队一次，移动后保留生命和技能冷却。</li>
          <li><b>铲除。</b> 点守卫后连续确认两次，腾出格子。普通守卫返还原价的五分之一，合成守卫返还 15 热度。</li>
          <li><b>提前迎战。</b> 清空当前来敌后，可以主动开下一波。</li>
        </ul>
        <h3>技能、合成与挑战</h3>
        <ul class="brief-list">
          <li><b>打断与防空。</b> 奶蛙能打断蓄力，点「奶蛙齐放」或按 G 可让有目标且技能就绪的奶蛙一同出招。奶蛙和曼波能打高空 Meowl，近战等它落地或低飞。</li>
          <li><b>合成。</b> 同行相邻的小刀盾可选岩盾或疾风。三只相邻奶蛙能沿直线、斜线或折线合成神、魔形态，选定保留格后返还 75 热度。</li>
          <li><b>自动联动。</b> 卡皮巴拉挨打蓄满三格水会自动泼浪，邻行有奶蛙接应时能把一只怪送过去。</li>
          <li><b>首领。</b> 巨型奶蛙的金色标记可以点破。滚泡和猫扑只伤预警行的最前排，砸泡与回身抓则打标出的格子。奶蛙可以打断两行哈气。</li>
          <li><b>关卡与无尽。</b> 球场、弹簧、水管和工具箱各有专门提示。部分关卡开战前可自选卡，结算还会记录关卡挑战。20 关均可直接进入。无尽从第七波开始轮换主题，最高纪录按完整清掉的波数计算。</li>
        </ul>
        <h3>梗角色与战场道具</h3>
        <ul class="brief-list">
          <li><b>守卫。</b> 肥嘟嘟每第三击扩大击退范围并眩晕普通地面敌人。</li>
          <li><b>怪物。</b> 角色录音在放置或登场时播放。牛来半血时冲锋，凑企鹅走入棋盘内侧后短暂加速。</li>
          <li><b>随机掉落。</b> 无尽掉落率约 ${Math.round(ITEM_DROP_RULES.endless.chance * 100)}%，每波最多 ${ITEM_DROP_RULES.endless.limit} 件。标有道具的主线波次掉落率约 ${Math.round(ITEM_DROP_RULES.campaign.chance * 100)}%，每波最多 ${ITEM_DROP_RULES.campaign.limit} 件。每只普通地面敌人最多拾取一件，玩家无法拾取。发光和短乐句提示道具已生效。</li>
          ${Object.values(ITEM_INFO).map((item) => `<li><b>${item.name}。</b> ${item.desc}</li>`).join('')}
        </ul>
        <p class="modal-sub">键盘操作：1–9 选卡，E 放技能，G 齐放，Esc 取消，空格暂停，F 加速。</p>
        <div class="modal-actions">
          <button class="btn btn-primary" id="helpBack">知道了</button>
        </div>
      </div>`;
    $('helpBack').addEventListener('click', () => {
      this.sfx.click();
      this.modalOpen = false;
      this.showMenu();
    });
  }

  /* ------------------------- 合成弹窗 ------------------------- */

  private openMerge() {
    const u = this.game.selectedUnit;
    if (!u || !this.game.canMerge(u)) {
      this.toast('需要同一行相邻的另一只小刀盾', 'warn');
      this.sfx.error();
      return;
    }
    this.modalOpen = true;
    this.game.state = 'paused';
    let route: 'rock' | 'wind' = 'rock';
    let keepSelf = true;
    this.overlay.className = 'overlay';
    this.overlay.innerHTML = `
      <div class="screen modal" style="max-width:560px">
        <h2 class="modal-title">小刀盾合成</h2>
        <p class="modal-sub">选择进化路线与保留位置，另一格会腾空。合成后的生命按两只中较高比例继承。</p>
        <div class="merge-options">
          <button class="merge-opt active" data-route="rock">
            <b>岩盾路线</b>
            <span>生命 1600 · 攻击 22 · 受到伤害 -25%<br />擅长堵住整行，适合硬抗首领笑声。</span>
          </button>
          <button class="merge-opt" data-route="wind">
            <b>疾风路线</b>
            <span>生命 760 · 攻击 34 · 每 4 秒反扑一格<br />机动反打，适合清理抱团敌人。</span>
          </button>
        </div>
        <div class="merge-keep">
          <label><input type="radio" name="keep" value="self" checked />保留当前格</label>
          <label><input type="radio" name="keep" value="other" />保留相邻格</label>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" id="mCancel">取消</button>
          <button class="btn btn-primary" id="mConfirm">确认合成</button>
        </div>
      </div>`;
    this.overlay.querySelectorAll<HTMLButtonElement>('.merge-opt').forEach((el) => {
      el.addEventListener('click', () => {
        route = el.dataset.route as 'rock' | 'wind';
        this.overlay.querySelectorAll('.merge-opt').forEach((x) => x.classList.remove('active'));
        el.classList.add('active');
        this.sfx.click();
      });
    });
    this.overlay.querySelectorAll<HTMLInputElement>('input[name="keep"]').forEach((el) => {
      el.addEventListener('change', () => {
        keepSelf = el.value === 'self';
      });
    });
    const close = () => {
      this.modalOpen = false;
      this.game.state = 'playing';
      this.hideOverlay();
      this.refreshSelection();
    };
    $('mCancel').addEventListener('click', () => {
      this.sfx.click();
      close();
    });
    $('mConfirm').addEventListener('click', () => {
      this.game.mergeRoute(this.game.selectedUnit, route, keepSelf);
      close();
    });
  }

  /* ------------------------- 图鉴 ------------------------- */

  private openFrogMerge(anchor: Unit) {
    const trios = this.game.frogTrios(anchor);
    if (this.game.state !== 'playing' || !trios.length) return;
    let route: FrogRoute = 'divine';
    let trio = trios[0];
    let keep = anchor;
    this.modalOpen = true;
    this.game.state = 'paused';
    this.overlay.className = `overlay fusion-overlay${anchor.col >= 4 ? ' fusion-left' : ''}`;
    this.overlay.innerHTML = `
      <div class="screen fusion-screen" role="dialog" aria-modal="true" aria-labelledby="fusionTitle">
        <h2 id="fusionTitle">三蛙合体</h2>
        <label class="fusion-summary">成线组合
          <select id="frogTrio" aria-label="成线组合">
            ${trios.map((group, index) => `<option value="${index}">${group.label} · ${group.units.map((unit) => `${unit.row + 1}行${unit.col + 1}列`).join(' / ')}</option>`).join('')}
          </select>
        </label>
        <div class="fusion-routes" role="group" aria-label="合体形态">
          ${(['divine', 'demon'] as const).map((key) => {
            const unit = UNIT_DEFS[key === 'divine' ? 'divineFrog' : 'demonFrog'];
            return `<button class="fusion-route ${key}" type="button" data-frog-route="${key}" aria-pressed="${key === route}">
              <img src="${portrait(unit.id, false, 640)}" alt="">
              <b>${unit.name}</b><span>${unit.skill!.name}</span>
            </button>`;
          }).join('')}
        </div>
        <p id="fusionDesc" class="fusion-desc"></p>
        <div class="fusion-placement">
          <b>选择落点</b>
          <div class="fusion-rows" role="group" aria-label="合体落点">
            ${[0, 1, 2].map((n) => `<button type="button" data-frog-slot="${n}"></button>`).join('')}
          </div>
        </div>
        <p id="fusionImpact" class="fusion-impact"></p>
        <div class="fusion-actions">
          <button class="btn btn-ghost" id="frogMergeCancel">取消</button>
          <button class="btn btn-primary" id="frogMergeConfirm">确认合体</button>
        </div>
      </div>`;
    const routes = [...this.overlay.querySelectorAll<HTMLButtonElement>('[data-frog-route]')];
    const rows = [...this.overlay.querySelectorAll<HTMLButtonElement>('[data-frog-slot]')];
    const update = () => {
      this.game.frogPreview = { trio, keep, route };
      const def = UNIT_DEFS[route === 'divine' ? 'divineFrog' : 'demonFrog'];
      $('fusionDesc').textContent = def.skill!.desc;
      $('fusionImpact').textContent = `腾空 2 格 · 普攻朝右 · 返还 75 热度`;
      routes.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.frogRoute === route)));
      rows.forEach((button, i) => {
        const unit = trio.units[i];
        button.textContent = `${unit.row + 1}行${unit.col + 1}列`;
        button.setAttribute('aria-pressed', String(unit === keep));
      });
    };
    routes.forEach((button) => button.addEventListener('click', () => {
      route = button.dataset.frogRoute === 'demon' ? 'demon' : 'divine';
      this.sfx.click();
      update();
    }));
    $<HTMLSelectElement>('frogTrio').addEventListener('change', (event) => {
      trio = trios[Number((event.currentTarget as HTMLSelectElement).value)];
      keep = anchor;
      this.sfx.click();
      update();
    });
    rows.forEach((button, i) => button.addEventListener('click', () => {
      keep = trio.units[i];
      this.sfx.click();
      update();
    }));
    const close = () => {
      this.game.frogPreview = null;
      this.modalOpen = false;
      this.game.setState('playing');
      this.refreshSelection();
    };
    $('frogMergeCancel').addEventListener('click', close);
    $('frogMergeConfirm').addEventListener('click', () => {
      if (this.game.mergeFrogTrio(trio.units.map((unit) => unit.id), keep.id, route)) close();
    });
    update();
    routes[0]?.focus();
  }

  private showGallery() {
    this.overlay.className = 'overlay menu-bg';
    const allies = Object.values(UNIT_DEFS);
    const enemyDefs = Object.values(ENEMY_DEFS);
    const items = ITEM_IDS;
    const voiceButton = (id: string) => hasCharacterVoice(id)
      ? `<button class="btn btn-ghost gal-voice" type="button" data-gallery-voice="${id}">试听台词</button>` : '';
    const allyCards = allies
      .map((d) => {
        return `<div class="gal-card">
          <div class="gal-top"><img src="${portrait(d.id)}" alt="${d.name}" /><div><b>${d.name}</b><span>${d.role}${d.merged ? ' · 合成专属' : ''}</span></div></div>
          <p class="gal-desc">${d.desc}</p>
          ${d.skill ? `<div class="gal-skill">主动技「${d.skill.name}」：${d.skill.desc}</div>` : ''}
          ${voiceButton(d.id)}
        </div>`;
      })
      .join('');
    const enemies = enemyDefs
      .map(
        (d) => `<div class="gal-card enemy">
        <div class="gal-top"><img src="${portrait(d.id, true)}" alt="${d.name}" /><div><b>${d.name}</b><span>${d.boss ? '首领' : d.flying ? '飞行敌人' : '地面敌人'}</span></div></div>
        <p class="gal-desc">${d.desc}</p>
        ${voiceButton(d.id)}
      </div>`,
      )
      .join('');
    const bossCount = enemyDefs.filter((d) => d.boss).length;
    const deployableCount = allies.filter((d) => !d.merged).length;
    const itemCards = items.map((id) => {
      const item = ITEM_INFO[id];
      return `<div class="gal-card">
        <div class="gal-top"><img class="gal-item-icon" src="${itemImage(id)}" style="--item-fill:${item.fill};--item-ink:${item.ink}" alt="" />
        <div><b>${item.name}</b><span>地面敌人拾取</span></div></div>
        <p class="gal-desc">${item.desc}</p>
        <button class="btn btn-ghost gal-voice" type="button" data-gallery-item="${id}">试听配乐</button>
      </div>`;
    }).join('');
    this.overlay.innerHTML = `
      <div class="screen">
        <div class="screen-head">
          <div><h2>角色与道具图鉴</h2><p>${deployableCount} 名可部署守卫 · ${allies.length - deployableCount} 种合成形态 · ${enemyDefs.length - bossCount} 种普通敌人 · ${bossCount} 名首领 · ${items.length} 件道具</p></div>
          <button class="btn btn-ghost" id="galBack">返回主菜单</button>
        </div>
        <div class="section-title">守卫阵容</div>
        <div class="gallery-grid">${allyCards}</div>
        <div class="section-title">敌人与首领</div>
        <div class="gallery-grid">${enemies}</div>
        <div class="section-title">战场道具</div>
        <div class="gallery-grid">${itemCards}</div>
      </div>`;
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-gallery-voice]').forEach((button) => {
      button.addEventListener('click', () => {
        this.sfx.init();
        const id = button.dataset.galleryVoice ?? '';
        this.sfx.playCharacter(id);
      });
    });
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-gallery-item]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = ITEM_IDS.find((item) => item === button.dataset.galleryItem);
        this.sfx.init();
        if (id) this.sfx.itemJingle(id);
      });
    });
    $('galBack').addEventListener('click', () => {
      this.sfx.click();
      this.showMenu();
    });
  }

  /* ------------------------- 娱乐值班 ------------------------- */

  private arcadeStars(stars: number) {
    return [0, 1, 2].map((index) => `<span class="${index < stars ? 'on' : ''}">★</span>`).join('');
  }

  private showArcadeSelect() {
    this.stopPoke();
    this.stopArcade();
    this.modalOpen = true;
    this.overlay.className = 'overlay menu-bg';
    const icons: Record<ArcadeId, string> = {
      reverse: portrait('sticker', true), bounce: portrait('milkfrog'), catch: portrait('manbo'),
      match: portrait('bananaCat'), pipes: portrait('tailorCat'),
    };
    const accents: Record<ArcadeId, string> = {
      reverse: '#f49b83', bounce: '#8fd9e8', catch: '#e7c86c', match: '#b6e38f', pipes: '#7ed6c8',
    };
    const cards = ARCADE_IDS.map((id, index) => {
      const def = ARCADE_DEFS[id];
      const record = this.save.arcade[id] ?? { best: 0, stars: 0 };
      return `<button class="arcade-card" data-arcade="${id}" style="--arcade-accent:${accents[id]}">
        <span class="arcade-card-top"><span class="arcade-card-no">ARCADE 0${index + 1}</span><span class="arcade-card-icon"><img src="${icons[id]}" alt="" /></span></span>
        <h3>${def.name}</h3><p>${def.description}<br />${def.objective}</p>
        <span class="arcade-card-foot"><span class="arcade-card-best">历史最高<b>${record.best}</b></span><span class="arcade-stars" aria-label="最高 ${record.stars} 星">${this.arcadeStars(record.stars)}</span></span>
      </button>`;
    }).join('');
    const total = Object.values(this.save.arcade).reduce((sum, record) => sum + record.stars, 0);
    this.overlay.innerHTML = `<div class="screen arcade-screen arcade-select-screen">
      <div class="screen-head"><div><h2>娱乐值班</h2><p>五种独立玩法 · 全部开放 · 纪录不影响主线</p></div><span class="arcade-total">夜班星章 ${total} / 15</span><button class="btn btn-ghost" id="arcadeHome">返回主菜单</button></div>
      <div class="arcade-grid">${cards}</div>
    </div>`;
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-arcade]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.arcade as ArcadeId;
        if (!ARCADE_IDS.includes(id)) return;
        this.sfx.click();
        this.showArcade(id);
      });
    });
    $('arcadeHome').addEventListener('click', () => { this.sfx.click(); this.showMenu(); });
    this.sfx.wave();
  }

  private showArcade(id: ArcadeId) {
    this.stopPoke();
    this.stopArcade();
    this.modalOpen = true;
    this.overlay.className = 'overlay menu-bg';
    const def = ARCADE_DEFS[id];
    const best = this.save.arcade[id] ?? { best: 0, stars: 0 };
    const state = createArcade(id, (Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0);
    const isDom = id === 'match' || id === 'pipes';
    this.overlay.innerHTML = `<div class="screen arcade-screen arcade-play-screen ${this.game.reduceFlash ? 'quiet-scene' : ''}">
      <header class="arcade-play-head"><div><h2>${def.name}</h2><p>${def.objective} · 最高 ${best.best} 分 / ${best.stars} 星</p></div><div class="arcade-head-actions"><button class="btn btn-ghost" id="arcadeSelect">换关</button><button class="btn btn-ghost" id="arcadeHome">主菜单</button></div></header>
      <div class="arcade-hud">${Array.from({ length: 4 }, (_, index) => `<div class="arcade-hud-item"><span id="arcadeLabel${index}"></span><b id="arcadeStat${index}">0</b></div>`).join('')}</div>
      <p class="arcade-instructions">${def.controls}</p>
      <div class="arcade-actions" id="arcadeActions">${id === 'reverse' ? REVERSE_ENEMY_KINDS.map((kind) => {
        const info = REVERSE_ENEMY_INFO[kind];
        return `<button class="arcade-action" data-reverse="${kind}" aria-pressed="${kind === 'sticker'}">${info.name} · ${info.cost} 捣蛋值</button>`;
      }).join('') : ''}</div>
      <div class="arcade-arena ${isDom ? 'dom-arena' : ''}" id="arcadeArena">
        ${isDom ? '<div id="arcadeBoard"></div>' : `<canvas id="arcadeCanvas" width="${ARCADE_W}" height="${ARCADE_H}" aria-label="${def.name}游戏区域"></canvas>`}
        <div class="arcade-result-layer hidden" id="arcadeResult"></div>
      </div>
    </div>`;
    $('arcadeSelect').addEventListener('click', () => { this.sfx.click(); this.showArcadeSelect(); });
    $('arcadeHome').addEventListener('click', () => { this.sfx.click(); this.showMenu(); });

    const canvas = $<HTMLCanvasElement>('arcadeCanvas');
    const ctx = isDom ? null : canvas.getContext('2d');
    const arena = $('arcadeArena');
    let raf = 0;
    let stopped = false;
    let ended = false;
    let last = performance.now();
    let lastScore = state.score;
    let lastLives = state.id === 'catch' ? state.lives : 0;
    let lastHits = state.id === 'bounce' ? state.hits : 0;
    const timers = new Set<number>();
    const keys = new Set<string>();
    const later = (fn: () => void, ms: number) => {
      const timer = window.setTimeout(() => { timers.delete(timer); fn(); }, ms);
      timers.add(timer);
    };
    const cleanup = () => {
      stopped = true;
      cancelAnimationFrame(raf);
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      keys.clear();
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
    };
    this.arcadeCleanup = cleanup;

    const syncHud = () => {
      let labels: string[];
      let values: (string | number)[];
      switch (state.id) {
        case 'reverse':
          labels = ['倒计时', '捣蛋值', '核心耐久', '得分'];
          values = [`${Math.ceil(state.timeLeft)}s`, `${Math.floor(state.energy)} / ${state.maxEnergy}`, `${Math.ceil(state.coreHp)} / ${state.coreMaxHp}`, state.score];
          break;
        case 'bounce':
          labels = ['剩余笑泡', '剩余目标', '本泡连击', '得分'];
          values = [state.ballsLeft, state.targets.length, state.ball?.combo ?? 0, state.score];
          break;
        case 'catch':
          labels = ['倒计时', '生命', '连击', '得分'];
          values = [`${Math.ceil(state.timeLeft)}s`, '●'.repeat(Math.max(0, state.lives)) || '0', state.combo, state.score];
          break;
        case 'match':
          labels = ['剩余步数', '目标分', '上次消除', '得分'];
          values = [state.movesLeft, ARCADE_DEFS.match.targetScore ?? 0, state.lastGain ? `+${state.lastGain}` : '—', state.score];
          break;
        case 'pipes':
          labels = ['倒计时', '旋转次数', '通路', '得分'];
          values = [`${Math.ceil(state.timeLeft)}s`, state.rotations, state.connected ? '通水中' : `${state.connectedCells.length} 格`, state.score];
          break;
      }
      labels.forEach((label, index) => {
        $(`arcadeLabel${index}`).textContent = label;
        $(`arcadeStat${index}`).textContent = String(values[index]);
      });
      if (state.id === 'reverse') {
        this.overlay.querySelectorAll<HTMLButtonElement>('[data-reverse]').forEach((button) => {
          const kind = button.dataset.reverse as keyof typeof REVERSE_ENEMY_INFO;
          button.setAttribute('aria-pressed', String(state.selected === kind));
          button.disabled = state.phase !== 'playing' || state.energy < REVERSE_ENEMY_INFO[kind].cost;
        });
      }
    };

    const finish = () => {
      if (ended || !state.result) return;
      ended = true;
      cleanup();
      const result = state.result;
      const previous = this.save.arcade[id] ?? { best: 0, stars: 0 };
      const isRecord = result.score > previous.best || result.stars > previous.stars;
      this.save.arcade[id] = {
        best: Math.max(previous.best, result.score),
        stars: Math.max(previous.stars, result.stars),
      };
      if (isRecord) this.persist(this.save);
      const titles: Record<ArcadeId, [string, string]> = {
        reverse: ['档案核心已攻破', '奶蛙守住了夜班'], bounce: ['笑泡清台', '笑泡已经用完'],
        catch: ['热度收集完成', '今晚热度不够'], match: ['梗图消除完成', '步数已经用完'], pipes: ['水管抢修成功', '档案馆漏水了'],
      };
      $('arcadeResult').classList.remove('hidden');
      $('arcadeResult').innerHTML = `<div class="arcade-result" role="dialog" aria-modal="true" aria-labelledby="arcadeResultTitle">
        <p>${isRecord ? '新纪录已盖章' : '本次值班结算'}</p><h3 id="arcadeResultTitle">${titles[id][result.win ? 0 : 1]}</h3>
        <b class="arcade-result-score">${result.score}<small>分</small></b><div class="arcade-stars">${this.arcadeStars(result.stars)}</div>
        <p class="arcade-result-detail">历史最高 ${this.save.arcade[id].best} 分 · 最高 ${this.save.arcade[id].stars} 星</p>
        <div class="arcade-result-actions"><button class="btn btn-primary" id="arcadeRetry">再玩一次</button><button class="btn btn-ghost" id="arcadeNext">下一关</button><button class="btn btn-ghost" id="arcadeResultSelect">选关</button></div>
      </div>`;
      $('arcadeRetry').addEventListener('click', () => { this.sfx.click(); this.showArcade(id); });
      $('arcadeNext').addEventListener('click', () => {
        this.sfx.click();
        this.showArcade(ARCADE_IDS[(ARCADE_IDS.indexOf(id) + 1) % ARCADE_IDS.length]);
      });
      $('arcadeResultSelect').addEventListener('click', () => { this.sfx.click(); this.showArcadeSelect(); });
      if (result.win) this.sfx.win(); else this.sfx.lose();
    };

    const point = (ev: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      if (!this.emulatedLandscape) {
        return {
          x: (ev.clientX - bounds.left) / bounds.width * ARCADE_W,
          y: (ev.clientY - bounds.top) / bounds.height * ARCADE_H,
        };
      }
      const stagePoint = this.toStage(ev);
      const stage = $('stage');
      let left = 0;
      let top = 0;
      let element: HTMLElement | null = canvas;
      while (element && element !== stage) {
        left += element.offsetLeft;
        top += element.offsetTop;
        element = element.offsetParent as HTMLElement | null;
      }
      return {
        x: (stagePoint.x - left) / canvas.offsetWidth * ARCADE_W,
        y: (stagePoint.y - top) / canvas.offsetHeight * ARCADE_H,
      };
    };

    let renderDom = () => {};
    if (state.id === 'match') {
      const board = $('arcadeBoard');
      board.className = 'match-board';
      board.innerHTML = state.board.map((_, index) => `<button type="button" class="match-cell" data-match="${index}"><img alt="" draggable="false" /></button>`).join('');
      const cells = [...board.querySelectorAll<HTMLButtonElement>('[data-match]')];
      let dragStart: { index: number; x: number; y: number } | null = null;
      let suppressClick = false;
      renderDom = () => {
        if (state.id !== 'match') return;
        cells.forEach((cell, index) => {
          const tile = state.board[index];
          cell.classList.toggle('selected', state.selected === index);
          cell.disabled = state.phase !== 'playing';
          cell.setAttribute('aria-label', `第 ${Math.floor(index / 6) + 1} 行第 ${index % 6 + 1} 列，${MATCH_TILE_NAMES[tile]}`);
          const image = cell.querySelector<HTMLImageElement>('img')!;
          const src = portrait(tile);
          if (image.getAttribute('src') !== src) image.src = src;
        });
      };
      cells.forEach((cell, index) => {
        cell.addEventListener('pointerdown', (ev) => {
          dragStart = { index, x: ev.clientX, y: ev.clientY };
          cell.setPointerCapture(ev.pointerId);
        });
        cell.addEventListener('pointerup', (ev) => {
          if (!dragStart || dragStart.index !== index || state.id !== 'match') return;
          const dx = ev.clientX - dragStart.x;
          const dy = ev.clientY - dragStart.y;
          dragStart = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
          const row = Math.floor(index / 6);
          const col = index % 6;
          const target = Math.abs(dx) > Math.abs(dy)
            ? (dx > 0 ? index + 1 : index - 1)
            : (dy > 0 ? index + 6 : index - 6);
          if (target < 0 || target >= 36 || (Math.abs(dx) > Math.abs(dy) && Math.floor(target / 6) !== row)) return;
          if (Math.abs(Math.floor(target / 6) - row) + Math.abs(target % 6 - col) !== 1) return;
          const before = state.movesUsed;
          applyArcadeInput(state, { type: 'matchSwap', from: index, to: target });
          suppressClick = true;
          later(() => { suppressClick = false; }, 0);
          if (state.movesUsed === before) this.sfx.error(); else this.sfx.coin();
          renderDom(); syncHud();
          if (state.result) finish();
        });
        cell.addEventListener('click', () => {
          if (suppressClick || state.id !== 'match') return;
          const before = state.movesUsed;
          applyArcadeInput(state, { type: 'matchSelect', index });
          if (state.movesUsed > before) this.sfx.coin(); else this.sfx.click();
          renderDom(); syncHud();
          if (state.result) finish();
        });
      });
    } else if (state.id === 'pipes') {
      const board = $('arcadeBoard');
      board.className = 'pipes-board';
      const shape = (mask: number) => {
        for (const base of [PIPE_MASK.N, PIPE_MASK.N | PIPE_MASK.S, PIPE_MASK.N | PIPE_MASK.E, PIPE_MASK.N | PIPE_MASK.E | PIPE_MASK.S, 15]) {
          for (let turn = 0; turn < 4; turn++) if (rotatePipeMask(base, turn) === mask) return { base, turn };
        }
        return { base: mask, turn: 0 };
      };
      const svg = (mask: number) => {
        const parts = [
          mask & PIPE_MASK.N ? 'M50 -6V50' : '', mask & PIPE_MASK.E ? 'M50 50H106' : '',
          mask & PIPE_MASK.S ? 'M50 50V106' : '', mask & PIPE_MASK.W ? 'M-6 50H50' : '',
        ].filter(Boolean).join(' ');
        return `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="pipe-line" d="${parts}" /><path class="pipe-shine" d="${parts}" /></svg>`;
      };
      board.innerHTML = state.board.map((mask, index) => {
        const visual = shape(mask);
        const edge = index === state.entryRow * PIPE_SIZE ? ' entry' : index === state.exitRow * PIPE_SIZE + PIPE_SIZE - 1 ? ' exit' : '';
        return `<button type="button" class="pipe-cell${edge}" data-pipe="${index}" style="--turn:${visual.turn * 90}deg">${svg(visual.base)}</button>`;
      }).join('');
      const cells = [...board.querySelectorAll<HTMLButtonElement>('[data-pipe]')];
      renderDom = () => {
        if (state.id !== 'pipes') return;
        const connected = new Set(state.connectedCells);
        cells.forEach((cell, index) => {
          cell.style.setProperty('--turn', `${shape(state.board[index]).turn * 90}deg`);
          cell.classList.toggle('connected', connected.has(index));
          cell.classList.toggle('flowing', state.connected && connected.has(index));
          cell.disabled = state.phase !== 'playing' || state.connected;
          cell.setAttribute('aria-label', `第 ${Math.floor(index / PIPE_SIZE) + 1} 行第 ${index % PIPE_SIZE + 1} 列水管${connected.has(index) ? '，已接通' : ''}`);
        });
      };
      cells.forEach((cell, index) => cell.addEventListener('click', () => {
        if (state.id !== 'pipes') return;
        const wasConnected = state.connected;
        applyArcadeInput(state, { type: 'pipeRotate', index });
        this.sfx.click();
        if (!wasConnected && state.connected) this.sfx.wave();
        renderDom(); syncHud();
      }));
    }

    if (state.id === 'reverse') {
      this.overlay.querySelectorAll<HTMLButtonElement>('[data-reverse]').forEach((button) => button.addEventListener('click', () => {
        if (state.id !== 'reverse') return;
        applyArcadeInput(state, { type: 'reverseSelect', enemy: button.dataset.reverse as keyof typeof REVERSE_ENEMY_INFO });
        this.sfx.click(); syncHud();
      }));
      canvas.addEventListener('pointerdown', (ev) => {
        if (state.id !== 'reverse' || ev.button !== 0) return;
        ev.preventDefault();
        const p = point(ev);
        const row = Math.round((p.y - REVERSE_LAYOUT.rowTop) / REVERSE_LAYOUT.rowGap);
        if (row < 0 || row >= 5 || Math.abs(p.y - (REVERSE_LAYOUT.rowTop + row * REVERSE_LAYOUT.rowGap)) > 44) return;
        const before = state.enemies.length;
        applyArcadeInput(state, { type: 'reverseSpawn', row });
        if (state.enemies.length > before) this.sfx.wave(); else this.sfx.error();
        syncHud();
      });
    } else if (state.id === 'bounce') {
      canvas.addEventListener('pointerdown', (ev) => {
        if (state.id !== 'bounce' || ev.button !== 0) return;
        ev.preventDefault();
        const p = point(ev);
        applyArcadeInput(state, { type: 'bounceStart', ...p });
        if (state.aim) canvas.setPointerCapture(ev.pointerId);
      });
      canvas.addEventListener('pointermove', (ev) => {
        if (state.id !== 'bounce' || !state.aim) return;
        applyArcadeInput(state, { type: 'bounceMove', ...point(ev) });
      });
      canvas.addEventListener('pointerup', (ev) => {
        if (state.id !== 'bounce' || !state.aim) return;
        const before = state.shotsFired;
        applyArcadeInput(state, { type: 'bounceRelease', ...point(ev) });
        if (state.shotsFired > before) this.sfx.wave();
        syncHud();
      });
      canvas.addEventListener('pointercancel', () => {
        if (state.id === 'bounce') applyArcadeInput(state, { type: 'bounceCancel' });
      });
    } else if (state.id === 'catch') {
      const move = (ev: PointerEvent) => {
        if (state.id !== 'catch') return;
        applyArcadeInput(state, { type: 'catchMove', x: point(ev).x });
      };
      canvas.addEventListener('pointerdown', (ev) => { ev.preventDefault(); canvas.setPointerCapture(ev.pointerId); move(ev); });
      canvas.addEventListener('pointermove', (ev) => {
        if (ev.pointerType === 'touch' && ev.buttons === 0) return;
        move(ev);
      });
    }

    const onKeyDown = (ev: KeyboardEvent) => {
      if (state.id !== 'catch' || stopped || (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight')) return;
      ev.preventDefault();
      keys.add(ev.key);
      applyArcadeInput(state, { type: 'catchDirection', direction: (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0) as -1 | 0 | 1 });
    };
    const onKeyUp = (ev: KeyboardEvent) => {
      if (state.id !== 'catch' || (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight')) return;
      keys.delete(ev.key);
      applyArcadeInput(state, { type: 'catchDirection', direction: (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0) as -1 | 0 | 1 });
    };
    const onBlur = () => {
      keys.clear();
      if (state.id === 'catch') applyArcadeInput(state, { type: 'catchDirection', direction: 0 });
      if (state.id === 'bounce') applyArcadeInput(state, { type: 'bounceCancel' });
    };
    const onVisibility = () => { last = performance.now(); if (document.hidden) onBlur(); };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);

    const draw = () => {
      if (ctx && (state.id === 'reverse' || state.id === 'bounce' || state.id === 'catch')) {
        renderArcade(ctx, state, this.game.reduceFlash ? 0 : state.elapsed, this.game.reduceFlash);
      } else renderDom();
    };
    const frame = (now: number) => {
      if (stopped || ended) return;
      const dt = document.hidden ? 0 : Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      updateArcade(state, dt);
      if (state.id === 'catch') {
        if (state.score > lastScore) this.sfx.coin();
        if (state.lives < lastLives) this.sfx.error();
        lastScore = state.score;
        lastLives = state.lives;
      } else if (state.id === 'bounce') {
        if (state.hits > lastHits) this.sfx.hit();
        lastHits = state.hits;
      }
      syncHud(); draw();
      if (state.result) { finish(); return; }
      raf = requestAnimationFrame(frame);
    };
    syncHud(); draw();
    if (id !== 'match') raf = requestAnimationFrame(frame);
    this.sfx.wave();
  }

  private stopArcade() {
    this.arcadeCleanup?.();
    this.arcadeCleanup = null;
  }

  /* ------------------------- 别戳挑战 ------------------------- */

  private stopPoke() {
    this.pokeCleanup?.();
    this.pokeCleanup = null;
  }

  private showPokeSetup() {
    this.stopPoke();
    this.stopArcade();
    this.modalOpen = true;
    this.overlay.className = 'overlay menu-bg';
    const best = this.save.pokeBest ?? 0;
    this.overlay.innerHTML = `
      <div class="screen poke-screen poke-setup-screen">
        <div class="poke-head">
          <div>
            <p class="poke-kicker">夜班摸鱼 · 40 秒</p>
            <h2>别戳挑战</h2>
            <p class="poke-sub">选择难度开始。节拍点经过中央刻度时命中会获得 PERFECT；特色关会直接播放《朋友的酒 DJ》，判定跟着音乐走。</p>
          </div>
          <button class="btn btn-ghost" id="pokeSetupBack">返回主菜单</button>
        </div>
        <div class="poke-diff-grid">
          <button class="poke-diff" data-diff="easy">
            <b>轻松</b><span>慢速出怪 · 宽容判定</span><small>生物停留更久，适合摸鱼</small>
          </button>
          <button class="poke-diff active" data-diff="normal">
            <b>标准</b><span>正常节奏 · 标准判定</span><small>推荐难度，分数与速度平衡</small>
          </button>
          <button class="poke-diff" data-diff="hard">
            <b>地狱</b><span>高速出怪 · 严格判定</span><small>更多哈基米，得分加成 1.35 倍</small>
          </button>
        </div>
        <button class="poke-special-card" id="pokeSpecial">
          <span>特色关</span>
          <b>朋友的酒 · 音乐节拍</b>
          <small>开启后播放《朋友的酒 DJ》，BPM 固定为 128，节拍与音乐同步。</small>
          <i>关闭</i>
        </button>
        <div class="poke-setup-foot">
          <p>历史最高分 <b>${best}</b></p>
          <button class="btn btn-primary poke-start" id="pokeStart">开始挑战</button>
        </div>
      </div>`;
    let difficulty: PokeDifficulty = 'normal';
    let special = false;
    const cards = [...this.overlay.querySelectorAll<HTMLButtonElement>('.poke-diff')];
    const specialCard = $('pokeSpecial');
    const syncSetup = () => {
      cards.forEach((card) => card.classList.toggle('active', card.dataset.diff === difficulty));
      specialCard.classList.toggle('active', special);
      specialCard.querySelector('i')!.textContent = special ? '开启' : '关闭';
    };
    cards.forEach((card) => card.addEventListener('click', () => {
      this.sfx.click();
      difficulty = card.dataset.diff as PokeDifficulty;
      syncSetup();
    }));
    specialCard.addEventListener('click', () => {
      this.sfx.click();
      special = !special;
      if (special) {
        this.sfx.init();
        void this.sfx.enableTrack('dj');
      } else {
        this.sfx.setMusic('off', this.sfx.music.volume);
      }
      syncSetup();
    });
    $('pokeStart').addEventListener('click', async () => {
      this.sfx.click();
      if (special) await this.sfx.enableTrack('dj');
      this.showPoke(difficulty, special);
    });
    $('pokeSetupBack').addEventListener('click', () => {
      this.sfx.click();
      this.showMenu();
    });
    syncSetup();
    this.sfx.wave();
  }

  private showPoke(difficulty: PokeDifficulty = 'normal', special = false) {
    this.stopPoke();
    this.stopArcade();
    this.menuEgg('pokePlays', 1);
    this.modalOpen = true;
    this.overlay.className = 'overlay menu-bg';
    const best = this.save.pokeBest ?? 0;
    const diffLabel = difficulty === 'easy' ? '轻松' : difficulty === 'hard' ? '地狱' : '标准';
    if (special) {
      this.sfx.init();
      void this.sfx.enableTrack('dj');
    }
    this.overlay.innerHTML = `
      <div class="screen poke-screen">
        <div class="poke-head">
          <div>
            <p class="poke-kicker">${special ? '音乐节拍关' : '夜班摸鱼'} · 40 秒 · ${diffLabel}难度</p>
            <h2>别戳挑战</h2>
            <p class="poke-sub">${special ? '跟着《朋友的酒 DJ》的节拍戳，节拍点过中央刻度时是 PERFECT。' : '4×4 洞口，七种生物各有妙用。曼波开节拍、卡皮巴拉叠连击、鸡哥打连锁、香蕉猫拖时间；别戳旋转哈基米。'}</p>
          </div>
          <button class="btn btn-ghost" id="pokeBack">返回主菜单</button>
        </div>
        <div class="poke-stats">
          <div class="poke-stat"><span>倒计时</span><b id="pokeTime">0:40</b></div>
          <div class="poke-stat"><span>得分</span><b id="pokeScore">0</b></div>
          <div class="poke-stat"><span>连击</span><b id="pokeCombo">x1</b></div>
          <div class="poke-stat"><span>最佳</span><b id="pokeBest">${best}</b></div>
        </div>
        <p class="poke-buff" id="pokeBuff">组合联动：曼波 ×2 节拍 · 卡皮巴拉 +连击 · 鸡哥连锁</p>
        <div class="poke-rhythm">
          <div class="poke-beatbar">
            <span id="pokeBpm">节拍 100 BPM</span>
            <i><em id="pokeBeatDot"></em></i>
          </div>
          <div class="poke-fever">
            <b id="pokeFeverLabel">狂热 0%</b>
            <i><em id="pokeFeverFill"></em></i>
          </div>
          ${special ? '<button class="poke-music-btn" id="pokeMusicBtn">♫ 开启《朋友的酒 DJ》</button>' : ''}
        </div>
        <div class="poke-stage" id="pokeStage">
          ${Array.from({ length: 16 }, (_, i) => `<button type="button" class="poke-hole" data-hole="${i}" aria-label="第 ${i + 1} 个洞口"></button>`).join('')}
          <div class="poke-over hidden" id="pokeOver" role="status"></div>
          <div class="poke-judge" id="pokeJudge"></div>
        </div>
      </div>`;
    const holes = [...this.overlay.querySelectorAll<HTMLButtonElement>('.poke-hole')];
    const timerEl = $('pokeTime');
    const scoreEl = $('pokeScore');
    const comboEl = $('pokeCombo');
    const bestEl = $('pokeBest');
    const buffEl = $('pokeBuff');
    const over = $('pokeOver');
    const stage = $('pokeStage');
    const screenEl = this.overlay.querySelector<HTMLElement>('.poke-screen');
    const judgeEl = $('pokeJudge');
    const bpmEl = $('pokeBpm');
    const beatDot = $('pokeBeatDot');
    const feverLabel = $('pokeFeverLabel');
    const feverFill = $('pokeFeverFill');
    const musicBtn = document.getElementById('pokeMusicBtn') as HTMLButtonElement | null;
    const timers = new Set<number>();
    let raf = 0;
    let stopped = false;
    let score = 0;
    let combo = 0;
    let maxCombo = 0;
    let perfects = 0;
    let left = 40;
    let spawnIn = 0.9;
    let beatLeft = 0;
    let beatClock = 0;
    let nextBeat = .31;
    let fever = 0;
    let feverLeft = 0;
    let feverCount = 0;
    let comboStage = 0;
    let lastMusicBeat = -1;
    let musicRetried = false;
    let last = performance.now();
    type PokeKind = 'frog' | 'gold' | 'manbo' | 'capy' | 'rooster' | 'banana' | 'decoy';
    const specs: Record<PokeKind, { img: string; alt: string; life: number; weight: number }> = {
      frog: { img: portrait('milkfrog'), alt: '奶蛙', life: 1, weight: 38 },
      gold: { img: portrait('milkfrog'), alt: '金冠奶蛙', life: .72, weight: 8 },
      manbo: { img: portrait('manbo'), alt: '曼波', life: .92, weight: 11 },
      capy: { img: portrait('capybara'), alt: '卡皮巴拉', life: .95, weight: 11 },
      rooster: { img: portrait('rooster'), alt: '鸡哥', life: .88, weight: 10 },
      banana: { img: portrait('bananaCat'), alt: '香蕉猫', life: .95, weight: 8 },
      decoy: { img: portrait('sticker', true), alt: '旋转哈基米', life: .86, weight: 12 },
    };
    const cfg = {
      easy: { spawnBase: 1.02, spawnMin: .66, lifeBase: 1650, lifeMin: 1100, perfect: .085, good: .17, decoy: .6, scoreMul: .9, bpmBase: 96, bpmMax: 108, ranks: [260, 170, 100, 45] },
      normal: { spawnBase: .86, spawnMin: .52, lifeBase: 1450, lifeMin: 940, perfect: .065, good: .14, decoy: 1, scoreMul: 1, bpmBase: 100, bpmMax: 120, ranks: [420, 280, 160, 70] },
      hard: { spawnBase: .7, spawnMin: .38, lifeBase: 1220, lifeMin: 760, perfect: .05, good: .11, decoy: 1.5, scoreMul: 1.35, bpmBase: 104, bpmMax: 132, ranks: [650, 430, 260, 120] },
    }[difficulty];
    const active = new Map<number, PokeKind>();
    const generations = new Map<number, number>();

    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };
    const cleanup = () => {
      stopped = true;
      cancelAnimationFrame(raf);
      for (const id of timers) clearTimeout(id);
      timers.clear();
      if (special) this.sfx.setMusic('off', this.sfx.music.volume);
    };
    this.pokeCleanup = cleanup;

    const beatInterval = () => special ? 60 / 128
      : 60 / (cfg.bpmBase + (cfg.bpmMax - cfg.bpmBase) * ((40 - left) / 40));
    const comboMul = () => Math.min(8, 1 + Math.floor(combo / 6));
    const beatMul = () => beatLeft > 0 ? 2 : 1;
    const baseScore = (kind: PokeKind) => kind === 'gold' ? 5 : kind === 'capy' ? 3
      : kind === 'manbo' || kind === 'rooster' ? 2 : 1;
    const timingNow = (): 'perfect' | 'good' | 'normal' => {
      const interval = beatInterval();
      const phase = (beatClock % interval) / interval;
      const delta = Math.abs(phase - .5) * interval;
      return delta <= cfg.perfect ? 'perfect' : delta <= cfg.good ? 'good' : 'normal';
    };
    const showJudge = (text: string, cls = '') => {
      judgeEl.textContent = text;
      judgeEl.className = `poke-judge show ${cls}`.trim();
      later(() => { judgeEl.className = 'poke-judge'; }, 620);
    };
    const startFever = () => {
      fever = 0;
      feverLeft = 6;
      feverCount++;
      screenEl?.classList.add('fever');
      showJudge('FEVER!', 'fever');
      this.sfx.win();
      sync();
    };
    const sync = () => {
      scoreEl.textContent = String(score);
      comboEl.textContent = combo ? `x${comboMul()} · ${combo} 连` : 'x1';
      buffEl.textContent = beatLeft > 0
        ? `节拍狂热 ×2 · ${beatLeft.toFixed(1)} 秒`
        : '组合联动：曼波 ×2 节拍 · 卡皮巴拉 +连击 · 鸡哥连锁';
      buffEl.classList.toggle('on', beatLeft > 0);
      bpmEl.textContent = `节拍 ${Math.round(60 / beatInterval())} BPM`;
      feverLabel.textContent = feverLeft > 0 ? `狂热 ${feverLeft.toFixed(1)}s` : `狂热 ${Math.round(fever)}%`;
      feverFill.style.width = `${feverLeft > 0 ? 100 : fever}%`;
      feverLabel.classList.toggle('on', feverLeft > 0);
      if (musicBtn) {
        const playing = special && this.sfx.getMusicTime() !== null;
        musicBtn.textContent = playing ? '♫ 音乐同步中' : '♫ 开启《朋友的酒 DJ》';
        musicBtn.classList.toggle('on', playing);
      }
    };
    const floatAt = (hole: HTMLButtonElement, text: string, cls = '') => {
      const float = document.createElement('i');
      float.className = `poke-float ${cls}`.trim();
      float.textContent = text;
      hole.appendChild(float);
      later(() => float.remove(), 680);
    };

    const collect = (index: number, chained = false) => {
      const kind = active.get(index);
      const hole = holes[index];
      const target = hole?.querySelector<HTMLElement>('.poke-target');
      if (!kind || !hole || !target) return;
      active.delete(index);
      target.classList.remove('up');
      if (kind === 'decoy') {
        combo = 0;
        fever = Math.max(0, fever - 20);
        target.classList.add('miss');
        hole.classList.add('shake');
        later(() => hole.classList.remove('shake'), 320);
        floatAt(hole, 'MISS 断连', 'bad');
        showJudge('MISS', 'bad');
        this.sfx.error();
      } else {
        const timing = chained ? 'normal' : timingNow();
        const rhythmBonus = timing === 'perfect' ? 1.5 : timing === 'good' ? 1.15 : 1;
        const gain = Math.round(baseScore(kind) * comboMul() * beatMul() * rhythmBonus * (feverLeft > 0 ? 2 : 1) * cfg.scoreMul);
        score += gain;
        const beforeMul = comboMul();
        combo += kind === 'capy' && !chained ? 4 : timing === 'perfect' ? 2 : 1;
        maxCombo = Math.max(maxCombo, combo);
        if (!chained) {
          if (timing === 'perfect') {
            perfects++;
            fever = Math.min(100, fever + 12);
            showJudge('PERFECT', 'perfect');
          } else if (timing === 'good') {
            fever = Math.min(100, fever + 7);
            showJudge('GOOD', 'good');
          } else {
            fever = Math.min(100, fever + 2);
          }
        }
        if (!chained && comboMul() > beforeMul) {
          const pop = document.createElement('b');
          pop.className = 'poke-combo-pop';
          pop.textContent = `x${comboMul()}`;
          stage.appendChild(pop);
          later(() => pop.remove(), 760);
        }
        const nextStage = combo >= 48 ? 4 : combo >= 32 ? 3 : combo >= 18 ? 2 : combo >= 8 ? 1 : 0;
        if (!chained && nextStage > comboStage) {
          comboStage = nextStage;
          const stageNames = ['', '热身', '上头', '夜班之神', '奶蛙克星'];
          showJudge(`连击 · ${stageNames[nextStage]}`, nextStage >= 3 ? 'gold' : 'good');
          if (nextStage === 1) left = Math.min(40, left + 2);
          else if (nextStage === 2) fever = Math.min(100, fever + 25);
          else if (nextStage === 3) left = Math.min(40, left + 5);
          else if (nextStage === 4) {
            fever = 100;
            startFever();
          }
        }
        target.classList.add(kind === 'gold' ? 'goldHit' : 'hit');
        const label = `${timing === 'perfect' ? 'PERFECT ' : timing === 'good' ? 'GOOD ' : ''}+${gain}`;
        floatAt(hole, label, timing === 'perfect' ? 'gold' : timing === 'good' ? 'beat' : '');
        if (timing === 'perfect') this.sfx.elegantSweep();
        else if (timing === 'good') this.sfx.coin();
        else this.sfx.hit();
        if (kind === 'manbo' && !chained) {
          beatLeft = Math.max(beatLeft, 6);
          this.sfx.toneBeat();
        } else if (kind === 'capy' && !chained) {
          this.sfx.water(.7);
        } else if (kind === 'rooster' && !chained) {
          this.sfx.elegantSweep();
          const chainTargets = [...active.entries()].filter(([, targetKind]) => targetKind !== 'decoy')
            .map(([targetIndex]) => targetIndex).slice(0, 3);
          chainTargets.forEach((other, i) => {
            later(() => collect(other, true), 80 * (i + 1));
          });
        } else if (kind === 'banana' && !chained) {
          left = Math.min(40, left + 4);
          this.sfx.toneHeal();
        }
        if (fever >= 100 && feverLeft <= 0) startFever();
      }
      later(() => target.remove(), 220);
      sync();
    };

    const pop = () => {
      const free = holes.map((_, i) => i).filter((i) => !active.has(i));
      if (!free.length) return;
      const index = free[Math.floor(Math.random() * free.length)];
      const elapsed = 40 - left;
      const kinds = Object.keys(specs) as PokeKind[];
      const weights = kinds.map((kind) => specs[kind].weight * (kind === 'decoy' ? cfg.decoy : 1));
      const total = weights.reduce((sum, weight) => sum + weight, 0);
      let roll = Math.random() * total;
      let kind: PokeKind = 'frog';
      for (let i = 0; i < kinds.length; i++) {
        roll -= weights[i];
        if (roll <= 0) {
          kind = kinds[i];
          break;
        }
      }
      const home = holes[index];
      const spec = specs[kind];
      const generation = (generations.get(index) ?? 0) + 1;
      generations.set(index, generation);
      active.set(index, kind);
      const target = document.createElement('span');
      target.className = `poke-target ${kind}`;
      target.innerHTML = `<img src="${spec.img}" alt="${spec.alt}" draggable="false" />`;
      home.appendChild(target);
      requestAnimationFrame(() => target.classList.add('up'));
      const life = Math.max(cfg.lifeMin, cfg.lifeBase - elapsed * (cfg.lifeBase - cfg.lifeMin) / 40) * spec.life;
      later(() => {
        if (active.get(index) !== kind || generations.get(index) !== generation) return;
        target.classList.remove('up');
        later(() => {
          if (generations.get(index) !== generation) return;
          active.delete(index);
          target.remove();
        }, 190);
      }, life);
    };

    holes.forEach((hole, index) => {
      hole.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        if (stopped) return;
        collect(index);
      });
    });
    stage.addEventListener('pointerdown', (ev) => {
      if (stopped) return;
      if ((ev.target as Element | null)?.closest('.poke-hole')) return;
      let bestIndex = -1;
      let bestDistance = 24;
      holes.forEach((hole, index) => {
        const rect = hole.getBoundingClientRect();
        const dx = Math.max(rect.left - ev.clientX, 0, ev.clientX - rect.right);
        const dy = Math.max(rect.top - ev.clientY, 0, ev.clientY - rect.bottom);
        const distance = Math.hypot(dx, dy);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = index;
        }
      });
      if (bestIndex >= 0) collect(bestIndex);
    });

    const finish = () => {
      cleanup();
      screenEl?.classList.remove('fever');
      const previous = this.save.pokeBest ?? 0;
      const record = score > previous;
      if (record) {
        this.save.pokeBest = score;
        this.persist(this.save);
      }
      bestEl.textContent = String(Math.max(previous, score));
      holes.forEach((hole) => { hole.innerHTML = ''; });
      active.clear();
      const rank = score >= cfg.ranks[0] ? '奶蛙克星 · 手速封神' : score >= cfg.ranks[1] ? '夜班摸鱼冠军'
        : score >= cfg.ranks[2] ? '手感不错' : score >= cfg.ranks[3] ? '刚热身完' : '奶蛙在旁边笑你';
      const scoreFeat = difficulty === 'easy' ? 'pokeEasyScore' : difficulty === 'hard' ? 'pokeHardScore' : 'pokeNormalScore';
      this.menuEggMax(scoreFeat, score);
      this.menuEggMax('pokePerfectRun', perfects);
      this.menuEgg('pokeFevers', feverCount);
      if (special) this.menuEgg('pokeMusicRuns', 1);
      over.classList.remove('hidden');
      over.innerHTML = `
        <div class="poke-result">
          <p>${record ? '新纪录！' : '时间到'} · ${diffLabel}${special ? ' · 音乐节拍' : ''}</p>
          <b>${score}<small>分</small></b>
          <span>${rank} · 最高连击 ${maxCombo} · PERFECT ${perfects}</span>
          <div class="poke-result-actions">
            <button class="btn btn-primary" id="pokeRetry">再来一局</button>
            <button class="btn btn-ghost" id="pokeChange">换难度</button>
            <button class="btn btn-ghost" id="pokeHome">回主菜单</button>
          </div>
        </div>`;
      $('pokeRetry').addEventListener('click', () => {
        this.sfx.click();
        this.showPoke(difficulty, special);
      });
      $('pokeChange').addEventListener('click', () => {
        this.sfx.click();
        this.showPokeSetup();
      });
      $('pokeHome').addEventListener('click', () => {
        this.sfx.click();
        this.showMenu();
      });
      this.sfx.win();
    };

    const frame = (now: number) => {
      if (stopped) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (special && !musicRetried) {
        musicRetried = true;
        void this.sfx.enableTrack('dj');
      }
      left = Math.max(0, left - dt);
      beatLeft = Math.max(0, beatLeft - dt);
      const interval = beatInterval();
      const musicTime = special ? this.sfx.getMusicTime() : null;
      if (musicTime !== null) {
        beatClock = musicTime;
        nextBeat = Math.max(nextBeat, beatClock + interval);
        const musicBeat = Math.floor(musicTime / interval);
        if (musicBeat !== lastMusicBeat) {
          lastMusicBeat = musicBeat;
          const wave = document.createElement('i');
          wave.className = 'poke-beat-wave';
          stage.appendChild(wave);
          later(() => wave.remove(), 680);
        }
      } else {
        beatClock += dt;
        if (beatClock >= nextBeat) {
          nextBeat += interval;
          const wave = document.createElement('i');
          wave.className = 'poke-beat-wave';
          stage.appendChild(wave);
          later(() => wave.remove(), 680);
        }
      }
      const phase = (beatClock % interval) / interval;
      beatDot.style.left = `${(phase * 100).toFixed(1)}%`;
      if (feverLeft > 0) {
        feverLeft = Math.max(0, feverLeft - dt);
        if (feverLeft === 0) screenEl?.classList.remove('fever');
      }
      const elapsed = 40 - left;
      const minutes = Math.floor(left / 60);
      const seconds = Math.floor(left % 60);
      timerEl.textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;
      timerEl.classList.toggle('urgent', left <= 8);
      spawnIn -= dt;
      if (spawnIn <= 0 && left > 0) {
        pop();
        if (elapsed > 10 && Math.random() < Math.min(.55, .08 + (elapsed - 10) * .012)) pop();
        spawnIn = Math.max(cfg.spawnMin, cfg.spawnBase - elapsed * (cfg.spawnBase - cfg.spawnMin) / 40);
      }
      if (Math.floor(left * 5) !== Math.floor((left + dt) * 5)) sync();
      if (left <= 0) {
        finish();
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    $('pokeBack').addEventListener('click', () => {
      this.sfx.click();
      this.showMenu();
    });
    musicBtn?.addEventListener('click', async () => {
      this.sfx.init();
      const enabled = await this.sfx.enableTrack('dj');
      this.toast(enabled ? '音乐已同步，跟着节拍戳。' : '浏览器暂时拦截了音乐，请再点一次。', enabled ? 'good' : 'warn');
      sync();
    });
    this.sfx.wave();
    sync();
  }

  private showAchievements() {
    this.modalOpen = true;
    const progress = this.save.achievements ?? createAchievementProgress();
    const unlocked = new Set(progress.unlocked);
    const cards = ACHIEVEMENTS.map((achievement) => {
      const complete = unlocked.has(achievement.id);
      const current = achievementValue(progress, achievement);
      const ratio = Math.min(1, current / achievement.target);
      return `
        <article class="achievement-card ${complete ? 'unlocked' : ''}">
          <div class="achievement-icon" aria-hidden="true">${complete ? achievement.icon : '🔒'}</div>
          <div class="achievement-copy">
            <b>${achievement.name}</b>
            <span>${achievement.description}</span>
            <div class="achievement-track"><i style="width:${Math.round(ratio * 100)}%"></i></div>
            <small>${complete ? '已解锁' : `${Math.min(current, achievement.target)} / ${achievement.target}`}</small>
          </div>
        </article>`;
    }).join('');
    this.overlay.className = 'overlay menu-bg';
    this.overlay.innerHTML = `
      <div class="screen">
        <div class="screen-head">
          <div><h2>档案馆成就</h2><p id="achievementProfile"></p></div>
          <button class="btn btn-ghost" id="achievementBack">返回主菜单</button>
        </div>
        <div class="achievement-grid">${cards}</div>
      </div>`;
    $('achievementProfile').textContent = `${unlocked.size} / ${ACHIEVEMENTS.length} 枚徽章 · ${this.identityLabel()}`;
    $('achievementBack').addEventListener('click', () => {
      this.sfx.click();
      this.modalOpen = false;
      this.showMenu();
    });
  }

  /* ------------------------- 结算 ------------------------- */

  private onResult(data: ResultData) {
    if (this.resultShown) return;
    this.resultShown = true;
    if (data.endlessWaves !== undefined) {
      this.showEndlessResult(data, data.endlessWaves);
      return;
    }
    const lv = LEVELS.find((level) => level.id === data.level);
    const nextLevel = campaignLevel(campaignPosition(data.level) + 1);
    const challenge = lv?.challenge;
    const progress = challenge ? data.challengeStats[challenge.stat] : 0;
    const meowl = MEOWL_CHALLENGE;
    const challengeComplete = data.win && (challenge ? progress >= challenge.target
      : data.level === meowl.level && data.meowlKnockdowns >= meowl.knockdowns && data.meowlRecoveredHeat >= meowl.recoveredHeat);
    const newAchievements = recordAchievements(this.save, data, challengeComplete);
    this.achievementQueue.push(...newAchievements);
    if (data.win) {
      const prev = this.save.best[data.level] ?? 0;
      if (data.stars > prev) this.save.best[data.level] = data.stars;
    }
    if (data.win && challengeComplete) (this.save.challenges ??= {})[data.level] = true;
    this.persist(this.save);
    const starsHtml = [1, 2, 3]
      .map((i) => `<span class="${i <= data.stars ? 'on' : ''}">★</span>`)
      .join('');
    const mins = Math.floor(data.time / 60);
    const secs = Math.floor(data.time % 60);
    this.modalOpen = true;
    this.overlay.className = 'overlay';
    this.overlay.innerHTML = `
      <div class="screen modal" style="max-width:600px">
        <h2 class="result-title ${data.win ? '' : 'lose'}">${data.win ? '守住了！奶蛙没被戳' : '档案馆失守了…'}</h2>
        <p class="result-sub">${data.win ? '档案馆的梗图都保住了。' : (data.breach ? `第 ${data.breach.row + 1} 行失守，${this.escapeHtml(data.breach.enemy)}闯进了档案馆。` : '档案馆失守，调整站位再试一次。')}</p>
        <div class="result-stars">${starsHtml}</div>
        ${newAchievements.length ? `
          <div class="achievement-unlock" role="status">
            <span class="achievement-spark" aria-hidden="true">✦</span>
            <div><b>新成就解锁</b><span>${newAchievements.map((achievement) => `${achievement.icon} ${achievement.name}`).join('　')}</span></div>
          </div>` : ''}
        <div class="stats-grid">
          <div class="stat"><b>${mins}:${String(secs).padStart(2, '0')}</b><span>用时</span></div>
          <div class="stat"><b>${data.kills}</b><span>击败</span></div>
          <div class="stat"><b>${Math.round(data.heatEarned)}</b><span>热度收入</span></div>
          <div class="stat"><b>${data.breach ? `第 ${data.breach.row + 1} 行` : '守住'}</b><span>档案馆入口</span></div>
        </div>
        ${data.level === meowl.level ? `
          <ul class="brief-list">
            <li><b>可选挑战 · ${challengeComplete ? '已完成' : '未完成'}</b><br>
              击落 ${data.meowlKnockdowns} / ${meowl.knockdowns} 只 Meowl，夺回 ${data.meowlRecoveredHeat} / ${meowl.recoveredHeat} 热度
            </li>
          </ul>` : ''}
        ${challenge ? `
          <ul class="brief-list">
            <li><b>${challenge.name} · ${challengeComplete ? '已完成' : '未完成'}</b><br>
              ${progress} / ${challenge.target} ${challenge.unit}
            </li>
          </ul>` : ''}
        <div class="result-actions">
          <button class="btn" id="rRetry">重玩本关</button>
          ${
            data.win && nextLevel
              ? `<button class="btn btn-primary" id="rNext">下一关</button>`
              : ''
          }
          <button class="btn btn-ghost" id="rLevels">关卡选择</button>
          <button class="btn btn-ghost" id="rMenu">主菜单</button>
        </div>
      </div>`;
    $('rRetry').addEventListener('click', () => {
      this.sfx.click();
      this.resultShown = false;
      this.modalOpen = false;
      this.startLevel(data.level);
    });
    $('rNext')?.addEventListener('click', () => {
      this.sfx.click();
      this.resultShown = false;
      this.modalOpen = false;
      if (nextLevel) this.openBriefing(nextLevel.id);
    });
    $('rLevels2')?.addEventListener('click', () => {
      this.sfx.click();
      this.resultShown = false;
      this.modalOpen = false;
      this.game.setState('levelselect');
    });
    $('rLevels').addEventListener('click', () => {
      this.sfx.click();
      this.resultShown = false;
      this.modalOpen = false;
      this.game.setState('levelselect');
    });
    $('rMenu').addEventListener('click', () => {
      this.sfx.click();
      this.resultShown = false;
      this.modalOpen = false;
      this.game.quitToMenu();
    });
  }

  private rememberEndless(waves: number) {
    if (waves <= (this.save.endlessBest ?? 0)) return;
    this.save.endlessBest = waves;
    this.persist(this.save);
  }

  private showEndlessResult(data: ResultData, waves: number) {
    this.storeEndless(null);
    this.rememberEndless(waves);
    this.achievementQueue.push(...recordAchievements(this.save, { ...data, win: false }, false));
    this.persist(this.save);
    const record = waves > this.endlessPreviousBest;
    this.modalOpen = true;
    this.overlay.className = 'overlay endless-overlay';
    this.overlay.innerHTML = `
      <div class="screen modal endless-result">
        <p class="endless-kicker">档案馆通宵班</p>
        <h2>${record ? '个人纪录刷新' : '本次守卫结束'}</h2>
        ${data.breach ? `<p class="result-sub">第 ${data.breach.row + 1} 行失守，${this.escapeHtml(data.breach.enemy)}闯进了档案馆。</p>` : ''}
        <div class="endless-score"><strong>${waves}</strong><span>波已守住</span></div>
        <div class="endless-details"><span>最高纪录 <b>${this.save.endlessBest ?? 0} 波</b></span><span>击败 <b>${data.kills}</b></span></div>
        <div class="result-actions">
          <button class="btn btn-primary" id="endlessRetry">原阵容再战</button>
          <button class="btn btn-ghost" id="endlessDeck">调整卡组</button>
          <button class="btn btn-ghost" id="endlessMenu">主菜单</button>
        </div>
      </div>`;
    $('endlessRetry').addEventListener('click', () => this.startLevel(ENDLESS_LEVEL.id, this.game.level?.cards));
    $('endlessDeck').addEventListener('click', () => this.openBriefing(ENDLESS_LEVEL.id));
    $('endlessMenu').addEventListener('click', () => this.game.quitToMenu());
  }
}
