/* The fighting side in three parts: the tools with the caller, with the level of the library and the combination of
   the week; the best combinations for a fighter of about 2 m, ranked, with the rules of a tall fighter; every
   combination, each with its note and the coach or the fight it comes from. */
import { allowed, CAT_NAMES, CATS, COMBOS, comboById, LEVEL_AT, RULE_NAMES, RULE_NOTES, TALL_RULES, THEMES, usesLegs, type Level, type Ref, type ThemeId } from '../logic/combos.ts';
import { jumpsGate, kneeSore } from '../logic/plan.ts';
import { MIX, TOOL_NAMES, toolDefaults, toolSession, type ToolId } from '../logic/session.ts';
import { comboLevel, fightRounds } from '../logic/stats.ts';
import { clock } from '../logic/time.ts';
import type { Rules } from '../logic/types.ts';
import { wake, speak } from './audio.ts';
import { render, state, today, ui } from './core.ts';
import { esc, haptic } from './dom.ts';
import { comboFigure } from './figure.ts';
import { ICON } from './icons.ts';
import { comboCard, hero, top, weekOf } from './parts.ts';
import { play, strikes } from './player.ts';
import { closeSheet, openSheet } from './sheet.ts';
import { subsHtml } from './subs.ts';

const LEVEL_TEXT: Record<Level, string> = {
  1: 'Lovituri simple și combinații de două: teep, jab, low kick, check.',
  2: 'Combinațiile de trei, contrele și genunchii la intrare.',
  3: 'Lanțurile lungi, contrele fine, high kick-ul și, unde regulile îl permit, clinciul scurt.',
};

const TOOLS: Array<{ id: ToolId; icon: string; text: string }> = [
  { id: 'shadow', icon: ICON.shadow, text: 'Runde cu combinații spuse cu voce tare' },
  { id: 'bag', icon: ICON.bag, text: 'La sac, cu combinații și toaca la 10 s' },
  { id: 'react', icon: ICON.react, text: 'Atacul lui vine oricând, tu răspunzi' },
  { id: 'feet', icon: ICON.feet, text: 'Pași de luptă pe sol, fără sărituri' },
  { id: 'rope', icon: ICON.rope, text: 'Coarda, când aterizările sunt permise' },
  { id: 'timer', icon: ICON.timer, text: 'Doar clopoțelul și toaca, fără apel' },
];

const TOP_INTRO = 'Din meciurile lui Schilt (2,12 m), Ben Saddik (2,05 m), Hari (1,98 m) și Verhoeven (1,96 m), din sfaturile antrenorilor lor și din singurul studiu despre ce a câștigat la greii din K-1. Serii scurte, cu ieșire la final, fără sărituri.';

const source = (r: Ref): string => (r.url
  ? `<a class="source" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${ICON.link}<span>${esc(r.t)}</span></a>`
  : `<p class="source">${esc(r.t)}</p>`);

function topHtml(level: Level, rules: Rules): string {
  const ranked = COMBOS.flatMap((c) => (c.top ? [{ c, t: c.top }] : [])).sort((a, b) => a.t.n - b.t.n || a.c.level - b.c.level);
  const rows = ranked.map(({ c, t }) => {
    const ok = allowed(c, rules);
    const tag = !ok ? `<em class="lvl">nu la ${esc(RULE_NAMES[rules])}</em>` : c.level > level ? `<em class="lvl">${ICON.lock}<span>Nivelul ${c.level}</span></em>` : '';
    return `<li><button class="lib-row top-row${ok ? '' : ' off'}" data-act="combo" data-id="${c.id}">
      <span class="top-n">${t.n}</span>
      <span><b>${esc(c.name)}</b><small>${esc(c.seq.join(' · '))}</small><span class="why">${esc(t.why)}</span><i>${esc(t.who)}</i></span>
      ${tag}
    </button></li>`;
  }).join('');
  return `<p class="lead first">${esc(TOP_INTRO)}</p>
  <div class="acts top-acts"><button class="pill full" data-act="tool-top" data-tool="shadow">${ICON.shadow}<span>Shadow cu topul</span></button><button class="pill" data-act="tool-top" data-tool="bag">${ICON.bag}<span>Sac cu topul</span></button></div>
  <section class="part"><h3>Cele mai bune pentru 2 m</h3><ol class="lib top-list">${rows}</ol></section>
  <section class="part"><h3>Cum le folosești</h3><section class="panel"><ol class="rules">${TALL_RULES.map((r) => `<li><b>${esc(r.t)}</b><span>${esc(r.p)}</span>${r.ref ? source(r.ref) : ''}</li>`).join('')}</ol></section></section>`;
}

