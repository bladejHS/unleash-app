/* Running, built up slowly: run/walk steps from 1 minute of running and 2 of walking to running all of it, one step up
   after an easy session with a quiet knee, one down when either complained. From 2027-01-04 a ceiling comes with it:
   a session runs at most 110% of the longest run of the last 30 days, because single spikes, not weekly volume,
   predicted the injuries of 5,205 runners (Frandsen et al., 2025), and beginners with a BMI over 30 were hurt more often
   above 3 km in their first week (Nielsen et al., 2014). Pure. */
import { KNEE_SORE } from './knee.ts';
import { addDays, type DayKey } from './time.ts';
import type { Entry, State } from './types.ts';

/** Run/walk steps over the same minutes, the last one running all of it. */
export const RUN_STEPS: Array<{ run: number; walk: number }> = [
  { run: 60, walk: 120 }, { run: 90, walk: 90 }, { run: 120, walk: 60 }, { run: 180, walk: 60 },
  { run: 300, walk: 60 }, { run: 480, walk: 60 }, { run: 1200, walk: 0 },
];
/** The old Sunday jog: 20 minutes. */
export const RUN_SEC = 1200;
export const runStageOf = (s: State): number => (s.settings.run === 'steady' ? RUN_STEPS.length - 1 : Math.min(RUN_STEPS.length - 1, Math.max(0, s.runStage)));

export interface Seg { kind: 'run' | 'walk'; sec: number }
/** The minutes cut into running and walking. */
export function runSegments(stage: number, total = RUN_SEC): Seg[] {
  const step = RUN_STEPS[Math.min(RUN_STEPS.length - 1, Math.max(0, stage))] ?? { run: total, walk: 0 };
  const out: Seg[] = [];
  let left = total;
  while (left > 0) {
    const run = Math.min(step.run, left);
    out.push({ kind: 'run', sec: run });
    left -= run;
    if (left <= 0 || !step.walk) continue;
    const walk = Math.min(step.walk, left);
    out.push({ kind: 'walk', sec: walk });
    left -= walk;
  }
  return out;
}
/** After a run: one step up when it was comfortable, the knee quiet and the whole step was run (not cut at the
 *  ceiling), one down when the effort or the knee complained. */
export function nextRunStage(stage: number, rpe: number, knee: number, capped = false): number {
  if (knee >= KNEE_SORE || rpe >= 9) return Math.max(0, stage - 1);
  if (rpe <= 7 && knee <= 2 && !capped) return Math.min(RUN_STEPS.length - 1, stage + 1);
  return stage;
}
/** How a step cuts the minutes: "2 min alergare, 1 min mers". */
export function runSplit(stage: number): string {
  const step = RUN_STEPS[stage];
  if (!step || !step.walk) return 'alergare continuă';
  return `${spokenShort(step.run)} alergare, ${spokenShort(step.walk)} mers`;
}
export const runDose = (stage: number): string => (RUN_STEPS[stage]?.walk ? `20 min: ${runSplit(stage)}` : '20 min alergare ușoară');
const spokenShort = (sec: number) => (sec % 60 ? `${sec} s` : `${sec / 60} min`);

// ---- the ceiling of a session
/** With no run to go by: 8 × (1 min running, 2 min walking), 8 minutes of running, under 3 km. */
export const RUN_BASE = 480;
/** The run/walk of Tuesday: 24 minutes of steps, with 5 minutes of walking before and after. */
export const RUNWALK_SEC = 1440;
export const RUN_EDGE = 300;

export const runningOf = (segs: Seg[]): number => segs.reduce((t, x) => t + (x.kind === 'run' ? x.sec : 0), 0);

/** Seconds run in a saved session: what the run kept, or what its step gave over the 20 minutes of the old jog; a
 *  kilometre test counts with its time. */
export function ranSec(e: Entry): number {
  if (e.kind === 'run') return e.runSec ?? (e.stage !== undefined ? runningOf(runSegments(e.stage, RUN_SEC)) : 0);
  if (e.kind === 'pace' && e.trial !== undefined) return e.trial;
  return 0;
}
/** The longest run of the 30 days up to a day, s. */
export function longestRun(log: Entry[], day: DayKey): number {
  const from = addDays(day, -30);
  return log.reduce((m, e) => (e.day >= from && e.day <= day ? Math.max(m, ranSec(e)) : m), 0);
}
/** The most a session may run today: 110% of the longest run of the last 30 days, never under the first week's 8 min. */
export const runCap = (log: Entry[], day: DayKey): number => Math.max(RUN_BASE, Math.round(longestRun(log, day) * 1.1));

export interface RunWalk { segs: Seg[]; ran: number; full: number; capped: boolean }
/** The step's intervals over 24 minutes, cut at the ceiling: past it, the rest of the time is walking. */
export function runWalk(stage: number, cap: number, total = RUNWALK_SEC): RunWalk {
  const plan = runSegments(stage, total), out: Seg[] = [];
  let left = cap;
  for (const x of plan) {
    const sec = x.kind === 'run' ? Math.min(x.sec, left) : x.sec;
    if (x.kind === 'run') left -= sec;
    if (sec > 0) add(out, { kind: x.kind, sec });
    if (sec < x.sec) add(out, { kind: 'walk', sec: x.sec - sec });
  }
  const ran = runningOf(out), full = runningOf(plan);
  return { segs: out, ran, full, capped: ran < full };
}
function add(out: Seg[], x: Seg): void {
  const last = out[out.length - 1];
  if (last && last.kind === x.kind) last.sec += x.sec; else out.push({ ...x });
}
/** "24 min: 1 min alergare, 2 min mers", and where the ceiling cuts it. */
export function runWalkDose(stage: number, rw: RunWalk): string {
  const min = Math.round(RUNWALK_SEC / 60);
  return rw.capped ? `${min} min: ${runSplit(stage)} până la ${Math.round(rw.ran / 60)} min de alergare, apoi mers` : `${min} min: ${runSplit(stage)}`;
}
