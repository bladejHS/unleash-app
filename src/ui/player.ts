/* The timer that runs a session over the page: rounds with the bell, the clapper and the caller; sets with their
   targets; the book's lifting days with kilograms, reps and effort; holds; the tests and the chain of the four
   exercises; the pieces of the kilometre and its stopwatch; routines move by move; breathing; the jog. At the end it
   asks how it went and saves, then moves what the session earned: a variation, a step of the jog, a new maximum. */
import { barOf } from '../data/lifts.ts';
import { checklistFor } from '../logic/book.ts';
import { savedPack } from '../logic/bookstore.ts';
import { comboFigure, moveFigure } from './figure.ts';
import { comboById, FOOT_MOVES, gapAfter, isKick, isKnee, isPunch, NUMBERS, pickNext, poolFor, REACT_GAP, ROPE_MOVES, type Combo } from '../logic/combos.ts';
import { exerciseById } from '../logic/exercises.ts';
import { backoffKg, correctSet, e1rm, isRecord as liftRecord, lastDone, loadOf, ro, warmupSets, type SetLog, type Suggestion } from '../logic/lifting.ts';
import { KNEE_SORE, nextRunStage, runSplit } from '../logic/plan.ts';
import { FROM_TEXT, liftDay, TECH_TEXT, type LiftPlan } from '../logic/ppl.ts';
import { paceFrom, paceText, TEST_NAMES } from '../logic/prep.ts';
import { earnedNext, isRecord, lastLog, tooHard } from '../logic/progress.ts';
import { rebuildLift, rebuildWorkout, reactPick, type LiftInfo, type Phase, type Session } from '../logic/session.ts';
import { newId } from '../logic/store.ts';
import { suggestRow } from '../logic/system.ts';
import { clock } from '../logic/time.ts';
import { lapSpread } from '../logic/athletic.ts';
import type { Entry, ExLog, LapLog, LiftLog, PrepLog, TestId } from '../logic/types.ts';
import { beep, bell, clap, holdScreen, hum, hush, speak, wake } from './audio.ts';
import { act, isArmed, render, save, state, today, twice } from './core.ts';
import { el, esc, haptic, patch } from './dom.ts';
import { ICON } from './icons.ts';

interface Call { key: string; big: string; seq: string[]; note: string; react: boolean }
interface Run {
  s: Session;
  i: number;
  /** performance.now() when the phase started, moved forward by pauses. */
  t0: number;
  paused: number | null;
  /** Seconds of the phases already behind. */
  spent: number;
  /** A hold or a stopwatch that is counting. */
  armed: boolean;
  call: Call | null;
  nextCall: number;
  prev: string | null;
  pool: Combo[] | null;
  fired: Set<string>;
  results: Map<string, ExLog>;
  reps: number;
  score: number;
  /** Work phases completed. */
  done: number;
  end: boolean;
  rpe: number | null;
  knee: number | null;
  note: string;
  /** A line shown in the next rest: a record, a level reached, a weight corrected. */
  flash: string;
  lowered: Set<string>;
  /** The lifting day: the sets typed, the weight for the next set and the advice, each by row of the day. */
  lifts: Map<number, LiftLog>;
  kg: Map<number, number>;
  sug: Map<number, Suggestion>;
  lreps: number;
  lrpe: number | null;
  open: 'how' | 'swap' | null;
  /** The reps work, set by set. */
  prep: PrepLog[];
  /** The kilometre test: Date.now() at the start, then the seconds. */
  trialAt: number;
  trial: number | null;
  /** The timed pieces of a running session. */
  laps: LapLog[];
}

let run: Run | null = null, loop = 0;
const box = el('player');
export const isPlaying = () => run !== null;

const phaseOf = (r: Run): Phase | undefined => r.s.phases[r.i];
const elapsed = (r: Run): number => ((r.paused ?? performance.now()) - r.t0) / 1000;
const lengthOf = (p: Phase): number => (p.tag === 'hold' ? p.set?.target ?? 0 : p.sec);
const rowOf = (r: Run, row: number): LiftPlan | undefined => r.s.lift?.rows.find((x) => x.row === row);
const COUNTED: ReadonlySet<string> = new Set(['ready', 'rest', 'move', 'run', 'walk', 'cold', 'warm', 'hold']);
/** Tapped through, not timed: no pause, a skip of their own. */
const TAPPED: ReadonlySet<string> = new Set(['set', 'count', 'lift', 'score', 'trial', 'lap']);
const QUARTERS: Array<[number, string]> = [[0.25, 'Un sfert'], [0.5, 'Jumătate'], [0.75, 'Ultimul sfert']];
/** The last ten seconds of a round or a piece turn the screen red, as the light of a gym timer; not on short work, which
    would be red half the time. */
const isFinal = (r: Run, p: Phase): boolean => p.tag === 'work' && p.sec >= 30 && p.sec - elapsed(r) <= 10;
/** The clock, sized by how many characters it has, so that 45:00 fits as well as 2:45. */
const faceHtml = (text: string): string => `<div class="p-clock" id="pclock" data-len="${text.length}">${text}</div>`;

export function play(s: Session): void {
  if (!s.phases.length) return;
  wake();
  run = {
    s, i: 0, t0: performance.now(), paused: null, spent: 0, armed: false, call: null, nextCall: 3, prev: null, pool: null, fired: new Set(),
    results: new Map(), reps: 0, score: 0, done: 0, end: false, rpe: null, knee: null, note: '', flash: '', lowered: new Set(),
    lifts: new Map(), kg: new Map(), sug: new Map(), lreps: 0, lrpe: null, open: null, prep: [], trialAt: 0, trial: null, laps: [],
  };
  enter(0);
  box.classList.add('on');
  document.documentElement.classList.add('held');
  for (const id of ['app', 'nav']) { const x = document.getElementById(id); if (x) x.inert = true; }
  void holdScreen(true);
  paintPlayer();
  box.querySelector<HTMLElement>('.pv')?.focus({ preventScroll: true });
  window.clearInterval(loop);
  loop = window.setInterval(tick, 100);
}

function close(): void {
  run = null;
  window.clearInterval(loop);
  hush();
  void holdScreen(false);
  box.classList.remove('on');
  document.documentElement.classList.remove('held');
  for (const id of ['app', 'nav']) { const x = document.getElementById(id); if (x) x.inert = false; }
  box.innerHTML = '';
  render();
}

/** A set of the lifting day begins: the weight from last time and the advice, the reps of the set before. */
function primeLift(r: Run, info: LiftInfo): void {
  const x = rowOf(r, info.row);
  if (!x) return;
  r.open = null; r.lrpe = null;
  if (!r.kg.has(x.row)) {
    const last = lastDone(x.lift.id, x.rx.reps, state.log), sug = suggestRow(x, last?.sets, state.settings.dbMax);
    r.sug.set(x.row, sug);
    r.kg.set(x.row, sug.kg ?? last?.sets[0]?.kg ?? 0);
  }
  const before = r.lifts.get(x.row)?.sets.at(-1), aim = Number(/\d+/.exec(r.sug.get(x.row)?.reps ?? '')?.[0] ?? 0);
  r.lreps = before ? before.reps : aim > 0 ? aim : Math.round((x.rx.reps[0] + x.rx.reps[1]) / 2);
}

