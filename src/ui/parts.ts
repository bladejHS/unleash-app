/* Pieces more than one page shows: the top of a page, the head of a page, a block of the plan and the head of its
   session, the combination of the week, the questions of the day, the daily routine. */
import { liftById } from '../data/lifts.ts';
import { savedPack } from '../logic/bookstore.ts';
import { CAT_NAMES, comboById, usesLegs, weekCombo, type Combo } from '../logic/combos.ts';
import { exerciseById } from '../logic/exercises.ts';
import { many, ro } from '../logic/lifting.ts';
import { kneeNote, kneeSore, runSplit, weekIndex, type Block } from '../logic/plan.ts';
import { habitState } from '../logic/stats.ts';
import { speedText, TEST_NAMES } from '../logic/prep.ts';
import { clock, shortDay, type DayKey } from '../logic/time.ts';
import type { Entry } from '../logic/types.ts';
import { state } from './core.ts';
import { esc } from './dom.ts';
import { ICON, MARK } from './icons.ts';
import { strikes } from './player.ts';

export const top = (): string => `<header class="top"><a class="brand" href="#/azi">${MARK}<b>Unleash</b></a><a class="round" href="#/setari" aria-label="Setări">${ICON.gear}</a></header>`;

/** The head of a page, behind the wire of the cage: the first word is the headliner, the rest the line under it. */
export const hero = (kicker: string, head: string, rest: string, lead = ''): string =>
  `<section class="hero"><p class="kicker">${esc(kicker)}</p><h1><span>${esc(head)}</span> ${esc(rest)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}</section>`;

/** A title as the lines of a poster: "Combat & Speed" → "Combat", "& Speed"; "Upper Body 1" → "Upper", "Body 1". */
export function posterLines(title: string): string[] {
  const at = title.indexOf(' & ');
  if (at > 0) return [title.slice(0, at), title.slice(at + 1)];
  const [first = '', ...rest] = title.split(' ');
  return rest.length ? [first, rest.join(' ')] : [first];
}
/** The lines are sized by fitLines once the letters have loaded. */
export const posterTitle = (lines: string[]): string => `<h1 class="poster-title">${lines.map((x) => `<span class="fit">${esc(x)}</span>`).join('')}</h1>`;

/** Blocks done out of all, as strokes counted on a wall; when all are done, one red stroke cuts them. */
export function tally(done: number, total: number): string {
  const gap = 9, wide = Math.max(1, total) * gap + 8;
  const strokes = Array.from({ length: total }, (_, i) => {
    const x = 6 + i * gap, lean = i % 2 ? 0.9 : -0.7;
    return `<path class="${i < done ? 'on' : ''}" style="--i:${i}" d="M${x} 5L${(x + lean).toFixed(1)} 31"/>`;
  }).join('');
  const cut = total > 0 && done >= total ? `<path class="cut" d="M1 27L${wide - 1} 9"/>` : '';
  return `<svg class="tally" viewBox="0 0 ${wide} 36" width="${wide}" height="36" aria-hidden="true">${strokes}${cut}</svg>`;
}

export const num = (n: number, digits = 0): string => n.toLocaleString('ro-RO', { maximumFractionDigits: digits });

