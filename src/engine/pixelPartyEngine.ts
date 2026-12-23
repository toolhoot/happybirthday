import {
  type AnimalKind,
  ANIMALS,
  type BirthdayConfig,
  type HatStyle,
  type LuckyFortune,
  PALETTES,
  type PaletteId,
  type PaletteTheme,
  type PartyMode,
} from '../types/birthday';
import { partyAudio } from '../utils/audio';
import {
  CAKE_SPRITE,
  CLOVER_SPRITE,
  CROWN_SPRITE,
  CUPCAKE_SPRITE,
  drawSprite,
  FLOWER_HAT_SPRITE,
  getAnimalSprite,
  getGiftSprite,
  HEART_SPRITE,
  NOTE_SPRITE,
  STAR_SPRITE,
  STRAWBERRY_HAT_SPRITE,
} from './pixelSprites';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  w: number;
  h: number;
  life: number;
  maxLife: number;
  swayPhase: number;
  bounced: boolean;
}

interface FloatingIconParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'heart' | 'star' | 'cupcake' | 'smoke' | 'spark' | 'note' | 'clover';
  color?: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  isBubble?: boolean;
}

interface DanmakuBanner {
  id: number;
  x: number;
  yRatio: number; // sky band 0.31..0.46
  speed: number;
  text: string;
  bg: string;
  isHighlighted?: boolean;
}

interface Cloud {
  x: number;
  y: number;
  w: number;
  speed: number;
}

interface Flower {
  x: number;
  y: number;
  color: string;
  phase: number;
}

interface Balloon {
  id: number;
  x: number;
  y: number;
  vy: number;
  swayPhase: number;
  color: string;
  isGolden: boolean;
  radius: number;
  wobble: number;
}

interface GiftBox {
  id: number;
  x: number;
  y: number;
  vy: number;
  groundY: number;
  variant: 0 | 1 | 2;
  bounces: number;
  bobPhase: number;
}

interface PartyAnimal {
  kind: AnimalKind;
  slotIndex: number; // 0..4
  baseXRatio: number;
  baseYOffset: number;
  hopY: number;
  hopVy: number;
  blinkTimer: number;
  blinking: boolean;
  waveTimer: number;
  cheerTimer: number;
  flipX: boolean;
  wishIndex: number;
}

export interface PartyStats {
  score: number;
  balloonsPopped: number;
  giftsOpened: number;
  combo: number;
  timeLeft: number;
  gameActive: boolean;
  gameOver: boolean;
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class PixelPartyEngine {
  private displayCanvas: HTMLCanvasElement;
  private displayCtx: CanvasRenderingContext2D;
  private bufferCanvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private vw = 360;
  private vh = 225;
  private pixelScale = 4;
  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private shakeTimer = 0;
  private rainbowTimer = 0;
  private beatCursor = 0;

  private mode: PartyMode = 'party';
  private palette: PaletteTheme = PALETTES.meadow;
  private heroAnimal: AnimalKind = 'shiba';
  private hat: HatStyle = 'crown';
  private showDanmaku = true;
  private danmakuPool: string[] = [];
  private danmakuItems: DanmakuBanner[] = [];
  private danmakuTimer = 0.8;
  private danmakuCursor = 0;
  private candlesLit = true;

  private confetti: ConfettiParticle[] = [];
  private icons: FloatingIconParticle[] = [];
  private texts: FloatingText[] = [];
  private clouds: Cloud[] = [];
  private flowers: Flower[] = [];
  private balloons: Balloon[] = [];
  private gifts: GiftBox[] = [];
  private animals: PartyAnimal[] = [];

  private nextId = 1;
  private balloonSpawnTimer = 0.6;
  private giftSpawnTimer = 4.2;
  private comboResetTimer = 0;

  private stats: PartyStats = {
    score: 0,
    balloonsPopped: 0,
    giftsOpened: 0,
    combo: 0,
    timeLeft: 30,
    gameActive: false,
    gameOver: false,
  };

  private lastEmitStatsAt = 0;
  private onStatsChange?: (stats: PartyStats) => void;
  private onCandlesChange?: (lit: boolean) => void;
  private onAnimalClick?: (animalName: string, wish: string) => void;

  // Dynamic layout anchors in virtual pixels
  private horizonY = 128;
  private cakeX = 180;
  private cakeY = 148;
  private cakeScale = 2;

  constructor(
    canvas: HTMLCanvasElement,
    initialConfig: BirthdayConfig,
    callbacks?: {
      onStatsChange?: (stats: PartyStats) => void;
      onCandlesChange?: (lit: boolean) => void;
      onAnimalClick?: (animalName: string, wish: string) => void;
    }
  ) {
    this.displayCanvas = canvas;
    const dctx = canvas.getContext('2d', { alpha: false });
    if (!dctx) throw new Error('2D context unavailable');
    this.displayCtx = dctx;

    this.bufferCanvas = document.createElement('canvas');
    const bctx = this.bufferCanvas.getContext('2d', { alpha: false });
    if (!bctx) throw new Error('Buffer 2D context unavailable');
    this.ctx = bctx;

    this.palette = PALETTES[initialConfig.palette] ?? PALETTES.meadow;
    this.heroAnimal = initialConfig.heroAnimal;
    this.hat = initialConfig.hat ?? 'crown';
    this.showDanmaku = initialConfig.showDanmaku ?? true;
    this.danmakuPool = [...(initialConfig.wishes || [])];
    this.onStatsChange = callbacks?.onStatsChange;
    this.onCandlesChange = callbacks?.onCandlesChange;
    this.onAnimalClick = callbacks?.onAnimalClick;

    this.resize();
    this.initScenery();
    this.initAnimals();
    this.spawnInitialParty();

    this.bindEvents();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    this.displayCanvas.addEventListener('pointerdown', this.handlePointerDown);
    this.displayCanvas.addEventListener('pointermove', this.handlePointerMove);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.handleResize);
    this.displayCanvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.displayCanvas.removeEventListener('pointermove', this.handlePointerMove);
  }

  private handleResize = (): void => {
    this.resize();
    this.initScenery();
  };

  private resize(): void {
    const parent = this.displayCanvas.parentElement;
    const cssW = parent ? parent.clientWidth : window.innerWidth;
    const cssH = parent ? parent.clientHeight : window.innerHeight;

    // Choose chunky crisp pixel size
    this.pixelScale = cssW < 520 ? 3 : cssW > 1100 ? 4 : 3.5;
    this.vw = Math.max(200, Math.round(cssW / this.pixelScale));
    this.vh = Math.max(260, Math.round(cssH / this.pixelScale));

    this.bufferCanvas.width = this.vw;
    this.bufferCanvas.height = this.vh;
    this.ctx.imageSmoothingEnabled = false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.displayCanvas.width = Math.max(1, Math.floor(cssW * dpr));
    this.displayCanvas.height = Math.max(1, Math.floor(cssH * dpr));
    this.displayCanvas.style.width = `${cssW}px`;
    this.displayCanvas.style.height = `${cssH}px`;
    this.displayCtx.imageSmoothingEnabled = false;

    // Recompute focal meadow layout
    this.horizonY = Math.round(this.vh * (this.mode === 'cake' ? 0.5 : 0.57));
    this.cakeX = Math.round(this.vw * 0.5);
    this.cakeY = this.horizonY + Math.round(this.vh * (this.mode === 'cake' ? 0.14 : 0.11));
    this.cakeScale = this.mode === 'cake' ? (this.vw < 260 ? 2 : 3) : this.vw < 260 ? 1 : 2;
  }