/** A phase begins; `over` is the time already past its start when the app was away. */
function enter(over: number): void {
  const r = run, p = r && phaseOf(r);
  if (!r || !p) return;
  r.t0 = performance.now() - over * 1000;
  r.fired.clear(); r.call = null; r.armed = false; r.prev = null;
  r.nextCall = p.calls === 'react' ? 2.5 : 3;
  r.pool = p.calls === 'combo' ? poolFor(p.theme ?? 'basics', r.s.opts, r.s.mode === 'bag') : p.calls === 'only' ? [comboById(r.s.only ?? '')].filter((c): c is Combo => c !== undefined) : null;
  if (p.set) r.reps = p.set.target;
  if (p.score) r.reps = p.score.target;
  if (p.lift) primeLift(r, p.lift);
  if (p.tag === 'lap') r.armed = true;
  if (p.tag !== 'rest') r.flash = '';
  if (over > 1.5) return;
  if (p.bell) bell(1);
  if (p.say) speak(p.say, p.lang ?? 'en');
  else if (p.tag === 'rest' && r.s.kind === 'rounds' && p.sub) speak(`Pauză. ${p.sub}`, 'ro');
}

/** The phase is over: what it gave is kept, and the next one starts. */
function leave(r: Run, p: Phase, used: number, full: boolean, over = 0): void {
  if (p.tag === 'work' && (full || used >= p.sec * 0.5)) r.done++;
  if (p.tag === 'hold' && p.set) keepSet(r, p, Math.round(used));
  r.spent += used;
  if (full && over < 1.5) {
    if (p.bell) bell(p.tag === 'work' ? 2 : 1);
    else if (COUNTED.has(p.tag)) beep(true);
  }
  r.i++;
  if (r.i >= r.s.phases.length) { finish(); return; }
  const next = phaseOf(r);
  enter(next && next.sec > 0 && next.tag !== 'hold' ? over : 0);
  haptic(p.tag === 'work');
  paintPlayer();
}

function tick(): void {
  const r = run;
  if (!r || r.end || r.paused !== null) return;
  const p = phaseOf(r);
  if (!p || ((p.tag === 'hold' || p.tag === 'trial') && !r.armed)) return;
  const t = elapsed(r), sec = lengthOf(p);
  if (sec > 0 && t >= sec) { leave(r, p, sec, true, t - sec); return; }
  const left = sec - t;
  if (sec >= 5 && COUNTED.has(p.tag)) for (const k of [3, 2, 1]) if (left <= k && !r.fired.has(`b${k}`)) { r.fired.add(`b${k}`); beep(); }
  if (p.clap && left <= 10 && !r.fired.has('clap')) { r.fired.add('clap'); clap(); }
  if (p.sides && t >= sec / 2 && !r.fired.has('half')) { r.fired.add('half'); beep(true); speak('Schimbă partea', 'ro'); paintPlayer(); }
  if (p.quarters && sec > 0) for (const [k, words] of QUARTERS) if (t >= sec * k && !r.fired.has(words)) { r.fired.add(words); beep(true); speak(words, 'ro'); }
  if (p.half && sec >= 20 && t >= sec / 2 && !r.fired.has('mid')) { r.fired.add('mid'); beep(true); speak('Jumătate', 'ro'); }
  if (p.pre && sec >= 10 && left <= 5 && !r.fired.has('pre')) { r.fired.add('pre'); speak(p.pre, 'ro'); }
  if (p.tag === 'trial') { const m = Math.floor(t / 60); if (m >= 1 && !r.fired.has(`m${m}`)) { r.fired.add(`m${m}`); beep(true); speak(m === 1 ? 'Un minut' : `${m} minute`, 'ro'); } }
  if (p.splits) for (const x of p.splits) if (t >= x.at && !r.fired.has(`s${x.at}`)) { r.fired.add(`s${x.at}`); beep(true); speak(x.say, 'ro'); }
  if (p.tag === 'breath') breathe(r, t);
  if (p.calls && t >= r.nextCall && left > 2.5) callNext(r, p, t);
  const face = document.getElementById('pclock');
  const shown = clock(sec > 0 ? Math.ceil(left - 0.05) : t);
  if (face && face.textContent !== shown) { face.textContent = shown; face.dataset['len'] = String(shown.length); }
  const pv = box.querySelector<HTMLElement>('.pv');
  pv?.style.setProperty('--p', sec > 0 ? Math.min(1, t / sec).toFixed(4) : '0');
  pv?.classList.toggle('final', isFinal(r, p));
}

/** 4 in, 7 held, 8 out: the circle grows, waits and empties. */
const BREATH: Array<{ to: number; word: string; tone: number }> = [{ to: 4, word: 'Inspiră pe nas', tone: 392 }, { to: 11, word: 'Ține', tone: 330 }, { to: 19, word: 'Expiră pe gură', tone: 262 }];
function breathe(r: Run, t: number): void {
  const cycle = Math.floor(t / 19), at = t % 19, part = BREATH.findIndex((x) => at < x.to), now = BREATH[part];
  if (!now) return;
  const key = `br${cycle}-${part}`;
  if (!r.fired.has(key)) { r.fired.add(key); hum(now.tone); }
  const from = part === 0 ? 0 : BREATH[part - 1]?.to ?? 0, k = (at - from) / (now.to - from);
  const size = part === 0 ? k : part === 1 ? 1 : 1 - k;
  const ball = document.getElementById('pball'), word = document.getElementById('pword'), count = document.getElementById('pcount');
  if (ball) ball.style.transform = `scale(${(0.42 + 0.58 * size).toFixed(3)})`;
  if (word && word.textContent !== now.word) word.textContent = now.word;
  const n = String(Math.ceil(now.to - at - 0.01));
  if (count && count.textContent !== n) count.textContent = n;
}

function callNext(r: Run, p: Phase, t: number): void {
  if (p.calls === 'combo' || p.calls === 'only') {
    const c = pickNext(r.pool ?? [], r.prev);
    if (!c) { r.nextCall = Infinity; return; }
    r.call = { key: `${c.id}-${t.toFixed(1)}`, big: '', seq: c.seq, note: '', react: false };
    r.prev = c.id;
    speak(c.call);
    r.nextCall = t + gapAfter(c, r.s.pace);
  } else if (p.calls === 'react') {
    const c = reactPick(state, r.s.opts.kicks, r.prev);
    if (!c) return;
    r.call = { key: `${c.id}-${t.toFixed(1)}`, big: c.call, seq: c.answer, note: c.attack, react: true };
    r.prev = c.id;
    speak(c.call);
    r.nextCall = t + REACT_GAP[0] + Math.random() * (REACT_GAP[1] - REACT_GAP[0]);
  } else {
    const list = p.calls === 'feet' ? FOOT_MOVES : ROPE_MOVES, choices = list.filter((m) => m.name !== r.prev);
    const m = choices[Math.floor(Math.random() * choices.length)];
    if (!m) return;
    r.call = { key: `${m.name}-${t.toFixed(1)}`, big: m.name, seq: [], note: m.note, react: false };
    r.prev = m.name;
    speak(m.call);
    r.nextCall = t + (p.calls === 'feet' ? 16 + Math.random() * 8 : 30);
  }
  paintPlayer();
}

