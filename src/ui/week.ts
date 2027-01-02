/* The plan of the week in three parts: the week of the training system (a line down the page, a tag for each day, a
   card with its sessions), every session of it as a tool, and the rules the system stands on. */
import { jumpsGate, planFor, type Block } from '../logic/plan.ts';
import { SYSTEM_START } from '../logic/prep.ts';
import { RECOVERY } from '../logic/mind.ts';
import { average, dayState } from '../logic/stats.ts';
import { EMPHASIS_NAMES, ROTATION, sysWeek, weekName } from '../logic/system.ts';
import { addDays, DAY_RO, longDay, monday, weekday, type DayKey } from '../logic/time.ts';
import { state, today } from './core.ts';
import { esc } from './dom.ts';
import { ICON } from './icons.ts';
import { blockRow, hero, num, sessionHead, top } from './parts.ts';
import { openSheet } from './sheet.ts';
import { subsHtml } from './subs.ts';
import { sysToolsHtml } from './system.ts';

/** A block in a few words: the dose, then the name. */
function lineOf(b: Block): string {
  switch (b.kind) {
    case 'walk': return `${b.title} (${b.dose})`;
    case 'shower': return b.title;
    case 'run': return `${b.min} min ${b.title}`;
    case 'workout': return b.workout === 'legs' ? `4 × 15 ${b.title} (pe fiecare parte)` : `60 min ${b.title}`;
    case 'lift': case 'ath': case 'gym': return `${b.dose} ${b.title} (sală)`;
    case 'cond': case 'cardio': return `${b.title}: ${b.dose}`;
    case 'prep': return b.mode === 'chain' ? `10 min ${b.title} (${b.dose})` : `${b.title}: ${b.dose}`;
    case 'pace': return `${b.title} (${b.dose})`;
    default: return `${b.dose} ${b.title}`;
  }
}

/** The Monday of the week on the page: this one, or before the system starts, its first week. */
const firstDay = (): DayKey => { const day = today(); return day < SYSTEM_START ? SYSTEM_START : monday(day); };

function weekPart(): string {
  const day = today(), first = firstDay(), now = first > day ? -1 : weekday(day), w = sysWeek(state, first);
  const rows = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(first, i), plan = planFor(state, d), st = dayState(state, d);
    const line = (b: Block) => `<li${st.done && state.log.some((e) => e.day === d && e.block === b.id) ? ' class="done"' : ''}>${esc(lineOf(b))}</li>`;
    const later = plan.blocks.filter((b) => b.second);
    return `<li class="tl${i === now ? ' today' : ''}${st.full ? ' full' : ''}${i < now && !st.full ? ' past' : ''}" data-key="d${i}">
      <span class="tl-day">${esc(DAY_RO[i] ?? '')}</span><i class="tl-dot" aria-hidden="true">${st.full ? ICON.check : ''}</i>
      <button class="tl-card" data-act="day" data-i="${i}">
        <b>${esc(plan.title)}${plan.muscles ? ` <small>(${esc(plan.muscles)})</small>` : ''}</b>
        <ul>${plan.blocks.filter((b) => !b.second).map(line).join('')}${later.length ? `<li class="split">Sesiunea 2</li>${later.map(line).join('')}` : ''}</ul>
      </button>
    </li>`;
  }).join('');
  const where = `Blocul ${w.n}, ${EMPHASIS_NAMES[w.emphasis]} · săptămâna ${w.week} din 5: ${weekName(w)}.`;
  const lead = first > day ? `Sistemul pornește ${longDay(first).toLowerCase()}. ${where}` : where;
  return `<p class="lead first">${esc(lead)} Patru zile de sală, motorul și kickboxingul în a doua sesiune. Apasă pe o zi ca s-o vezi pe larg.</p>
  <ol class="timeline">${rows}</ol>`;
}

