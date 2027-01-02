/* The mind, chapter II of the book, in three parts: the answer of the morning, the daily routine of 28 days and the
   tools of the mind; the reason, the picture of the end and the wins; the nine principles with one thing to do for
   each. */
import { HABIT_STEPS, PRINCIPLES, type MindAct } from '../logic/mind.ts';
import { habitState } from '../logic/stats.ts';
import { newId } from '../logic/store.ts';
import { addDays, shortDay, type DayKey } from '../logic/time.ts';
import { act, save, state, today } from './core.ts';
import { esc } from './dom.ts';
import { ICON } from './icons.ts';
import { habitHtml, hero, num, top, warriorHtml } from './parts.ts';
import { openSheet, closeSheet } from './sheet.ts';
import { openSub, subsHtml } from './subs.ts';

function warriorRun(day: DayKey): number {
  let n = 0, d = state.days[day]?.warrior ? day : addDays(day, -1);
  while (state.days[d]?.warrior) { n++; d = addDays(d, -1); }
  return n;
}

const ACT_BUTTON: Record<Exclude<MindAct, null>, string> = {
  visual: '<button class="pill" data-act="tool" data-tool="visual">Un minut de vizualizare</button>',
  warrior: '<a class="pill" href="#/azi">Răspunde pe pagina Azi</a>',
  habit: '<button class="pill" data-act="tool" data-tool="count">Numărătorul</button>',
  why: '<button class="pill" data-act="focus" data-id="why">Scrie motivul</button>',
  win: '<button class="pill" data-act="focus" data-id="win">Notează o victorie</button>',
  vision: '<button class="pill" data-act="focus" data-id="vision">Scrie imaginea</button>',
  medit: '<button class="pill" data-act="tool" data-tool="medit">Meditație 10 min</button>',
};

const PARTS = [{ id: 'routine', title: 'Rutina' }, { id: 'why', title: 'Motivul' }, { id: 'steps', title: 'Cei 9 pași' }];

export function mindHtml(): string {
  return `${top()}
  ${hero('Minte', 'Disciplina', 'ține focul aprins', 'Motivația e iasca ce aprinde focul. Disciplina e lemnul gros care îl ține. Iar disciplina se construiește din rutine.')}
  ${subsHtml('minte', PARTS, (id) => (id === 'why' ? whyPart() : id === 'steps' ? stepsPart() : routinePart()))}`;
}

function routinePart(): string {
  const day = today(), runW = warriorRun(day), st = habitState(state, day);
  return `<section class="panel">${warriorHtml(day)}${runW > 1 ? `<p class="hint">Războinic ${runW} zile la rând.</p>` : ''}</section>
  <section class="panel">
    <div class="ph"><h2>Rutina de 28 de zile</h2><button class="link" data-act="habit-edit">Schimb</button></div>
    ${habitHtml(day, true)}
    <ul class="steps28">${HABIT_STEPS.map((x) => `<li class="${st.run >= x.day ? 'on' : ''}"><b>${x.day}</b><span>${esc(x.t)}</span></li>`).join('')}</ul>
  </section>
  <h3 class="sub">Unelte pentru minte</h3>
  <ul class="tools">
    <li><button class="tool" data-act="tool" data-tool="medit"><span class="ic">${ICON.medit}</span><b>Meditație</b><small>10 minute, cu clopoțel</small></button></li>
    <li><button class="tool" data-act="tool" data-tool="breath"><span class="ic">${ICON.breath}</span><b>Respirația 4-7-8</b><small>Șase seturi de câte patru cicluri</small></button></li>
    <li><button class="tool" data-act="tool" data-tool="visual"><span class="ic">${ICON.star}</span><b>Vizualizare</b><small>Un minut cu imaginea ta</small></button></li>
    <li><button class="tool" data-act="tool" data-tool="shower"><span class="ic">${ICON.cold}</span><b>Duș rece și cald</b><small>3 × (1 min rece, 1 min cald)</small></button></li>
  </ul>`;
}

function whyPart(): string {
  const wins = [...state.wins].reverse();
  return `<section class="panel">
    <label class="field first"><span>De ce te antrenezi? Motivul pe care îl vezi înainte de o sesiune grea.</span><textarea id="why" rows="3" data-input="why" placeholder="De ce nu vrei să fii victimă? De ce tocmai tu să câștigi?">${esc(state.why)}</textarea></label>
    <label class="field"><span>Imaginea de la final: cum arăți, ce simți, ce spun cei care n-au crezut în tine. O vezi în ultima rundă.</span><textarea id="vision" rows="3" data-input="vision" placeholder="Peste un an…">${esc(state.vision)}</textarea></label>
  </section>
  <section class="panel">
    <h2 class="ph-title">Victorii</h2>
    <p class="hint first">Fiecare pas înainte e o reușită și combustibil pentru următoarea.</p>
    <form class="inline" data-form="win"><input id="win" type="text" name="text" maxlength="200" placeholder="O victorie de azi, oricât de mică" enterkeyhint="done" autocomplete="off"><button class="pill full" type="submit" aria-label="Adaug">${ICON.plus}</button></form>
    ${wins.length ? `<ul class="wins">${wins.slice(0, 30).map((w) => `<li data-key="${w.id}"><span><small>${esc(shortDay(w.day))}</small>${esc(w.text)}</span><button class="round" data-act="win-del" data-id="${w.id}" aria-label="Șterg">${ICON.close}</button></li>`).join('')}</ul>` : ''}
    ${wins.length > 30 ? `<p class="hint">Și încă ${num(wins.length - 30)}.</p>` : ''}
  </section>`;
}

