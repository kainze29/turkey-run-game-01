// All sound and music is synthesised with WebAudio: no audio files, no
// network. Every call is guarded so a suspended AudioContext (before the
// first gesture, or in a headless screenshot run) can never throw.
const MELODY = [
  // A cheerful autumn folk loop: note (midi), beats. 0 = rest.
  [69, 1], [72, 1], [74, 1], [76, 2], [74, 1], [72, 1], [69, 2], [0, 1],
  [67, 1], [69, 1], [71, 1], [72, 2], [71, 1], [69, 1], [67, 2], [0, 1],
  [69, 1], [72, 1], [74, 1], [76, 2], [77, 1], [76, 1], [74, 1], [72, 1],
  [74, 2], [71, 2], [67, 4], [0, 2],
];
const BEAT_SECONDS = 0.21;

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class SoundBank {
  constructor() {
    this.context = null;
    this.musicGain = null;
    this.muted = false;
    this.musicOn = false;
    this.melodyIndex = 0;
    this.nextNoteTime = 0;
    this.timer = null;
  }

  /** Call from the first user gesture; safe to call any time. */
  unlock() {
    try {
      if (!this.context) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.context = new AC();
        this.musicGain = this.context.createGain();
        this.musicGain.gain.value = 0.16;
        this.musicGain.connect(this.context.destination);
      }
      if (this.context.state === 'suspended') void this.context.resume();
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.musicGain) this.musicGain.gain.value = this.muted ? 0 : 0.16;
    return this.muted;
  }

  tone(freq, seconds, type, volume, when = 0, slideTo = 0) {
    if (!this.context || this.muted) return;
    try {
      const t0 = this.context.currentTime + when;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
      gain.gain.setValueAtTime(volume, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
      osc.connect(gain);
      gain.connect(this.context.destination);
      osc.start(t0);
      osc.stop(t0 + seconds + 0.02);
    } catch {
      // Sound is garnish; a failure must never break the game.
    }
  }

  gobble() {
    // Two quick descending clucks, the turkey's signature.
    this.tone(320, 0.09, 'square', 0.12, 0, 180);
    this.tone(260, 0.11, 'square', 0.12, 0.1, 140);
    this.tone(300, 0.08, 'square', 0.1, 0.22, 170);
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.16, 0, 620);
  }

  dash() {
    this.tone(500, 0.18, 'sawtooth', 0.07, 0, 1100);
  }

  corn() {
    this.tone(880, 0.09, 'sine', 0.14);
    this.tone(1318, 0.14, 'sine', 0.12, 0.07);
  }

  feather() {
    [660, 880, 1100, 1320].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.12, i * 0.06));
  }

  thud() {
    this.tone(140, 0.22, 'sawtooth', 0.2, 0, 60);
  }

  alarm() {
    this.tone(620, 0.12, 'square', 0.09);
    this.tone(620, 0.12, 'square', 0.09, 0.16);
  }

  caught() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.16, i * 0.22));
  }

  escaped() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.15, i * 0.12));
  }

  click() {
    this.tone(700, 0.05, 'sine', 0.1);
  }

  startMusic() {
    if (!this.context || this.musicOn) return;
    this.musicOn = true;
    this.melodyIndex = 0;
    this.nextNoteTime = this.context.currentTime + 0.1;
    this.timer = setInterval(() => this.scheduleMusic(), 120);
  }

  stopMusic() {
    this.musicOn = false;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  scheduleMusic() {
    if (!this.context || !this.musicOn || this.muted) return;
    try {
      while (this.nextNoteTime < this.context.currentTime + 0.35) {
        const [midi, beats] = MELODY[this.melodyIndex % MELODY.length];
        const dur = beats * BEAT_SECONDS;
        if (midi > 0) {
          const when = Math.max(0, this.nextNoteTime - this.context.currentTime);
          this.musicNote(midiToFreq(midi), dur, when);
        }
        this.nextNoteTime += dur;
        this.melodyIndex += 1;
      }
    } catch {
      // Music must never break the game.
    }
  }

  musicNote(freq, seconds, when) {
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.5, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }
}