function keepSet(r: Run, p: Phase, value: number): void {
  const info = p.set;
  if (!info) return;
  const log = r.results.get(info.id) ?? { id: info.id, level: info.level, sets: [] };
  log.level = info.level;
  log.sets[info.set] = Math.max(0, value);
  r.results.set(info.id, log);
  const ex = exerciseById(info.id), name = ex?.vars[info.level] ?? '';
  if (isRecord(state.log, { id: info.id, level: info.level, sets: [value] }) && !r.fired.has(`rec-${info.id}`)) { r.fired.add(`rec-${info.id}`); r.flash = `Record la ${name}: ${value}${info.time ? ' s' : ''}.`; haptic(true); }
}

/** A set of the lifting day: kept, then the next set's weight moves if the effort missed its target by more than one. */
function keepLift(r: Run, x: LiftPlan, info: LiftInfo, kg: number): void {
  const log = r.lifts.get(x.row) ?? { id: x.lift.id, row: x.row, lo: x.rx.reps[0], hi: x.rx.reps[1], sets: [] };
  log.sets.push(r.lrpe !== null ? { kg, reps: r.lreps, rpe: r.lrpe } : { kg, reps: r.lreps });
  r.lifts.set(x.row, log);
  r.kg.set(x.row, kg);
  r.flash = '';
  if (x.backoff !== undefined && info.set === 0 && !info.last) {
    // a top set harder than its target takes 5% more off the sets after it
    const share = x.backoff + (r.lrpe !== null && r.lrpe > x.rx.earlyRpe + 1 ? 0.05 : 0), next = backoffKg(x.lift, kg, share);
    r.kg.set(x.row, next);
    r.flash = next === kg ? `Seriile următoare: tot ${ro(kg)} kg, la fel de rapid.` : `Seriile următoare: ${ro(next)} kg, cu ${Math.round(share * 100)}% mai ușor.`;
  } else if (!info.last && x.backoff === undefined && x.rx.earlyRpe > 0) {
    const fix = correctSet(x.lift, kg, r.lrpe, x.rx.earlyRpe, state.settings.dbMax);
    if (fix) { r.kg.set(x.row, fix.kg); r.flash = fix.note; }
  }
  const body = state.profile.weightKg ?? 0, sets: SetLog[] = log.sets.map((s) => ({ kg: s.kg, reps: s.reps, rpe: s.rpe ?? null }));
  if (!r.fired.has(`rec-l${x.row}`) && liftRecord(x.lift, sets, state.log, body)) {
    r.fired.add(`rec-l${x.row}`);
    const best = Math.max(...sets.map((s) => e1rm(loadOf(x.lift, s.kg, body), s.reps, s.rpe)));
    r.flash = `${r.flash ? `${r.flash} ` : ''}Record la ${x.lift.name}: maxim estimat ${ro(best)} kg.`;
    haptic(true);
  }
}

function finish(): void {
  const r = run;
  if (!r) return;
  r.end = true;
  hush();
  if (r.s.kind === 'rounds' || r.s.kind === 'intervals' || r.s.kind === 'cond') bell(3);
  void holdScreen(false);
  paintPlayer();
}

// ---- what is drawn
const chip = (x: string): string => {
  const n = NUMBERS[x], cls = isPunch(x) ? 'punch' : isKick(x) || isKnee(x) || x === 'Check' ? 'kick' : 'move';
  return `<li class="${cls}">${n ? `<i>${n}</i>` : ''}<span>${esc(x)}</span></li>`;
};
export const strikes = (seq: string[]): string => `<ol class="strikes">${seq.map(chip).join('')}</ol>`;

function nextLine(r: Run): string {
  const n = r.s.phases[r.i + 1];
  if (!n) return 'Ultima parte';
  if (n.tag === 'rest') return `Apoi: pauză ${clock(n.sec)}`;
  if (n.tag === 'score' && r.s.phases[r.i]?.title === n.title) return 'Apoi: notezi câte ai făcut';
  return `Apoi: ${n.title}${n.sec ? ` · ${clock(n.sec)}` : ''}`;
}

const stepper = (actName: string, value: number, label: string, big = false, by = 1): string =>
  `<div class="stepper${big ? ' big' : ''}"><button class="round" data-act="${actName}" data-by="-${by}" aria-label="Mai puține">${ICON.minus}</button><label><b>${value}</b><span>${esc(label)}</span></label><button class="round" data-act="${actName}" data-by="${by}" aria-label="Mai multe">${ICON.plus}</button></div>`;

