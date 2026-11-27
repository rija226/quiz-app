// Browser-only: sound effects (Web Audio, no files) and vibration, switchable in Postavke.
export type Prefs = { sound: boolean; vibration: boolean };

const KEY = 'opce-neznanje:postavke';
const DEFAULTS: Prefs = { sound: true, vibration: true };

export function getPrefs(): Prefs {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return DEFAULTS;
  }
}

export const setPrefs = (p: Prefs) => localStorage.setItem(KEY, JSON.stringify(p));

const TONES = { lock: [440], correct: [660, 880], wrong: [247, 185], perfect: [523, 659, 784, 1047] };
const BUZZ = { lock: 15, correct: 40, wrong: [60, 40, 60], perfect: [40, 30, 40, 30, 80] };

let ctx: AudioContext | undefined;

export function feedback(kind: keyof typeof TONES) {
  const prefs = getPrefs();
  if (prefs.vibration) navigator.vibrate?.(BUZZ[kind]);
  if (!prefs.sound) return;
  ctx ??= new AudioContext();
  const start = ctx.currentTime;
  TONES[kind].forEach((freq, i) => {
    const t = start + i * 0.09;
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(t);
    osc.stop(t + 0.22);
  });
}
