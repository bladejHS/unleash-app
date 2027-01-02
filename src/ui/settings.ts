/* Who the athlete is, how the caller speaks, how the plan bends, the book and the gym, the link with NUTRIX, and the
   copy of everything. */
import { savedPack } from '../logic/bookstore.ts';
import { RULE_LIST, RULE_NAMES, RULE_NOTES } from '../logic/combos.ts';
import { jumpsGate, LAND_MAX_KG } from '../logic/plan.ts';
import { speedText } from '../logic/prep.ts';
import { fresh, parse, written } from '../logic/store.ts';
import { clock } from '../logic/time.ts';
import type { Auto, Pace, Rules, Stance } from '../logic/types.ts';
import { speak, wake } from './audio.ts';
import { act, adopt, isArmed, state, toast, today, twice, render } from './core.ts';
import { esc, haptic } from './dom.ts';
import { ICON } from './icons.ts';
import { linkHtml } from './link.ts';
import { opening } from './opening.ts';
import { hero, num, top } from './parts.ts';

const seg = <T extends string>(act: string, current: T, options: Array<[T, string]>, grid = false): string =>
  `<div class="chips seg${grid ? ' grid' : ''}">${options.map(([v, label]) => `<button class="chip${v === current ? ' on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${v === current}">${esc(label)}</button>`).join('')}</div>`;
const toggle = (key: string, on: boolean, label: string, note = ''): string =>
  `<button class="toggle${on ? ' on' : ''}" data-act="flag" data-k="${key}" role="switch" aria-checked="${on}"><span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</span><i></i></button>`;

/** 3:00 to 9:00 in steps of five seconds. */
const GOALS = Array.from({ length: 73 }, (_, i) => 180 + i * 5);

function gymHtml(): string {
  const s = state.settings, open = savedPack() !== null;
  return `<section class="panel">
    <h2 class="ph-title">Sala</h2>
    <p class="lead first">Patru zile de sală: Lower A luni, Upper A miercuri, Lower B vineri, Upper B sâmbătă. Fără genuflexiuni cu bara pe spate și fără împins cu bara la piept; genunchiul notat schimbă singur exercițiile care îl încarcă.</p>
    ${toggle('noAxial', s.noAxial, 'Fără greutate pe umeri la genuflexiuni', 'Hack Squat devine Leg Press. Împinsul deasupra capului rămâne.')}
    <div class="field"><span>Cele mai grele gantere: ${s.dbMax} kg</span><div class="chips seg">${[30, 40, 50, 60].map((v) => `<button class="chip${s.dbMax === v ? ' on' : ''}" data-act="dbmax" data-v="${v}">${v}</button>`).join('')}</div><small class="hint">Peste ele, progresul vine din repetări și din coborâri lente.</small></div>
    <div class="field"><span>Cartea: Jeff Nippard, „The Muscle Ladder”</span>${open
      ? `<p class="lead first">Deschisă pe telefonul acesta: la „Cum se face” apar și pașii din carte, unde îi are.</p><button class="link" data-act="book-forget">${isArmed('book-forget') ? 'Sigur? Apasă din nou' : 'O închid pe telefonul acesta'}</button>`
      : '<button class="pill full" data-act="book-unlock">Deschid cartea</button><small class="hint">Opțional: adaugă pașii din carte la „Cum se face”.</small>'}</div>
  </section>`;
}