  private initScenery(): void {
    this.clouds = [
      { x: this.vw * 0.12, y: Math.round(this.vh * 0.18), w: 40, speed: 5.5 },
      { x: this.vw * 0.45, y: Math.round(this.vh * 0.12), w: 30, speed: 3.8 },
      { x: this.vw * 0.78, y: Math.round(this.vh * 0.22), w: 46, speed: 4.6 },
      { x: this.vw * 0.92, y: Math.round(this.vh * 0.34), w: 26, speed: 3.2 },
    ];

    const flowerColors = ['#FFFFFF', '#FFE066', '#FF9EBB', '#A6ECFA'];
    this.flowers = [];
    const count = Math.max(14, Math.floor(this.vw / 16));
    for (let i = 0; i < count; i += 1) {
      this.flowers.push({
        x: Math.round(rand(8, this.vw - 8)),
        y: Math.round(rand(this.horizonY + 12, this.vh - 18)),
        color: pick(flowerColors),
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private initAnimals(): void {
    const order: AnimalKind[] = ['shiba', 'cat', 'bunny', 'bear', 'duck'];
    const slots = [
      { ratio: 0.19, yOff: 8, flip: false },
      { ratio: 0.34, yOff: -4, flip: false },
      { ratio: 0.5, yOff: -12, flip: false },
      { ratio: 0.66, yOff: -4, flip: true },
      { ratio: 0.81, yOff: 8, flip: true },
    ];

    this.animals = order.map((kind, idx) => ({
      kind,
      slotIndex: idx,
      baseXRatio: slots[idx].ratio,
      baseYOffset: slots[idx].yOff,
      hopY: 0,
      hopVy: 0,
      blinkTimer: rand(1.4, 4.5),
      blinking: false,
      waveTimer: rand(0.5, 2.5),
      cheerTimer: 0,
      flipX: slots[idx].flip,
      wishIndex: 0,
    }));
  }

  private spawnInitialParty(): void {
    this.balloons = [];
    for (let i = 0; i < 4; i += 1) {
      this.spawnBalloon(rand(24, this.vw - 24), rand(this.vh * 0.25, this.vh * 0.65));
    }
    this.spawnGiftBox(Math.round(this.vw * 0.24));
    this.spawnGiftBox(Math.round(this.vw * 0.76));
    this.fireConfettiCannon(0.2, 20);
    this.fireConfettiCannon(0.8, 20);
  }

  private toVirtualCoords(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.displayCanvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * this.vw,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * this.vh,
    };
  }

  private handlePointerMove = (e: PointerEvent): void => {
    if (Math.random() > 0.35) return;
    const { x, y } = this.toVirtualCoords(e.clientX, e.clientY);
    this.icons.push({
      x: x + rand(-2, 2),
      y: y + rand(-2, 2),
      vx: rand(-6, 6),
      vy: rand(-14, -4),
      kind: 'spark',
      color: pick(this.palette.confetti),
      life: 0,
      maxLife: rand(0.35, 0.6),
    });
  };

  private handlePointerDown = (e: PointerEvent): void => {
    const { x, y } = this.toVirtualCoords(e.clientX, e.clientY);

    // 1. Check balloons (generous hit box for fun clicking)
    for (let i = this.balloons.length - 1; i >= 0; i -= 1) {
      const b = this.balloons[i];
      const dx = x - b.x;
      const dy = y - b.y;
      if (dx * dx + dy * dy <= (b.radius + 7) * (b.radius + 7)) {
        this.popBalloon(i);
        return;
      }
    }

    // 2. Check gift boxes
    for (let i = this.gifts.length - 1; i >= 0; i -= 1) {
      const g = this.gifts[i];
      if (x >= g.x - 14 && x <= g.x + 14 && y >= g.y - 18 && y <= g.y + 8) {
        this.openGiftBox(i);
        return;
      }
    }

    // 3. Check birthday cake candles / body
    const cakeHalfW = (CAKE_SPRITE.grid[0].length * this.cakeScale) / 2;
    const cakeH = CAKE_SPRITE.grid.length * this.cakeScale;
    if (
      x >= this.cakeX - cakeHalfW - 6 &&
      x <= this.cakeX + cakeHalfW + 6 &&
      y >= this.cakeY - cakeH - 12 &&
      y <= this.cakeY + 6
    ) {
      if (this.candlesLit) {
        this.blowOutCandles();
      } else {
        this.relightCandles();
      }
      return;
    }

    // 4. Check cute pixel animals
    for (let i = this.animals.length - 1; i >= 0; i -= 1) {
      const a = this.animals[i];
      const ax = this.getAnimalScreenX(a);
      const ay = this.getAnimalScreenY(a);
      const scale = this.getAnimalScale(a);
      const halfW = 8 * scale + 5;
      const height = 18 * scale + 4;
      if (x >= ax - halfW && x <= ax + halfW && y >= ay - height && y <= ay + 6) {
        this.cheerAnimal(a);
        return;
      }
    }

    // 5. Fallback: fun confetti burst anywhere clicked!
    this.spawnConfettiBurst(x, y, 16);
    partyAudio.playPop(1);
    this.icons.push({
      x,
      y: y - 2,
      vx: rand(-10, 10),
      vy: rand(-28, -14),
      kind: Math.random() < 0.5 ? 'heart' : 'star',
      life: 0,
      maxLife: 0.75,
    });
  };

  private getAnimalScale(a: PartyAnimal): number {
    if (this.mode === 'cake') return this.vw < 260 ? 1 : 2;
    if (a.kind === this.heroAnimal) return this.vw < 260 ? 1.5 : 2;
    return this.vw < 260 ? 1 : 2;
  }

  private getAnimalScreenX(a: PartyAnimal): number {
    if (this.mode === 'cake') {
      const spread = this.vw * 0.16;
      const positions = [-1.9, -1.05, 0, 1.05, 1.9];
      if (a.slotIndex === 2) {
        return Math.round(this.cakeX - 28 * (this.cakeScale >= 3 ? 1.25 : 0.9));
      }
      return Math.round(this.cakeX + positions[a.slotIndex] * spread);
    }
    return Math.round(this.vw * a.baseXRatio);
  }

  private getAnimalScreenY(a: PartyAnimal): number {
    if (this.mode === 'cake') {
      const off = [6, -2, -22, -2, 6];
      return this.cakeY + off[a.slotIndex] + Math.round(a.hopY);
    }
    // Keep center slot behind cake slightly
    const extraY = a.slotIndex === 2 ? -18 : 6;
    return this.cakeY + a.baseYOffset + extraY + Math.round(a.hopY);
  }

  private cheerAnimal(a: PartyAnimal): void {
    a.hopVy = -92;
    a.cheerTimer = 1.6;
    a.waveTimer = 1.8;
    partyAudio.playAnimalChirp();

    const meta = ANIMALS.find((m) => m.id === a.kind);
    const wish = meta ? meta.wishes[a.wishIndex % meta.wishes.length] : '生日快乐!';
    a.wishIndex += 1;

    const ax = this.getAnimalScreenX(a);
    const ay = this.getAnimalScreenY(a) - 18 * this.getAnimalScale(a);

    this.icons.push({
      x: ax + rand(-6, 6),
      y: ay - 2,
      vx: rand(-8, 8),
      vy: rand(-26, -16),
      kind: 'heart',
      life: 0,
      maxLife: 0.9,
    });
    this.spawnConfettiBurst(ax, ay + 6, 8);
    this.texts.push({
      x: ax,
      y: ay - 10,
      text: wish,
      color: '#2D233D',
      life: 0,
      maxLife: 2.1,
      isBubble: true,
    });
    this.onAnimalClick?.(meta?.name ?? '小动物', wish);
  }

  private popBalloon(index: number): void {
    const b = this.balloons[index];
    this.balloons.splice(index, 1);

    this.stats.balloonsPopped += 1;
    this.stats.combo += 1;
    this.comboResetTimer = 2.4;

    const pts = (b.isGolden ? 30 : 10) * (this.stats.combo >= 5 ? 2 : 1);
    this.stats.score += pts;
    this.shakeTimer = Math.max(this.shakeTimer, b.isGolden ? 0.14 : 0.06);

    partyAudio.playPop(this.stats.combo);
    this.spawnConfettiBurst(b.x, b.y, b.isGolden ? 24 : 14);

    if (b.isGolden) {
      this.icons.push({
        x: b.x,
        y: b.y,
        vx: rand(-14, 14),
        vy: -34,
        kind: 'star',
        life: 0,
        maxLife: 0.95,
      });
    }

    const label = this.stats.combo >= 3 ? `+${pts} x${this.stats.combo}` : `+${pts}`;
    this.texts.push({
      x: b.x,
      y: b.y - 4,
      text: label,
      color: b.isGolden ? '#D97706' : this.palette.accent,
      life: 0,
      maxLife: 0.9,
    });

    // Make one random animal cheer on combo milestone
    if (this.stats.combo % 3 === 0 && this.animals.length > 0) {
      const anim = pick(this.animals);
      anim.hopVy = -75;
      anim.cheerTimer = 0.8;
    }
    this.emitStats(true);
  }

  private openGiftBox(index: number): void {
    const g = this.gifts[index];
    this.gifts.splice(index, 1);

    this.stats.giftsOpened += 1;
    this.stats.score += 50;
    this.shakeTimer = 0.16;

    partyAudio.playGiftOpen();
    this.spawnConfettiBurst(g.x, g.y - 6, 26);

    const drops: FloatingIconParticle['kind'][] = ['cupcake', 'star', 'heart'];
    for (let i = 0; i < 4; i += 1) {
      this.icons.push({
        x: g.x + rand(-5, 5),
        y: g.y - 8,
        vx: rand(-42, 42),
        vy: rand(-78, -42),
        kind: drops[i % drops.length],
        life: 0,
        maxLife: rand(0.95, 1.35),
      });
    }

    this.texts.push({
      x: g.x,
      y: g.y - 22,
      text: '+50 惊喜礼盒!',
      color: '#D97706',
      life: 0,
      maxLife: 1.25,
    });

    this.animals.forEach((a) => {
      if (Math.random() < 0.7) {
        a.hopVy = -68;
      }
    });
    this.emitStats(true);
  }

  public spawnBalloon(x?: number, y?: number): void {
    if (this.balloons.length >= (this.mode === 'minigame' ? 14 : 9)) return;
    const isGolden = Math.random() < 0.2;
    this.balloons.push({
      id: this.nextId++,
      x: x ?? rand(20, this.vw - 20),
      y: y ?? this.vh + 16,
      vy: this.mode === 'minigame' ? rand(26, 46) : rand(12, 22),
      swayPhase: Math.random() * Math.PI * 2,
      color: isGolden ? '#FFE066' : pick(this.palette.balloonColors),
      isGolden,
      radius: isGolden ? 9 : 8,
      wobble: rand(0.8, 1.6),
    });
  }

  public spawnGiftBox(x?: number): void {
    if (this.gifts.length >= 6) return;
    const gx = x ?? rand(26, this.vw - 26);
    const groundY = Math.round(rand(this.horizonY + 14, this.vh - 28));
    this.gifts.push({
      id: this.nextId++,
      x: gx,
      y: -16,
      vy: 18,
      groundY,
      variant: Math.floor(Math.random() * 3) as 0 | 1 | 2,
      bounces: 0,
      bobPhase: Math.random() * Math.PI * 2,
    });
  }

  public spawnConfettiBurst(x: number, y: number, count = 24): void {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = rand(28, 118);
      this.confetti.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(20, 48),
        color: pick(this.palette.confetti),
        w: Math.random() < 0.5 ? 3 : 2,
        h: Math.random() < 0.5 ? 2 : 3,
        life: 0,
        maxLife: rand(1.1, 2.3),
        swayPhase: Math.random() * Math.PI * 2,
        bounced: false,
      });
    }
    if (this.confetti.length > 260) {
      this.confetti.splice(0, this.confetti.length - 260);
    }
  }

