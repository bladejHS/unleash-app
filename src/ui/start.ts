/* The first opening: a few questions, then the plan of today. */
import { RULE_NAMES, RULE_NOTES } from '../logic/combos.ts';
import { monday } from '../logic/time.ts';
import type { Rules, Stance } from '../logic/types.ts';
import { act, go, render, state, toast, today } from './core.ts';
import { esc } from './dom.ts';
import { MARK, RIP } from './icons.ts';
import { posterTitle } from './parts.ts';

export const isStart = (): boolean => state.born === null;

export function startHtml(): string {
  const p = state.profile;
  const seg = <T extends string>(name: string, current: T, options: Array<[T, string]>) =>
    `<div class="chips seg">${options.map(([v, label]) => `<button type="button" class="chip${v === current ? ' on' : ''}" data-act="start-${name}" data-v="${v}" aria-pressed="${v === current}">${esc(label)}</button>`).join('')}</div>`;
  return `<section class="start">
    <div class="poster">
      ${RIP}
      <div class="poster-head">${MARK}<p class="poster-when">Planul de 7 zile<small>Kickboxing, sală, alergare și minte</small></p></div>
      ${posterTitle(['Unleash', 'your inner', 'beast'])}
    </div>
    <p class="lead">Planul de 7 zile din carte, făcut pentru kickboxing și pentru un luptător înalt: runde cu apel, calistenie care crește singură, mintea și refacerea.</p>
    <form data-form="start" class="start-form">
      <div class="two">
        <label class="field"><span>Înălțime, cm</span><input type="text" inputmode="numeric" pattern="[0-9]*" name="cm" placeholder="ex. 195" value="${p.heightCm ?? ''}"></label>
        <label class="field"><span>Greutate, kg</span><input type="text" inputmode="decimal" name="kg" placeholder="ex. 100" value="${p.weightKg ?? ''}"></label>
      </div>
      <small class="hint">Greutatea decide săriturile: sub 120 kg vin din carte, peste, aceeași muncă pe sol.</small>
      <div class="field"><span>Garda</span>${seg<Stance>('stance', p.stance, [['orthodox', 'Ortodoxă'], ['southpaw', 'Southpaw']])}</div>
      <div class="field"><span>Reguli</span>${seg<Rules>('rules', p.rules, [['k1', RULE_NAMES.k1], ['lowkick', RULE_NAMES.lowkick], ['fullcontact', RULE_NAMES.fullcontact]])}<small class="hint">${esc(RULE_NOTES[p.rules])}</small></div>
      <label class="field"><span>De ce te antrenezi? Poți scrie și mai târziu.</span><textarea name="why" rows="3" placeholder="Motivul pe care îl vezi înainte de o sesiune grea">${esc(state.why)}</textarea></label>
      <button class="wide" type="submit">Încep</button>
      <p class="hint center">Datele rămân doar pe telefonul tău.</p>
    </form>
  </section>`;
}

export const startActs: Record<string, (d: DOMStringMap) => void> = {
  'start-stance'(d) { const v = d['v']; if (v === 'orthodox' || v === 'southpaw') { state.profile.stance = v; render(); } },
  'start-rules'(d) { const v = d['v']; if (v === 'k1' || v === 'lowkick' || v === 'fullcontact') { state.profile.rules = v; render(); } },
};

export const startForms: Record<string, (form: HTMLFormElement) => void> = {
  start(form) {
    const get = (name: string) => { const x = form.elements.namedItem(name); return x instanceof HTMLInputElement || x instanceof HTMLTextAreaElement ? x.value.trim() : ''; };
    const cm = Number(get('cm')), kg = Number(get('kg').replace(',', '.'));
    if (get('cm') && !(cm >= 120 && cm <= 250)) { toast('Înălțimea, între 120 și 250 cm'); return; }
    if (get('kg') && !(kg >= 35 && kg <= 300)) { toast('Greutatea, între 35 și 300 kg'); return; }
    const day = today();
    act(() => {
      state.profile.heightCm = get('cm') ? Math.round(cm) : null;
      state.profile.weightKg = get('kg') ? Math.round(kg * 10) / 10 : null;
      state.profile.weightAt = get('kg') ? day : null;
      state.why = get('why').slice(0, 4000);
      state.born = day; state.learnStart = monday(day); state.habit.start = day;
    });
    go('azi');
  },
};
