import { onTick } from "./clock";
import { state } from "./state";
import { params } from "./params";

export type Mix = typeof params.sound;
type Cue = "start" | "hover" | "press" | "navigate" | "work" | "lab" | "command" | "metal" | "assembly" | "chapter" | "discovery" | "dissolve" | "reconstruct" | "slide";
const cues: Record<Cue, number[]> = {
  assembly: [73.42, 220, 440.6], chapter: [146.83, 220], discovery: [293.66, 440, 659.25],
  start: [146.83, 220, 329.63], hover: [659.25], press: [329.63, 493.88],
  navigate: [293.66, 440], work: [220, 440, 554.37], lab: [392, 587.33],
  command: [493.88, 739.99], metal: [110, 330, 551.5],
  dissolve: [293.66, 196.0, 146.83], reconstruct: [146.83, 220, 440, 587.33], slide: [392, 523.25],
};

// Soundings · eight overlapping bars above D2. The ninth stays suspended
// while the bass descends, then the upper voices return in reverse order.
const score = [
  [0, 12, 19, 26, 27], [-2, 10, 17, 24, 26], [-4, 8, 15, 22, 26],
  [-5, 7, 14, 22, 29], [-7, 5, 12, 21, 26], [-4, 8, 15, 22, 26],
  [-2, 10, 17, 24, 29], [0, 7, 15, 22, 26],
];

