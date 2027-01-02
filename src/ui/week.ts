/* The plan of the week in three parts: the week as the book draws it (a line down the page, a tag for each day, a card
   with its sessions), the athletic tools, and the rules the plan stands on with what is different from the book. */
import { jumpsGate, planFor, type Block } from '../logic/plan.ts';
import { blockAt } from '../logic/prep.ts';
import { RECOVERY } from '../logic/mind.ts';
import { average, dayState } from '../logic/stats.ts';
import { addDays, DAY_RO, monday, weekday } from '../logic/time.ts';
import { state, today } from './core.ts';
import { esc } from './dom.ts';
import { ICON } from './icons.ts';
import { blockRow, hero, num, sessionHead, top } from './parts.ts';
import { athToolsHtml } from './athletic.ts';
import { openSheet } from './sheet.ts';
import { subsHtml } from './subs.ts';

/** A block the way the book writes it: the dose, then the name. */
function lineOf(b: Block): string {
  switch (b.kind) {
    case 'walk': return `${b.title} (${b.dose})`;
    case 'shower': return b.title;
    case 'run': return `20 min ${b.title}`;
    case 'workout': return b.workout === 'legs' ? `4 × 15 ${b.title} (pe fiecare parte)` : `60 min ${b.title}`;
    case 'lift': case 'ath': return `${b.dose} ${b.title} (sală)`;
    case 'cond': return `${b.title}: ${b.dose}`;
    case 'prep': return b.mode === 'chain' ? `10 min ${b.title} (${b.dose})` : `${b.title}: ${b.dose}`;
    case 'pace': return `${b.title} (${b.dose})`;
    default: return `${b.dose} ${b.title}`;
  }
}

function weekPart(): string {
  const day = today(), first = monday(day), now = weekday(day);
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
  return `<p class="lead first">Săptămâna din carte, în kickboxing, pentru un luptător înalt, cu a doua sesiune în zilele care o au. Apasă pe o zi ca s-o vezi pe larg.</p>
  <ol class="timeline">${rows}</ol>`;
}

function rulesPart(): string {
  const day = today(), gate = jumpsGate(state, day), sleep = average(state, day, 'sleep'), block = blockAt(state, day);
  const changes = [
    ['Kickboxing în loc de box', 'Shadow și sac cu lovituri de picior, genunchi și check-uri, alese pentru un luptător înalt: distanță lungă, piciorul din față, ieșiri în unghi.'],
    ['Sala de atletism', 'În locul calisteniei de marți și vineri și al genuflexiunilor cu săritură și fandărilor de duminică: Upper 1 marți, Upper 2 vineri, iar duminică Lower 1 și Lower 2 pe rând, din programul din pozele tale. Exercițiile merg în perechi (1a, apoi 1b), cu kilograme, RPE și pauze.'],
    ['Două sesiuni', 'A doua sesiune vine la 4–6 ore după prima: luni Speed, marți și vineri Alergare (Zona 2), miercuri Anaerobic Conditioning, joi lupta (coarda, shadow, sac), sâmbătă Aerobic Conditioning. Joi, prima sesiune e doar ramatul de 10.000 m. Fiecare sesiune de alergare are încălzirea ei, cronometrul cu voce și timpii notați; le găsești și la Atletism.'],
    ['Blocuri de 5 săptămâni', `Patru săptămâni de progresie, apoi una de deload. Luni, în locul celor 10 minute cu greutatea corpului: testul de genuflexiuni, abdomene, flotări și tracțiuni la început și în săptămâna 4 a fiecărui bloc, iar între teste lanțul celor patru la un procent din maxim. Sâmbătă, câteva serii ușoare. Acum: blocul ${block.n}, săptămâna ${block.week}${block.week === 5 ? ', deload' : ''}.`],
    ['Deload în săptămâna 5', 'După teste, o săptămână cu jumătate din volum pe tot planul: jumătate din serii la sală (aceleași kilograme), jumătate din runde la shadow și sac, a doua sesiune la jumătate, duminică doar sala. Blocul următor pornește odihnit, de la noile maxime.'],
    ['Duminică, fără jogging', 'La cererea ta, duminica nu mai are alergarea ușoară de 20 de minute. Rămâne 1 km: testul în săptămâna 4 a fiecărui bloc, iar din blocul 2 intervalele la același ritm, cu bucăți tot mai lungi, după zece minute de alergare ușoară.'],
    ['Sărituri doar când genunchii le duc', `Coarda de joi rămâne din carte sub 120 kg și cu genunchiul liniștit; altfel, aceeași muncă pe sol. Acum: ${gate.ok ? 'din carte' : 'pe sol'}. ${gate.why}`],
    ['Întinderi în mișcare la început', 'Cele 15 minute de întinderi dinaintea sălii se fac în mișcare; întinderile ținute vin la final și sâmbătă, când nu iau din forță.'],
    ['Ca în poze', 'Exercițiile programului de atletism rămân cele din poze, cu săriturile și sprinturile lor: nu se înlocuiesc singure. Notează genunchiul după fiecare sesiune; dacă doare, sari peste săriturile zilei.'],
    ['Nutriția e în NUTRIX', 'Capitolul despre mâncare nu e aici: mesele și caloriile le ții în NUTRIX, legat cu un cod din Setări.'],
  ];
  return `<section class="part first"><h3>Trei reguli</h3>
    <ol class="rules">
      <li><b>Intensitate, nu durată</b><span>Runde de 3 minute cu pauze scurte, iar apelul îți dă ritmul. Antrenamentul scurt și intens bate orele lungi.</span></li>
      <li><b>Variație</b><span>Fiecare rundă are altă temă, iar biblioteca primește o combinație nouă în fiecare săptămână.</span></li>
      <li><b>Progresie obligatorie</b><span>La sală, întâi repetările până la capătul intervalului, apoi greutatea. La teste, fiecare maxim nou mută numerele blocului următor.</span></li>
    </ol>
  </section>
  <section class="part"><h3>Ce e altfel decât în carte</h3><ul class="notes">${changes.map(([t, p]) => `<li><b>${esc(t ?? '')}.</b> ${esc(p ?? '')}</li>`).join('')}</ul></section>
  <section class="part"><h3>Refacerea</h3><ul class="notes">${RECOVERY.map((x) => `<li><b>${esc(x.t)}.</b> ${esc(x.p)}</li>`).join('')}</ul>
    <p class="hint">${sleep !== null ? `Somnul tău, media ultimelor 7 nopți notate: ${num(sleep, 1)} h.` : 'Somnul îl notezi pe pagina Azi, în fiecare dimineață.'}</p></section>`;
}

const PARTS = [{ id: 'week', title: 'Săptămâna' }, { id: 'ath', title: 'Atletism' }, { id: 'rules', title: 'Reguli' }];

export function weekHtml(): string {
  return `${top()}
  ${hero('Planul săptămânii', 'Unleash', 'your inner beast')}
  ${subsHtml('plan', PARTS, (id) => (id === 'ath' ? athToolsHtml() : id === 'rules' ? rulesPart() : weekPart()))}`;
}

function daySheet(i: number): void {
  openSheet(() => {
    const day = addDays(monday(today()), i), plan = planFor(state, day), isToday = day === today();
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