export function fightHtml(): string {
  const day = today(), level = comboLevel(state.log), rounds = fightRounds(state.log), next: Level | null = level < 3 ? (level === 1 ? 2 : 3) : null;
  const week = weekOf(day), kicks = !kneeSore(state.log, day), gate = jumpsGate(state, day), rules = state.profile.rules;
  const share = next ? Math.min(1, (rounds - LEVEL_AT[level]) / (LEVEL_AT[next] - LEVEL_AT[level])) : 1;
  const hidden = COMBOS.filter((c) => !allowed(c, rules)).length;
  const lib = CATS.map((cat) => {
    const list = COMBOS.filter((c) => c.cat === cat && allowed(c, rules));
    if (!list.length) return '';
    return `<section class="part"><h3>${esc(CAT_NAMES[cat])}</h3><ul class="lib">${list.map((c) => `<li><button class="lib-row" data-act="combo" data-id="${c.id}">
      <span><b>${esc(c.name)}</b><small>${esc(c.seq.join(' · '))}</small></span>
      ${c.level > level ? `<em class="lvl">${ICON.lock}<span>Nivelul ${c.level}</span></em>` : c.id === week?.id ? `<em class="star">${ICON.star}</em>` : !kicks && usesLegs(c) ? '<em class="lvl">pauză</em>' : ''}
    </button></li>`).join('')}</ul></section>`;
  }).join('');
  const tools = `<section class="panel level">
    <div class="level-top"><span class="big-n">${level}</span><span><b>Nivelul ${level} din 3</b><small>${next ? `${rounds} din ${LEVEL_AT[next]} runde de shadow, sac și reacție până la nivelul ${next}` : `${rounds} runde: toată biblioteca e în apel`}</small></span></div>
    <span class="meter"><i style="--v:${share.toFixed(3)}"></i></span>
    <p class="hint">${esc(LEVEL_TEXT[level])}${next ? ` Urmează: ${esc(LEVEL_TEXT[next].toLowerCase())}` : ''}</p>
  </section>
  ${kicks ? '' : '<div class="note warn"><p>Genunchiul a durut în ultimele 7 zile: apelul dă doar pumni, eschive și pași până la o notă sub 5.</p></div>'}
  <ul class="tools">${TOOLS.map((t) => {
    const off = t.id === 'rope' && !gate.ok;
    return `<li><button class="tool${off ? ' off' : ''}" data-act="tool" data-tool="${t.id}"><span class="ic">${t.icon}</span><b>${esc(TOOL_NAMES[t.id])}</b><small>${esc(off ? 'Acum: pași pe sol în loc de coardă' : t.text)}</small></button></li>`;
  }).join('')}</ul>
  ${comboCard(week, day)}`;
  const library = `<p class="lead first">${esc(RULE_NOTES[rules])}${hidden ? ` ${hidden} combinații nu sunt permise la ${esc(RULE_NAMES[rules])} și nu apar.` : ''}</p>
  ${lib}`;
  return `${top()}
  ${hero('Lupte', 'Kickboxing', 'pentru un om înalt')}
  <div class="chips tags"><a class="chip" href="#/setari">${esc(RULE_NAMES[rules])}</a><a class="chip" href="#/setari">${state.profile.stance === 'orthodox' ? 'Gardă ortodoxă' : 'Gardă southpaw'}</a>${state.profile.heightCm ? `<a class="chip" href="#/setari">${state.profile.heightCm} cm</a>` : ''}</div>
  ${subsHtml('lupte', PARTS, (id) => (id === 'lib' ? library : id === 'tall' ? topHtml(level, rules) : tools))}`;
}

const PARTS = [{ id: 'tools', title: 'Unelte' }, { id: 'tall', title: 'Top 2 m' }, { id: 'lib', title: 'Biblioteca' }];

export function comboSheet(id: string): void {
  openSheet(() => {
    const c = comboById(id);
    if (!c) return '';
    const level = comboLevel(state.log), kicks = !kneeSore(state.log, today()), rules = state.profile.rules;
    return `<div class="title"><div><p class="kicker">${esc(CAT_NAMES[c.cat])} · nivelul ${c.level}${c.top ? ` · locul ${c.top.n} la 2 m` : ''}</p><h2>${esc(c.name)}</h2></div></div>
      ${comboFigure(c.seq)}${strikes(c.seq)}
      <p class="lead">${esc(c.note)}</p>
      ${c.ref ? source(c.ref) : ''}
      ${!allowed(c, rules) ? `<p class="hint warn">Nu e permisă la ${esc(RULE_NAMES[rules])}: apelul n-o dă. O poți exersa de aici.</p>` : c.level > level ? `<p class="hint">Intră în apel la nivelul ${c.level}, după ${LEVEL_AT[c.level]} runde. O poți exersa de aici oricând.</p>` : ''}
      ${c.bag ? '<p class="hint">Apelul o dă doar la sac: e exercițiu de tipar și de condiție, nu o serie de meci.</p>' : ''}
      ${usesLegs(c) && !kicks ? '<p class="hint warn">Genunchiul a durut: o exersezi după ce nota scade sub 5.</p>' : ''}
      <div class="acts"><button class="pill" data-act="say" data-id="${c.id}">${ICON.voice}<span>Ascultă</span></button><button class="pill full" data-act="drill" data-id="${c.id}">${ICON.play}<span>Exersează 3 min</span></button></div>`;
  });
}

