/**
 * محرك الصوت الربيعي المرح والأصلي
 * يعتمد بالكامل على Web Audio API بدون أي ملفات خارجية معرضة للتعطل.
 * - إيقاع ربيعي مبهج وحيوي (لحن غلوكنشبيل مرح + أربيجيو هارب + باص بيتزيكاتو خفيف + وسادة وترية)
 * - لا يعمل تلقائيًا قبل تفاعل المستخدم، ويبقى مستمرًا بسلاسة أثناء التنقل
 * - مؤثرات لطيفة وأهدأ من الموسيقى عند تفتح الزهرة وظهور الشهادة وحفظها
 */

const NOTES_HZ = {
  C3: 130.81,
  D3: 146.83,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  Bb5: 932.33,
  C6: 1046.5,
};

// تسلسل موسيقي مبهج من 8 مازورات على سلم فا الكبير المشرق
const PROGRESSION = [
  { bass: 'F3', pad: ['F3', 'A3', 'C4'], arp: ['F4', 'A4', 'C5', 'F5', 'C5', 'A4', 'C5', 'F5'], lead: ['A5', null, 'G5', 'A5', 'C6', null, 'A5', 'G5'] },
  { bass: 'C3', pad: ['C4', 'E4', 'G3'], arp: ['E4', 'G4', 'C5', 'E5', 'C5', 'G4', 'C5', 'E5'], lead: ['G5', null, 'E5', 'G5', 'A5', null, 'G5', null] },
  { bass: 'D3', pad: ['D4', 'F3', 'A3'], arp: ['D4', 'F4', 'A4', 'D5', 'A4', 'F4', 'A4', 'D5'], lead: ['F5', null, 'E5', 'F5', 'A5', null, 'F5', 'D5'] },
  { bass: 'Bb3', pad: ['Bb3', 'D4', 'F4'], arp: ['D4', 'F4', 'Bb4', 'D5', 'Bb4', 'F4', 'Bb4', 'D5'], lead: ['D5', null, 'F5', 'G5', 'A5', null, 'G5', 'F5'] },
  { bass: 'F3', pad: ['F3', 'A3', 'C4'], arp: ['F4', 'A4', 'C5', 'A4', 'F5', 'C5', 'A4', 'F4'], lead: ['C6', null, 'A5', 'F5', 'G5', null, 'A5', null] },
  { bass: 'G3', pad: ['G3', 'Bb3', 'D4'], arp: ['G4', 'Bb4', 'D5', 'G5', 'D5', 'Bb4', 'D5', 'G5'], lead: ['Bb5', null, 'A5', 'G5', 'F5', null, 'G5', 'A5'] },
  { bass: 'Bb3', pad: ['Bb3', 'D4', 'F4'], arp: ['Bb4', 'D5', 'F5', 'D5', 'Bb4', 'F4', 'D4', 'F4'], lead: ['F5', null, 'G5', 'A5', 'Bb5', null, 'A5', 'G5'] },
  { bass: 'C3', pad: ['C4', 'E4', 'G3'], arp: ['C5', 'E5', 'G5', 'E5', 'C5', 'G4', 'E4', 'C5'], lead: ['G5', null, 'C6', null, 'A5', 'G5', 'F5', null] },
];