function rulesPart(): string {
  const day = today(), gate = jumpsGate(state, day), sleep = average(state, day, 'sleep'), w = sysWeek(state, day);
  const rotation = ROTATION.map((e, k) => `${k + 1}. ${EMPHASIS_NAMES[e]}`).join(', ');
  const parts = [
    ['Blocuri de 5 săptămâni', `Patru săptămâni urcă (introducere, acumulare, acumulare, vârf), a cincea descarcă: jumătate din serii, aceleași kilograme, te oprești cu 3 repetări în rezervă, iar testele arată unde ai ajuns. Acum: blocul ${w.n}, săptămâna ${w.week}.`],
    ['O prioritate pe bloc', `Blocurile se rotesc: ${rotation}, apoi de la capăt. Prioritatea primește mai mult volum; celelalte calități se păstrează cu puțin, ca să nu se piardă. Acum: ${EMPHASIS_NAMES[w.emphasis]}.`],
    ['Patru zile de sală', 'Lower A luni (forța: Trap Bar, Hack Squat, Nordic), Upper A miercuri (aruncări cu mingea, împins deasupra capului, tracțiuni), Lower B vineri (lanțul posterior, un picior pe rând), Upper B sâmbătă (volum pentru mușchi). Exercițiile merg în perechi: 1a, pauză scurtă, 1b.'],
    ['Setul de vârf', 'La exercițiul principal al zilei, primul set urcă singur: greutatea vine din maximul estimat de data trecută, pentru repetările și rezerva săptămânii. Urmează serii cu 5% mai ușoare. Restul urcă după dubla progresie: întâi repetările până sus, apoi greutatea.'],
    ['Motorul', 'Zona 2 de 2–3 ori pe săptămână (ramat, bicicletă, alergare cu mers), intervalele VO2max miercuri, joi circuitul de luptător, iar în blocurile de putere și de luptă, sprinturile de luni. Zona 2 înseamnă că poți vorbi în propoziții întregi; după testul vorbirii din săptămâna 5, plafonul de puls din Setări o face exactă.'],
    ['Kickboxingul', 'Tehnica, calm, cu combinații strigate: luni, iar în blocurile de putere și de luptă joi. Vineri, ritm de meci la sac, cu rafale de 15 secunde. Combinațiile pentru 2 m le găsești la Lupte.'],
    ['Alergarea, cu mers', 'Cinci minute de mers, apoi pașii alergării cu mers, apoi cinci minute de mers. Pasul urcă doar după ce l-ai alergat întreg, la efort de cel mult 7 și genunchi de cel mult 2, iar alergarea nu crește cu mai mult de 10% peste cea mai lungă din ultimele 30 de zile.'],
    ['Genunchiul decide', `Notează-l după fiecare sesiune, de la 0 la 10. Verde până la 2; galben la 3–4: trei wall sit-uri înainte de picioare; roșu de la 5: patru wall sit-uri, Hack Squat devine Leg Press, fandările devin Hip Thrust, alergarea devine bicicletă sau ramat. Sistemul nu are aterizări; sprinturile pe deal vin doar după 7 zile cu genunchiul verde. ${gate.why}`],
    ['Două sesiuni', 'A doua vine la cel puțin 3 ore după prima; vineri, sacul la cel puțin 6 ore după sală. Fără apă rece în zilele cu sală: încetinește câștigurile de forță.'],
    ['Nutriția e în NUTRIX', 'Mesele și caloriile le ții în NUTRIX, legat cu un cod din Setări: fiecare sesiune de aici ajunge acolo singură.'],
  ];
  return `<section class="part first"><h3>Trei reguli</h3>
    <ol class="rules">
      <li><b>Forța întâi, oboseala după</b><span>Sala dimineața, odihnit; motorul și sacul în a doua sesiune. Zilele grele sunt grele, cele ușoare chiar ușoare.</span></li>
      <li><b>Efort măsurat</b><span>La sală te oprești cu repetări în rezervă (RIR), în Zona 2 poți vorbi, iar intervalele merg după puls. Eșecul vine o singură dată, la ultimul set al unui singur exercițiu, în săptămâna de vârf.</span></li>
      <li><b>Progresie obligatorie</b><span>Fiecare săptămână cere puțin mai mult, fiecare bloc pornește de la noile maxime, iar săptămâna 5 te lasă să le culegi.</span></li>
    </ol>
  </section>
  <section class="part"><h3>Cum e construit sistemul</h3><ul class="notes">${parts.map(([t, p]) => `<li><b>${esc(t ?? '')}.</b> ${esc(p ?? '')}</li>`).join('')}</ul></section>
  <section class="part"><h3>Refacerea</h3><ul class="notes">${RECOVERY.map((x) => `<li><b>${esc(x.t)}.</b> ${esc(x.p)}</li>`).join('')}</ul>
    <p class="hint">${sleep !== null ? `Somnul tău, media ultimelor 7 nopți notate: ${num(sleep, 1)} h.` : 'Somnul îl notezi pe pagina Azi, în fiecare dimineață.'}</p></section>`;
}

const PARTS = [{ id: 'week', title: 'Săptămâna' }, { id: 'sys', title: 'Sesiuni' }, { id: 'rules', title: 'Reguli' }];

export function weekHtml(): string {
  return `${top()}
  ${hero('Planul săptămânii', 'Unleash', 'your inner beast')}
  ${subsHtml('plan', PARTS, (id) => (id === 'sys' ? sysToolsHtml() : id === 'rules' ? rulesPart() : weekPart()))}`;
}

function daySheet(i: number): void {
  openSheet(() => {
    const day = addDays(firstDay(), i), plan = planFor(state, day), isToday = day === today();
    const first = plan.blocks.filter((b) => !b.second), second = plan.blocks.filter((b) => b.second);
    const part = (n: 0 | 1 | 2, list: Block[]) => (list.length ? `${sessionHead(n, list)}<ol class="blocks">${list.map((b, k) => blockRow(b, k, day, false)).join('')}</ol>` : '');
    return `<div class="title"><div><p class="kicker">${esc(DAY_RO[i] ?? '')}${isToday ? ' · azi' : ''}</p><h2>${esc(plan.title)}</h2>${plan.muscles ? `<p>${esc(plan.muscles)}</p>` : ''}</div></div>
      <ul class="tips in-sheet">${plan.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      ${part(second.length ? 1 : 0, first)}${part(2, second)}
      <ul class="notes book">${plan.blocks.filter((b) => b.book).map((b) => `<li><b>În carte:</b> ${esc(b.book)}.</li>`).join('')}</ul>
      ${isToday ? '' : '<p class="hint">Un bloc pornit de aici se salvează pe ziua de azi.</p>'}`;
  });
}

export const weekActs: Record<string, (d: DOMStringMap) => void> = {
  day(d) { const i = Number(d['i']); if (i >= 0 && i < 7) daySheet(i); },
};
