import type { ItemId } from './types';
/** 原声短片段与 WebAudio 合成的战斗音效。 */
export type HitTimbre = 'soft' | 'metal' | 'body' | 'ball' | 'water' | 'beat' | 'holy' | 'rift' | 'enemy';

const voiceVariants: Record<string, { id: string; rate: number }> = {
  divineFrog: { id: 'milkfrog', rate: 1.25 }, demonFrog: { id: 'milkfrog', rate: .76 },
  bossFrog: { id: 'milkfrog', rate: .77 }, rewindFrog: { id: 'milkfrog', rate: .92 },
  rockShield: { id: 'shieldDog', rate: .88 }, windShield: { id: 'shieldDog', rate: 1.12 },
  mirrorDog: { id: 'shieldDog', rate: .84 }, bossCat: { id: 'hissCat', rate: 1.05 },
  manboBug: { id: 'manbo', rate: .88 }, bananaBug: { id: 'bananaCat', rate: .87 },
};

const deployNotes: Record<string, [number, number, OscillatorType]> = {
  shieldDog: [185, 1120, 'triangle'],
  dragon: [523, 784, 'sine'],
  bananaCat: [470, 620, 'sine'],
  bibiRab: [660, 1047, 'square'],
  manbo: [261, 523, 'triangle'],
  capybara: [280, 450, 'sine'],
  tailorCat: [390, 1397, 'triangle'],
  rooster: [138, 94, 'triangle'],
};

type MusicScene = 'menu' | 'battle' | 'final';
export type MusicChoice = 'dj' | 'revenge' | 'original' | 'off';
const MUSIC_SETTINGS_KEY = 'milkfrog_music';
const musicDefaults: { choice: MusicChoice; volume: number } = { choice: 'original', volume: .28 };

function loadMusicSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(MUSIC_SETTINGS_KEY) ?? 'null');
    const choice = saved?.choice;
    const volume = saved?.volume;
    return {
      choice: (choice === 'off' || choice === 'dj' || choice === 'revenge' ? choice : musicDefaults.choice) as MusicChoice,
      volume: typeof volume === 'number' && Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : musicDefaults.volume,
    };
  } catch {
    return { ...musicDefaults };
  }
}
const melody = [
  [67, 0, 70, 72, 0, 74, 72, 0], [69, 0, 65, 0, 62, 65, 0, 67],
  [65, 0, 68, 70, 0, 72, 70, 0], [67, 0, 71, 0, 74, 71, 67, 0],
  [72, 0, 75, 79, 0, 75, 74, 0], [76, 0, 72, 69, 0, 72, 65, 0],
  [70, 0, 67, 65, 0, 68, 65, 0], [71, 0, 74, 0, 67, 65, 62, 0],
];
const bassNotes = [48, 45, 46, 43];
const pitch = (note: number) => 440 * 2 ** ((note - 69) / 12);
function voiceUrls() {
  try {
    return import.meta.glob<string>('../assets/voices/*.mp3', {
      eager: true, query: '?url', import: 'default',
    });
  } catch {
    return {};
  }
}
const voiceFiles = voiceUrls();
export const hasCharacterVoice = (id: string) => Object.hasOwn(voiceFiles, `../assets/voices/${voiceVariants[id]?.id ?? id}.mp3`);