  public fireConfettiCannon(xRatio = 0.5, count = 34): void {
    const startX = this.vw * xRatio;
    const startY = this.vh - 10;
    const baseAngle = xRatio < 0.4 ? -Math.PI * 0.34 : xRatio > 0.6 ? -Math.PI * 0.66 : -Math.PI * 0.5;
    for (let i = 0; i < count; i += 1) {
      const angle = baseAngle + rand(-0.42, 0.42);
      const speed = rand(85, 195);
      this.confetti.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: pick(this.palette.confetti),
        w: Math.random() < 0.5 ? 3 : 2,
        h: 2,
        life: 0,
        maxLife: rand(1.6, 2.8),
        swayPhase: Math.random() * Math.PI * 2,
        bounced: false,
      });
    }
  }

  public triggerPartySalvo(): void {
    partyAudio.playConfettiCannon();
    this.shakeTimer = 0.14;
    this.fireConfettiCannon(0.15, 36);
    this.fireConfettiCannon(0.85, 36);
    this.animals.forEach((a, i) => {
      a.hopVy = -80 - (i % 2) * 14;
      a.cheerTimer = 1.2;
    });
  }

  public blowOutCandles(): void {
    if (!this.candlesLit) return;
    this.candlesLit = false;
    this.onCandlesChange?.(false);
    this.shakeTimer = 0.22;
    this.rainbowTimer = 9;
    partyAudio.playCandleFanfare();

    // Smoke wisps from 3 candles
    const candleOffsets = [-5, 0, 5];
    for (const off of candleOffsets) {
      const cx = this.cakeX + off * this.cakeScale;
      const cy = this.cakeY - CAKE_SPRITE.grid.length * this.cakeScale + 2 * this.cakeScale;
      for (let i = 0; i < 4; i += 1) {
        this.icons.push({
          x: cx + rand(-2, 2),
          y: cy - rand(0, 4),
          vx: rand(-6, 6),
          vy: rand(-22, -10),
          kind: 'smoke',
          life: 0,
          maxLife: rand(0.9, 1.5),
        });
      }
    }

    // Massive joyful confetti celebration & all animals jump!
    this.fireConfettiCannon(0.18, 42);
    this.fireConfettiCannon(0.5, 32);
    this.fireConfettiCannon(0.82, 42);
    this.spawnBalloon(this.vw * 0.25, this.vh - 10);
    this.spawnBalloon(this.vw * 0.75, this.vh - 10);
    this.animals.forEach((a, idx) => {
      window.setTimeout(() => {
        a.hopVy = -98;
        a.cheerTimer = 2.0;
        a.waveTimer = 2.2;
      }, idx * 70);
    });
  }

  public relightCandles(): void {
    this.candlesLit = true;
    this.onCandlesChange?.(true);
    partyAudio.playPop(3);
  }

  public pulseMusicBeat(freq: number): void {
    if (this.animals.length === 0) return;
    // Pick one animal in sequence to hop & sing on every note!
    const singer = this.animals[this.beatCursor % this.animals.length];
    this.beatCursor += 1;
    if (singer.hopY >= -1) {
      singer.hopVy = freq > 760 ? -56 : -40;
    }
    singer.waveTimer = 0.42;

    const sx = this.getAnimalScreenX(singer);
    const sy = this.getAnimalScreenY(singer) - 18 * this.getAnimalScale(singer);
    this.icons.push({
      x: sx + rand(-4, 4),
      y: sy,
      vx: rand(-12, 12),
      vy: rand(-26, -15),
      kind: 'note',
      life: 0,
      maxLife: 1.05,
    });
  }

  public triggerFortuneBurst(isSSR: boolean): void {
    this.shakeTimer = isSSR ? 0.2 : 0.1;
    if (isSSR) {
      this.rainbowTimer = 8;
    }
    this.fireConfettiCannon(0.22, isSSR ? 40 : 24);
    this.fireConfettiCannon(0.78, isSSR ? 40 : 24);
    const cx = this.vw * 0.5;
    const cy = this.vh * 0.46;
    for (let i = 0; i < (isSSR ? 8 : 5); i += 1) {
      this.icons.push({
        x: cx + rand(-18, 18),
        y: cy + rand(-10, 10),
        vx: rand(-48, 48),
        vy: rand(-62, -24),
        kind: i % 2 === 0 ? 'clover' : 'star',
        life: 0,
        maxLife: rand(1.1, 1.6),
      });
    }
    this.animals.forEach((a, idx) => {
      window.setTimeout(() => {
        a.hopVy = isSSR ? -92 : -68;
        a.cheerTimer = isSSR ? 1.8 : 1.0;
      }, idx * 55);
    });
  }

  public updateConfig(config: BirthdayConfig): void {
    this.palette = PALETTES[config.palette] ?? PALETTES.meadow;
    this.heroAnimal = config.heroAnimal;
    this.hat = config.hat ?? 'crown';
    this.showDanmaku = config.showDanmaku ?? true;
    this.danmakuPool = [...(config.wishes || [])];
    if (!this.showDanmaku) {
      this.danmakuItems = [];
    }
  }

  public sendDanmakuWish(text: string): void {
    const cleaned = text.trim().slice(0, 18);
    if (!cleaned) return;
    const lane = [0.34, 0.39, 0.44][this.danmakuCursor % 3];
    this.danmakuCursor += 1;
    this.danmakuItems.push({
      id: this.nextId++,
      x: this.vw + 24,
      yRatio: lane,
      speed: 24,
      text: cleaned,
      bg: '#FFE066',
      isHighlighted: true,
    });
    partyAudio.playPop(4);
    this.icons.push({
      x: this.vw * 0.85,
      y: this.vh * lane,
      vx: -28,
      vy: -14,
      kind: 'star',
      life: 0,
      maxLife: 0.9,
    });
  }

  private spawnAmbientDanmaku(): void {
    if (!this.showDanmaku || this.mode !== 'party' || this.danmakuPool.length === 0) return;
    if (this.danmakuItems.length >= 4) return;
    const text = this.danmakuPool[this.danmakuCursor % this.danmakuPool.length];
    const lanes = [0.33, 0.385, 0.44];
    const bgPalette = ['#FFFDF7', '#FFE9F1', '#E5F8FF', '#FFF6CC'];
    this.danmakuItems.push({
      id: this.nextId++,
      x: this.vw + 18,
      yRatio: lanes[this.danmakuCursor % lanes.length],
      speed: rand(15, 21),
      text,
      bg: bgPalette[this.danmakuCursor % bgPalette.length],
    });
    this.danmakuCursor += 1;
  }

  public setPalette(paletteId: PaletteId): void {
    this.palette = PALETTES[paletteId] ?? PALETTES.meadow;
  }

  public setMode(next: PartyMode): void {
    this.mode = next;
    this.resize();
    this.initScenery();
    if (next === 'minigame') {
      this.startMiniGame();
    } else {
      this.stats.gameActive = false;
      this.stats.gameOver = false;
      this.emitStats(true);
    }
    if (next === 'cake') {
      this.candlesLit = true;
      this.onCandlesChange?.(true);
    }
  }

  public startMiniGame(): void {
    this.stats = {
      score: 0,
      balloonsPopped: 0,
      giftsOpened: 0,
      combo: 0,
      timeLeft: 30,
      gameActive: true,
      gameOver: false,
    };
    this.balloons = [];
    this.gifts = [];
    for (let i = 0; i < 6; i += 1) {
      this.spawnBalloon(rand(24, this.vw - 24), rand(this.vh * 0.35, this.vh * 0.95));
    }
    this.spawnGiftBox(this.vw * 0.3);
    this.spawnGiftBox(this.vw * 0.7);
    partyAudio.playConfettiCannon();
    this.emitStats(true);
  }

  private emitStats(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastEmitStatsAt < 120) return;
    this.lastEmitStatsAt = now;
    this.onStatsChange?.({ ...this.stats });
  }

  private loop = (now: number): void => {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;

    this.update(dt);
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    if (this.rainbowTimer > 0) {
      this.rainbowTimer = Math.max(0, this.rainbowTimer - dt);
    }

    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) {
        this.stats.combo = 0;
      }
    }

    // Mini-game timer
    if (this.stats.gameActive && !this.stats.gameOver) {
      this.stats.timeLeft = Math.max(0, this.stats.timeLeft - dt);
      if (this.stats.timeLeft <= 0) {
        this.stats.gameActive = false;
        this.stats.gameOver = true;
        this.triggerPartySalvo();
        this.emitStats(true);
      } else {
        this.emitStats(false);
      }
    }

    // Clouds drift
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x > this.vw + c.w) {
        c.x = -c.w - 10;
      }
    }

    // Auto balloon spawn
    this.balloonSpawnTimer -= dt;
    if (this.balloonSpawnTimer <= 0) {
      this.spawnBalloon();
      this.balloonSpawnTimer = this.mode === 'minigame' ? rand(0.42, 0.78) : rand(2.2, 3.8);
    }

    // Auto gift drop in mini-game or sparingly in party
    this.giftSpawnTimer -= dt;
    if (this.giftSpawnTimer <= 0) {
      if (this.mode === 'minigame' || this.gifts.length < 2) {
        this.spawnGiftBox();
      }
      this.giftSpawnTimer = this.mode === 'minigame' ? rand(2.4, 3.8) : rand(6.5, 9.5);
    }

    // Gentle danmaku stickers across the sunny sky in party mode
    if (this.showDanmaku && this.mode === 'party') {
      this.danmakuTimer -= dt;
      if (this.danmakuTimer <= 0) {
        this.spawnAmbientDanmaku();
        this.danmakuTimer = rand(2.6, 3.8);
      }
      for (let i = this.danmakuItems.length - 1; i >= 0; i -= 1) {
        const d = this.danmakuItems[i];
        d.x -= d.speed * dt;
        if (d.x < -120) {
          this.danmakuItems.splice(i, 1);
        }
      }
    }

    // Update balloons
    for (let i = this.balloons.length - 1; i >= 0; i -= 1) {
      const b = this.balloons[i];
      b.y -= b.vy * dt;
      b.x += Math.sin(this.elapsed * b.wobble + b.swayPhase) * 11 * dt;
      if (b.y < -28) {
        this.balloons.splice(i, 1);
      }
    }

    // Update gift boxes with bouncy landing
    for (const g of this.gifts) {
      if (g.y < g.groundY || g.vy < 0) {
        g.vy += 260 * dt;
        g.y += g.vy * dt;
        if (g.y >= g.groundY) {
          g.y = g.groundY;
          if (g.bounces < 2) {
            g.vy = -g.vy * 0.42;
            g.bounces += 1;
          } else {
            g.vy = 0;
          }
        }
      }
    }

    // Update animal animations
    for (const a of this.animals) {
      if (a.hopY < 0 || a.hopVy < 0) {
        a.hopVy += 310 * dt;
        a.hopY += a.hopVy * dt;
        if (a.hopY >= 0) {
          a.hopY = 0;
          a.hopVy = 0;
        }
      } else if (Math.random() < (this.candlesLit ? 0.004 : 0.012)) {
        a.hopVy = -48;
      }

      a.blinkTimer -= dt;
      if (a.blinkTimer <= 0) {
        a.blinking = !a.blinking;
        a.blinkTimer = a.blinking ? 0.14 : rand(2.0, 5.2);
      }
      if (a.waveTimer > 0) a.waveTimer -= dt;
      if (a.cheerTimer > 0) a.cheerTimer -= dt;
    }

    // Update confetti physics
    const floorLimit = this.vh - 10;
    for (let i = this.confetti.length - 1; i >= 0; i -= 1) {
      const p = this.confetti[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.confetti.splice(i, 1);
        continue;
      }
      p.vy += 125 * dt;
      p.vx *= 0.98;
      p.x += (p.vx + Math.sin(this.elapsed * 6 + p.swayPhase) * 16) * dt;
      p.y += p.vy * dt;
      if (p.y > floorLimit && !p.bounced) {
        p.y = floorLimit;
        p.vy = -Math.abs(p.vy) * 0.25;
        p.vx *= 0.5;
        p.bounced = true;
      }
    }

    // Update floating icons
    for (let i = this.icons.length - 1; i >= 0; i -= 1) {
      const ic = this.icons[i];
      ic.life += dt;
      if (ic.life >= ic.maxLife) {
        this.icons.splice(i, 1);
        continue;
      }
      if (ic.kind === 'cupcake' || ic.kind === 'star') {
        ic.vy += 130 * dt;
      }
      ic.x += ic.vx * dt;
      ic.y += ic.vy * dt;
    }

    // Update floating score/wish texts
    for (let i = this.texts.length - 1; i >= 0; i -= 1) {
      const t = this.texts[i];
      t.life += dt;
      if (t.life >= t.maxLife) {
        this.texts.splice(i, 1);
        continue;
      }
      if (!t.isBubble) {
        t.y -= 18 * dt;
      } else {
        t.y -= 4 * dt;
      }
    }
  }

  private renderSkyAndBackdrop(ctx: CanvasRenderingContext2D): void {
    const w = this.vw;
    const h = this.vh;
    const pal = this.palette;

    // 1. Crisp 3-band pixel daylight sky with subtle checkerboard dithering
    const band1End = Math.round(this.horizonY * 0.42);
    const band2End = Math.round(this.horizonY * 0.78);

    ctx.fillStyle = pal.skyTop;
    ctx.fillRect(0, 0, w, band1End);
    ctx.fillStyle = pal.skyMid;
    ctx.fillRect(0, band1End, w, band2End - band1End);
    ctx.fillStyle = pal.skyBottom;
    ctx.fillRect(0, band2End, w, this.horizonY - band2End + 6);

    // Dither seam pixels between bands for crisp pixel art richness
    ctx.fillStyle = pal.skyMid;
    for (let x = 0; x < w; x += 2) {
      ctx.fillRect(x, band1End - 2, 1, 1);
      ctx.fillRect(x + 1, band1End - 1, 1, 1);
    }
    ctx.fillStyle = pal.skyBottom;
    for (let x = 0; x < w; x += 2) {
      ctx.fillRect(x, band2End - 2, 1, 1);
      ctx.fillRect(x + 1, band2End - 1, 1, 1);
    }

    // 2. Cheerful smiling pixel sun
    const sunX = Math.round(w * 0.14);
    const sunY = Math.round(h * 0.2);
    ctx.fillStyle = pal.sunGlow;
    ctx.fillRect(sunX - 13, sunY - 10, 26, 20);
    ctx.fillRect(sunX - 10, sunY - 13, 20, 26);

    // Twinkling pixel sun rays
    const rayOff = Math.sin(this.elapsed * 2.5) > 0 ? 1 : 0;
    ctx.fillStyle = pal.sunColor;
    ctx.fillRect(sunX - 1, sunY - 18 - rayOff, 2, 3);
    ctx.fillRect(sunX - 1, sunY + 15 + rayOff, 2, 3);
    ctx.fillRect(sunX - 18 - rayOff, sunY - 1, 3, 2);
    ctx.fillRect(sunX + 15 + rayOff, sunY - 1, 3, 2);

    ctx.fillStyle = pal.sunColor;
    ctx.fillRect(sunX - 9, sunY - 8, 18, 16);
    ctx.fillRect(sunX - 7, sunY - 10, 14, 20);
    // Tiny cute sun eyes & smile
    ctx.fillStyle = '#B8721A';
    ctx.fillRect(sunX - 4, sunY - 2, 2, 2);
    ctx.fillRect(sunX + 2, sunY - 2, 2, 2);
    ctx.fillRect(sunX - 2, sunY + 2, 4, 1);

    // 3. Fluffy drifting pixel clouds
    for (const c of this.clouds) {
      const cx = Math.round(c.x);
      const cy = Math.round(c.y);
      ctx.fillStyle = pal.cloudMain;
      ctx.fillRect(cx - c.w / 2, cy, c.w, 8);
      ctx.fillRect(cx - c.w / 2 + 5, cy - 5, c.w - 10, 6);
      ctx.fillRect(cx - c.w / 4, cy - 9, Math.round(c.w * 0.45), 5);
      ctx.fillStyle = pal.cloudShade;
      ctx.fillRect(cx - c.w / 2 + 1, cy + 7, c.w - 2, 2);
    }

    // 3b. Celebratory pixel rainbow arc (appears after candle blowout / SSR luck!)
    if (this.rainbowTimer > 0) {
      const rbAlpha = Math.min(0.85, this.rainbowTimer / 1.5);
      const rbColors = ['#FF6B93', '#FFA657', '#FFE066', '#69D88D', '#5CC9F5', '#A78BFA'];
      const rcx = Math.round(w * 0.5);
      const rcy = this.horizonY + 12;
      const baseR = Math.round(Math.min(w * 0.38, this.horizonY * 0.92));
      ctx.save();
      ctx.globalAlpha = rbAlpha;
      rbColors.forEach((col, band) => {
        ctx.fillStyle = col;
        const radius = baseR - band * 4;
        for (let deg = 180; deg <= 360; deg += 2) {
          const rad = (deg * Math.PI) / 180;
          const rx = Math.round(rcx + Math.cos(rad) * radius);
          const ry = Math.round(rcy + Math.sin(rad) * radius * 0.78);
          ctx.fillRect(rx, ry, 3, 4);
        }
      });
      ctx.restore();
    }

    // 4. Rolling far & mid hills
    ctx.fillStyle = pal.hillFar;
    for (let x = 0; x < w; x += 2) {
      const hillH = Math.round(14 + Math.sin(x * 0.025) * 9 + Math.cos(x * 0.014) * 5);
      ctx.fillRect(x, this.horizonY - hillH, 2, hillH + 2);
    }
    ctx.fillStyle = pal.hillMid;
    for (let x = 0; x < w; x += 2) {
      const hillH = Math.round(7 + Math.sin(x * 0.032 + 1.8) * 6);
      ctx.fillRect(x, this.horizonY - hillH, 2, hillH + 2);
    }

    // 5. Overhead triangular party bunting pennant flags
    const ropeY = Math.round(h * 0.14);
    const flagW = 9;
    ctx.fillStyle = '#5C4B66';
    for (let x = 0; x < w; x += 2) {
      const sag = Math.round(Math.sin((x / w) * Math.PI) * 18);
      ctx.fillRect(x, ropeY + sag, 2, 1);
    }
    let fIdx = 0;
    for (let x = 6; x < w - 8; x += flagW + 5) {
      const sag = Math.round(Math.sin(((x + flagW / 2) / w) * Math.PI) * 18);
      const sway = Math.round(Math.sin(this.elapsed * 2.8 + fIdx * 0.7));
      const fy = ropeY + sag + 1;
      ctx.fillStyle = pal.bunting[fIdx % pal.bunting.length];
      ctx.fillRect(x, fy, flagW, 2);
      ctx.fillRect(x + 1, fy + 2, flagW - 2, 3);
      ctx.fillRect(x + 2 + sway, fy + 5, flagW - 4, 3);
      ctx.fillRect(x + 3 + sway, fy + 8, Math.max(1, flagW - 6), 2);
      fIdx += 1;
    }

    // 6. Sunny meadow foreground grass bands
    ctx.fillStyle = pal.grassTop;
    ctx.fillRect(0, this.horizonY, w, 24);
    ctx.fillStyle = pal.grassMid;
    ctx.fillRect(0, this.horizonY + 24, w, h - this.horizonY);

    // Subtle crisp grass edge rim
    ctx.fillStyle = pal.grassDark;
    for (let x = 0; x < w; x += 8) {
      ctx.fillRect(x, this.horizonY, 4, 1);
      ctx.fillRect(x + 4, this.horizonY + 1, 2, 1);
    }

    // Swaying wildflowers
    for (const fl of this.flowers) {
      const sway = Math.sin(this.elapsed * 2.6 + fl.phase) > 0.35 ? 1 : 0;
      ctx.fillStyle = pal.grassDark;
      ctx.fillRect(fl.x, fl.y + 2, 1, 2);
      ctx.fillStyle = fl.color;
      ctx.fillRect(fl.x - 1 + sway, fl.y, 3, 2);
      ctx.fillStyle = '#FFE066';
      ctx.fillRect(fl.x + sway, fl.y, 1, 1);
    }

    // 7. Gingham checkered picnic blanket centered beneath the birthday cake
    const bw = Math.round(Math.min(w * 0.72, 236));
    const bh = Math.round(this.mode === 'cake' ? 54 : 42);
    const bx = Math.round(w * 0.5 - bw / 2);
    const by = Math.round(this.cakeY - bh * 0.58);

    // Soft blanket ground shadow
    ctx.fillStyle = pal.grassDark;
    ctx.fillRect(bx + 2, by + bh, bw - 2, 2);

    const tile = 8;
    for (let ry = 0; ry < bh; ry += tile) {
      for (let rx = 0; rx < bw; rx += tile) {
        const even = ((rx / tile) + (ry / tile)) % 2 === 0;
        ctx.fillStyle = even ? pal.blanketA : pal.blanketB;
        const tw = Math.min(tile, bw - rx);
        const th = Math.min(tile, bh - ry);
        ctx.fillRect(bx + rx, by + ry, tw, th);
      }
    }
    ctx.strokeStyle = '#2D233D';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
  }

  private renderBalloon(ctx: CanvasRenderingContext2D, b: Balloon): void {
    const bx = Math.round(b.x);
    const by = Math.round(b.y);
    const r = b.radius;

    // String waving gently
    ctx.fillStyle = '#4A3F5C';
    const sway = Math.round(Math.sin(this.elapsed * 3.5 + b.swayPhase));
    ctx.fillRect(bx, by + r, 1, 5);
    ctx.fillRect(bx + sway, by + r + 5, 1, 6);
    ctx.fillRect(bx - sway, by + r + 11, 1, 4);

    // Crisp outline & candy fill
    ctx.fillStyle = '#2D233D';
    ctx.fillRect(bx - r, by - r + 2, r * 2, r * 2 - 3);
    ctx.fillRect(bx - r + 2, by - r, r * 2 - 4, r * 2 + 1);

    ctx.fillStyle = b.color;
    ctx.fillRect(bx - r + 1, by - r + 2, r * 2 - 2, r * 2 - 4);
    ctx.fillRect(bx - r + 2, by - r + 1, r * 2 - 4, r * 2 - 2);

    // Knot
    ctx.fillStyle = '#2D233D';
    ctx.fillRect(bx - 1, by + r, 2, 1);

    // Bright pixel highlight dot
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bx - Math.floor(r * 0.5), by - Math.floor(r * 0.55), 2, 3);
    if (b.isGolden) {
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(bx - 1, by - 1, 2, 2);
      ctx.fillRect(bx - 2, by, 4, 1);
    }
  }

  private renderCakeAndCandles(ctx: CanvasRenderingContext2D): void {
    const cw = CAKE_SPRITE.grid[0].length * this.cakeScale;
    const ch = CAKE_SPRITE.grid.length * this.cakeScale;
    const drawX = Math.round(this.cakeX - cw / 2);
    const drawY = Math.round(this.cakeY - ch);

    // Contact shadow on picnic blanket
    ctx.fillStyle = 'rgba(45, 35, 61, 0.2)';
    ctx.fillRect(drawX + 4, this.cakeY - 2, cw - 8, 4);

    drawSprite(ctx, CAKE_SPRITE, drawX, drawY, this.cakeScale);

    // Animated flickering pixel candle flames
    if (this.candlesLit) {
      const candleCols = [7, 11, 15];
      candleCols.forEach((col, i) => {
        const fx = drawX + col * this.cakeScale;
        const fy = drawY + 2 * this.cakeScale - 1;
        const flick = Math.sin(this.elapsed * 14 + i * 2.1) > 0 ? 1 : 0;
        const px = this.cakeScale;

        // Warm outer halo
        ctx.fillStyle = 'rgba(255, 224, 102, 0.42)';
        ctx.fillRect(fx - px, fy - px * 2, px * 3, px * 3);

        // Orange outer flame
        ctx.fillStyle = '#FF8C42';
        ctx.fillRect(fx, fy - px - flick, px, px + 1);
        ctx.fillRect(fx + (flick ? 1 : 0), fy - px * 2 - flick, Math.max(1, px - 1), px);

        // Bright butter inner core
        ctx.fillStyle = '#FFF9C4';
        ctx.fillRect(fx, fy - px + (px > 1 ? 1 : 0), Math.max(1, px - 1), Math.max(1, px - 1));
      });
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeTimer > 0) {
      const ox = Math.round(rand(-2, 2));
      const oy = Math.round(rand(-2, 2));
      ctx.translate(ox, oy);
    }

    this.renderSkyAndBackdrop(ctx);

    // Back-row center animal behind cake
    const backAnimals = this.animals.filter((a) => a.slotIndex === 2);
    for (const a of backAnimals) {
      this.drawSingleAnimal(ctx, a);
    }

    // Cake centerpiece
    this.renderCakeAndCandles(ctx);

    // Foreground animals
    const frontAnimals = this.animals.filter((a) => a.slotIndex !== 2);
    for (const a of frontAnimals) {
      this.drawSingleAnimal(ctx, a);
    }

    // Gift boxes
    for (const g of this.gifts) {
      const sprite = getGiftSprite(g.variant);
      const scale = this.vw < 260 ? 1 : 2;
      const gw = sprite.grid[0].length * scale;
      const gh = sprite.grid.length * scale;
      const bob = g.vy === 0 ? Math.round(Math.sin(this.elapsed * 3.5 + g.bobPhase)) : 0;
      ctx.fillStyle = 'rgba(45, 35, 61, 0.2)';
      ctx.fillRect(Math.round(g.x - gw / 2 + 2), Math.round(g.groundY - 2), gw - 4, 3);
      drawSprite(ctx, sprite, Math.round(g.x - gw / 2), Math.round(g.y - gh + bob), scale);
    }

    // Balloons floating across the bright sky
    for (const b of this.balloons) {
      this.renderBalloon(ctx, b);
    }

    // Crisp pixel confetti
    for (const p of this.confetti) {
      const remain = 1 - p.life / p.maxLife;
      ctx.globalAlpha = remain < 0.25 ? remain / 0.25 : 1;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.h);
    }
    ctx.globalAlpha = 1;

    // Floating hearts, stars, cupcakes, smoke & sparkles
    for (const ic of this.icons) {
      const alpha = Math.max(0, 1 - ic.life / ic.maxLife);
      ctx.globalAlpha = alpha;
      if (ic.kind === 'heart') {
        drawSprite(ctx, HEART_SPRITE, Math.round(ic.x - 4), Math.round(ic.y - 4), 1);
      } else if (ic.kind === 'star') {
        drawSprite(ctx, STAR_SPRITE, Math.round(ic.x - 4), Math.round(ic.y - 4), 1);
      } else if (ic.kind === 'cupcake') {
        drawSprite(ctx, CUPCAKE_SPRITE, Math.round(ic.x - 4), Math.round(ic.y - 4), 1);
      } else if (ic.kind === 'note') {
        drawSprite(ctx, NOTE_SPRITE, Math.round(ic.x - 4), Math.round(ic.y - 4), 1);
      } else if (ic.kind === 'clover') {
        drawSprite(ctx, CLOVER_SPRITE, Math.round(ic.x - 4), Math.round(ic.y - 4), 1);
      } else if (ic.kind === 'smoke') {
        ctx.fillStyle = '#FFFFFF';
        const sz = ic.life / ic.maxLife > 0.5 ? 3 : 2;
        ctx.fillRect(Math.round(ic.x), Math.round(ic.y), sz, sz);
      } else {
        ctx.fillStyle = ic.color || '#FFFFFF';
        ctx.fillRect(Math.round(ic.x), Math.round(ic.y), 2, 2);
      }
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Scale virtual crisp pixel buffer up to full display canvas with nearest-neighbor
    this.displayCtx.imageSmoothingEnabled = false;
    this.displayCtx.drawImage(
      this.bufferCanvas,
      0,
      0,
      this.vw,
      this.vh,
      0,
      0,
      this.displayCanvas.width,
      this.displayCanvas.height
    );

    const sx = this.displayCanvas.width / this.vw;
    const sy = this.displayCanvas.height / this.vh;

    // Draw floating danmaku sticker wishes gently cruising across sky
    if (this.showDanmaku && this.mode === 'party') {
      for (const d of this.danmakuItems) {
        const dx = Math.round(d.x * sx);
        const dy = Math.round(d.yRatio * this.vh * sy);
        const fontScale = this.displayCanvas.width / Math.max(1, this.displayCanvas.clientWidth);
        const fs = Math.max(12, Math.round(13 * fontScale));
        this.displayCtx.save();
        this.displayCtx.font = `700 ${fs}px "DotGothic16", "Noto Sans SC", sans-serif`;
        this.displayCtx.textAlign = 'left';
        this.displayCtx.textBaseline = 'middle';
        const tw = this.displayCtx.measureText(d.text).width;
        const padX = 11 * fontScale;
        const bh = 25 * fontScale;
        const bw = tw + padX * 2;

        // Hard offset mini pixel card
        this.displayCtx.globalAlpha = d.isHighlighted ? 1 : 0.9;
        this.displayCtx.fillStyle = '#2D233D';
        this.displayCtx.fillRect(dx + 2, dy - bh / 2 + 2, bw, bh);
        this.displayCtx.fillStyle = d.bg;
        this.displayCtx.fillRect(dx, dy - bh / 2, bw, bh);
        this.displayCtx.strokeStyle = '#2D233D';
        this.displayCtx.lineWidth = Math.max(1.5, 2 * fontScale);
        this.displayCtx.strokeRect(dx, dy - bh / 2, bw, bh);

        this.displayCtx.fillStyle = '#2D233D';
        this.displayCtx.fillText(d.text, dx + padX, dy + 1);
        this.displayCtx.restore();
      }
    }

    // Draw razor-sharp floating text / animal speech bubbles on high-res display canvas for crisp Chinese readability!
    for (const t of this.texts) {
      const alpha = Math.min(1, (1 - t.life / t.maxLife) * 2.5);
      const px = Math.round(t.x * sx);
      const py = Math.round(t.y * sy);

      this.displayCtx.save();
      this.displayCtx.globalAlpha = alpha;
      const fontSize = Math.round((t.isBubble ? 14 : 16) * (this.displayCanvas.width / Math.max(1, this.displayCanvas.clientWidth)));
      this.displayCtx.font = `700 ${Math.max(14, fontSize)}px "DotGothic16", "Noto Sans SC", sans-serif`;
      this.displayCtx.textAlign = 'center';
      this.displayCtx.textBaseline = 'middle';

      if (t.isBubble) {
        const metrics = this.displayCtx.measureText(t.text);
        const bw = metrics.width + 20 * (fontSize / 14);
        const bh = 28 * (fontSize / 14);
        const bx = px - bw / 2;
        const by = py - bh / 2;

        // Hard offset shadow
        this.displayCtx.fillStyle = '#2D233D';
        this.displayCtx.fillRect(bx + 3, by + 3, bw, bh);
        // Cream speech box
        this.displayCtx.fillStyle = '#FFFDF7';
        this.displayCtx.fillRect(bx, by, bw, bh);
        this.displayCtx.strokeStyle = '#2D233D';
        this.displayCtx.lineWidth = 2.5;
        this.displayCtx.strokeRect(bx, by, bw, bh);
        // Little pointer notch
        this.displayCtx.fillStyle = '#FFFDF7';
        this.displayCtx.fillRect(px - 4, by + bh - 2, 8, 5);
        this.displayCtx.fillStyle = '#2D233D';
        this.displayCtx.fillRect(px - 5, by + bh - 1, 2, 5);
        this.displayCtx.fillRect(px + 3, by + bh - 1, 2, 5);

        this.displayCtx.fillStyle = '#2D233D';
        this.displayCtx.fillText(t.text, px, py + 1);
      } else {
        this.displayCtx.fillStyle = '#2D233D';
        this.displayCtx.fillText(t.text, px + 2, py + 2);
        this.displayCtx.fillStyle = '#FFFFFF';
        this.displayCtx.fillText(t.text, px - 1, py - 1);
        this.displayCtx.fillStyle = t.color;
        this.displayCtx.fillText(t.text, px, py);
      }
      this.displayCtx.restore();
    }
  }

  private drawSingleAnimal(ctx: CanvasRenderingContext2D, a: PartyAnimal): void {
    const scale = this.getAnimalScale(a);
    const wave = a.waveTimer > 0 || a.cheerTimer > 0 || Math.sin(this.elapsed * 3.2 + a.slotIndex) > 0.72;
    const sprite = getAnimalSprite(a.kind, a.blinking, wave);
    const sw = sprite.grid[0].length * scale;
    const sh = sprite.grid.length * scale;
    const ax = this.getAnimalScreenX(a);
    const ay = this.getAnimalScreenY(a);

    // Contact shadow
    ctx.fillStyle = 'rgba(45, 35, 61, 0.22)';
    ctx.fillRect(Math.round(ax - sw / 2 + 3), Math.round(ay - a.hopY - 2), sw - 6, 3);

    // Cute subtle sparkle dot above chosen hero animal
    if (a.kind === this.heroAnimal) {
      const bob = Math.round(Math.sin(this.elapsed * 5) * 1.5);
      drawSprite(ctx, STAR_SPRITE, Math.round(ax - 4), Math.round(ay - sh - 16 + bob), 1);
    }

    drawSprite(ctx, sprite, Math.round(ax - sw / 2), Math.round(ay - sh), scale, a.flipX);

    // Optional dress-up accessory perched snugly on top of the animal's head!
    if (this.hat !== 'party') {
      const hatSprite =
        this.hat === 'crown'
          ? CROWN_SPRITE
          : this.hat === 'strawberry'
            ? STRAWBERRY_HAT_SPRITE
            : FLOWER_HAT_SPRITE;
      const hw = hatSprite.grid[0].length * scale;
      const hh = hatSprite.grid.length * scale;
      drawSprite(ctx, hatSprite, Math.round(ax - hw / 2), Math.round(ay - sh - hh * 0.45), scale);
    }
  }

  /**
   * Export a crisp pixel birthday postcard PNG framed in clean warm cream.
   */
  public exportPostcardDataUrl(config: BirthdayConfig, fortune?: LuckyFortune): string {
    const pw = 1080;
    const ph = 1440;
    const out = document.createElement('canvas');
    out.width = pw;
    out.height = ph;
    const ctx = out.getContext('2d');
    if (!ctx) return '';

    const theme = PALETTES[config.palette] ?? PALETTES.meadow;

    // Sunny cream paper background
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, pw, ph);

    // Outer pixel border frame
    ctx.strokeStyle = '#2D233D';
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, pw - 72, ph - 72);

    // Scene window with crisp nearest-neighbor pixel art!
    const imgX = 76;
    const imgY = 82;
    const imgW = pw - 152;
    const imgH = 740;

    ctx.save();
    ctx.fillStyle = theme.skyMid;
    ctx.fillRect(imgX, imgY, imgW, imgH);
    ctx.beginPath();
    ctx.rect(imgX, imgY, imgW, imgH);
    ctx.clip();

    ctx.imageSmoothingEnabled = false;
    const aspect = this.vw / Math.max(1, this.vh);
    let dw = imgW;
    let dh = dw / aspect;
    if (dh < imgH) {
      dh = imgH;
      dw = dh * aspect;
    }
    const dx = imgX + (imgW - dw) / 2;
    const dy = imgY + (imgH - dh) / 2;
    ctx.drawImage(this.bufferCanvas, 0, 0, this.vw, this.vh, dx, dy, dw, dh);
    ctx.restore();

    ctx.strokeStyle = '#2D233D';
    ctx.lineWidth = 6;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    // Header date stamp
    ctx.fillStyle = theme.accent;
    ctx.fillRect(imgX + imgW - 220, imgY - 24, 200, 48);
    ctx.strokeStyle = '#2D233D';
    ctx.lineWidth = 4;
    ctx.strokeRect(imgX + imgW - 220, imgY - 24, 200, 48);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px "Silkscreen", "DotGothic16", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(config.dateLabel, imgX + imgW - 120, imgY + 1);

    // Headline & recipient
    ctx.fillStyle = '#2D233D';
    ctx.font = '700 66px "DotGothic16", "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${config.headline} ${config.recipient}`, pw / 2, 922);

    // Accent bar
    ctx.fillStyle = theme.accent;
    ctx.fillRect(pw / 2 - 70, 976, 140, 8);

    // Wrapped blessing message
    ctx.fillStyle = '#4A3F5C';
    ctx.font = '500 32px "DotGothic16", "Noto Sans SC", sans-serif';
    const raw = config.message.replace(/\n+/g, ' ').trim();
    const lines: string[] = [];
    for (let i = 0; i < raw.length; i += 22) {
      lines.push(raw.slice(i, i + 22));
    }
    lines.slice(0, 3).forEach((line, idx) => {
      ctx.fillText(line, pw / 2, 1054 + idx * 54);
    });

    // Cute pixel hero animal stamp bottom-left
    const heroSprite = getAnimalSprite(config.heroAnimal, false, true);
    drawSprite(ctx, heroSprite, 92, 1230, 6);
    if (config.hat !== 'party') {
      const hatSprite =
        config.hat === 'crown'
          ? CROWN_SPRITE
          : config.hat === 'strawberry'
            ? STRAWBERRY_HAT_SPRITE
            : FLOWER_HAT_SPRITE;
      const hw = hatSprite.grid[0].length * 6;
      const hh = hatSprite.grid.length * 6;
      drawSprite(ctx, hatSprite, Math.round(92 + (16 * 6 - hw) / 2), Math.round(1230 - hh * 0.45), 6);
    }

    // Lucky number ticket stamp centered-right
    if (fortune) {
      ctx.fillStyle = '#FFF4D6';
      ctx.fillRect(pw - 360, 1218, 260, 74);
      ctx.strokeStyle = '#2D233D';
      ctx.lineWidth = 4;
      ctx.strokeRect(pw - 360, 1218, 260, 74);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#6B5C7A';
      ctx.font = '700 18px "DotGothic16", "Noto Sans SC", sans-serif';
      ctx.fillText('今日幸运数字 · ' + fortune.luckyColorName, pw - 230, 1242);
      ctx.fillStyle = theme.accent;
      ctx.font = '700 30px "Silkscreen", monospace';
      ctx.fillText(`NO.${String(fortune.luckyNumber).padStart(2, '0')}`, pw - 230, 1274);
    }

    // Sender signature bottom-right
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2D233D';
    ctx.font = '700 28px "DotGothic16", "Noto Sans SC", sans-serif';
    ctx.fillText(`来自 · ${config.sender || '派对好友'}`, pw - 96, 1344);

    return out.toDataURL('image/png');
  }
}
