import type { SongStyle } from '../types/birthday';

/**
 * Joyful Birthday Song Engine (8-bit Party Chiptune & Gentle Music Box).
 * Syncs karaoke lyric progression and animal dance beats in real time.
 */

interface NoteEvent {
  freq: number;
  beat: number;
  line: number; // 0..3 karaoke phrase index
}

const MELODY: NoteEvent[] = [
  // Line 0: 祝你生日快乐～
  { freq: 523.25, beat: 0.75, line: 0 }, { freq: 523.25, beat: 0.25, line: 0 }, { freq: 587.33, beat: 1, line: 0 },
  { freq: 523.25, beat: 1, line: 0 }, { freq: 698.46, beat: 1, line: 0 }, { freq: 659.25, beat: 2, line: 0 },
  // Line 1: 祝你生日快乐～
  { freq: 523.25, beat: 0.75, line: 1 }, { freq: 523.25, beat: 0.25, line: 1 }, { freq: 587.33, beat: 1, line: 1 },
  { freq: 523.25, beat: 1, line: 1 }, { freq: 783.99, beat: 1, line: 1 }, { freq: 698.46, beat: 2, line: 1 },
  // Line 2: 祝亲爱的{name}生日快乐～
  { freq: 523.25, beat: 0.75, line: 2 }, { freq: 523.25, beat: 0.25, line: 2 }, { freq: 1046.5, beat: 1, line: 2 },
  { freq: 880.0, beat: 1, line: 2 }, { freq: 698.46, beat: 1, line: 2 }, { freq: 659.25, beat: 1, line: 2 },
  { freq: 587.33, beat: 1.5, line: 2 }, { freq: 0, beat: 0.5, line: 2 },
  // Line 3: 祝你生日快乐!
  { freq: 932.33, beat: 0.75, line: 3 }, { freq: 932.33, beat: 0.25, line: 3 }, { freq: 880.0, beat: 1, line: 3 },
  { freq: 698.46, beat: 1, line: 3 }, { freq: 783.99, beat: 1, line: 3 }, { freq: 698.46, beat: 2.2, line: 3 },
  { freq: 0, beat: 1.0, line: 3 },
];

const BASS: Record<number, number> = {
  2: 174.61,
  5: 261.63,
  8: 261.63,
  11: 174.61,
  14: 174.61,
  16: 233.08,
  20: 233.08,
  22: 174.61,
  23: 261.63,
  24: 174.61,
};

export interface SongProgressState {
  playing: boolean;
  lineIndex: number;
  noteIndex: number;
  totalNotes: number;
  style: SongStyle;
}

class PartyAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private playing = false;
  private style: SongStyle = 'chiptune';
  private noteIndex = 0;
  private timerId: number | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private sfxEnabled = true;

  private beatListeners = new Set<(freq: number, line: number) => void>();
  private progressListeners = new Set<(state: SongProgressState) => void>();

  public onBeat(cb: (freq: number, line: number) => void): () => void {
    this.beatListeners.add(cb);
    return () => this.beatListeners.delete(cb);
  }

  public onProgress(cb: (state: SongProgressState) => void): () => void {
    this.progressListeners.add(cb);
    cb(this.getProgress());
    return () => this.progressListeners.delete(cb);
  }

  public getProgress(): SongProgressState {
    const note = MELODY[this.noteIndex] ?? MELODY[0];
    return {
      playing: this.playing,
      lineIndex: note.line,
      noteIndex: this.noteIndex,
      totalNotes: MELODY.length,
      style: this.style,
    };
  }

  private emitProgress(): void {
    const snapshot = this.getProgress();
    this.progressListeners.forEach((cb) => cb(snapshot));
  }

  public setStyle(next: SongStyle): void {
    this.style = next;
    this.emitProgress();
  }

  public getStyle(): SongStyle {
    return this.style;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.24;
      this.masterGain.connect(this.ctx.destination);
      this.createNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(): void {
    if (!this.ctx) return;
    const length = this.ctx.sampleRate * 0.6;
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.22
  ): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || freq <= 0) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.playing) return;
    this.playing = true;
    this.sfxEnabled = true;
    this.emitProgress();
    this.scheduleNext();
  }

  public stopMusic(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.emitProgress();
  }

  public toggleMusic(): boolean {
    if (this.playing) {
      this.stopMusic();
      return false;
    }
    this.startMusic();
    return true;
  }

  private scheduleNext(): void {
    if (!this.playing) return;
    const note = MELODY[this.noteIndex];
    const isMusicBox = this.style === 'musicbox';
    const beatMs = isMusicBox ? 470 : 395;

    if (note.freq > 0) {
      if (isMusicBox) {
        // Shimmering celesta / music box tone
        this.playTone(note.freq, Math.max(0.45, (note.beat * beatMs) / 1000 * 1.9), 'sine', 0.28);
        this.playTone(note.freq * 2, 0.35, 'triangle', 0.06);
      } else {
        // Joyful upbeat 8-bit Nintendo party feel
        this.playTone(note.freq, Math.max(0.22, (note.beat * beatMs) / 1000 * 1.15), 'triangle', 0.26);
        this.playTone(note.freq * 2, 0.14, 'square', 0.045);
      }
      this.beatListeners.forEach((cb) => cb(note.freq, note.line));
    }

    const bassFreq = BASS[this.noteIndex];
    if (bassFreq) {
      if (isMusicBox) {
        this.playTone(bassFreq, 1.35, 'sine', 0.11);
      } else {
        this.playTone(bassFreq, 0.72, 'square', 0.055);
      }
    }

    this.emitProgress();

    this.noteIndex = (this.noteIndex + 1) % MELODY.length;
    this.timerId = window.setTimeout(() => this.scheduleNext(), note.beat * beatMs);
  }

  public playPop(combo = 1): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const base = 360 + Math.min(combo, 10) * 42;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 2.1, now + 0.07);

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playAnimalChirp(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(587.33, 0.09, 'square', 0.09);
    window.setTimeout(() => {
      this.playTone(880, 0.12, 'triangle', 0.16);
    }, 65);
  }

  public playGiftOpen(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      window.setTimeout(() => {
        this.playTone(f, 0.18, 'triangle', 0.18);
      }, i * 50);
    });
  }

  public playConfettiCannon(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    const master = this.masterGain;
    if (!ctx || !master || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1300, now);
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(now);
    src.stop(now + 0.24);

    this.playTone(784, 0.12, 'triangle', 0.14);
    window.setTimeout(() => this.playTone(1046.5, 0.2, 'triangle', 0.14), 70);
  }

  public playCandleFanfare(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const delays = [0, 80, 160, 260, 390, 480];
    notes.forEach((f, i) => {
      window.setTimeout(() => {
        this.playTone(f, i === notes.length - 1 ? 0.55 : 0.18, 'triangle', 0.22);
      }, delays[i]);
    });
  }

  public playCapsuleRoll(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const ticks = [330, 392, 440, 494, 587, 659];
    ticks.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playTone(f, 0.08, 'square', 0.08);
      }, idx * 55);
    });
  }

  public playLuckySSR(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    chord.forEach((f, i) => {
      window.setTimeout(() => {
        this.playTone(f, 0.35, 'triangle', 0.2);
      }, i * 65);
    });
  }

  public playMarqueeTick(step: number, slowPhase: boolean): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const freqs = [587.33, 659.25, 783.99, 880.0];
    const f = slowPhase ? 440 + (step % 2) * 140 : freqs[step % freqs.length];
    this.playTone(f, slowPhase ? 0.095 : 0.045, 'square', slowPhase ? 0.11 : 0.065);
  }

  public playJackpotFanfare(isGrand: boolean): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const melody = isGrand
      ? [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5]
      : [523.25, 659.25, 783.99, 1046.5];
    const delays = isGrand ? [0, 75, 150, 235, 340, 420, 520] : [0, 80, 160, 260];
    melody.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playTone(f, idx === melody.length - 1 ? 0.48 : 0.16, 'triangle', 0.22);
      }, delays[idx]);
    });
  }

  public playArcadeSpinStep(step: number, slowPhase: boolean): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    const master = this.masterGain;
    if (!ctx || !master) return;

    // Energetic upward-sweeping arcade marquee lead notes
    const arp = [523.25, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25];
    const lead = slowPhase ? (step % 2 === 0 ? 587.33 : 440.0) : arp[step % arp.length];
    this.playTone(lead, slowPhase ? 0.12 : 0.045, 'square', slowPhase ? 0.13 : 0.075);

    // Punchy arcade kick/bass groove during fast cruising
    if (!slowPhase && step % 2 === 0) {
      const bassNotes = [130.81, 146.83, 164.81, 196.0];
      const bass = bassNotes[Math.floor(step / 4) % bassNotes.length];
      this.playTone(bass, 0.08, 'triangle', 0.2);
    }

    // Crisp hi-hat tick
    if (this.noiseBuffer && !slowPhase && step % 2 === 1) {
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 3800;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start(now);
      src.stop(now + 0.035);
    }
  }

  public playSpecialJackpot(kind: 'big3' | 'small3' | 'four' | 'bar'): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const patterns: Record<typeof kind, number[]> = {
      big3: [523.25, 659.25, 783.99, 1046.5, 1318.5, 1046.5, 1318.5, 1567.98],
      small3: [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5],
      four: [587.33, 739.99, 880.0, 1174.66, 880.0, 1174.66],
      bar: [523.25, 523.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0],
    };
    const notes = patterns[kind];
    notes.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playTone(f, idx === notes.length - 1 ? 0.52 : 0.14, 'triangle', 0.24);
        this.playTone(f * 0.5, 0.12, 'square', 0.06);
      }, idx * 72);
    });
  }

  public playLuckTriggerSiren(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const seq = [523.25, 783.99, 523.25, 1046.5];
    seq.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playTone(f, 0.13, 'square', 0.11);
      }, idx * 105);
    });
  }

  public playBonusLockHit(hitNum: number): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Escalates in excitement with every sequential lamp locked!
    const semitoneBoost = Math.pow(1.06, Math.min(hitNum, 5) * 2);
    this.playTone(523.25 * semitoneBoost, 0.16, 'square', 0.12);
    window.setTimeout(() => {
      this.playTone(783.99 * semitoneBoost, 0.24, 'triangle', 0.22);
      this.playTone(1046.5 * semitoneBoost, 0.28, 'sine', 0.18);
    }, 65);
  }
}

export const partyAudio = new PartyAudio();
