// ============================================================================
// GATEKEEPER OF IRONKEEP — Procedural Web Audio API Medieval Sound Engine
// Cozy medieval tavern/guardhouse lute soundtrack + tactile stamp, parchment,
// iron chains, horn, loupe scan & victory SFX with separate Music/SFX mixer.
// ============================================================================

window.Gatekeeper = window.Gatekeeper || {};

(function (GK) {
  class GuardhouseAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.masterGain = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.bgmVolume = 0.7;
      this.sfxVolume = 0.85;
      try {
        const saved = JSON.parse(localStorage.getItem('gatekeeper_audio_prefs') || '{}');
        if (typeof saved.bgmVolume === 'number') this.bgmVolume = Math.max(0, Math.min(1, saved.bgmVolume));
        if (typeof saved.sfxVolume === 'number') this.sfxVolume = Math.max(0, Math.min(1, saved.sfxVolume));
      } catch (_) {}
      this.noiseBuffer = null;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.bgmPlaying = false;
      this.horrorTimer = null;
      this.horrorPlaying = false;
    }

    init() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return;
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = this.muted ? 0 : 0.36;
          this.masterGain.connect(this.ctx.destination);

          this.bgmGain = this.ctx.createGain();
          this.bgmGain.gain.value = this.bgmVolume;
          this.bgmGain.connect(this.masterGain);

          // Warm low-pass filter dedicated to mellow acoustic lute/harp BGM
          this.luteFilter = this.ctx.createBiquadFilter();
          this.luteFilter.type = 'lowpass';
          this.luteFilter.frequency.value = 1050;
          this.luteFilter.Q.value = 0.7;
          this.luteFilter.connect(this.bgmGain);

          this.sfxGain = this.ctx.createGain();
          this.sfxGain.gain.value = this.sfxVolume;
          this.sfxGain.connect(this.masterGain);

          const len = Math.max(1, Math.floor(this.ctx.sampleRate * 0.8));
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
          this.noiseBuffer = buf;
        }
        if (this.ctx.state === 'suspended') {
          const r = this.ctx.resume();
          if (r && r.catch) r.catch(() => {});
        }
      } catch (_) {}
    }

    toggleMute() {
      this.muted = !this.muted;
      try {
        if (this.masterGain && this.ctx) {
          this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.36, this.ctx.currentTime, 0.02);
        }
      } catch (_) {}
      return this.muted;
    }

    setBgmVolume(v) {
      this.bgmVolume = Math.max(0, Math.min(1, Number(v) || 0));
      try {
        if (this.bgmGain && this.ctx) this.bgmGain.gain.setTargetAtTime(this.bgmVolume, this.ctx.currentTime, 0.02);
        localStorage.setItem('gatekeeper_audio_prefs', JSON.stringify({ bgmVolume: this.bgmVolume, sfxVolume: this.sfxVolume }));
      } catch (_) {}
    }

    setSfxVolume(v) {
      this.sfxVolume = Math.max(0, Math.min(1, Number(v) || 0));
      try {
        if (this.sfxGain && this.ctx) this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.02);
        localStorage.setItem('gatekeeper_audio_prefs', JSON.stringify({ bgmVolume: this.bgmVolume, sfxVolume: this.sfxVolume }));
      } catch (_) {}
    }

    _bus(bus) { return bus === 'bgm' ? (this.bgmGain || this.masterGain) : (this.sfxGain || this.masterGain); }

    _tone(type, f1, f2, dur, peak = 0.18, delay = 0, bus = 'sfx') {
      const dest = this._bus(bus);
      if (this.muted || !this.ctx || !dest || this.ctx.state === 'closed') return;
      try {
        const now = this.ctx.currentTime + Math.max(0, delay);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(25, f1), now);
        if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(Math.max(25, f2), now + dur);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(Math.max(0.002, peak), now + Math.min(0.015, dur * 0.3));
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(g);
        g.connect(dest);
        osc.onended = () => { try { osc.disconnect(); g.disconnect(); } catch (_) {} };
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch (_) {}
    }

    _noise(dur, freq = 1400, peak = 0.18, delay = 0, bus = 'sfx') {
      const dest = this._bus(bus);
      if (this.muted || !this.ctx || !dest || !this.noiseBuffer || this.ctx.state === 'closed') return;
      try {
        const now = this.ctx.currentTime + Math.max(0, delay);
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.setValueAtTime(freq, now);
        flt.Q.value = 1.2;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(peak, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(flt);
        flt.connect(g);
        g.connect(dest);
        src.onended = () => { try { src.disconnect(); flt.disconnect(); g.disconnect(); } catch (_) {} };
        src.start(now, 0, Math.min(dur + 0.02, 0.78));
      } catch (_) {}
    }

    // ==================== GUARDHOUSE SFX ====================
    playHorn() {
      this.init();
      this._tone('sawtooth', 196, 293.66, 0.28, 0.12, 0);
      this._tone('triangle', 293.66, 293.66, 0.34, 0.16, 0.14);
    }

    playParchment() {
      this.init();
      this._noise(0.11, 2800, 0.14);
      this._noise(0.08, 3600, 0.1, 0.05);
    }

    playTalk() {
      this.init();
      const base = 240 + Math.random() * 140;
      this._tone('triangle', base, base * 1.15, 0.07, 0.12, 0);
      this._tone('triangle', base * 0.9, base * 1.05, 0.07, 0.1, 0.07);
    }

    playLoupeScan(isForged) {
      this.init();
      this._tone('sine', 780, 1240, 0.12, 0.14, 0);
      if (isForged) {
        this._tone('sawtooth', 260, 140, 0.22, 0.16, 0.1);
      } else {
        this._tone('triangle', 880, 1318.5, 0.16, 0.15, 0.09);
      }
    }

    playStamp(kind) {
      this.init();
      // Heavy wooden wax stamp thud
      this._tone('sine', 135, 42, 0.14, 0.34, 0);
      this._noise(0.08, 900, 0.24, 0);
      if (kind === 'approve') {
        this._tone('triangle', 523.25, 783.99, 0.16, 0.16, 0.06);
      } else if (kind === 'deny') {
        this._tone('sawtooth', 320, 210, 0.18, 0.14, 0.06);
      } else if (kind === 'dungeon') {
        // Iron dungeon chain rattle!
        this._noise(0.16, 3200, 0.22, 0.08);
        this._tone('square', 460, 220, 0.14, 0.1, 0.09);
        this._noise(0.16, 2600, 0.2, 0.2);
      }
    }

    playVerdict(isCorrect) {
      this.init();
      if (isCorrect) {
        this._tone('triangle', 659.25, 880, 0.12, 0.16, 0.14);
        this._tone('sine', 880, 1318.5, 0.18, 0.15, 0.22);
      } else {
        this._tone('sawtooth', 220, 145, 0.24, 0.18, 0.14);
        this._tone('sawtooth', 180, 110, 0.28, 0.16, 0.24);
      }
    }

    playAchievement() {
      this.init();
      [587.33, 880, 1174.66, 1479.98].forEach((n, i) => this._tone('triangle', n, n, 0.16, 0.15, i * 0.07));
    }

    playVictory() {
      this.init();
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => this._tone('triangle', n, n, 0.24, 0.18, i * 0.1));
    }

    playGameOver() {
      this.init();
      [349.23, 311.13, 277.18, 220].forEach((n, i) => this._tone('sawtooth', n, n * 0.94, 0.26, 0.15, i * 0.14));
    }

    _pluck(freq, dur = 0.65, peak = 0.045, delay = 0) {
      const dest = this.luteFilter || this.bgmGain || this.masterGain;
      if (this.muted || !this.ctx || !dest || this.ctx.state === 'closed') return;
      try {
        const now = this.ctx.currentTime + Math.max(0, delay);
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, now);
        osc2.frequency.setValueAtTime(freq * 2, now);
        const g2 = this.ctx.createGain();
        g2.gain.value = 0.16;

        g.gain.setValueAtTime(0.0008, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

        osc1.connect(g);
        osc2.connect(g2);
        g2.connect(g);
        g.connect(dest);
        osc1.onended = () => { try { osc1.disconnect(); osc2.disconnect(); g2.disconnect(); g.disconnect(); } catch (_) {} };
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + dur + 0.03);
        osc2.stop(now + dur + 0.03);
      } catch (_) {}
    }

    startBGM() {
      this.init();
      this.stopHorrorDrone();
      if (this.bgmPlaying) return;
      this.bgmPlaying = true;
      this.bgmStep = 0;
      this.bgmTimer = setInterval(() => {
        if (document.hidden || this.muted || !this.ctx || this.ctx.state !== 'running') return;
        this._tickLuteBGM(this.bgmStep++);
      }, 360);
    }

    _tickLuteBGM(step) {
      // Relaxed 4-section (64-step = ~23s) cozy medieval harp/lute progression
      // with gentle rests and B-cycle variation (~46s full musical arc!)
      const idx = step % 64;
      const cycleB = Math.floor(step / 64) % 2 === 1;
      const bar = Math.floor(idx / 8); // 8 bars (Dm - F - C - Am - Bb - F - Gm - A/Dm)
      const beat = idx % 8;

      // Soft warm chord roots & arpeggio fifths
      const chords = [
        [146.83, 220.00, 293.66], // Dm
        [174.61, 261.63, 349.23], // F
        [130.81, 196.00, 261.63], // C
        [110.00, 164.81, 220.00], // Am
        [116.54, 174.61, 233.08], // Bb
        [174.61, 220.00, 349.23], // F
        [196.00, 233.08, 293.66], // Gm
        [146.83, 220.00, 293.66]  // Dm (rest)
      ];
      const ch = chords[bar];

      // Gentle sparse harp accompaniment (plenty of breathing room!)
      if (beat === 0) this._pluck(ch[0], 1.4, 0.048);
      else if (beat === 2) this._pluck(ch[1], 1.0, 0.03);
      else if (beat === 4) this._pluck(ch[2], 1.1, 0.028);
      else if (beat === 6 && bar % 2 === 0) this._pluck(ch[1], 0.85, 0.022);

      // Calm, breathing medieval melody across 8 bars (0 = peaceful silence)
      const melodyA = [
        // Bar 0 (Dm)                  Bar 1 (F)
        440.00, 0, 523.25, 0, 587.33, 0, 0, 0,
        523.25, 0, 440.00, 0, 349.23, 0, 0, 0,
        // Bar 2 (C)                   Bar 3 (Am)
        392.00, 0, 440.00, 523.25, 0, 0, 392.00, 0,
        329.63, 0, 0, 0, 0, 0, 0, 0,
        // Bar 4 (Bb)                  Bar 5 (F)
        466.16, 0, 440.00, 0, 349.23, 0, 392.00, 0,
        440.00, 0, 0, 0, 523.25, 0, 0, 0,
        // Bar 6 (Gm)                  Bar 7 (Dm peaceful cadence)
        587.33, 0, 523.25, 0, 440.00, 0, 392.00, 0,
        293.66, 0, 0, 0, 0, 0, 0, 0
      ];

      const melodyB = [
        // Gentle higher harp variation on Cycle B with extra breathing space
        587.33, 0, 0, 523.25, 440.00, 0, 0, 0,
        698.46, 0, 659.25, 0, 523.25, 0, 0, 0,
        523.25, 0, 0, 392.00, 440.00, 0, 0, 0,
        440.00, 0, 329.63, 0, 0, 0, 0, 0,
        587.33, 0, 466.16, 0, 440.00, 0, 0, 0,
        523.25, 0, 440.00, 0, 349.23, 0, 0, 0,
        392.00, 0, 440.00, 466.16, 440.00, 0, 329.63, 0,
        293.66, 0, 0, 0, 0, 0, 0, 0
      ];

      const note = cycleB ? melodyB[idx] : melodyA[idx];
      if (note > 0) {
        this._pluck(note, 0.95, 0.036);
      }
    }

    stopBGM() {
      this.bgmPlaying = false;
      if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
    }

    // ==================== 3D HORROR DUNGEON AUDIO ====================
    playStep() {
      this.init();
      this._noise(0.05, 520, 0.08);
      this._tone('sine', 95, 55, 0.06, 0.08);
    }

    playKeyPickup() {
      this.init();
      [783.99, 1046.5, 1318.5, 1567.98].forEach((n, i) => this._tone('triangle', n, n, 0.18, 0.16, i * 0.055));
    }

    playHeartbeat(intensity = 0.5) {
      this.init();
      const vol = Math.max(0.06, Math.min(0.36, 0.08 + intensity * 0.28));
      this._tone('sine', 64, 34, 0.14, vol, 0);
      this._tone('sine', 56, 30, 0.16, vol * 0.8, 0.15);
    }

    playHeavyStomp(intensity = 0.5) {
      this.init();
      const vol = Math.max(0.05, Math.min(0.36, 0.06 + intensity * 0.3));
      // Heavy booming stone footfall + faint rusted iron chain clink
      this._tone('sine', 78, 28, 0.22, vol, 0);
      this._noise(0.11, 320, vol * 0.7, 0);
      if (intensity > 0.25) {
        this._noise(0.12, 3100, vol * 0.28, 0.05);
      }
    }

    playJumpscare() {
      this.init();
      // PHASE 1 (0.00s-0.50s): Ear-piercing multi-layer nightmare shriek + distorted slam
      this._tone('sawtooth', 165, 22, 0.95, 0.48, 0);
      this._tone('sawtooth', 120, 20, 1.0, 0.45, 0.05);
      this._tone('sawtooth', 760, 1680, 0.18, 0.38, 0);
      this._tone('sawtooth', 1680, 310, 0.72, 0.38, 0.14);
      this._tone('square', 1120, 460, 0.6, 0.34, 0.02);
      this._tone('sawtooth', 2080, 720, 0.52, 0.28, 0.03);
      this._tone('square', 590, 1340, 0.38, 0.3, 0.09);
      this._noise(0.82, 2400, 0.45, 0);
      this._noise(0.65, 920, 0.42, 0.04);
      this._noise(0.5, 4200, 0.35, 0.12);

      // PHASE 2 (0.48s): Heavy brutal axe-chop impact + haunting ringing tinnitus fade!
      this._tone('sine', 130, 18, 0.55, 0.48, 0.48);
      this._noise(0.28, 1200, 0.4, 0.48);
      this._tone('triangle', 1420, 620, 0.32, 0.18, 0.49);
      this._tone('sine', 2650, 2580, 1.6, 0.055, 0.55);
    }

    startHorrorDrone() {
      this.init();
      this.stopBGM();
      if (this.horrorPlaying) return;
      this.horrorPlaying = true;
      let tick = 0;

      const triggerHorrorPulse = () => {
        if (document.hidden || this.muted || !this.ctx || this.ctx.state !== 'running') return;
        // 1) Deep unsettling dissonant minor-second beating sub-drone (38.9Hz vs 41.2Hz)
        const baseFreq = (tick % 4 < 2) ? 38.89 : 36.71;
        this._tone('sawtooth', baseFreq, baseFreq * 0.985, 1.45, 0.075, 0, 'bgm');
        this._tone('sine', baseFreq * 1.06, baseFreq * 1.04, 1.45, 0.07, 0, 'bgm');

        // 2) Tritone dread swell (devil's interval)
        if (tick % 2 === 0) {
          this._tone('triangle', baseFreq * 2.828, baseFreq * 2.75, 1.3, 0.045, 0.15, 'bgm');
        }

        // 3) Creepy ghost wind / breath whisper
        this._noise(0.95, 420 + (tick % 3) * 160, 0.055, 0.05, 'bgm');

        // 4) Eerie high-pitched horror violin screech or distant metal chain rattle
        if (tick % 5 === 2) {
          // High dissonant violin scrape
          this._tone('sawtooth', 880, 932.33, 0.85, 0.032, 0.2, 'bgm');
          this._tone('sawtooth', 928, 865, 0.9, 0.028, 0.25, 'bgm');
        } else if (tick % 4 === 3) {
          // Distant dungeon iron chain rattle + dark chime
          this._noise(0.18, 3400, 0.06, 0.1, 'bgm');
          this._noise(0.16, 2900, 0.05, 0.26, 'bgm');
          this._tone('sine', 233.08, 220, 0.6, 0.04, 0.12, 'bgm');
        }
        tick++;
      };

      triggerHorrorPulse();
      this.horrorTimer = setInterval(triggerHorrorPulse, 1100);
    }

    playRageRoar() {
      this.init();
      // Terrifying demonic rage roar + thunderous iron gate slam when Executioner gets enraged!
      this._tone('sawtooth', 190, 48, 0.95, 0.38, 0);
      this._tone('sawtooth', 215, 56, 0.95, 0.34, 0.04);
      this._tone('square', 92, 34, 1.05, 0.36, 0);
      this._noise(0.85, 680, 0.32, 0);
      this._tone('sawtooth', 880, 310, 0.5, 0.18, 0.12);
    }

    startEnragedChaseMusic() {
      this.init();
      this.stopBGM();
      this.stopHorrorDrone();
      this.horrorPlaying = true;
      let step = 0;

      // Relentless 165 BPM horror chase ostinato: pounding war drums + shrieking chromatic strings!
      const chaseRiff = [
        110.0, 116.54, 110.0, 103.83, 110.0, 116.54, 146.83, 138.59,
        110.0, 116.54, 110.0, 103.83, 155.56, 146.83, 138.59, 116.54
      ];

      const tickChase = () => {
        if (document.hidden || this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const idx = step % chaseRiff.length;
        const note = chaseRiff[idx];

        // Relentless driving horror bassline
        this._tone('sawtooth', note, note * 0.99, 0.16, 0.12, 0, 'bgm');
        this._tone('square', note * 0.5, note * 0.49, 0.17, 0.09, 0, 'bgm');

        // Pounding terror kick drum on every 2nd step
        if (idx % 2 === 0) {
          this._tone('sine', 115, 32, 0.14, 0.24, 0, 'bgm');
        }
        // Metallic chain / snare slash on offbeats
        if (idx % 4 === 2) {
          this._noise(0.09, 2600, 0.13, 0, 'bgm');
        }
        // Psycho-style high dissonant horror violin stabs!
        if (idx === 0 || idx === 6 || idx === 12) {
          const shriek = idx === 12 ? 932.33 : 880;
          this._tone('sawtooth', shriek, shriek * 1.03, 0.14, 0.08, 0, 'bgm');
          this._tone('sawtooth', shriek * 1.06, shriek * 1.04, 0.14, 0.075, 0.01, 'bgm');
        }
        step++;
      };

      tickChase();
      this.horrorTimer = setInterval(tickChase, 178);
    }

    stopHorrorDrone() {
      this.horrorPlaying = false;
      if (this.horrorTimer) { clearInterval(this.horrorTimer); this.horrorTimer = null; }
    }
  }

  GK.Audio = new GuardhouseAudio();
})(window.Gatekeeper);