/** What a saved session was, in a few words. */
export function summary(e: Entry): string {
  const out: string[] = [];
  if (e.kind === 'rounds' && e.rounds !== undefined) out.push(`${e.rounds} ${e.rounds === 1 ? 'rundă' : 'runde'}`);
  if (e.kind === 'intervals' && e.rounds !== undefined) out.push(`${e.rounds} serii`);
  if (e.kind === 'workout' && e.ex) out.push(e.ex.map((l) => `${exerciseById(l.id)?.vars[l.level] ?? l.id} ${l.sets.join('·')}`).join(', '));
  if (e.kind === 'lift' && e.lifts?.length) {
    const top = e.lifts[0], first = top?.sets[0];
    if (top && first) out.push(`${liftById(top.id)?.name ?? top.id} ${ro(first.kg)} kg × ${top.sets.map((x) => x.reps).join(', ')}`);
    if (e.lifts.length > 1) out.push(`${e.lifts.length} exerciții`);
  }
  if (e.kind === 'prep' && e.prep?.length) {
    if (e.prepMode === 'test') out.push(e.prep.map((x) => `${TEST_NAMES[x.test]} ${x.reps}`).join(', '));
    else out.push(`${many(e.prep.length, 'serie', 'serii')}, ${many(e.prep.reduce((t, x) => t + x.reps, 0), 'repetare', 'repetări')}`);
  }
  if (e.kind === 'pace') out.push(e.trial !== undefined ? `1 km în ${clock(e.trial)} (${speedText(e.trial)})` : `${many(e.rounds ?? 0, 'bucată', 'bucăți')}${e.pace ? ` la ${speedText(e.pace)}` : ''}`);
  if (e.kind === 'run' && e.runSec !== undefined) out.push(`${many(Math.round(e.runSec / 60), 'minut', 'minute')} de alergare`);
  else if (e.kind === 'run' && e.stage !== undefined) out.push(runSplit(e.stage));
  if (e.kind === 'cond') {
    const km = (e.laps ?? []).filter((x) => x.m >= 400);
    out.push(km.length ? km.map((x) => `${x.name} ${clock(x.sec)}`).join(', ') : many(e.rounds ?? 0, 'bucată', 'bucăți'));
  }
  if (e.kind === 'walk' && e.steps !== undefined) out.push(`${num(e.steps)} pași`);
  if (e.rpe !== undefined) out.push(`efort ${e.rpe}`);
  if (e.knee !== undefined) out.push(`genunchi ${e.knee}`);
  if (e.kind !== 'walk') out.push(`${e.min} min`);
  return out.join(' · ');
}

/** The newest entry of a block on a day. */
export const entryOf = (day: DayKey, block: string): Entry | undefined => {
  let found: Entry | undefined;
  for (const e of state.log) if (e.day === day && e.block === block && (!found || e.at > found.at)) found = e;
  return found;
};

/** A block of the day: why it is what it is stays folded under it, to be opened when wanted. */
export function blockRow(b: Block, i: number, day: DayKey, next: boolean): string {
  const e = entryOf(day, b.id);
  const more = b.kind === 'lift' ? `<button class="link" data-act="lift-day" data-id="${b.id}" data-day="${day}">${savedPack() ? 'Exercițiile zilei' : 'Deschide cartea'}</button>`
    : b.kind === 'ath' ? `<button class="link" data-act="ath-day" data-v="${b.day}" data-id="${b.id}" data-day="${day}">Exercițiile zilei</button>`
      : b.kind === 'cond' ? `<button class="link" data-act="ath-cond" data-v="${b.cond}" data-id="${b.id}" data-day="${day}">Ce conține</button>`
        : b.kind === 'gym' ? `<button class="link" data-act="gym-day" data-v="${b.day}" data-lead="${b.lead}" data-id="${b.id}" data-day="${day}">Exercițiile zilei</button>` : '';
  return `<li class="block${e ? ' done' : ''}${next ? ' next' : ''}" data-key="${b.id}">
    <span class="idx" aria-hidden="true">${e ? ICON.check : String(i + 1).padStart(2, '0')}</span>
    <div class="bl-text"><b>${esc(b.title)}</b><small>${esc(b.dose)}${b.kind === 'lift' || b.kind === 'ath' || b.kind === 'gym' || b.dose === `${b.min} min` ? '' : ` · ${b.min} min`}</small>${e ? `<small class="got">${esc(summary(e))}</small>` : ''}${more || b.swap ? `<div class="bl-more">${more}${b.swap ? `<details class="why"><summary>De ce</summary><p>${esc(b.swap)}</p></details>` : ''}</div>` : ''}</div>
    <button class="play${e ? ' again' : ''}" data-act="start" data-id="${b.id}" data-day="${day}" aria-label="${e ? 'Încă o dată' : 'Pornește'}: ${esc(b.title)}">${ICON.play}</button>
  </li>`;
}

/** The head of a session of the day: its number, how much it holds, and for the second, when. */
export function sessionHead(n: 0 | 1 | 2, list: readonly Block[]): string {
  const min = list.reduce((t, b) => t + b.min, 0), what = `${many(list.length, 'bloc', 'blocuri')} · ${min} min`;
  return `<h2 class="session-h">${n === 0 ? '<span>Antrenamentul</span>' : `<span>Sesiunea</span><b>${n}</b>`}<small>${n === 2 ? `La cel puțin 3 ore după prima · ${what}` : what}</small></h2>`;
}