export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private laughVoice: AudioBuffer | null = null;
  private voices = new Map<string, AudioBuffer>();
  private activeVoice: AudioBufferSourceNode | null = null;
  private lastVoice = new Map<string, number>();
  private musicScene: MusicScene | null = null;
  private musicAt = 0;
  private musicStep = 0;
  private musicGain: GainNode | null = null;
  private dj: HTMLAudioElement | null = null;
  private revenge: HTMLAudioElement | null = null;
  private trackBlocked = false;
  music = loadMusicSettings();
  volume = 0.6;
  muted = false;

  init() {
    this.trackBlocked = false;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.music.choice === 'off' ? 0 : this.music.volume;
    this.musicGain.connect(this.ctx.destination);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.updateMusic(null);
    });
    const ctx = this.ctx;
    for (const [path, url] of Object.entries(voiceFiles)) {
      const id = path.slice(path.lastIndexOf('/') + 1, -4);
      void fetch(url).then((response) => {
        if (!response.ok) throw new Error('音频加载失败');
        return response.arrayBuffer();
      }).then((bytes) => ctx.decodeAudioData(bytes)).then((buffer) => {
        this.voices.set(id, buffer);
      }).catch(() => {});
    }
  }

  setVolume(v: number) {
    this.volume = v;
    if (this.master) this.master.gain.value = this.muted ? 0 : v;
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (m) this.activeVoice?.stop();
    if (this.master) this.master.gain.value = m ? 0 : this.volume;
  }

  setMusic(choice: MusicChoice, volume: number) {
    const changed = this.music.choice !== choice;
    this.music = { choice, volume };
    this.trackBlocked = false;
    if (this.musicGain) this.musicGain.gain.value = choice === 'off' ? 0 : volume;
    if (choice !== 'dj') this.dj?.pause();
    if (choice !== 'revenge') this.revenge?.pause();
    this.musicAt = 0;
    if (changed && (choice === 'dj' || choice === 'revenge') && this.ctx?.state === 'running') {
      void this.playTrack(choice);
    }
    try {
      localStorage.setItem(MUSIC_SETTINGS_KEY, JSON.stringify(this.music));
    } catch { /* 可继续在本次打开期间使用设置。 */ }
  }

  get musicEnabled() {
    return this.ctx?.state === 'running' && this.music.choice !== 'off' && this.music.volume > 0;
  }

  getMusicTime(): number | null {
    const track = this.music.choice === 'dj' ? this.dj : this.music.choice === 'revenge' ? this.revenge : null;
    return track && !track.paused && this.ctx?.state === 'running' ? track.currentTime : null;
  }

  async enableTrack(choice: 'dj' | 'revenge') {
    this.init();
    if (!this.ctx) return false;
    try {
      const resume = this.ctx.state === 'running' ? Promise.resolve() : this.ctx.resume();
      const track = this.getTrack(choice);
      if (!track) return false;
      this.trackBlocked = true;
      await Promise.all([resume, track.play()]);
      this.trackBlocked = false;
      this.setMusic(choice, this.music.volume || musicDefaults.volume);
      return !track.paused;
    } catch {
      this.getTrack(choice)?.pause();
      this.trackBlocked = false;
      return false;
    }
  }

  enableDj() {
    return this.enableTrack('dj');
  }

  private async playTrack(choice: 'dj' | 'revenge') {
    const track = this.getTrack(choice);
    if (!track) return false;
    if (!track.paused) return true;
    this.trackBlocked = true;
    try {
      await track.play();
      this.trackBlocked = false;
      return true;
    } catch {
      this.trackBlocked = false;
      return false;
    }
  }

  private pauseTracks() {
    this.dj?.pause();
    this.revenge?.pause();
  }

  private getTrack(choice: 'dj' | 'revenge') {
    if (!this.ctx || !this.musicGain) return null;
    if (choice === 'dj') {
      if (!this.dj) {
        this.dj = new Audio(new URL('../assets/friends-dj.mp3', import.meta.url).href);
        this.dj.loop = true;
        this.ctx.createMediaElementSource(this.dj).connect(this.musicGain);
      }
      return this.dj;
    }
    if (!this.revenge) {
      this.revenge = new Audio(new URL('../assets/revenge.mp3', import.meta.url).href);
      this.revenge.loop = true;
      this.ctx.createMediaElementSource(this.revenge).connect(this.musicGain);
    }
    return this.revenge;
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType = 'sine',
    gain = 0.18,
    slideTo?: number,
    delay = 0,
    output = this.master,
  ) {
    if (!this.ctx || !output || (output === this.master && this.muted)) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(output);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private noise(dur = 0.12, gain = 0.12, delay = 0, output = this.master) {
    if (!this.ctx || !output || (output === this.master && this.muted)) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    src.connect(filter).connect(g).connect(output);
    src.start(t);
  }

  click() {
    this.tone(680, 0.07, 'square', 0.1);
  }
  deploy(id: string) {
    if (this.playCharacter(id, .075, true)) return;
    this.tone(175, .1, 'triangle', .095, 104, .07);
    if (id === 'milkfrog') {
      this.placementLaugh();
      return;
    }
    const [low, high, wave] = deployNotes[id] ?? [425, 820, 'sine'];
    this.tone(low, .09, wave, id === 'bibiRab' ? .034 : .067, id === 'rooster' ? high : undefined, .08);
    if (id === 'rooster') this.noise(.058, .055, .092);
    else this.tone(high, .13, 'sine', .05, id === 'capybara' ? 750 : undefined, .15);
    if (id === 'shieldDog' || id === 'tailorCat') this.noise(.05, .035, .09);
  }

  appear(id: string) {
    this.playCharacter(id, 0, ['stinkyPenguin', 'niulai', 'bossFrog', 'bossCat', 'divineFrog', 'demonFrog', 'rockShield', 'windShield'].includes(id));
  }

  playCharacter(id: string, delay = 0, priority = true) {
    const variant = voiceVariants[id];
    return this.characterVoice(variant?.id ?? id, delay, priority, variant?.rate ?? 1);
  }

  characterVoice(id: string, delay = 0, priority = false, rate = 1, duration?: number) {
    const buffer = this.voices.get(id);
    if (!buffer || !this.ctx || !this.master || this.muted || this.ctx.state !== 'running') return false;
    const now = this.ctx.currentTime;
    if (now - (this.lastVoice.get(id) ?? -Infinity) < (priority ? .3 : 2.8)) return true;
    if (this.activeVoice && !priority) return true;
    if (priority) this.activeVoice?.stop(now + .025);
    this.lastVoice.set(id, now);
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    const start = now + delay;
    const length = Math.min(buffer.duration, duration ?? buffer.duration) / rate;
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.setValueAtTime(.001, start);
    gain.gain.linearRampToValueAtTime(priority ? .82 : .52, start + .026);
    gain.gain.setValueAtTime(priority ? .82 : .52, start + length - .09);
    gain.gain.linearRampToValueAtTime(.001, start + length);
    source.connect(gain).connect(this.master);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (this.activeVoice === source) this.activeVoice = null;
    };
    this.activeVoice = source;
    source.start(start, 0, length * rate);
    return true;
  }

  private placementLaugh() {
    if (!this.ctx || !this.master || this.muted) return;
    if (!this.laughVoice) {
      const rate = this.ctx.sampleRate;
      const voice = this.ctx.createBuffer(1, Math.ceil(rate * .64), rate);
      const samples = voice.getChannelData(0);
      // 用三段带气声的开口音合成卡通笑声。
      for (let n = 0; n < 3; n++) {
        let phase = 0;
        const duration = .195 - n * .007;
        for (let i = 0; i < duration * rate; i++) {
          const t = i / rate;
          const envelope = Math.min(1, t / .033) * (1 - t / duration) ** .7;
          const f0 = 292 - 37 * n + 52 * Math.sin(Math.PI * t / duration) - 57 * t;
          phase += 2 * Math.PI * f0 / rate;
          let vowel = 0;
          for (let h = 1; h <= 10; h++) {
            const freq = h * f0;
            const formant = Math.exp(-((freq - 760) ** 2) / 115000)
              + .47 * Math.exp(-((freq - 1310) ** 2) / 220000)
              + .19 * Math.exp(-((freq - 2670) ** 2) / 340000);
            vowel += Math.sin(phase * h) * formant / Math.sqrt(h);
          }
          const breath = (Math.random() * 2 - 1) * Math.exp(-t * 39) * .26;
          const attack = Math.min(1, Math.max(0, (t - .012) / .031));
          samples[i + Math.round(n * .204 * rate)] = envelope * (breath + vowel * attack * .44) * (1 - n * .12);
        }
      }
      this.laughVoice = voice;
    }
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    gain.gain.value = .25;
    source.buffer = this.laughVoice;
    source.playbackRate.value = .95 + Math.random() * .11;
    source.connect(gain).connect(this.master);
    source.start(this.ctx.currentTime + .08);
  }

  updateMusic(scene: MusicScene | null) {
    if (this.trackBlocked && this.music.choice !== 'off' && scene && !document.hidden) return;
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running' || !scene || this.music.choice === 'off' || this.music.volume === 0) {
      this.pauseTracks();
      this.musicAt = 0;
      return;
    }
    if (this.music.choice === 'dj' || this.music.choice === 'revenge') {
      if (this.trackBlocked) return;
      const track = this.getTrack(this.music.choice);
      if (track?.paused) void this.playTrack(this.music.choice);
      return;
    }
    const now = this.ctx.currentTime;
    if (scene !== this.musicScene) {
      this.musicScene = scene;
      this.musicStep = 0;
      this.musicAt = 0;
    }
    if (this.musicAt > now + .085) return;
    const delay = Math.max(.015, this.musicAt - now);
    const bar = Math.floor(this.musicStep / 8);
    const step = this.musicStep % 8;
    const beatLength = scene === 'final' ? .218 : scene === 'battle' ? .268 : .34;
    const note = melody[bar][step];
    const root = bassNotes[bar % bassNotes.length];
    if (note) {
      this.tone(pitch(note - (scene === 'menu' ? 12 : 0)), .24, 'sine', .14, undefined, delay, this.musicGain);
      this.tone(pitch(note + 12), .09, 'triangle', .035, undefined, delay, this.musicGain);
    }
    if (step % 2 === 0) this.tone(pitch(root + (step === 4 ? 7 : step === 6 ? 12 : 0)), .25, 'triangle', .108, undefined, delay, this.musicGain);
    if (step === 2 || step === 6) {
      for (const offset of [12, root === 43 ? 16 : 15, 19]) {
        this.tone(pitch(root + offset), .17, 'sine', .043, undefined, delay, this.musicGain);
      }
      if (scene === 'final') this.noise(.05, .024, delay, this.musicGain);
    }
    this.musicStep = (this.musicStep + 1) % (melody.length * 8);
    this.musicAt = now + delay + beatLength * (step % 2 === 0 ? 1.16 : .84);
  }

  elegantSweep() {
    this.noise(.16, .075);
    this.tone(392, .12, 'triangle', .077, 294);
    this.tone(1175, .2, 'sine', .07, 1550, .11);
  }
  error() {
    this.tone(180, 0.16, 'sawtooth', 0.09, 120);
  }
  hit() {
    this.noise(0.07, 0.06);
  }

  water(power: number) {
    this.tone(440 + power * 90, 0.17, 'sine', 0.09, 780);
    if (power > 0) this.noise(0.12 + power * 0.055, 0.045 + power * 0.025);
  }
  achievement() {
    [660, 880, 1175, 1568].forEach((note, i) => this.tone(note, 0.22, 'triangle', 0.095, undefined, i * 0.065));
  }
  toneHeal() {
    this.tone(700, 0.18, 'sine', 0.09, 980);
  }
  toneBeat() {
    this.tone(880, 0.08, 'triangle', 0.08);
    this.tone(1174, 0.1, 'triangle', 0.07, undefined, 0.09);
  }
  coin() {
    this.tone(880, 0.08, 'square', 0.08);
    this.tone(1320, 0.1, 'square', 0.07, undefined, 0.06);
  }
  wave() {
    this.tone(440, 0.14, 'triangle', 0.12);
    this.tone(660, 0.16, 'triangle', 0.12, undefined, 0.12);
    this.tone(880, 0.22, 'triangle', 0.12, undefined, 0.24);
  }
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.12, undefined, i * 0.13));
  }
  lose() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.32, 'sine', 0.12, undefined, i * 0.16));
  }

  itemJingle(kind: ItemId) {
    const buffer = this.voices.get(kind);
    if (!buffer || !this.ctx || !this.master || this.muted || this.ctx.state !== 'running') return;
    const source = this.ctx.createBufferSource();
    const mix = this.ctx.createGain();
    source.buffer = buffer;
    mix.gain.value = .44;
    source.connect(mix).connect(this.master);
    source.onended = () => {
      source.disconnect();
      mix.disconnect();
    };
    source.start();
  }



}