export function settingsHtml(build: string): string {
  const p = state.profile, s = state.settings, gate = jumpsGate(state, today());
  return `${top()}
  ${hero('Setări', 'Tu', 'și aplicația')}
  <section class="panel">
    <h2 class="ph-title">Profil</h2>
    <form class="two" data-form="body">
      <label class="field"><span>Înălțime, cm</span><input type="text" inputmode="numeric" pattern="[0-9]*" name="cm" value="${p.heightCm ?? ''}" placeholder="cm"></label>
      <label class="field"><span>Greutate, kg</span><input type="text" inputmode="decimal" name="kg" value="${p.weightKg !== null ? String(p.weightKg).replace('.', ',') : ''}" placeholder="kg"></label>
      <button class="pill full span" type="submit">Salvez</button>
    </form>
    <div class="field"><span>Garda</span>${seg<Stance>('stance', p.stance, [['orthodox', 'Ortodoxă (stângul în față)'], ['southpaw', 'Southpaw (dreptul în față)']])}</div>
    <div class="field"><span>Regulile după care te antrenezi</span>${seg<Rules>('rules', p.rules, RULE_LIST.map((r): [Rules, string] => [r, RULE_NAMES[r]]), true)}<small class="hint">${esc(RULE_NOTES[p.rules])}</small></div>
  </section>
  <section class="panel">
    <h2 class="ph-title">Apelul</h2>
    ${toggle('voice', s.voice, 'Vocea spune combinațiile', 'În engleză, ca la sală')}
    <div class="field"><span>Viteza vocii: ${num(s.rate, 2)}</span><div class="chips seg">${[0.85, 1, 1.15].map((r) => `<button class="chip${Math.abs(s.rate - r) < 0.01 ? ' on' : ''}" data-act="rate" data-v="${r}">${r < 1 ? 'Rar' : r > 1 ? 'Repede' : 'Normal'}</button>`).join('')}</div></div>
    <div class="field"><span>Ritmul combinațiilor</span>${seg<Pace>('pace', s.pace, [['calm', 'Calm'], ['normal', 'Normal'], ['fast', 'Rapid']])}</div>
    <div class="field"><span>Pauza dintre runde</span><div class="chips seg">${[30, 45, 60, 90].map((v) => `<button class="chip${s.restSec === v ? ' on' : ''}" data-act="rest" data-v="${v}">${v} s</button>`).join('')}</div></div>
    ${toggle('sounds', s.sounds, 'Clopoțel, toacă și semnale')}
    ${toggle('throughMute', s.throughMute, 'Sunete și cu telefonul pe silențios', 'iPhone: oprește muzica cât merge timerul')}
    <button class="pill" data-act="test-voice">${ICON.voice}<span>Încerc vocea</span></button>
  </section>
  <section class="panel">
    <h2 class="ph-title">Planul</h2>
    <div class="field"><span>Săriturile și aterizările</span>${seg<Auto>('jumps', s.jumps, [['auto', 'Automat'], ['on', 'Mereu'], ['off', 'Niciodată']])}<small class="hint">${esc(s.jumps === 'auto' ? `Automat: sub ${LAND_MAX_KG} kg și cu genunchiul liniștit. ` : '')}${esc(gate.why)}</small></div>
    <form class="two" data-form="heart">
      <label class="field"><span>Pulsul maxim</span><input type="text" inputmode="numeric" pattern="[0-9]*" name="max" value="${s.hrMax ?? ''}" placeholder="bpm"></label>
      <label class="field"><span>Plafonul zonei 2</span><input type="text" inputmode="numeric" pattern="[0-9]*" name="z2" value="${s.z2Hr ?? ''}" placeholder="bpm"></label>
      <button class="pill full span" type="submit">Salvez pulsul</button>
    </form>
    <p class="hint">Cu centura de puls: plafonul zonei 2 îl dă testul vorbirii din săptămâna 5 (ultima treaptă la care mai vorbești în propoziții întregi), iar pulsul maxim doar dacă l-ai atins la un test. Fără ele, vocea te ghidează după respirație.</p>
    <label class="field"><span>Ținta la 1 km</span><select data-change="run-goal"><option value=""${s.runGoal === null ? ' selected' : ''}>Fără țintă: din teste</option>${GOALS.map((g) => `<option value="${g}"${s.runGoal === g ? ' selected' : ''}>${clock(g)} · ${speedText(g)}</option>`).join('')}</select><small class="hint">Testul de 1 km din săptămâna 5 îți arată cât mai ai până la ea. Viteza e cea de pus pe bandă.</small></label>
  </section>
  ${gymHtml()}
  ${linkHtml()}
  <section class="panel">
    <h2 class="ph-title">Deschiderea</h2>
    <p class="hint first">Filmul de la pornire rulează o dată pe zi, la prima deschidere. O atingere îl sare.</p>
    <button class="pill" data-act="film">${ICON.play}<span>Arată filmul acum</span></button>
  </section>
  <section class="panel">
    <h2 class="ph-title">Datele</h2>
    <p class="hint first">Totul stă doar pe telefonul tău. Fă din când în când o copie, mai ales înainte să ștergi aplicația de pe ecran.</p>
    <div class="acts"><button class="pill full" data-act="export">${ICON.out}<span>Fac o copie</span></button><label class="pill">${ICON.in}<span>Aduc o copie</span><input type="file" accept="application/json,.json" data-file="backup"></label></div>
    <button class="quiet danger" data-act="reset">${isArmed('reset') ? 'Sigur? Apasă din nou și se șterge tot' : 'Șterg tot și o iau de la capăt'}</button>
  </section>
  <section class="part about">
    <p>Ideile de bază vin din cartea „Unleash Your Inner Beast”, spuse cu alte cuvinte și adaptate pentru kickboxing și pentru un sportiv înalt; sistemul de antrenament, din studii și din practica antrenorilor de top. Nu e un sfat medical: la o durere care nu trece, mergi la un medic.</p>
    <p class="hint">Versiunea ${esc(build)}</p>
  </section>`;
}