function stepsPart(): string {
  return PRINCIPLES.map((p) => `<details class="panel fold principle-fold"><summary><span class="pn">${p.n}</span><h2>${esc(p.title)}<small>${esc(p.en)}</small></h2>${ICON.down}</summary>
    <p>${esc(p.idea)}</p><p class="todo"><b>De făcut:</b> ${esc(p.todo)}</p>${p.act ? `<div class="acts">${ACT_BUTTON[p.act]}</div>` : ''}</details>`).join('');
}

function habitSheet(): void {
  openSheet(() => {
    const h = state.habit;
    return `<div class="title"><div><p class="kicker">Rutina zilnică</p><h2>Un singur lucru simplu, în fiecare zi</h2><p>Cartea pornește cu 50 de flotări pe zi. La 28 de zile poți adăuga următoarea rutină.</p></div></div>
      <label class="field"><span>Ce faci</span><input type="text" id="habit-name" value="${esc(h.name)}" maxlength="40"></label>
      <div class="three"><label class="field"><span>Ținta</span><input type="text" inputmode="numeric" pattern="[0-9]*" id="habit-target" value="${h.target}"></label><label class="field"><span>Unitatea</span><input type="text" id="habit-unit" value="${esc(h.unit)}" maxlength="20"></label></div>
      <div class="chips"><button class="chip" data-act="habit-fill" data-name="Push-ups" data-target="50" data-unit="repetări">Push-ups 50</button><button class="chip" data-act="habit-fill" data-name="Shadow" data-target="10" data-unit="minute">Shadow 10 min</button><button class="chip" data-act="habit-fill" data-name="Plank" data-target="3" data-unit="minute">Plank 3 min</button></div>
      <button class="wide" data-act="habit-save">Salvez</button>
      <button class="wide soft" data-act="habit-restart">Pornesc cele 28 de zile de azi</button>`;
  });
}

const value = (id: string): string => { const x = document.getElementById(id); return x instanceof HTMLInputElement ? x.value.trim() : ''; };

export const mindActs: Record<string, (d: DOMStringMap) => void> = {
  'habit-edit'() { habitSheet(); },
  'habit-fill'(d) {
    const set = (id: string, v: string | undefined) => { const x = document.getElementById(id); if (x instanceof HTMLInputElement && v) x.value = v; };
    set('habit-name', d['name']); set('habit-target', d['target']); set('habit-unit', d['unit']);
  },
  'habit-save'() {
    const name = value('habit-name'), target = Math.round(Number(value('habit-target'))), unit = value('habit-unit');
    if (!name || !Number.isFinite(target) || target < 1) return;
    closeSheet();
    act(() => { state.habit = { ...state.habit, name: name.slice(0, 40), target: Math.min(100000, target), unit: unit.slice(0, 20) || 'repetări' }; }, `Rutina: ${name}, ${target} pe zi`);
  },
  'habit-restart'() { closeSheet(); act(() => { state.habit.start = today(); }, 'Cele 28 de zile pornesc de azi'); },
  'win-del'(d) { act(() => { state.wins = state.wins.filter((w) => w.id !== d['id']); }, 'Victoria e ștearsă'); },
  // the fields are in the part of the reason: it opens first, then the field takes the keyboard within the same tap
  focus(d) { openSub('minte', 'why'); const x = document.getElementById(d['id'] ?? ''); if (x instanceof HTMLElement) { x.scrollIntoView({ block: 'center' }); x.focus({ preventScroll: true }); } },
};

export const mindInputs: Record<string, (value: string) => void> = {
  why(v) { state.why = v.slice(0, 4000); save(); },
  vision(v) { state.vision = v.slice(0, 4000); save(); },
};

export const mindForms: Record<string, (form: HTMLFormElement) => void> = {
  win(form) {
    const field = form.elements.namedItem('text'), text = field instanceof HTMLInputElement ? field.value.trim() : '';
    if (!text) return;
    act(() => { state.wins.push({ id: newId(), day: today(), text: text.slice(0, 200) }); }, 'Victorie notată');
    if (field instanceof HTMLInputElement) field.value = '';
  },
};