function howHtml(x: LiftPlan): string {
  const list = checklistFor(savedPack(), x.lift.id);
  return `<div class="p-open">
    <ul class="notes">${x.lift.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    ${x.lift.focus ? `<p class="hint">${esc(x.lift.focus)}</p>` : ''}
    ${list ? `<p class="kicker">Din carte · ${esc(list.t)}${list.page ? ` · p. ${esc(list.page)}` : ''}</p><ol class="p-steps">${list.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
  </div>`;
}

export function swapHtml(x: LiftPlan, actName = 'p-swap'): string {
  return `<div class="p-open"><ul class="p-opts">${x.choices.map((o) => `<li><button data-act="${actName}" data-row="${x.row}" data-id="${o.id}"${o.why || o.id === x.lift.id ? ' disabled' : ''}${o.id === x.lift.id ? ' class="on"' : ''}><b>${esc(o.name)}</b><small>${esc(o.why || FROM_TEXT[o.from] || '')}</small></button></li>`).join('')}</ul>
    ${x.byHand ? `<button class="link" data-act="${actName}" data-row="${x.row}" data-id="">Înapoi la alegerea automată</button>` : ''}</div>`;
}

const setsText = (sets: ReadonlyArray<{ kg: number; reps: number }>, unit = ''): string => {
  const kg = sets[0]?.kg ?? 0;
  return sets.every((s) => s.kg === kg) ? `${ro(kg)} kg × ${sets.map((s) => s.reps).join(', ')}${unit}` : sets.map((s) => `${ro(s.kg)} × ${s.reps}${unit}`).join(' · ');
};
/** Seconds for a hold, metres for a carry, nothing for reps. */
const unitOf = (x: LiftPlan): string => (x.lift.timed ? ' s' : x.lift.dist ? ' m' : '');
/** The top set and what follows it, in the training system. */
function topLine(x: LiftPlan, info: LiftInfo): string {
  if (x.backoff === undefined) return '';
  const head = info.set === 0 ? 'Setul de vârf' : x.backoff ? 'Serie mai ușoară' : 'Aceeași greutate';
  const text = info.set === 0 ? (x.rx.earlyRpe > 0 ? `Te oprești cu ${ro(10 - x.rx.earlyRpe)} repetări în rezervă.` : '') : x.backoff ? `Cu ${Math.round(x.backoff * 100)}% sub setul de vârf.` : 'Fiecare repetare cât de rapid poți.';
  return `<p class="p-tech"><b>${head}.</b> ${esc(text)}</p>`;
}

function liftBody(r: Run, p: Phase): string {
  const info = p.lift, x = info ? rowOf(r, info.row) : undefined;
  if (!info || !x) return '';
  const e = x.lift, kg = r.kg.get(x.row) ?? 0, done = r.lifts.get(x.row)?.sets ?? [], first = done.length === 0;
  const unit = e.assisted ? 'kg ajutor' : e.body ? 'kg în plus' : 'kg';
  const tech = info.last && x.tech ? TECH_TEXT[x.tech] : null;
  const warm = first && x.rx.warmups > 0 && kg > 0 && !e.timed && !e.assisted ? warmupSets(kg, x.rx.warmups, e.step || 2.5, barOf(e)) : [];
  const last = first ? lastDone(e.id, x.rx.reps, state.log) : undefined, sug = r.sug.get(x.row);
  const rx = [`${x.repsText} ${e.timed ? 's' : e.dist ? 'm' : 'repetări'}${x.side ? ' pe fiecare parte' : ''}`, x.rx.earlyRpe > 0 ? `RPE ${info.last ? x.last : x.early}` : x.early, `pauză ${x.restText}`];
  const was = done.length ? `Azi: ${setsText(done, unitOf(x))}` : last ? `Data trecută: ${setsText(last.sets, unitOf(x))}` : '';
  return `<p class="kicker">${x.pair ? `${esc(x.pair)} · ` : ''}${esc(p.sub)}</p><h1>${esc(e.name)}</h1>
    <p class="p-rx">${rx.map(esc).join(' · ')}</p>
    ${x.swapped && first ? `<p class="p-why">În loc de ${esc(x.printed)}: ${esc(x.swapped)}.</p>` : ''}
    ${x.note && first ? `<p class="p-why">${esc(x.note)}</p>` : ''}
    ${topLine(x, info)}
    ${tech ? `<p class="p-tech"><b>Ultima serie: ${esc(tech.name)}.</b> ${esc(tech.how)}</p>` : ''}
    ${warm.length ? `<p class="p-warm"><b>Încălzire</b> ${warm.map((w) => `${ro(w.kg)} kg × ${w.reps}`).join(' · ')}</p>` : ''}
    <div class="p-load">
      <button class="round" data-act="p-kg" data-by="-1" aria-label="Mai puține kilograme">${ICON.minus}</button>
      <label><input type="text" inputmode="decimal" id="p-kg" data-change="p-kg" value="${ro(kg)}" autocomplete="off"><span>${unit}</span></label>
      <button class="round" data-act="p-kg" data-by="1" aria-label="Mai multe kilograme">${ICON.plus}</button>
    </div>
    ${stepper('p-lreps', r.lreps, e.timed ? 'secunde' : e.dist ? 'metri' : 'repetări', false, e.dist ? 5 : 1)}
    <div class="p-rpe"><span>Efortul (RPE), dacă vrei</span><div class="scale">${[6, 7, 8, 9, 10].map((n) => `<button class="${r.lrpe === n ? 'on' : ''}" data-act="p-lrpe" data-n="${n}" aria-pressed="${r.lrpe === n}">${n}</button>`).join('')}</div></div>
    ${was ? `<p class="p-last">${esc(was)}</p>` : ''}
    ${first && sug?.note ? `<p class="p-note">${esc(sug.note)}</p>` : ''}
    <button class="wide" data-act="p-lift">Gata seria</button>
    <div class="acts center"><button class="link" data-act="p-open" data-v="how">${r.open === 'how' ? 'Ascund' : 'Cum se face'}</button>${first && x.choices.length ? `<button class="link" data-act="p-open" data-v="swap">${r.open === 'swap' ? 'Ascund' : 'Alt exercițiu'}</button>` : ''}</div>
    ${r.open === 'how' ? howHtml(x) : r.open === 'swap' && first && x.choices.length ? swapHtml(x) : ''}`;
}

function bodyHtml(r: Run, p: Phase): string {
  const t = elapsed(r), sec = lengthOf(p), left = Math.max(0, sec - t), face = faceHtml(clock(sec > 0 ? Math.ceil(left - 0.05) : t));
  const cue = p.cue ? `<p class="p-cue">${esc(p.cue)}</p>` : '';
  const hr = p.hr ? `<p class="p-hr"><span>Puls</span><b>${p.hr[0]}–${p.hr[1]}</b><span>bpm</span></p>` : '';
  switch (p.tag) {
    case 'lift': return liftBody(r, p);
    case 'set': {
      const info = p.set, ex = info ? exerciseById(info.id) : undefined;
      if (!info || !ex) return '';
      const first = info.set === 0 && !r.results.has(info.id), last = lastLog(state.log, info.id);
      const turn = (by: number, icon: string, label: string) => first ? `<button class="p-turn" data-act="p-var" data-by="${by}" aria-label="${label}"${info.level + by < 0 || info.level + by >= ex.vars.length ? ' disabled' : ''}>${icon}</button>` : '';
      return `<p class="kicker">${esc(p.sub)} · ${esc(ex.name)}</p>
        <div class="p-var">${turn(-1, ICON.left, 'Varianta mai ușoară')}<h1>${esc(p.title)}</h1>${turn(1, ICON.right, 'Varianta mai grea')}</div>
        ${cue}
        <div class="p-target"><span>Ținta</span><b>${info.target}</b><span>${info.perSide ? 'pe fiecare picior' : 'repetări'}</span></div>
        ${stepper('p-reps', r.reps, 'ai făcut', true)}
        ${last && last.level === info.level ? `<p class="p-last">Data trecută: ${last.sets.join(' · ')}</p>` : ''}
        <button class="wide" data-act="p-done">Gata seria</button>`;
    }
    case 'score': {
      const sc = p.score;
      if (!sc) return '';
      const head = sc.max ? (sc.target ? `<span>Înainte</span><b>${sc.target}</b><span>repetări</span>` : '<span>Primul test</span>') : `<span>Ținta</span><b>${sc.target}</b><span>repetări</span>`;
      return `<p class="kicker">${esc(p.sub)}</p><h1>${esc(p.title)}</h1>${cue}
        <div class="p-target">${head}</div>
        ${stepper('p-reps', r.reps, sc.max ? 'ai făcut' : 'ai făcut, fără pauză', true)}
        <div class="acts center"><button class="pill" data-act="p-reps" data-by="-5">−5</button><button class="pill" data-act="p-reps" data-by="5">+5</button></div>
        <button class="wide" data-act="p-scored">Gata</button>`;
    }
    case 'trial':
      return `<p class="kicker">${esc(p.sub)}</p><h1>${esc(p.title)}</h1>
        ${faceHtml(clock(r.armed ? t : 0))}${cue}
        <button class="wide" data-act="p-trial-go">${r.armed ? 'Am trecut linia' : 'Start'}</button>`;
    case 'lap': {
      const same = p.lap ? r.laps.filter((x) => x.m === p.lap?.m && x.name === p.lap.name) : [], first = same[0];
      return `<p class="kicker">${esc(p.sub)}</p><h1>${esc(p.title)}</h1>
        ${faceHtml(clock(t))}${cue}
        ${first && p.lap && p.lap.m >= 1000 ? `<p class="p-last">Primul km: ${clock(first.sec)}. Ține același timp.</p>` : same.length ? `<p class="p-last">Azi: ${same.map((x) => clock(x.sec)).join(' · ')}</p>` : ''}
        <button class="wide" data-act="p-lap">Gata, am trecut linia</button>`;
    }
    case 'hold': {
      const info = p.set, ex = info ? exerciseById(info.id) : undefined;
      if (!info || !ex) return '';
      return `<p class="kicker">${esc(p.sub)} · ${esc(ex.name)}</p><h1>${esc(p.title)}</h1>${cue}
        ${faceHtml(clock(r.armed ? Math.ceil(left - 0.05) : info.target))}
        <p class="p-last">${r.armed ? 'Ții până la semnal. Dacă cedezi, apasă Stop.' : `Ținta: ${info.target} s. Intri în poziție, apoi Start.`}</p>
        <button class="wide" data-act="p-hold">${r.armed ? 'Stop' : 'Start'}</button>`;
    }
    case 'count':
      return `<p class="kicker">Rutina zilnică · ${esc(p.sub)}</p>
        <button class="p-pad" data-act="p-count" data-by="1"><b>${r.score}</b><span>Atinge ecranul la fiecare repetare, cu nasul la flotări</span></button>
        <div class="acts center"><button class="pill" data-act="p-count" data-by="-1">−1</button><button class="pill" data-act="p-count" data-by="5">+5</button><button class="pill" data-act="p-count" data-by="10">+10</button></div>
        <button class="wide" data-act="p-keep"${r.score ? '' : ' disabled'}>Adaug ${r.score} la azi</button>`;
    case 'breath':
      return `<p class="kicker">${esc(p.title)} · ${esc(p.sub)}</p><div class="p-breath"><i id="pball"></i><b id="pword">Inspiră pe nas</b><span id="pcount">4</span></div>${face}`;
    case 'work': {
      const c = r.call;
      const said = c ? `<div class="p-call${c.react ? ' react' : ''}" data-key="${esc(c.key)}">${c.big ? `<h2>${esc(c.big)}</h2>` : ''}${c.react ? '<p class="p-you">Tu:</p>' : ''}${c.seq.length ? comboFigure(c.seq) + strikes(c.seq) : ''}${c.note && !c.react ? `<p>${esc(c.note)}</p>` : ''}</div>` : cue;
      const end = r.s.kind === 'pace' ? 'Ultima bucată: același ritm până la capăt.' : r.s.kind === 'cond' ? 'Ultima bucată: tot ce a mai rămas, cu tehnica curată.' : 'Ultima rundă. Când vrei să încetinești, mai ții 30 de secunde.';
      const vision = p.last ? `<p class="p-vision">${esc(state.vision.trim() || end)}</p>` : '';
      return `<p class="kicker">${esc(p.title)} · ${esc(p.sub)}</p>${face}${hr}${said}${vision}`;
    }
    case 'move': {
      const half = p.sides && t >= sec / 2;
      return `<p class="kicker">${esc(p.sub)}</p><h1>${esc(p.title)}</h1>${moveFigure(p.title)}${face}${hr}${p.sides ? `<p class="p-side">${half ? 'Partea a doua' : 'Prima parte'}</p>` : ''}${cue}`;
    }
    default:
      return `<p class="kicker">${esc(p.sub)}</p><h1>${esc(p.title)}</h1>${face}${hr}${cue}${r.flash && p.tag === 'rest' ? `<p class="p-flash">${esc(r.flash)}</p>` : ''}`;
  }
}

function footHtml(r: Run, p: Phase): string {
  if (p.tag === 'count') return '';
  if (TAPPED.has(p.tag)) return `<footer class="p-foot"><span>${esc(nextLine(r))}</span><button class="quiet" data-act="p-skip">${p.tag === 'trial' ? 'Sar testul' : p.tag === 'lap' ? 'Sar bucata' : 'Sar seria'}</button></footer>`;
  const more = p.tag === 'rest' ? '<button class="pill" data-act="p-more">+30 s</button>' : '';
  return `<footer class="p-foot"><span>${esc(nextLine(r))}</span><span class="p-acts">${more}<button class="round" data-act="p-skip" aria-label="Sari peste">${ICON.skip}</button></span></footer>`;
}

// ---- the end
function liftRows(r: Run): string {
  return [...r.lifts.values()].map((l) => {
    const x = rowOf(r, l.row);
    if (!x || !l.sets.length) return '';
    const sets = l.sets.map((s) => ({ kg: s.kg, reps: s.reps, rpe: s.rpe ?? null })), next = suggestRow(x, sets, state.settings.dbMax), top = sets[0];
    const ahead = x.backoff !== undefined && top && top.kg > 0
      ? `<small class="up">Maxim estimat: ${ro(e1rm(top.kg, top.reps, top.rpe))} kg. De aici pornește setul de vârf data viitoare.</small>`
      : next.kg !== null ? `<small class="up">Data viitoare: ${ro(next.kg)} kg, ${esc(next.reps)}${unitOf(x) || ' repetări'}.</small>` : `<small>${esc(next.note)}</small>`;
    return `<li><b>${esc(x.lift.name)}</b><span>${l.sets.map((s) => `${ro(s.kg)} kg × ${s.reps}${unitOf(x)}${s.rpe ? ` · RPE ${s.rpe}` : ''}`).join('<br>')}</span>${ahead}</li>`;
  }).join('');
}

function lapRows(r: Run): string {
  const groups = new Map<string, LapLog[]>();
  for (const x of r.laps) groups.set(x.m ? x.name : 'Conuri', [...(groups.get(x.m ? x.name : 'Conuri') ?? []), x]);
  return [...groups.entries()].map(([name, list]) => {
    const spread = list[0] && list[0].m >= 1000 ? lapSpread(list.map((x) => x.sec)) : null;
    const said = spread ? `<small class="${spread.even ? 'up' : ''}">${spread.even ? `Constant: ${spread.gap} s între cel mai rapid și cel mai lent km.` : `${spread.gap} s între cel mai rapid și cel mai lent km: data viitoare pornește mai calm.`}</small>` : '';
    return `<li><b>${esc(name)}</b><span>${list.map((x) => `${x.m ? '' : `${esc(x.name)} `}${clock(x.sec)}`).join(lapJoin(list))}</span>${said}</li>`;
  }).join('');
}
const lapJoin = (list: LapLog[]): string => (list.some((x) => !x.m) ? '<br>' : ' · ');

function prepRows(r: Run): string {
  const groups = new Map<TestId, PrepLog[]>();
  for (const x of r.prep) groups.set(x.test, [...(groups.get(x.test) ?? []), x]);
  const test = r.s.prep === 'test';
  return [...groups.entries()].map(([id, list]) => {
    const [one] = list, before = one?.target ?? 0, now = one?.reps ?? 0;
    const said = !test ? '' : !before ? '<small>Primul test: de aici pornesc numerele.</small>' : now > before ? `<small class="up">Record: ${now}, înainte ${before}.</small>` : `<small>Înainte: ${before}.</small>`;
    return `<li><b>${esc(TEST_NAMES[id])}</b><span>${list.map((x) => x.reps).join(' · ')}${!test && one?.target ? ` · ținta ${one.target}` : ''}</span>${said}</li>`;
  }).join('');
}

/** Faster than this is a stopwatch stopped by mistake, not a kilometre; it does not go into the tests. */
const TRIAL_MIN = 150;
function trialHtml(r: Run): string {
  if (r.trial === null) return '';
  const next = paceFrom(r.trial, state.settings.runGoal);
  return `<div class="field"><span>Timpul la 1 km <b>${clock(r.trial)}</b></span>
    <div class="acts center">${[-5, -1, 1, 5].map((by) => `<button class="pill" data-act="p-trial" data-by="${by}">${by > 0 ? '+' : '−'}${Math.abs(by)} s</button>`).join('')}</div>
    <small class="hint">${r.trial < TRIAL_MIN ? `Sub ${clock(TRIAL_MIN)} nu e un timp real pe 1 km: corectează-l aici, altfel nu intră la teste.` : `Dacă ai oprit cronometrul mai târziu, îl corectezi aici. Bucățile din blocul următor merg la ${esc(paceText(next))}.`}</small></div>`;
}

const RPE_WORDS = ['', 'foarte ușor', 'ușor', 'ușor', 'moderat', 'moderat', 'moderat', 'greu', 'greu', 'la limită', 'maxim'];
function endHtml(r: Run): string {
  const s = r.s, min = Math.max(1, Math.round(r.spent / 60));
  const sum: string[] = [];
  if (s.kind === 'rounds') sum.push(`${r.done} ${r.done === 1 ? 'rundă' : 'runde'}`);
  if (s.kind === 'intervals') sum.push(`${r.done} serii`);
  if (s.kind === 'cond') { const n = r.done + r.laps.length; sum.push(`${n} ${n === 1 ? 'bucată' : 'bucăți'}`); }
  if (s.kind === 'lift') { const n = [...r.lifts.values()].reduce((t, l) => t + l.sets.length, 0); sum.push(`${n} ${n === 1 ? 'serie' : 'serii'}`); }
  if (s.kind === 'prep' && s.prep !== 'test') sum.push(`${r.prep.length} ${r.prep.length === 1 ? 'serie' : 'serii'}`);
  if (s.kind === 'pace') sum.push(r.trial !== null ? `1 km în ${clock(r.trial)}` : `${r.done} ${r.done === 1 ? 'bucată' : 'bucăți'}`);
  sum.push(`${min} min`);
  const rows = [...r.results.values()].filter((l) => l.sets.length).map((l) => {
    const ex = exerciseById(l.id);
    if (!ex) return '';
    const up = earnedNext(ex, l), down = tooHard(ex, l) && !r.lowered.has(l.id);
    return `<li><b>${esc(ex.vars[l.level] ?? ex.name)}</b><span>${l.sets.filter((x) => x !== undefined).join(' · ')}${ex.type === 'time' ? ' s' : ''}</span>${up ? `<small class="up">Toate seriile la ${ex.hi}: data viitoare urci la ${esc(ex.vars[l.level + 1] ?? '')}.</small>` : ''}${down ? `<small>Sub ${ex.lo} la toate seriile. <button class="link" data-act="p-lower" data-id="${l.id}">Cobor la ${esc(ex.vars[l.level - 1] ?? '')}</button></small>` : ''}</li>`;
  }).join('') + liftRows(r) + prepRows(r) + lapRows(r);
  const scale = (name: string, from: number, value: number | null) => `<div class="scale" role="group">${Array.from({ length: 11 - from }, (_, k) => k + from).map((n) => `<button class="${value === n ? 'on' : ''}" data-act="p-${name}" data-n="${n}" aria-pressed="${value === n}">${n}</button>`).join('')}</div>`;
  return `<div class="p-end">
    <p class="kicker">Gata</p><h1>${esc(s.title)}</h1><p class="p-sum">${sum.join(' · ')}</p>
    ${rows ? `<ul class="p-results">${rows}</ul>` : ''}
    ${trialHtml(r)}
    ${s.rpe ? `<div class="field"><span>Cât de greu a fost? ${r.rpe ? `<b>${r.rpe} · ${RPE_WORDS[r.rpe] ?? ''}</b>` : ''}</span>${scale('rpe', 1, r.rpe)}</div>` : ''}
    ${s.knee ? `<div class="field"><span>Genunchii, de la 0 la 10 ${r.knee !== null ? `<b>${r.knee}</b>` : ''}</span>${scale('knee', 0, r.knee)}<small class="hint">De la ${KNEE_SORE} în sus, 7 zile fără sărituri și fără lovituri de picior în apel, iar intervalele de alergare trec pe bicicletă.</small></div>` : ''}
    <label class="field"><span>Notă, dacă vrei</span><textarea rows="2" data-input="p-note" placeholder="Ce a mers, ce nu">${esc(r.note)}</textarea></label>
    <button class="wide" data-act="p-save">Salvez</button>
    <button class="quiet center-block" data-act="p-discard">${isArmed('p-discard') ? 'Sigur? Apasă din nou' : 'Nu salvez'}</button>
  </div>`;
}

function playerHtml(): string {
  const r = run;
  if (!r) return '';
  if (r.end) return `<div class="pv t-end" tabindex="-1">${endHtml(r)}</div>`;
  const p = phaseOf(r);
  if (!p) return '';
  const stop = isArmed('p-stop');
  const pause = TAPPED.has(p.tag) || (p.tag === 'hold' && !r.armed) ? '' : `<button class="round" data-act="p-pause" aria-label="${r.paused !== null ? 'Continuă' : 'Pauză'}">${r.paused !== null ? ICON.play : ICON.pause}</button>`;
  return `<div class="pv t-${p.tag}${r.paused !== null ? ' paused' : ''}${isFinal(r, p) ? ' final' : ''}" tabindex="-1">
    <header class="p-top"><button class="round${stop ? ' armed' : ''}" data-act="p-stop" aria-label="Oprește">${ICON.close}</button><div class="p-name"><b>${esc(r.s.title)}</b>${stop ? '<span>Apasă din nou ca să oprești</span>' : r.paused !== null ? '<span>Pe pauză</span>' : ''}</div>${pause || '<i class="round"></i>'}</header>
    <div class="p-bar"><i></i></div>
    <div class="p-main" data-key="ph${r.i}">${bodyHtml(r, p)}</div>
    ${footHtml(r, p)}
  </div>`;
}
export function paintPlayer(): void {
  if (!run) return;
  patch(box, playerHtml());
  tick();
}

// ---- the taps
const num = (d: DOMStringMap, key: string): number => Number(d[key] ?? 0);
/** The weight typed in the field: the tap on "Gata" can come before the field tells it changed. */
function typedKg(): number | null {
  const x = document.getElementById('p-kg');
  if (!(x instanceof HTMLInputElement)) return null;
  const v = Number(x.value.trim().replace(',', '.'));
  return x.value.trim() !== '' && Number.isFinite(v) && v >= 0 && v <= 500 ? Math.round(v * 100) / 100 : null;
}
const liftNow = (r: Run): { p: Phase; info: LiftInfo; x: LiftPlan } | null => {
  const p = phaseOf(r), info = p?.lift, x = info ? rowOf(r, info.row) : undefined;
  return p && info && x ? { p, info, x } : null;
};

type Act = (d: DOMStringMap) => void;
export const playerActs: Record<string, Act> = {
  'p-pause'() {
    const r = run;
    if (!r) return;
    if (r.paused !== null) { r.t0 += performance.now() - r.paused; r.paused = null; void holdScreen(true); }
    else { r.paused = performance.now(); hush(); }
    haptic(); paintPlayer();
  },
  'p-stop'() {
    const r = run;
    if (!r) return;
    if (!twice('p-stop')) { haptic(); paintPlayer(); return; }
    const p = phaseOf(r), worked = r.done > 0 || r.laps.length > 0 || r.results.size > 0 || r.lifts.size > 0 || r.prep.length > 0 || r.trial !== null || r.score > 0 || r.spent + (p ? elapsed(r) : 0) >= 60;
    if (p && p.tag !== 'count' && worked) { r.spent += Math.min(elapsed(r), lengthOf(p) || elapsed(r)); if (p.tag === 'work' && elapsed(r) >= p.sec * 0.5) r.done++; finish(); }
    else close();
  },
  'p-skip'() {
    const r = run, p = r && phaseOf(r);
    if (!r || !p) return;
    if (TAPPED.has(p.tag)) { r.i++; if (r.i >= r.s.phases.length) finish(); else { enter(0); paintPlayer(); } return; }
    leave(r, p, Math.min(elapsed(r), lengthOf(p) || elapsed(r)), false);
  },
  'p-more'() { const r = run; if (r) { r.t0 += 30000; haptic(); paintPlayer(); } },
  'p-reps'(d) { const r = run; if (r) { r.reps = Math.max(0, Math.min(999, r.reps + num(d, 'by'))); haptic(); paintPlayer(); } },
  'p-done'() {
    const r = run, p = r && phaseOf(r);
    if (!r || !p || !p.set) return;
    keepSet(r, p, r.reps);
    leave(r, p, elapsed(r), false);
  },
  'p-hold'() {
    const r = run, p = r && phaseOf(r);
    if (!r || !p) return;
    if (!r.armed) { r.armed = true; r.t0 = performance.now(); beep(); haptic(); paintPlayer(); return; }
    leave(r, p, elapsed(r), false);
  },
  'p-var'(d) {
    const r = run, p = r && phaseOf(r), info = p?.set, ex = info ? exerciseById(info.id) : undefined;
    if (!r || !info || !ex || !r.s.workout) return;
    const level = Math.max(0, Math.min(ex.vars.length - 1, info.level + num(d, 'by')));
    if (level === info.level) return;
    state.levels[info.id] = level;
    save();
    r.s.phases = rebuildWorkout(state, r.s.workout);
    const now = phaseOf(r);
    if (now?.set) r.reps = now.set.target;
    haptic(); paintPlayer();
  },
  // ---- the lifting day
  'p-kg'(d) {
    const r = run, at = r && liftNow(r);
    if (!r || !at) return;
    const step = at.x.lift.step || 2.5, now = typedKg() ?? r.kg.get(at.x.row) ?? 0;
    r.kg.set(at.x.row, Math.max(0, Math.round((now + num(d, 'by') * step) * 100) / 100));
    haptic(); paintPlayer();
  },
  'p-lreps'(d) { const r = run; if (r) { r.lreps = Math.max(0, Math.min(999, r.lreps + num(d, 'by'))); haptic(); paintPlayer(); } },
  'p-lrpe'(d) { const r = run, n = num(d, 'n'); if (r) { r.lrpe = r.lrpe === n ? null : n; haptic(); paintPlayer(); } },
  'p-lift'() {
    const r = run, at = r && liftNow(r);
    if (!r || !at) return;
    keepLift(r, at.x, at.info, typedKg() ?? r.kg.get(at.x.row) ?? 0);
    leave(r, at.p, elapsed(r), false);
  },
  'p-open'(d) { const r = run, v = d['v']; if (r && (v === 'how' || v === 'swap')) { r.open = r.open === v ? null : v; haptic(); paintPlayer(); } },
  'p-swap'(d) {
    const r = run, x = r ? rowOf(r, num(d, 'row')) : undefined, day = r?.s.lift, pack = savedPack();
    if (!r || !x || !day || !pack || !r.s.split) return;
    const id = d['id'] ?? '';
    if (id) state.swaps[x.key] = id; else delete state.swaps[x.key];
    save();
    const next = liftDay(pack, state, today(), r.s.split, day.bookDay >= 3 ? 1 : 0, day.program);
    if (!next) return;
    r.s.lift = next;
    r.s.phases = rebuildLift(next);
    r.kg.delete(x.row); r.sug.delete(x.row);
    r.i = Math.min(r.i, r.s.phases.length - 1);
    enter(0);
    haptic(); paintPlayer();
  },
  // ---- tests, the chain, the kilometre
  'p-scored'() {
    const r = run, p = r && phaseOf(r), sc = p?.score;
    if (!r || !p || !sc) return;
    r.prep.push({ test: sc.test, reps: r.reps, target: sc.target });
    if (sc.max && sc.target > 0 && r.reps > sc.target) { r.flash = `Record la ${TEST_NAMES[sc.test]}: ${r.reps}.`; haptic(true); }
    leave(r, p, elapsed(r), false);
  },
  'p-trial-go'() {
    const r = run, p = r && phaseOf(r);
    if (!r || !p || p.tag !== 'trial') return;
    if (!r.armed) { r.armed = true; r.t0 = performance.now(); r.trialAt = Date.now(); bell(1); haptic(true); paintPlayer(); return; }
    r.trial = Math.max(60, Math.min(3600, Math.round((Date.now() - r.trialAt) / 1000)));
    bell(2);
    leave(r, p, elapsed(r), false);
  },
  'p-lap'() {
    const r = run, p = r && phaseOf(r);
    if (!r || !p || p.tag !== 'lap' || !p.lap) return;
    r.laps.push({ name: p.lap.name, m: p.lap.m, sec: Math.max(1, Math.round(elapsed(r))) });
    bell(2);
    leave(r, p, elapsed(r), false);
  },
  'p-trial'(d) { const r = run; if (r && r.trial !== null) { r.trial = Math.max(60, Math.min(3600, r.trial + num(d, 'by'))); haptic(); paintPlayer(); } },
  'p-count'(d) { const r = run; if (r) { r.score = Math.max(0, r.score + num(d, 'by')); haptic(); paintPlayer(); } },
  'p-keep'() {
    const r = run;
    if (!r || !r.score) return;
    const n = r.score, day = today();
    close();
    act(() => { const mark = state.days[day] ?? {}; mark.reps = (mark.reps ?? 0) + n; state.days[day] = mark; }, `+${n} ${state.habit.unit} la ${state.habit.name}`);
  },
  'p-rpe'(d) { const r = run; if (r) { r.rpe = num(d, 'n'); haptic(); paintPlayer(); } },
  'p-knee'(d) { const r = run; if (r) { r.knee = num(d, 'n'); haptic(); paintPlayer(); } },
  'p-lower'(d) {
    const r = run, id = d['id'] ?? '', ex = exerciseById(id), l = r?.results.get(id);
    if (!r || !ex || !l || l.level <= 0) return;
    r.lowered.add(id);
    act(() => { state.levels[id] = l.level - 1; }, `${ex.name}: data viitoare ${ex.vars[l.level - 1] ?? ''}`);
    paintPlayer();
  },
  'p-discard'() { if (twice('p-discard')) close(); else paintPlayer(); },
  'p-save'() { saveRun(); },
};
export const playerInputs: Record<string, (value: string) => void> = { 'p-note': (v) => { if (run) run.note = v.slice(0, 600); } };
export const playerChanges: Record<string, (value: string) => void> = {
  'p-kg'() { const r = run, at = r && liftNow(r), kg = typedKg(); if (r && at && kg !== null) r.kg.set(at.x.row, kg); },
};

/** Seconds of running done: the run phases behind, and the one it stopped in. */
function ranOf(r: Run): number {
  const now = r.s.phases[r.i];
  return r.s.phases.slice(0, r.i).reduce((t, p) => t + (p.tag === 'run' ? p.sec : 0), 0) + (now?.tag === 'run' ? Math.min(now.sec, Math.round(elapsed(r))) : 0);
}

function saveRun(): void {
  const r = run;
  if (!r) return;
  const s = r.s, day = today();
  const e: Entry = { id: newId(), day, at: Date.now(), block: s.key, kind: s.kind, title: s.title, min: Math.max(1, Math.round(r.spent / 60)) };
  if (s.kind === 'rounds') { e.rounds = r.done; if (s.mode) e.mode = s.mode; e.kicks = s.opts.kicks && (s.mode === 'shadow' || s.mode === 'bag'); }
  if (s.kind === 'intervals') e.rounds = r.done;
  if (s.kind === 'cond') { e.rounds = r.done; if (r.laps.length) e.laps = r.laps; }
  if (s.kind === 'workout') e.ex = [...r.results.values()].map((l) => ({ ...l, sets: l.sets.filter((x) => typeof x === 'number') })).filter((l) => l.sets.length);
  if (s.kind === 'lift') { e.lifts = [...r.lifts.values()].filter((l) => l.sets.length); if (s.lift) { e.program = s.lift.program; e.bookDay = s.lift.bookDay; } }
  if (s.kind === 'prep') { e.prep = r.prep; if (s.prep) e.prepMode = s.prep; }
  if (s.kind === 'pace') { e.rounds = r.done; if (r.trial === null) { if (s.per1k) e.pace = s.per1k; } else if (r.trial >= TRIAL_MIN) e.trial = r.trial; }
  if (s.kind === 'run') { if (s.stage !== undefined) e.stage = s.stage; e.runSec = ranOf(r); }
  if (s.rpe && r.rpe !== null) e.rpe = r.rpe;
  if (s.knee && r.knee !== null) e.knee = r.knee;
  if (r.note.trim()) e.note = r.note.trim();
  const tests = s.kind === 'prep' && s.prep === 'test' ? r.prep : [];
  close();
  act(() => {
    state.log.push(e);
    for (const x of tests) state.tests.push({ id: newId(), day, at: e.at, test: x.test, value: x.reps, entry: e.id });
    if (e.trial !== undefined) state.tests.push({ id: newId(), day, at: e.at, test: 'run1k', value: e.trial, entry: e.id });
    if (s.kind === 'shower') { const mark = state.days[day] ?? {}; mark.cold = true; state.days[day] = mark; }
  }, e.trial !== undefined ? `Salvat: 1 km în ${clock(e.trial)}` : tests.length ? 'Salvat: noile maxime' : `Salvat: ${s.title}`);
  // what the session earned is a step of its own, with its own way back
  if (s.kind === 'workout') {
    const ups = (e.ex ?? []).filter((l) => { const ex = exerciseById(l.id); return ex !== undefined && earnedNext(ex, l) && (state.levels[l.id] ?? ex.start) === l.level; });
    if (ups.length) act(() => { for (const l of ups) state.levels[l.id] = l.level + 1; }, `Urci la ${ups.map((l) => exerciseById(l.id)?.vars[l.level + 1] ?? '').join(', ')}`);
  }
  if (s.kind === 'run' && s.stage !== undefined && state.settings.run === 'steps') {
    // the step climbs only after the whole of it was run: cut by the ceiling or stopped early, it waits
    const knee = r.knee ?? 0, rpe = r.rpe ?? 7, short = s.capped === true || (e.runSec ?? 0) < (s.runSec ?? 0);
    const step = r.rpe !== null && r.knee !== null ? nextRunStage(s.stage, rpe, knee, short) : knee >= KNEE_SORE || rpe >= 9 ? nextRunStage(s.stage, rpe, knee) : s.stage;
    if (step !== s.stage) act(() => { state.runStage = step; }, step > s.stage ? `Data viitoare: ${runSplit(step)}` : `Un pas înapoi: ${runSplit(step)}`);
  }
}
