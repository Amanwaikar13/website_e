/* Music: plays STORY.music if the file exists, otherwise a gentle,
   generated music-box melody (Web Audio). Never touches the microphone. */
(function () {
  const AC = window.AudioContext || window.webkitAudioContext;

  function Music(src) {
    this.src = src;
    this.mode = null;          // "file" | "synth" | null
    this.on = false;
    this.ctx = null;
    this.audio = null;
    this.onchange = function () {};
    this._timer = null;
  }

  // Must be called synchronously inside a user gesture.
  Music.prototype.unlock = function () {
    if (AC && !this.ctx) {
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0;
        const comp = this.ctx.createDynamicsCompressor();
        this.master.connect(comp).connect(this.ctx.destination);
        this.reverb = this._makeReverb();
        this.reverb.connect(this.master);
      } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    if (this.src && !this.audio) {
      const a = new Audio();
      a.loop = true;
      a.preload = "auto";
      a.volume = 0.55;
      a.src = this.src;
      this.audio = a;
      a.addEventListener("pause", () => {
        // paused by the system (call, other app, headphones unplugged…)
        if (this.mode === "file" && this.on && !this._selfPause) { this.on = false; this.onchange(this.on); }
      });
    }
  };

  Music.prototype.play = function () {
    this.on = true;
    this.onchange(true);
    if (this.mode === "synth") return this._synthStart();
    if (this.audio && this.mode !== "synth") {
      this._selfPause = false;
      const p = this.audio.play();
      if (p && p.then) {
        p.then(() => { this.mode = "file"; })
         .catch((err) => {
           // NotAllowedError = autoplay policy, keep "file" mode but show off
           if (err && err.name === "NotAllowedError" && this.mode === "file") { this.on = false; this.onchange(false); return; }
           this.mode = "synth"; if (this.on) this._synthStart();
         });
      } else { this.mode = "file"; }
      this.audio.addEventListener("error", () => {
        if (this.mode !== "synth") { this.mode = "synth"; if (this.on) this._synthStart(); }
      }, { once: true });
      return;
    }
    this.mode = "synth";
    this._synthStart();
  };

  Music.prototype.pause = function () {
    this.on = false;
    this.onchange(false);
    if (this.mode === "file" && this.audio) { this._selfPause = true; this.audio.pause(); }
    this._synthStop();
  };

  Music.prototype.toggle = function () { this.on ? this.pause() : this.play(); };

  // Try to recover after an interruption (call, Siri, tab switch).
  Music.prototype.recover = function () {
    if (!this.on) return;
    if (this.ctx && this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    if (this.mode === "file" && this.audio && this.audio.paused) {
      this._selfPause = false;
      this.audio.play().catch(() => { this.on = false; this.onchange(false); });
    }
  };

  // Quietly suspend while the page is hidden, without changing user intent.
  Music.prototype.suspend = function () {
    if (this.mode === "file" && this.audio && !this.audio.paused) { this._selfPause = true; this.audio.pause(); }
    if (this.ctx && this.ctx.state === "running") this.ctx.suspend().catch(() => {});
  };

  /* ---------------- generated music-box ---------------- */
  const BPM = 72, BEAT = 60 / BPM, EIGHTH = BEAT / 2;
  // Fmaj7 – Dm7 – Bbmaj7 – Csus4→C   (midi notes)
  const CHORDS = [
    [53, 57, 60, 64], [50, 53, 57, 60], [46, 50, 53, 57], [48, 53, 55, 60],
  ];
  const ARP = [0, 1, 2, 3, 2, 1, 2, 3];          // per bar, eighth notes
  const MELODY = [ // sparse top melody, [bar%4, eighth, midi]
    [0, 0, 77], [0, 4, 76], [1, 0, 74], [1, 5, 72], [2, 0, 74], [2, 4, 77], [3, 0, 76], [3, 6, 72],
  ];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  Music.prototype._makeReverb = function () {
    const ctx = this.ctx, len = Math.floor(ctx.sampleRate * 2.6);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
    }
    const conv = ctx.createConvolver();
    conv.buffer = buf;
    const wet = ctx.createGain(); wet.gain.value = 0.5;
    conv.connect(wet);
    this.dry = ctx.createGain(); this.dry.gain.value = 0.7;
    this.dry.connect(this.master || ctx.destination);
    this._wetIn = conv;
    return wet;
  };

  Music.prototype._bell = function (t, midi, vol) {
    const ctx = this.ctx, f = hz(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    const o1 = ctx.createOscillator(); o1.type = "sine"; o1.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = f * 4.01;
    const g2 = ctx.createGain(); g2.gain.value = 0.12;
    o1.connect(g); o2.connect(g2).connect(g);
    g.connect(this.dry); g.connect(this._wetIn);
    o1.start(t); o2.start(t); o1.stop(t + 2.3); o2.stop(t + 2.3);
  };

  Music.prototype._pad = function (t, notes, dur) {
    const ctx = this.ctx;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.035, t + 1.2);
    g.gain.setValueAtTime(0.035, t + dur - 0.6);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.8);
    lp.connect(g); g.connect(this.dry); g.connect(this._wetIn);
    notes.concat([notes[0] - 12]).forEach((m, i) => {
      const o = ctx.createOscillator();
      o.type = i === notes.length ? "sine" : "triangle";
      o.frequency.value = hz(m);
      o.detune.value = (i % 2 ? 6 : -6);
      o.connect(lp); o.start(t); o.stop(t + dur + 1);
    });
  };

  Music.prototype._synthStart = function () {
    if (!this.ctx) return;
    const ctx = this.ctx;
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.9, now + 2);
    if (this._timer) return;
    this._next = now + 0.15;
    this._bar = this._bar || 0;
    const barDur = EIGHTH * 8;
    const tick = () => {
      while (this._next < ctx.currentTime + 0.6) {
        const t = this._next, ci = this._bar % 4, chord = CHORDS[ci];
        this._pad(t, chord, barDur);
        ARP.forEach((n, i) => {
          this._bell(t + i * EIGHTH, chord[n] + 12, i === 0 ? 0.11 : 0.07);
        });
        if (this._bar >= 4) {
          MELODY.forEach(([b, e, m]) => { if (b === ci) this._bell(t + e * EIGHTH, m, 0.09); });
        }
        this._bar++;
        this._next += barDur;
      }
    };
    tick();
    this._timer = setInterval(tick, 200);
  };

  Music.prototype._synthStop = function () {
    if (!this.ctx || !this._timer) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 0.8);
    clearInterval(this._timer); this._timer = null;
  };

  window.Music = Music;
})();
