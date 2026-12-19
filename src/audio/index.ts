import type { GameEvent } from '../sim';

/** Synthesized sound effects via WebAudio; no asset files. */
export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private lastBleat = 0;
  muted: boolean;

  constructor(muted = false) { this.muted = muted; }

  /** Create/resume the context. Call from a user gesture (browsers block autoplay). */
  unlock(): void {
    if (!this.ctx) {
      const AC = globalThis.AudioContext ?? (globalThis as any).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.4;
      this.master.connect(this.ctx.destination);
    }
    void this.ctx.resume();
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.4;
  }
  toggleMute(): boolean { this.setMuted(!this.muted); return this.muted; }

  play(e: GameEvent): void {
    if (!this.ctx || this.muted) return;
    if (e === 'bark') this.bark();
    else if (e === 'penned') this.bleat();
    else if (e === 'won') this.jingle([523, 659, 784, 1047], 0.14);
    else if (e === 'wolf') this.howl();
    else if (e === 'lost') this.jingle([392, 330, 262, 196], 0.22, 'sawtooth');
  }

  private tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number, endFreq = freq): void {
    const c = this.ctx!, t = c.currentTime + start;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master!);
    o.start(t); o.stop(t + dur + 0.02);
  }

  private bark(): void {
    this.tone(420, 0, 0.12, 'square', 0.5, 180);
    this.tone(360, 0.14, 0.1, 'square', 0.35, 160);
  }

  private howl(): void {
    this.tone(280, 0, 1.2, 'sine', 0.35, 520);
    this.tone(520, 1.2, 0.9, 'sine', 0.3, 330);
  }

  private bleat(): void {
    const now = this.ctx!.currentTime;
    if (now - this.lastBleat < 0.08) return; // avoid pile-ups
    this.lastBleat = now;
    this.tone(300, 0, 0.3, 'sawtooth', 0.15, 360);
    this.tone(308, 0, 0.3, 'sawtooth', 0.15, 372);
  }

  private jingle(notes: number[], step: number, type: OscillatorType = 'triangle'): void {
    notes.forEach((f, i) => this.tone(f, i * step, step * 1.6, type, 0.4));
  }
}