export function createSound() {
  const ctx = new AudioContext();
  const master = ctx.createGain(), music = ctx.createGain(), effects = ctx.createGain();
  const echo = ctx.createDelay(1), blend = ctx.createGain();
  master.gain.value = music.gain.value = effects.gain.value = 0;
  echo.delayTime.value = 0.39;
  blend.gain.value = 0.21;
  const depthFilter = ctx.createBiquadFilter();
  depthFilter.type = "lowpass";
  depthFilter.frequency.value = 1150;
  depthFilter.Q.value = 0.45;
  const pad = ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, 0.31, 0.12, 0.045, 0.02]));
  const far = ctx.createBiquadFilter();
  far.type = "lowpass";
  far.frequency.value = 940;
  // A short, decorrelated stereo impulse is synthesized once per activation.
  const space = ctx.createConvolver();
  const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.85), ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / samples.length, 3);
    }
  }
  space.buffer = impulse;
  const wash = ctx.createGain();
  wash.gain.value = 0.32;
  music.connect(depthFilter).connect(master);
  depthFilter.connect(space).connect(wash).connect(master);
  effects.connect(space);
  effects.connect(master);
  depthFilter.connect(echo);
  effects.connect(echo);
  echo.connect(far).connect(blend).connect(master);
  master.connect(ctx.destination);

  const tone = (bus: GainNode, hz: number, start: number, attack: number, length: number, level: number, pan: number) => {
    const osc = ctx.createOscillator(), env = ctx.createGain(), stereo = ctx.createStereoPanner();
    osc.frequency.value = hz;
    if (bus === music && length > 10) {
      osc.setPeriodicWave(pad);
      osc.detune.setValueAtTime(-2.2 * pan, start);
      osc.detune.linearRampToValueAtTime(4 * pan, start + attack);
      osc.detune.linearRampToValueAtTime(0, start + length);
    }
    stereo.pan.value = pan;
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(level, start + attack);
    env.gain.exponentialRampToValueAtTime(0.00001, start + length);
    osc.connect(env).connect(stereo).connect(bus);
    osc.onended = () => { osc.disconnect(); env.disconnect(); stereo.disconnect(); };
    osc.start(start);
    osc.stop(start + length);
  };
  let next = 0, bar = 0, last = -1, depthAt = 0, closed = false, enabled = false;
  const mix = (prefs: Mix) => {
    const now = ctx.currentTime;
    enabled = prefs.music && prefs.musicLevel > 0;
    music.gain.setTargetAtTime(prefs.music ? prefs.musicLevel / 100 : 0, now, 0.14);
    effects.gain.setTargetAtTime(prefs.effects ? prefs.effectsLevel / 100 : 0, now, 0.035);
  };
  const off = onTick(() => {
    const now = ctx.currentTime;
    if (!enabled || ctx.state !== "running") return;
    if (now > depthAt) {
      const d = Math.min(1, Math.max(0, state.scroll.smooth));
      const cut = d < 0.85
        ? 1450 - (d / 0.85) * 1070
        : 380 + ((d - 0.85) / 0.15) * 160;
      const w = d < 0.85
        ? 0.22 + (d / 0.85) * 0.22
        : 0.44 + ((d - 0.85) / 0.15) * 0.04;
      depthFilter.frequency.setTargetAtTime(cut, now, 2.1);
      wash.gain.setTargetAtTime(w, now, 2.5);
      depthAt = now + 0.3;
    }
    if (next > now + 0.3) return;
    const at = Math.max(next, now + 0.04);
    const chord = score[bar % score.length];
    const depth = Math.sin(Math.PI * state.scroll.smooth);
    const freq = (n: number) => 73.416 * 2 ** (n / 12);
    chord.forEach((n, i) => {
      const f = freq(n);
      const pan = (i % 2 ? 1 : -1) * i * 0.16;
      const peak = [0.24, 0.15, 0.095, 0.062, 0.035][i];
      tone(music, f, at, 3.4 + i * 0.55, 19, peak, pan);
      tone(music, f * 1.002, at, 4.4 + i * 0.36, 18, peak * 0.55, -pan);
    });
    const accent = chord[2 + bar % 3];
    tone(music, freq(accent + 12), at + 3, 0.5, 5, 0.034 - depth * 0.014, 0.55 * Math.sin(bar * 2));
    tone(music, freq(chord[1]), at + 5.6, 0.12, 2.8, 0.082, -0.18);
    // Subtle 3-note crystalline identity motif (D4 -> A4 -> E5) for small-speaker clarity
    if (bar % 2 === 0) {
      tone(music, 293.66, at + 1.85, 0.14, 2.4, 0.026, -0.26);
      tone(music, 440.0, at + 2.8, 0.14, 2.6, 0.024, 0.22);
      tone(music, 659.25, at + 3.75, 0.18, 3.2, 0.02, 0.08);
    }
    if (bar % 2 === 0) tone(music, freq(chord[3] + 12), at + 6.4, 0.7, 5.7, 0.018, -0.48);
    next = at + 7.5 + 0.4 * Math.sin(bar++ * 1.37);
  });
  const cue = (name: Cue) => {
    const now = ctx.currentTime;
    const minGap = name === "hover" ? 0.32 : (name === "dissolve" || name === "reconstruct") ? 0.95 : name === "slide" ? 0.22 : 0.065;
    if (ctx.state !== "running" || now - last < minGap) return;
    last = now;
    const sustained = name === "assembly" || name === "chapter" || name === "discovery" || name === "dissolve" || name === "reconstruct";
    cues[name].forEach((hz, i) => tone(effects, hz, now + i * (sustained ? 0.13 : 0.055), sustained ? 0.16 : 0.012,
      sustained ? 2.6 : name === "hover" ? 0.24 : name === "press" || name === "slide" ? 0.38 : 1.45,
      (name === "hover" || name === "chapter" ? 0.029 : name === "dissolve" || name === "reconstruct" ? 0.055 : 0.11) / (i + 1), i * 0.2 - 0.15));
  };
  let suspendTimer: ReturnType<typeof setTimeout>;
  let started = false;
  const fade = () => {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.025);
  };
  const resume = async () => {
    clearTimeout(suspendTimer);
    await ctx.resume();
    if (closed || document.hidden || ctx.state !== "running") return false;
    if (!started) {
      started = true;
      master.gain.setValueAtTime(0, ctx.currentTime);
      master.gain.linearRampToValueAtTime(1, ctx.currentTime + params.audioFadeSeconds);
    }
    return true;
  };
  const visibility = () => {
    if (document.hidden) {
      fade();
      suspendTimer = setTimeout(() => { if (!closed && document.hidden) void ctx.suspend(); }, 150);
    } else if (started) void resume().then(ok => {
      if (ok) master.gain.setTargetAtTime(1, ctx.currentTime, 0.12);
    }).catch(() => {});
  };
  const recover = () => {
    if (started && ctx.state !== "running" && !document.hidden) void resume().catch(() => {});
  };
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pointerdown", recover);
  const dispose = () => {
    if (closed) return;
    closed = true;
    off();
    clearTimeout(suspendTimer);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("pointerdown", recover);
    fade();
    setTimeout(() => { void ctx.close(); }, 180);
  };
  return { mix, cue, resume, dispose };
}