export const weekOf = (day: DayKey): Combo | undefined => weekCombo(weekIndex(state.learnStart, day), state.profile.rules);

export function comboCard(c: Combo | undefined, day: DayKey, kicker = 'Combinația săptămânii'): string {
  if (!c) return '';
  const rest = usesLegs(c) && kneeSore(state.log, day);
  return `<section class="panel combo-card">
    <p class="kicker">${kicker} · ${esc(CAT_NAMES[c.cat])}</p>
    <h2>${esc(c.name)}</h2>
    ${strikes(c.seq)}
    <p class="clamp">${esc(c.note)}</p>
    ${rest ? '<p class="hint warn">Genunchiul a durut: o exersezi după ce nota scade sub 5.</p>' : ''}
    <div class="acts"><button class="pill" data-act="say" data-id="${c.id}">${ICON.voice}<span>Ascultă</span></button><button class="pill full" data-act="drill" data-id="${c.id}">${ICON.play}<span>Exersează 3 min</span></button><button class="link" data-act="combo" data-id="${c.id}">Detalii</button></div>
  </section>`;
}

export function warriorHtml(day: DayKey): string {
  const w = state.days[day]?.warrior;
  return `<div class="ask"><p>Victimă sau războinic?</p><div class="seg"><button class="chip${w === false ? ' on' : ''}" data-act="warrior" data-v="0" aria-pressed="${w === false}">Victimă</button><button class="chip${w ? ' on won' : ''}" data-act="warrior" data-v="1" aria-pressed="${w === true}">Războinic</button></div>
    ${w === false ? '<small>Atunci schimbă ceva chiar acum: începe cu primul lucru de azi, cât de mic.</small>' : w ? '<small>Îndoielile pot veni. Războinicul face oricum ce trebuie.</small>' : ''}</div>`;
}

export function habitHtml(day: DayKey, full = false): string {
  const h = state.habit, st = habitState(state, day), share = Math.min(1, st.today / Math.max(1, h.target));
  const dots = full ? `<ol class="dots28" aria-label="Cele 28 de zile">${Array.from({ length: 28 }, (_, i) => {
    const d = i + 1, on = d <= st.run, mark = d % 7 === 0;
    return `<li class="${on ? 'on' : ''}${mark ? ' mark' : ''}${d === st.run + (st.doneToday ? 0 : 1) ? ' now' : ''}"></li>`;
  }).join('')}</ol>` : '';
  return `<div class="habit">
    <div class="habit-top"><span><b>${esc(h.name)}</b><small>${st.run ? `${st.run} ${st.run === 1 ? 'zi' : 'zile'} la rând` : 'Șirul pornește azi'}${st.next ? ` · pragul următor: ${st.next.day}` : ' · 28 de zile bătute în cuie'}</small></span><em class="${st.doneToday ? 'won' : ''}">${num(st.today)}<small>/${num(h.target)}</small></em></div>
    <span class="meter"><i style="--v:${share.toFixed(3)}"></i></span>
    ${dots}
    <div class="acts"><button class="pill" data-act="reps" data-n="5">+5</button><button class="pill" data-act="reps" data-n="10">+10</button><button class="pill" data-act="reps" data-n="25">+25</button><button class="pill full" data-act="tool" data-tool="count">${ICON.count}<span>Numărător</span></button></div>
    ${st.today ? '<button class="link" data-act="reps-clear">Șterg ce am adunat azi</button>' : ''}
  </div>`;
}

export function kneeWarn(day: DayKey): string {
  if (!kneeSore(state.log, day)) return '';
  const k = kneeNote(state.log, day);
  return `<div class="note warn">${ICON.knee}<p>Genunchi: ${k?.knee ?? ''}/10 pe ${k ? shortDay(k.day) : ''}. Șapte zile fără aterizări și fără lovituri de picior în apel, până la o notă sub 5. Notează genunchiul după fiecare sesiune.</p></div>`;
}

export const comboOf = (id: string | undefined): Combo | undefined => (id ? comboById(id) : undefined);