export class GardenAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.reverbNode = null;
    this.isPlaying = false;
    this.volume = 0.62;
    this.schedulerId = null;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.wasPlayingBeforeHide = false;
    this.listeners = new Set();

    this.handleVisibility = this.handleVisibility.bind(this);
    document.addEventListener('visibilitychange', this.handleVisibility);
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    const state = { isPlaying: this.isPlaying, volume: this.volume };
    this.listeners.forEach((fn) => fn(state));
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.56;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.34; // أهدأ من الموسيقى دائمًا

      this.reverbNode = this.createSoftReverb(2.1, 2.5);
      const reverbMix = this.ctx.createGain();
      reverbMix.gain.value = 0.32;

      this.musicGain.connect(this.masterGain);
      this.musicGain.connect(this.reverbNode);
      this.sfxGain.connect(this.masterGain);
      this.sfxGain.connect(this.reverbNode);
      this.reverbNode.connect(reverbMix);
      reverbMix.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  createSoftReverb(duration, decay) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = this.ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i += 1) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.4;
      }
    }
    const convolver = this.ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  start() {
    if (!this.ensureContext()) return;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.nextNoteTime = this.ctx.currentTime + 0.06;
    this.scheduleLoop();
    this.emit();
  }

  stop() {
    this.isPlaying = false;
    if (this.schedulerId) {
      clearTimeout(this.schedulerId);
      this.schedulerId = null;
    }
    this.emit();
  }

  toggle() {
    if (this.isPlaying) this.stop();
    else this.start();
    return this.isPlaying;
  }

  setVolume(nextVolume) {
    const v = Math.max(0, Math.min(1, Number(nextVolume)));
    this.volume = v;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
    }
    this.emit();
  }

  scheduleLoop() {
    if (!this.isPlaying || !this.ctx) return;

    const beatDuration = 0.36; // إيقاع ربيعي مرح ونشيط للاستكشاف (~166 للثامنة = ~83 BPM مبهج)
    const lookahead = 0.25;

    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      const barIndex = Math.floor(this.stepIndex / 8) % PROGRESSION.length;
      const step = this.stepIndex % 8;
      const bar = PROGRESSION[barIndex];

      // 1) وسادة وترية ناعمة في بداية كل مازورة
      if (step === 0) {
        this.playPadChord(bar.pad, this.nextNoteTime, beatDuration * 8.1);
      }

      // 2) باص بيتزيكاتو خفيف ومرح يعطي طاقة حركة
      if (step === 0 || step === 4) {
        this.playPizzBass(NOTES_HZ[bar.bass], this.nextNoteTime, 0.28, step === 0 ? 0.14 : 0.1);
      }

      // 3) أربيجيو هارب متدفق
      const arpNote = bar.arp[step];
      if (NOTES_HZ[arpNote]) {
        this.playCelestaNote(NOTES_HZ[arpNote], this.nextNoteTime, beatDuration * 1.9, 0.085);
      }

      // 4) اللحن الرئيسي المشرق (صندوق موسيقى / غلوكنشبيل)
      const leadNote = bar.lead[step];
      if (leadNote && NOTES_HZ[leadNote]) {
        this.playGlockNote(NOTES_HZ[leadNote], this.nextNoteTime, beatDuration * 2.2, 0.125);
      }

      this.nextNoteTime += beatDuration;
      this.stepIndex += 1;
    }

    this.schedulerId = setTimeout(() => this.scheduleLoop(), 75);
  }

  playGlockNote(freq, startTime, duration, gainLevel = 0.12) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const sparkle = this.ctx.createOscillator();
    const spGain = this.ctx.createGain();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    sparkle.type = 'triangle';
    sparkle.frequency.setValueAtTime(freq * 2, startTime);
    spGain.gain.value = 0.18;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainLevel, startTime + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    sparkle.connect(spGain);
    spGain.connect(env);
    env.connect(this.musicGain);

    osc.start(startTime);
    sparkle.start(startTime);
    osc.stop(startTime + duration + 0.05);
    sparkle.stop(startTime + duration + 0.05);
  }

  playCelestaNote(freq, startTime, duration, gainLevel = 0.085) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, startTime);
    filter.frequency.exponentialRampToValueAtTime(860, startTime + duration);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainLevel, startTime + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  playPizzBass(freq, startTime, duration, gainLevel = 0.12) {
    if (!this.ctx || !this.musicGain || !freq) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.02, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.04);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainLevel, startTime + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  playPadChord(noteNames, startTime, duration) {
    if (!this.ctx || !this.musicGain) return;
    noteNames.forEach((name, i) => {
      const freq = NOTES_HZ[name];
      if (!freq) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.value = (i - 1) * 4;
      filter.type = 'lowpass';
      filter.frequency.value = 580;

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(0.04, startTime + 0.5);
      env.gain.setValueAtTime(0.036, startTime + duration - 0.7);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.musicGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.08);
    });
  }

  playFlowerBloom() {
    if (!this.isPlaying || this.volume <= 0 || !this.ensureContext()) return;
    const now = this.ctx.currentTime;
    ['F4', 'A4', 'C5', 'F5', 'A5'].forEach((n, i) => {
      this.playSfxNote(NOTES_HZ[n], now + i * 0.065, 0.9, 0.048);
    });
  }

  playCertificateReveal() {
    if (!this.isPlaying || this.volume <= 0 || !this.ensureContext()) return;
    const now = this.ctx.currentTime;
    ['F4', 'A4', 'C5', 'E5', 'G5'].forEach((n, i) => {
      this.playSfxNote(NOTES_HZ[n], now + i * 0.055, 1.35, 0.044);
    });
  }

  playSaveSuccess() {
    if (!this.isPlaying || this.volume <= 0 || !this.ensureContext()) return;
    const now = this.ctx.currentTime;
    this.playSfxNote(NOTES_HZ.A5, now, 0.42, 0.045);
    this.playSfxNote(NOTES_HZ.C6, now + 0.09, 0.65, 0.05);
  }

  playSfxNote(freq, startTime, duration, gainLevel) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainLevel, startTime + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  handleVisibility() {
    if (document.hidden) {
      this.wasPlayingBeforeHide = this.isPlaying;
      if (this.isPlaying && this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else if (this.wasPlayingBeforeHide && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  destroy() {
    this.stop();
    document.removeEventListener('visibilitychange', this.handleVisibility);
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
