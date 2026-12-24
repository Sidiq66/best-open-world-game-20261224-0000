// All sound is synthesised with WebAudio: a soft valley ambience of
// birdsong and breeze, footsteps, the little cart's putter, and jingles.

export class ValeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.engineOsc = null;
    this.engineGain = null;
    this.birdTimer = 2;
  }

  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    // Breeze: filtered noise, breathing slowly.
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 420;
    this.breezeGain = this.ctx.createGain();
    this.breezeGain.gain.value = 0.035;
    src.connect(filt).connect(this.breezeGain).connect(this.master);
    src.start();
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain).connect(this.breezeGain.gain);
    lfo.start();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  chirp() { // a two-note birdsong pip
    const base = 2100 + Math.random() * 900;
    this.tone(base, 0.09, 'sine', 0.045, 0, base * 1.35);
    this.tone(base * 1.2, 0.12, 'sine', 0.04, 0.13, base * 0.9);
  }

  update(dt, driving, speedRatio) {
    if (!this.ctx) return;
    this.birdTimer -= dt;
    if (this.birdTimer <= 0) { this.chirp(); this.birdTimer = 2.5 + Math.random() * 5; }
    if (driving && !this.engineOsc) {
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'triangle';
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0.0;
      this.engineOsc.connect(this.engineGain).connect(this.master);
      this.engineOsc.start();
    }
    if (this.engineOsc) {
      const target = driving ? 0.05 + speedRatio * 0.05 : 0;
      this.engineGain.gain.setTargetAtTime(this.muted ? 0 : target, this.ctx.currentTime, 0.08);
      this.engineOsc.frequency.setTargetAtTime(62 + speedRatio * 95, this.ctx.currentTime, 0.08);
      if (!driving && this.engineGain.gain.value < 0.002) {
        this.engineOsc.stop(); this.engineOsc = null; this.engineGain = null;
      }
    }
  }

  step() { this.tone(140 + Math.random() * 40, 0.05, 'triangle', 0.03); }
  splash() { this.tone(520, 0.16, 'sine', 0.05, 0, 240); }
  pickup() { this.tone(880, 0.12, 'sine', 0.12); this.tone(1318, 0.18, 'sine', 0.1, 0.08); }
  coin() { this.tone(1568, 0.09, 'square', 0.05); this.tone(2093, 0.16, 'square', 0.045, 0.07); }
  talk() { this.tone(660, 0.08, 'triangle', 0.09); this.tone(880, 0.1, 'triangle', 0.08, 0.07); }
  questDone() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.13, i * 0.11)); }
  beaconLit() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.14, i * 0.16)); }
  horn() { this.tone(392, 0.18, 'square', 0.06); this.tone(494, 0.18, 'square', 0.05); }
  bump() { this.tone(110, 0.12, 'triangle', 0.1, 0, 70); }
}