function download(name: string, text: string): void {
  const file = new File([text], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) { void navigator.share({ files: [file] }).catch(() => { /* closed */ }); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name;
  document.body.append(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export const settingActs: Record<string, (d: DOMStringMap) => void> = {
  stance(d) { const v = d['v']; if (v === 'orthodox' || v === 'southpaw') act(() => { state.profile.stance = v; }); },
  rules(d) { const v = RULE_LIST.find((r) => r === d['v']); if (v) act(() => { state.profile.rules = v; }, `Reguli: ${RULE_NAMES[v]}`); },
  pace(d) { const v = d['v']; if (v === 'calm' || v === 'normal' || v === 'fast') { act(() => { state.settings.pace = v; }); haptic(); } },
  rate(d) { const v = Number(d['v']); if (Number.isFinite(v)) act(() => { state.settings.rate = v; }); },
  rest(d) { const v = Number(d['v']); if (Number.isFinite(v)) act(() => { state.settings.restSec = v; }); },
  jumps(d) { const v = d['v']; if (v === 'auto' || v === 'on' || v === 'off') act(() => { state.settings.jumps = v; }); },
  flag(d) {
    const k = d['k'];
    if (k === 'voice' || k === 'sounds' || k === 'throughMute' || k === 'noAxial') act(() => { state.settings[k] = !state.settings[k]; });
  },
  ppl(d) { const v = d['v']; if (v === 'auto' || v === '18' || v === '19' || v === '20') act(() => { state.settings.ppl = v; }, v === 'auto' ? 'Programul se alege singur' : `Programul ${v}`); },
  dbmax(d) { const v = Number(d['v']); if (Number.isFinite(v) && v >= 10 && v <= 100) act(() => { state.settings.dbMax = v; }); },
  'test-voice'() { wake(); speak('Jab, cross, low kick, pivot'); },
  film() { opening(true); },
  export() { download(`unleash-${today()}.json`, written(state)); toast('Copia e gata. Păstreaz-o în Fișiere sau în iCloud.'); },
  reset() {
    if (!twice('reset')) { render(); return; }
    const before = written(state);
    adopt(fresh(today()));
    toast('Totul e șters', () => { const old = parse(before); if (old) adopt(old); });
  },
};

export const settingChanges: Record<string, (value: string) => void> = {
  'run-goal'(v) {
    const n = Number(v), goal = v !== '' && Number.isFinite(n) && n >= 120 && n <= 900 ? n : null;
    act(() => { state.settings.runGoal = goal; }, goal === null ? 'Fără țintă la 1 km' : `Ținta la 1 km: ${clock(goal)}`);
  },
};

export const settingForms: Record<string, (form: HTMLFormElement) => void> = {
  body(form) {
    const get = (name: string) => { const x = form.elements.namedItem(name); return x instanceof HTMLInputElement ? x.value.trim().replace(',', '.') : ''; };
    const cm = Number(get('cm')), kg = Number(get('kg'));
    const okCm = get('cm') === '' || (cm >= 120 && cm <= 250), okKg = get('kg') === '' || (kg >= 35 && kg <= 300);
    if (!okCm || !okKg) { toast(!okCm ? 'Înălțimea, între 120 și 250 cm' : 'Greutatea, între 35 și 300 kg'); return; }
    for (const x of form.querySelectorAll('input')) x.blur();
    act(() => {
      state.profile.heightCm = get('cm') === '' ? null : Math.round(cm);
      const next = get('kg') === '' ? null : Math.round(kg * 10) / 10;
      if (next !== state.profile.weightKg) { state.profile.weightKg = next; state.profile.weightAt = next === null ? null : today(); }
    }, 'Profilul e salvat');
  },
  heart(form) {
    const get = (name: string) => { const x = form.elements.namedItem(name); return x instanceof HTMLInputElement ? x.value.trim() : ''; };
    const max = get('max') === '' ? null : Math.round(Number(get('max'))), z2 = get('z2') === '' ? null : Math.round(Number(get('z2')));
    if (max !== null && !(max >= 100 && max <= 230)) { toast('Pulsul maxim, între 100 și 230'); return; }
    if (z2 !== null && !(z2 >= 80 && z2 <= 220)) { toast('Plafonul zonei 2, între 80 și 220'); return; }
    if (max !== null && z2 !== null && z2 >= max) { toast('Plafonul zonei 2 e sub pulsul maxim'); return; }
    for (const x of form.querySelectorAll('input')) x.blur();
    act(() => { state.settings.hrMax = max; state.settings.z2Hr = z2; }, 'Pulsul e salvat');
  },
};

export async function importBackup(file: File): Promise<void> {
  const next = parse(await file.text());
  if (!next) { toast('Fișierul nu e o copie UNLEASH.'); return; }
  const before = written(state);
  adopt(next);
  toast(`Copia e adusă: ${next.log.length} sesiuni`, () => { const old = parse(before); if (old) adopt(old); });
}
