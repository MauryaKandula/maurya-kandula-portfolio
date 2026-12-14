import { onTick } from "./clock";
import { params } from "./params";

export type Mix = typeof params.sound;
type Cue = "start" | "hover" | "press" | "navigate" | "work" | "lab" | "command" | "metal";
const cues: Record<Cue, number[]> = {
  start: [220, 329.63, 493.88], hover: [659.25], press: [329.63, 493.88],
  navigate: [293.66, 440], work: [220, 440, 554.37], lab: [392, 587.33],
  command: [493.88, 739.99], metal: [110, 330, 551.5],
};

// Voicings in semitones above A1. Overlapping attacks keep the low voice continuous.
const score = [
  [0, 12, 19, 26, 27], [-4, 12, 19, 24, 31], [3, 10, 19, 26, 34],
  [-2, 10, 17, 24, 26], [0, 7, 15, 22, 31], [5, 12, 21, 26, 33],
];

export function createSound() {
  const ctx = new AudioContext();
  const master = ctx.createGain(), music = ctx.createGain(), effects = ctx.createGain();
  const echo = ctx.createDelay(1), blend = ctx.createGain();
  master.gain.value = music.gain.value = effects.gain.value = 0;
  echo.delayTime.value = 0.39;
  blend.gain.value = 0.21;
  music.connect(master);
  effects.connect(master);
  music.connect(echo);
  effects.connect(echo);
  echo.connect(blend).connect(master);
  master.connect(ctx.destination);

  const tone = (bus: GainNode, hz: number, start: number, attack: number, length: number, level: number, pan: number) => {
    const osc = ctx.createOscillator(), env = ctx.createGain(), stereo = ctx.createStereoPanner();
    osc.frequency.value = hz;
    stereo.pan.value = pan;
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(level, start + attack);
    env.gain.exponentialRampToValueAtTime(0.00001, start + length);
    osc.connect(env).connect(stereo).connect(bus);
    osc.onended = () => { osc.disconnect(); env.disconnect(); stereo.disconnect(); };
    osc.start(start);
    osc.stop(start + length);
  };
  let next = 0, bar = 0, last = -1, closed = false, enabled = false;
  const mix = (prefs: Mix) => {
    const now = ctx.currentTime;
    enabled = prefs.music && prefs.musicLevel > 0;
    music.gain.setTargetAtTime(prefs.music ? prefs.musicLevel / 100 : 0, now, 0.14);
    effects.gain.setTargetAtTime(prefs.effects ? prefs.effectsLevel / 100 : 0, now, 0.035);
  };
  const off = onTick(() => {
    const now = ctx.currentTime;
    if (!enabled || ctx.state !== "running" || next > now + 0.3) return;
    const at = Math.max(next, now + 0.04);
    const chord = score[bar % score.length];
    const freq = (n: number) => 55 * 2 ** (n / 12);
    chord.forEach((n, i) => {
      const f = freq(n);
      const pan = (i % 2 ? 1 : -1) * i * 0.16;
      const peak = [0.23, 0.14, 0.085, 0.048, 0.026][i];
      tone(music, f, at, 3.4 + i * 0.55, 19, peak, pan);
      tone(music, f * 1.002, at, 4.4 + i * 0.36, 18, peak * 0.55, -pan);
    });
    const accent = chord[2 + bar % 3];
    tone(music, freq(accent + 12), at + 3, 0.5, 5, 0.029, 0.55 * Math.sin(bar * 2));
    tone(music, freq(chord[1]), at + 5.6, 0.12, 2.8, 0.082, -0.18);
    next = at + 8 + 0.6 * Math.sin(bar++ * 1.37);
  });
  const cue = (name: Cue) => {
    const now = ctx.currentTime;
    if (ctx.state !== "running" || now - last < (name === "hover" ? 0.32 : 0.065)) return;
    last = now;
    cues[name].forEach((hz, i) => tone(effects, hz, now + i * 0.055, 0.012,
      name === "hover" ? 0.24 : name === "press" ? 0.42 : 1.45,
      (name === "hover" ? 0.035 : 0.12) / (i + 1), i * 0.2 - 0.15));
  };
  let suspendTimer: ReturnType<typeof setTimeout>;
  const fade = () => master.gain.setTargetAtTime(0, ctx.currentTime, 0.025);
  const resume = async () => {
    clearTimeout(suspendTimer);
    await ctx.resume();
    if (!closed && !document.hidden) master.gain.setTargetAtTime(1, ctx.currentTime, 0.08);
  };
  const visibility = () => {
    if (document.hidden) {
      fade();
      suspendTimer = setTimeout(() => { if (!closed && document.hidden) void ctx.suspend(); }, 150);
    } else void resume().catch(() => {});
  };
  const recover = () => {
    if (ctx.state !== "running" && !document.hidden) void resume().catch(() => {});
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