// ---- the sheet that sets a round tool up
const ROUND_TOOLS: ReadonlySet<ToolId> = new Set(['shadow', 'bag', 'react', 'feet', 'rope', 'timer']);
const THEME_CHOICES: Array<ThemeId | 'mix'> = ['mix', ...MIX, 'basics'];
const themeName = (t: ThemeId | 'mix') => (t === 'mix' ? 'Amestec' : THEMES[t].name);

function toolSheet(): void {
  openSheet(() => {
    const t = ui.tool, calls = t.tool === 'shadow' || t.tool === 'bag', total = t.rounds * t.work + (t.rounds - 1) * t.rest + 10;
    const pick = (name: string, value: number, current: number, label: string) => `<button class="chip${value === current ? ' on' : ''}" data-act="tool-set" data-k="${name}" data-v="${value}" aria-pressed="${value === current}">${label}</button>`;
    return `<div class="title"><div><p class="kicker">Unealtă</p><h2>${esc(TOOL_NAMES[t.tool])}</h2></div></div>
      <div class="stepper"><button class="round" data-act="tool-set" data-k="rounds" data-v="${t.rounds - 1}" aria-label="O rundă mai puțin"${t.rounds <= 1 ? ' disabled' : ''}>${ICON.minus}</button><label><b>${t.rounds}</b><span>${t.rounds === 1 ? 'rundă' : 'runde'}</span></label><button class="round" data-act="tool-set" data-k="rounds" data-v="${t.rounds + 1}" aria-label="O rundă în plus"${t.rounds >= 15 ? ' disabled' : ''}>${ICON.plus}</button></div>
      <div class="field"><span>Runda</span><div class="chips seg">${[60, 120, 180].map((v) => pick('work', v, t.work, `${v / 60} min`)).join('')}</div></div>
      <div class="field"><span>Pauza</span><div class="chips seg">${[30, 45, 60, 90].map((v) => pick('rest', v, t.rest, `${v} s`)).join('')}</div></div>
      ${calls ? `<div class="field"><span>Tema rundelor</span><div class="chips">${THEME_CHOICES.map((th) => `<button class="chip${th === t.theme ? ' on' : ''}" data-act="tool-theme" data-v="${th}" aria-pressed="${th === t.theme}">${esc(themeName(th))}</button>`).join('')}</div></div>` : ''}
      ${calls || t.tool === 'react' ? `<div class="field"><span>Ritmul apelului</span><div class="chips seg">${(['calm', 'normal', 'fast'] satisfies Array<'calm' | 'normal' | 'fast'>).map((p) => `<button class="chip${state.settings.pace === p ? ' on' : ''}" data-act="pace" data-v="${p}" aria-pressed="${state.settings.pace === p}">${p === 'calm' ? 'Calm' : p === 'normal' ? 'Normal' : 'Rapid'}</button>`).join('')}</div></div>` : ''}
      <button class="wide" data-act="tool-go">${ICON.play}<span>Start · ${clock(total)}</span></button>`;
  });
}

export function startTool(tool: ToolId, combo?: string): void {
  if (ROUND_TOOLS.has(tool)) {
    if (ui.tool.tool !== tool) ui.tool = toolDefaults(tool);
    toolSheet();
    return;
  }
  closeSheet();
  play(toolSession(state, today(), { ...toolDefaults(tool), ...(combo ? { combo } : {}) }));
}

export const fightActs: Record<string, (d: DOMStringMap) => void> = {
  tool(d) {
    const id = d['tool'];
    const t = (['shadow', 'bag', 'react', 'feet', 'rope', 'timer', 'breath', 'medit', 'visual', 'shower', 'neck', 'cooldown', 'mobility', 'count'] satisfies ToolId[]).find((x) => x === id);
    if (t) startTool(t);
  },
  'tool-top'(d) { ui.tool = { ...toolDefaults(d['tool'] === 'bag' ? 'bag' : 'shadow'), theme: 'top' }; toolSheet(); },
  'tool-set'(d) {
    const k = d['k'], v = Number(d['v']);
    if (!Number.isFinite(v)) return;
    if (k === 'rounds') ui.tool.rounds = Math.max(1, Math.min(15, v));
    if (k === 'work') ui.tool.work = v;
    if (k === 'rest') ui.tool.rest = v;
    haptic(); render();
  },
  'tool-theme'(d) {
    const v = d['v'], found = THEME_CHOICES.find((x) => x === v);
    if (found) { ui.tool.theme = found; haptic(); render(); }
  },
  'tool-go'() { closeSheet(); play(toolSession(state, today(), ui.tool)); },
  combo(d) { if (d['id']) comboSheet(d['id']); },
  say(d) { const c = comboById(d['id'] ?? ''); if (c) { wake(); speak(c.call); } },
  drill(d) { const c = comboById(d['id'] ?? ''); if (c) { closeSheet(); play(toolSession(state, today(), { ...toolDefaults('drill'), combo: c.id })); } },
};
