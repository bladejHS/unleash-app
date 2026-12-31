/* Drinking during training (Alex Viada, chapter 7) on the day page: how much for each session of the day, the heat
   switch, and the recipe of the isotonic drink. */
import { drinkFor, sessionsOf } from '../logic/hydration.ts';
import { planFor } from '../logic/plan.ts';
import type { DayKey } from '../logic/time.ts';
import { act, state } from './core.ts';
import { esc } from './dom.ts';
import { ICON } from './icons.ts';

export function hydrationHtml(day: DayKey): string {
  const sessions = sessionsOf(planFor(state, day)), hot = state.settings.hot;
  if (!sessions.length) return '';
  const rules = hot
    ? [['Sub 1 oră', '150 ml la 10 minute'], ['Peste 1 oră', '800 ml cu 90 min înainte, 400 ml cu 30 min înainte, ~750 ml pe oră']]
    : [['Sub 1 oră', '100 ml la 10 minute'], ['Peste 1 oră', 'în plus, 400 ml cu 30 min înainte'], ['Peste 2,5 ore', '800 ml cu 90 min înainte, 400 ml cu 30 min înainte, ~750 ml pe oră']];
  return `<details class="panel fold hyd"><summary><h2>Băutura izotonică<small>${esc(sessions.map((s) => `${s.min} min`).join(' + '))} de antrenament azi</small></h2>${ICON.down}</summary>
    <ul class="hyd-list">${sessions.map((s) => `<li><b>${esc(s.name)} · ${s.min} min</b><span>${esc(drinkFor(s.min, hot))}</span></li>`).join('')}</ul>
    <div class="chips"><button class="chip${hot ? ' on lime' : ''}" data-act="hyd-hot" aria-pressed="${hot}">Căldură sau transpir mult</button></div>
    <p class="hint">Recuperarea pentru sesiunea următoare începe încă din cea de acum, așa că bei băutură izotonică chiar și la antrenamentele scurte.</p>
    <h3 class="sub">Cât bei</h3>
    <ul class="hyd-list">${rules.map(([a, b]) => `<li><b>${esc(a ?? '')}</b><span>${esc(b ?? '')}</span></li>`).join('')}</ul>
    <p class="hint">Corpul absoarbe cel mult ~780–800 ml pe oră, și doar dacă băutura e izotonică. Nu bea mult peste aceste cantități: diluezi sodiul din sânge (hiponatremie), mai ales spre finalul unui efort lung.</p>
    <h3 class="sub">Rețeta, la 1 litru de apă</h3>
    <ul class="hyd-list"><li><b>Cu suplimente</b><span>2 g sare (½ linguriță), 2 g citrat trisodic (½ linguriță), 1,5 g clorură de potasiu (¼ linguriță), 14 g dextroză, aromă fără calorii.</span></li><li><b>Din bucătărie</b><span>3 g sare (¾ linguriță), zeama de la 3–4 lămâi, 15 g miere.</span></li></ul>
    <p class="hint">E puțin mai săracă în sodiu decât soluțiile de rehidratare din farmacie, pentru că mai iei sare și din mâncare. Zahărul, puțin, ajută sarea și apa să treacă mai repede în sânge. Dacă ai tensiune mare sau probleme cu rinichii, întreabă medicul înainte să bei apă cu sare. Ce bei la antrenament intră în ținta de apă a zilei din NUTRIX.</p>
    <p class="hint">Sursa: Alex Viada, The Ultimate Hybrid Athlete, capitolul 7.</p>
  </details>`;
}

export const hydrationActs: Record<string, (d: DOMStringMap) => void> = {
  'hyd-hot'() { act(() => { state.settings.hot = !state.settings.hot; }); },
};
