/* The mental part of the book, chapter II, told in my own words: nine steps, each with one thing to do in the app.
   The book's picture: motivation is the tinder that lights the fire, discipline is the thick wood that keeps it going,
   and routines are how discipline is built. */

export type MindAct = 'visual' | 'warrior' | 'habit' | 'why' | 'win' | 'vision' | 'medit' | null;

export interface Principle {
  id: string;
  n: number;
  title: string;
  /** The book's English title, as a kicker. */
  en: string;
  idea: string;
  /** What to do with it today. */
  todo: string;
  act: MindAct;
}

export const PRINCIPLES: Principle[] = [
  {
    id: 'dominance', n: 1, title: 'Dominanța mai presus de orice', en: 'Dominance above all', act: 'visual',
    idea: 'Gândurile devin convingeri, convingerile devin fapte, iar faptele îți schimbă imaginea despre tine. Cine gândește din slăbiciune ajunge să facă la fel. Vezi fiecare pas al reușitei înainte să existe.',
    todo: 'Un minut cu ochii închiși: vezi pasul de azi, apoi pe cel de mâine.',
  },
  {
    id: 'warrior', n: 2, title: 'Fii un războinic', en: 'Be a warrior', act: 'warrior',
    idea: 'Victimă sau războinic? Răspunzi înainte să mergi mai departe. Războinicul nu e cel care nu are îndoieli sau zile triste, ci cel care le simte și face oricum ce trebuie.',
    todo: 'Răspunde la întrebare în fiecare dimineață, înainte de prima sarcină.',
  },
  {
    id: 'thoughts', n: 3, title: 'Ești stăpânul gândurilor tale', en: 'You are the boss of your thoughts', act: 'medit',
    idea: 'Nu controlezi unde te-ai născut, cât de înalt ești sau ce aduce ziua de mâine. Controlezi gândurile. Un gând negativ îl oprești pe loc. Te poți îndoi de ce faci, niciodată de tine: schimbi fapta până nu mai ai motiv de îndoială.',
    todo: 'Când apare gândul „nu pot”, îl spui cu voce tare și îl înlocuiești cu pasul următor.',
  },
  {
    id: 'routines', n: 4, title: 'Puterea rutinelor', en: 'The power of routines', act: 'habit',
    idea: 'Disciplina înseamnă să faci ce e bine pentru tine, cu chef sau fără. O rutină face același lucru pe pilot automat, ca spălatul pe dinți. Alegi un singur lucru simplu și îl faci în fiecare zi, fără excepții.',
    todo: 'Rutina zilnică: nu te culci până nu e bifată. La 28 de zile adaugi a doua.',
  },
  {
    id: 'killer', n: 5, title: 'Instinctul ucigaș', en: 'The killer instinct', act: 'why',
    idea: 'Fiecare zi e o luptă. Instinctul care te împinge când alții renunță vine dintr-un singur lucru: motivul tău. De ce nu vrei să fii victimă? De ce tocmai tu să câștigi?',
    todo: 'Scrie-ți motivul. Îl vezi înainte de fiecare sesiune grea.',
  },
  {
    id: 'pain', n: 6, title: 'Acceptă durerea efortului', en: 'Accept, embrace & love the pain', act: null,
    idea: 'Efortul doare și ăsta e prețul. Cine fuge de el fuge de rezultat. Acceptată, durerea efortului te face mai puternic. Atenție: e vorba de efort, nu de accidentare. Genunchiul are regulile lui în aplicație.',
    todo: 'În ultima rundă, când vrei să încetinești, ții ritmul încă 30 de secunde.',
  },
  {
    id: 'five', n: 7, title: 'Cei cinci din jurul tău', en: 'The five around you', act: null,
    idea: 'Ești media celor cinci oameni cu care petreci cel mai mult timp. Dacă nu ai în jur oameni cu aceleași țeluri, ai două drumuri: îți găsești un cerc nou sau devii mai bun și îi atragi.',
    todo: 'Gândește-te cu cine petreci cel mai mult timp și dacă te trag în sus sau în jos.',
  },
  {
    id: 'reflect', n: 8, title: 'Reflecția asupra reușitelor', en: 'Reflection on your successes', act: 'win',
    idea: 'Privește înapoi la victoriile mari și mici: fiecare pas înainte e o reușită și combustibil pentru următoarea. Dacă simți că nu ai progresat, ăsta e semnul să schimbi ceva acum.',
    todo: 'Notează o victorie de azi, oricât de mică.',
  },
  {
    id: 'drive', n: 9, title: 'Motivul suprem', en: 'The ultimate drive', act: 'vision',
    idea: 'Imaginează-ți cum va fi când ai reușit tot ce ți-ai propus: cum arăți, ce simți, ce spun cei care nu au crezut în tine. Gândul ăsta te duce mai departe când corpul spune că nu mai poate.',
    todo: 'Scrie imaginea asta. Aplicația ți-o arată în ultima rundă.',
  },
];

/** The principle of a day: one after another, so each comes back every nine days. */
export const principleOf = (dayNumber: number): Principle => PRINCIPLES[((dayNumber % 9) + 9) % 9] ?? PRINCIPLES[0] ?? {
  id: 'dominance', n: 1, title: '', en: '', idea: '', todo: '', act: null,
};

/** Recovery, chapter VII: what the app tracks for it. */
export const RECOVERY = [
  { id: 'sleep', t: 'Somn', p: 'Cel puțin 7 ore pe noapte. Somnul nu e o slăbiciune, e arma ta.' },
  { id: 'cold', t: 'Rece', p: 'Dușul rece sau baia cu gheață întăresc corpul și limpezesc mintea.' },
  { id: 'mobility', t: 'Întinderi și mobilitate', p: 'În kickboxing flexibilitatea contează, iar întinderile grăbesc refacerea.' },
  { id: 'massage', t: 'Masaj', p: 'Nu e obligatoriu, dar ajută. După o săptămână în care l-ai meritat.' },
  { id: 'medit', t: 'Meditație', p: 'Control asupra minții: momente de liniște în care îți vezi victoriile.' },
];

/** The book's 28 days of a new routine. */
export const HABIT_STEPS = [
  { day: 7, t: 'Observi cât de ușor a devenit.' },
  { day: 14, t: 'Nu te mai gândești la ea, doar o faci.' },
  { day: 21, t: 'A devenit obicei: îți e greu să n-o faci.' },
  { day: 28, t: 'E bătută în cuie. Poți adăuga următoarea.' },
];
