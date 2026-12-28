/* The sounds of the timers, made here instead of loaded: a bell for the rounds, the wooden clapper at ten seconds left,
   short beeps to count down, and a voice that calls. iOS plays and speaks only after a tap, so `wake` is called from the
   tap that starts a session. */
import { state } from './core.ts';

let ctx: AudioContext | null = null, noise: AudioBuffer | null = null, primed = false;

function audio(): AudioContext | null {
  if (!state.settings.sounds) return null;
  try {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

/** iPhone: with "through the silent switch" the sounds play as media, which also pauses the music. */
function session(): void {
  const s: unknown = Reflect.get(navigator, 'audioSession');
  if (typeof s === 'object' && s !== null) try { Reflect.set(s, 'type', state.settings.throughMute ? 'playback' : 'auto'); } catch { /* older Safari */ }
}

/** Called inside the tap that starts something: unlocks sound and voice for the rest of the session. */
export function wake(): void {
  session();
  const c = audio();
  if (c) { const o = c.createOscillator(), g = c.createGain(); g.gain.value = 0; o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.02); }
  if (!primed && 'speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); primed = true; }
}

function tone(c: AudioContext, at: number, freq: number, peak: number, decay: number, type: OscillatorType = 'sine'): void {
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  o.connect(g).connect(c.destination);
  o.start(at); o.stop(at + decay + 0.05);
}

const PARTIALS: Array<[number, number]> = [[1, 0.32], [2.76, 0.16], [5.4, 0.09], [8.93, 0.05]];
/** The ring of a boxing bell: a few partials that are not in tune with each other, dying slowly. */
export function bell(times = 1): void {
  const c = audio();
  if (!c) return;
  for (let k = 0; k < times; k++) {
    const at = c.currentTime + 0.02 + k * 0.34;
    for (const [ratio, peak] of PARTIALS) tone(c, at, 740 * ratio, peak, 1.9 / Math.sqrt(ratio));
  }
}

/** Two dry knocks of wood: ten seconds left. */
export function clap(): void {
  const c = audio();
  if (!c) return;
  if (!noise) {
    noise = c.createBuffer(1, Math.round(c.sampleRate * 0.05), c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  }
  for (const delay of [0, 0.16]) {
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), at = c.currentTime + 0.02 + delay;
    src.buffer = noise; f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 3.5; g.gain.value = 1.6;
    src.connect(f).connect(g).connect(c.destination);
    src.start(at);
  }
}

/** A short beep; higher for the last one. */
export function beep(high = false): void {
  const c = audio();
  if (c) tone(c, c.currentTime + 0.01, high ? 1320 : 880, 0.22, high ? 0.42 : 0.16, 'triangle');
}
/** A soft low tone, for breathing. */
export function hum(freq = 330): void {
  const c = audio();
  if (c) tone(c, c.currentTime + 0.01, freq, 0.12, 0.7);
}

let voices: SpeechSynthesisVoice[] = [];
const loadVoices = () => { if ('speechSynthesis' in window) voices = speechSynthesis.getVoices(); };
loadVoices();
if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', loadVoices);

/** Says a call: strikes in English, the rest in Romanian. */
export function speak(text: string, lang: 'en' | 'ro' = 'en'): void {
  if (!state.settings.voice || !('speechSynthesis' in window) || !text) return;
  const want = lang === 'en' ? 'en-US' : 'ro-RO';
  const u = new SpeechSynthesisUtterance(text);
  u.lang = want; u.rate = state.settings.rate;
  const tag = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-');
  const voice = voices.find((v) => tag(v) === want && v.localService) ?? voices.find((v) => tag(v) === want) ?? voices.find((v) => tag(v).startsWith(lang));
  if (voice) u.voice = voice;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
export const hush = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };

// ---- the screen stays on while a timer runs
let lock: WakeLockSentinel | null = null, wanted = false;
export async function holdScreen(on: boolean): Promise<void> {
  wanted = on;
  try {
    if (on && !lock && 'wakeLock' in navigator) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
    if (!on && lock) { const l = lock; lock = null; await l.release(); }
  } catch { lock = null; }
}
// the lock falls when the app goes to the background; it is taken again when it comes back
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && wanted) void holdScreen(true); });
