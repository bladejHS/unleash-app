/* The fighting part of the plan, in kickboxing and built for a fighter of about 2 m. Since 2027-01-02 it rests on a
   research into how the tallest kickboxing champions fought (Semmy Schilt, Jamal Ben Saddik, Badr Hari, Rico
   Verhoeven), what their coaches teach and the one study of what won K-1 heavyweight fights; `top` holds its ranking.
   Why the library looks the way it does: the straight kick comes before the jab (Schilt's order), a punch loads the
   kick of the other side (Hoost), the rear uppercut and the lead knee are there because they win at heavyweight,
   series stay short with an exit (an elite attack lasts about two seconds), nothing jumps (the knees), and the clinch
   only under rules that allow a hold for one knee.
   Strike names stay in English (they are what the voice calls); notes are Romanian. Sources are linked on the items. */
import type { Rules } from './types.ts';

export interface Ref { t: string; url?: string }
export type Cat = 'basics' | 'long' | 'kicks' | 'dutch' | 'knees' | 'counter' | 'defense';
export type Level = 1 | 2 | 3;
/** A place in the ranking for a fighter of about 2 m: why it works for him and who used or taught it. */
export interface Top { n: number; why: string; who: string }

export interface Combo {
  id: string;
  name: string;
  seq: string[];
  /** What the voice says. */
  call: string;
  cat: Cat;
  /** 1 basics, 2 after ~30 rounds, 3 after ~90 rounds. */
  level: Level;
  note: string;
  ref?: Ref;
  top?: Top;
  /** Too long for a fight: a pattern and conditioning drill, called only at the bag. */
  bag?: true;
}

const HOOST: Ref = { t: 'Ernesto Hoost, Dynamic Striking', url: 'https://dynamicstriking.com/blogs/news/combining-our-punches-kicks-with-ernesto-hoost' };
const SHERDOG: Ref = { t: 'Sherdog despre Semmy Schilt', url: 'https://sherdog.com/news/articles/5/Sherdogs-Top-10-Greatest-Combat-Athletes-190359' };
const TALL: Ref = { t: 'Ubud Muay Thai: adversari mai scunzi', url: 'https://www.ubudmuaythai.com/blog/how-to-beat-smaller-opponents-muay-thai' };
const SLACK: Ref = { t: 'Jack Slack: reach și distanță', url: 'https://www.vice.com/en/article/yp8zew/on-the-point-of-a-spear-the-game-of-reach-and-range' };
const SLACK_SCHILT: Ref = { t: 'Jack Slack: Semmy Schilt, analiză (VICE, 2016)', url: 'https://www.vice.com/en/article/semmy-schilt-the-giants-last-stand' };
const GLORY_RICO: Ref = { t: 'Glory: contrele lui Rico Verhoeven (2015)', url: 'https://glorykickboxing.com/news/striking-breakdown-slick-countering-from-glory-champion-rico-verhoeven' };
const NGUYEN: Ref = { t: 'Johnny Nguyen, Expert Boxing: omul înalt', url: 'https://expertboxing.com/how-to-beat-a-shorter-boxer' };
const SUGARHILL: Ref = { t: 'SugarHill Steward despre jab (Sky Sports, 2024)', url: 'https://www.skysports.com/boxing/news/12040/13137248/fury-vs-usyk-a-first-round-knockdown-with-a-jab-tyson-fury-to-follow-the-kronk-way-against-oleksandr-usyk' };
const STEWARD: Ref = { t: 'Emanuel Steward despre Klitschko (Sports Illustrated, 2012)', url: 'https://www.si.com/more-sports/2012/03/01/klitschko-steward' };
const DUTCH: Ref = { t: 'Drillurile olandeze la sac (Fiji Muay Thai)', url: 'https://fijimuaythai.com/dutch-kickboxing-drills-3-solo-drills-you-can-train-on-the-heavy-bag/' };
const HARI_LEKO: Ref = { t: 'Badr Hari – Stefan Leko, analiză (The Fight Library)', url: 'https://fightlibrary.wpcomstaging.com/2022/08/31/badr-hari-vs-stefan-leko-the-setup/' };
const CULAR: Ref = { t: 'Čular et al. 2026: ce a câștigat la greii din K-1', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12977969/' };
const OUERGUI: Ref = { t: 'Ouergui et al. 2014: cât durează un atac', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Time-motion+analysis+of+elite+male+kickboxing+competition' };
const JSSM: Ref = { t: 'JSSM 2021: genunchiul de sprijin la kick-urile înalte (taekwondo)', url: 'https://www.jssm.org/jssm-20-457.xml-abst' };
const WIKI_BEN: Ref = { t: 'Jamal Ben Saddik, meciurile (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Jamal_Ben_Saddik' };
const WIKI_HARI: Ref = { t: 'Badr Hari, meciurile (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Badr_Hari' };
const SHERDOG_RICO: Ref = { t: 'Sherdog: Verhoeven – Ben Saddik 3 (2021)', url: 'https://sherdog.com/news/news/Rico-Verhoeven-Ends-Trilogy-with-Jamal-Ben-Saddik-Defends-Title-at-Glory-Collision-3-182566' };

const top = (n: number, why: string, who: string): Top => ({ n, why, who });

export const COMBOS: Combo[] = [
  // ---- the basics: known already, always in the caller
  {
    id: 'b-jab', name: 'Jab', seq: ['Jab'], call: 'Jab', cat: 'basics', level: 1, ref: CULAR,
    note: 'Arma numărul unu a unui om înalt. Pornește din umăr și din șold, brațul se întinde complet și revine pe același drum la bărbie. Umărul din față urcă și acoperă bărbia, mâna din spate stă lipită de față. La greii din K-1, jabul a fost lovitura care a ajuns cel mai des, dar nu a decis meciurile: el deschide drumul pentru ce vine după.',
  },
  {
    id: 'b-double-jab', name: 'Double Jab', seq: ['Jab', 'Jab'], call: 'Double jab', cat: 'basics', level: 1,
    note: 'Primul jab măsoară, al doilea lovește. Al doilea poate veni cu un pas mic înainte: îl prinde pe cel care s-a retras din primul.',
  },
  {
    id: 'b-12', name: 'Jab – Cross', seq: ['Jab', 'Cross'], call: 'One, two', cat: 'basics', level: 1, ref: SLACK,
    note: 'Cross-ul pleacă din piciorul din spate: călcâiul se ridică, șoldul și umărul se rotesc, bărbia rămâne în spatele umărului. Pentru omul mai lung, loviturile drepte ajung primele.',
  },
  {
    id: 'b-body-jab', name: 'Body Jab – Jab', seq: ['Body Jab', 'Jab'], call: 'Body jab, jab', cat: 'basics', level: 2,
    note: 'Pentru jabul la corp îndoi genunchii, nu te apleci din talie. Garda lui coboară, iar al doilea jab merge sus. La un adversar mai scund, corpul lui e aproape de nivelul pumnului tău.',
  },

  // ---- single techniques with the legs
  {
    id: 'kb-teep', name: 'Lead Teep', seq: ['Lead Teep'], call: 'Teep', cat: 'kicks', level: 1, ref: SLACK_SCHILT,
    note: 'Jabul picioarelor și arma principală de distanță a lui Semmy Schilt (2,12 m). Genunchiul din față urcă spre piept, apoi împingi talpa prin abdomenul sau pieptul lui și duci șoldul înainte. Nu la șold sau la coapsă: la low-kick, la full contact și la Glory e interzis. Îl dai când pășește spre tine și nu-l dai la fel de fiecare dată: Badr Hari i-a parat lui Schilt un teep previzibil și a intrat cu dreapta.',
  },
  {
    id: 'kb-low', name: 'Rear Low Kick', seq: ['Rear Low Kick'], call: 'Low kick', cat: 'kicks', level: 1, ref: CULAR,
    note: 'Pas mic în afară cu piciorul din față, apoi pivot pe vârful piciorului de sprijin până când călcâiul ajunge spre el, cu genunchiul de sprijin ușor îndoit: așa genunchiul nu se răsucește. Lovești cu tibia, nu cu laba, în exteriorul coapsei lui din față și revii imediat în gardă. La greii din K-1, fiecare low kick din spate ajuns în piciorul din față a crescut șansele de victorie.',
  },
  {
    id: 'kb-inside', name: 'Inside Low Kick', seq: ['Lead Inside Low Kick'], call: 'Inside low kick', cat: 'kicks', level: 1, ref: GLORY_RICO,
    note: 'Scurtă și rapidă, cu piciorul din față, în interiorul coapsei lui, deasupra genunchiului. Rico Verhoeven o dă exact când greutatea adversarului e pe piciorul din față: îi strică pasul și echilibrul. Nu e o lovitură de KO, e una care îl deranjează mereu.',
  },
  {
    id: 'kb-body', name: 'Rear Body Kick', seq: ['Rear Body Kick'], call: 'Body kick', cat: 'kicks', level: 1, ref: TALL,
    note: 'Aceeași mecanică ca low kick-ul, cu pivotul complet, dar ținta sunt coastele. La un adversar mai scund, corpul lui e cam la înălțimea șoldului tău: ajungi acolo cu mai puțină mobilitate decât îi trebuie lui pentru corpul tău.',
  },
  {
    id: 'kb-knee', name: 'Rear Knee', seq: ['Rear Knee'], call: 'Knee', cat: 'knees', level: 1, ref: SLACK_SCHILT,
    note: 'Când intră sau se apleacă: împingi șoldul înainte și duci genunchiul din spate drept în corpul lui, ridicat pe vârful piciorului de sprijin. Te lași puțin pe spate ca să-ți scoți capul din linie. Fără săritură și fără să-l ții. Semmy Schilt a câștigat trei meciuri prin KO cu genunchiul.',
  },
  {
    id: 'kb-lknee', name: 'Lead Knee', seq: ['Lead Knee'], call: 'Lead knee', cat: 'knees', level: 2, ref: SLACK_SCHILT,
    top: top(12, 'Genunchiul îl prinde pe cel care intră aplecat, fără săritură și fără priză.', 'Semmy Schilt contra lui Brice Guidon, la corzi'),
    note: 'Genunchiul piciorului din față, fără priză și fără săritură: greutatea trece pe piciorul din spate, iar genunchiul din față urcă în arc pe lângă garda lui. Așa l-a prins Semmy Schilt pe Brice Guidon la corzi, sus, în spatele gărzii. E mai scurt decât cel din spate, deci îl dai când e deja aproape.',
  },
  {
    id: 'kb-check', name: 'Check', seq: ['Check'], call: 'Check', cat: 'defense', level: 1,
    note: 'Apărarea de bază a unui om înalt: piciorul tău lung din față e ținta preferată a celor mai scunzi. Ridici genunchiul din față, ușor în afară, ca lovitura lui să se oprească în tibia ta, cu garda sus. Pui piciorul jos și răspunzi imediat.',
  },
  {
    id: 'kb-rear-teep', name: 'Rear Teep', seq: ['Rear Teep'], call: 'Rear teep', cat: 'kicks', level: 2,
    note: 'Teep cu piciorul din spate: pleacă mai încet, dar împinge mult mai tare. Îl folosești când l-ai dezechilibrat deja sau când vrei să-l trimiți spre corzi.',
  },
  {
    id: 'kb-switch', name: 'Step-Switch Kick', seq: ['Switch step', 'Lead Body Kick'], call: 'Switch kick', cat: 'kicks', level: 3,
    note: 'Piciorul din spate pășește lângă cel din față, apoi lovești în corp cu piciorul din față, cu tot șoldul. Fără săritură: schimbarea e un pas pe sol. Vine pe partea pe care se așteaptă mai puțin.',
  },

  // ---- long range: where you reach him and he does not reach you
  {
    id: 'kb-teep-jab', name: 'Teep – Jab', seq: ['Lead Teep', 'Jab'], call: 'Teep, jab', cat: 'long', level: 1, ref: SLACK_SCHILT,
    top: top(1, 'Teep-ul îl oprește la capătul celei mai lungi arme; cine împinge prin el intră în jab.', 'Semmy Schilt (2,12 m) contra lui Brice Guidon, 2012'),
    note: 'Ordinea lui Semmy Schilt: întâi teep-ul la abdomen, care îl oprește la capătul piciorului tău, apoi jabul exact când el împinge înainte prin kick, cât piciorul tău revine. Așa l-a ținut pe Brice Guidon și tot cu un jab l-a trimis la podea. Nu intri după el: el vine singur în jab.',
  },
  {
    id: 'kb-jab-teep', name: 'Jab – Teep', seq: ['Jab', 'Lead Teep'], call: 'Jab, teep', cat: 'long', level: 1, ref: TALL,
    note: 'Cele două arme lungi, în ordinea cealaltă: jabul măsoară distanța și îi ia privirea, teep-ul îl împinge înapoi la capătul picioarelor tale. Schilt le dădea mai des invers, teep apoi jab; le exersezi pe amândouă, ca să nu știe care vine.',
  },
  {
    id: 'kb-jab-inside', name: 'Jab – Inside Low Kick', seq: ['Jab', 'Lead Inside Low Kick'], call: 'Jab, inside low kick', cat: 'long', level: 1, ref: GLORY_RICO,
    note: 'Cel mai sigur atac de la distanță lungă. Jabul îi ține privirea sus, iar low kick-ul pe interior vine imediat după, tot cu partea din față, fără să deschizi garda. Așa își începea Rico Verhoeven lanțul: jabul lăsat pe mănușile lui, apoi piciorul pe interior.',
  },
  {
    id: 'kb-jab-body', name: 'Jab – Body Kick', seq: ['Jab', 'Rear Body Kick'], call: 'Jab, body kick', cat: 'long', level: 1,
    note: 'Jabul îi ia privirea și îl face să ridice garda, iar body kick-ul din spate vine imediat, cu pivotul complet. E cel mai simplu mod în care un om lung lovește la corp de departe.',
  },
  {
    id: 'kb-12-teep', name: 'Jab – Cross – Teep', seq: ['Jab', 'Cross', 'Lead Teep'], call: 'Jab, cross, teep', cat: 'long', level: 2, ref: SLACK,
    note: 'După 1-2 vrea să-ți răspundă; teep-ul îl împinge înapoi înaintea contrei lui și te pune din nou la distanța ta.',
  },
  {
    id: 'lr-jab-out', name: 'Step-back Jab', seq: ['Step-back Jab'], call: 'Step back jab', cat: 'long', level: 1, ref: NGUYEN,
    note: 'Jabul pleacă în timp ce piciorul din spate pășește înapoi, nu după: el intră peste o mână care îl lovește, iar tu ești deja la distanța ta. Când se termină spațiul din spate, pașii devin mai mici sau ieși în cerc.',
  },
  {
    id: 'lr-jab-feint-jab', name: 'Jab – Feint – Jab', seq: ['Jab', 'Feint', 'Jab'], call: 'Jab, feint, jab', cat: 'long', level: 1, ref: SUGARHILL,
    top: top(8, 'El vrea să tragi tu primul; fenta îl face pe el să reacționeze.', 'SugarHill Steward, antrenorul lui Tyson Fury'),
    note: 'Formula lui SugarHill Steward, antrenorul lui Tyson Fury (2,06 m): „jab, apoi o fentă și un jab”. Omul mai scund vrea să tragi tu primul, ca să intre pe lângă lovitura ratată. Fenta, un umăr sau o mână care pornește și se oprește, îl face pe el să reacționeze, iar al doilea jab îl prinde în mișcare.',
  },
  {
    id: 'lr-12-jab', name: 'Jab – Cross – Jab', seq: ['Jab', 'Cross', 'Jab'], call: 'Jab, cross, jab', cat: 'long', level: 1, ref: NGUYEN,
    note: 'Încheie seria cu jabul, nu cu cea mai grea lovitură. După cross vrea să-ți răspundă; jabul de la final îl oprește și te lasă la distanța ta, nu la cea medie, unde omul mai scund e cel mai periculos.',
  },
  {
    id: 'lr-cross-jab', name: 'Cross – Jab', seq: ['Cross', 'Jab'], call: 'Cross, jab', cat: 'long', level: 1, ref: NGUYEN,
    note: 'Dreapta care vine fără jab înainte, când nu se așteaptă, apoi jabul imediat, ca să-l ții departe. Cu brațul unui om înalt, dreapta ajunge de la o distanță la care el se crede în siguranță.',
  },

  // ---- Dutch series: every strike loads the next one
  {
    id: 'kb-double-jab-low', name: 'Double Jab – Low Kick', seq: ['Jab', 'Jab', 'Rear Low Kick'], call: 'Double jab, low kick', cat: 'dutch', level: 1,
    note: 'Jaburile îi acoperă privirea și îl țin pe loc, iar low kick-ul vine pe sub ele. La 2 m, jabul tău ajunge de departe, deci și kick-ul de după el.',
  },
  {
    id: 'kb-12-inside', name: 'Jab – Cross – Inside Low Kick', seq: ['Jab', 'Cross', 'Lead Inside Low Kick'], call: 'Jab, cross, inside low kick', cat: 'dutch', level: 1, ref: HOOST,
    note: 'După cross, greutatea e pe piciorul din față și șoldul s-a rotit: piciorul din față e gata pentru un low kick scurt pe interior. E regula lui Ernesto Hoost: lovitura cu mâna din spate încarcă piciorul din față. Trei lovituri de la distanța ta, fără să intri în raza lui.',
  },
  {
    id: 'kb-123-low', name: 'Jab – Cross – Hook – Low Kick – Pivot', seq: ['Jab', 'Cross', 'Lead Hook', 'Rear Low Kick', 'Pivot out'], call: 'Jab, cross, hook, low kick, pivot', cat: 'dutch', level: 2, ref: HOOST,
    top: top(3, 'Dreptele te aduc în distanță, croșeul încarcă low kick-ul, pivotul te scoate.', 'Regula lui Ernesto Hoost, de patru ori campion K-1'),
    note: 'Clasicul olandez, după regula lui Ernesto Hoost: fiecare pumn încarcă lovitura de pe partea cealaltă. Dreptele te aduc în distanță, croșeul cu mâna din față îți rotește șoldul pentru low kick-ul din spate, iar pivotul te scoate din distanța medie, cea mai proastă pentru tine. La greii din K-1, exact croșeul din față și low kick-ul din spate au prezis victoria.',
  },
  {
    id: 'kb-hook-low', name: 'Hook – Low Kick', seq: ['Lead Hook', 'Rear Low Kick'], call: 'Hook, low kick', cat: 'dutch', level: 2, ref: DUTCH,
    top: top(6, 'Croșeul răspunde jabului lui și îți încarcă piciorul din spate.', 'Drillul olandez la sac, după regula lui Hoost'),
    note: 'Miezul seriei olandeze, într-o singură rafală: croșeul cu mâna din față îți rotește șoldul și încarcă piciorul din spate, iar low kick-ul pleacă fără altă pregătire. Croșeul e și contra naturală la jabul lui. Sunt cele două lovituri care au prezis victoria la greii din K-1.',
  },
  {
    id: 'kb-hook-body', name: 'Lead Hook – Body Kick', seq: ['Lead Hook', 'Rear Body Kick'], call: 'Hook, body kick', cat: 'dutch', level: 2, ref: HOOST,
    top: top(6, 'Croșeul îi strânge garda la cap, iar coastele rămân libere pentru kick.', 'Ernesto Hoost'),
    note: 'Croșeul îl face să-și strângă garda la cap, iar coastele rămân libere pentru kick. „Când își apără capul, corpul rămâne de obicei liber”, spune Ernesto Hoost. Fiecare atac îi cere o apărare, iar apărarea deschide altă țintă.',
  },
  {
    id: 'kb-cross-lbody', name: 'Cross – Lead Body Kick', seq: ['Cross', 'Lead Body Kick'], call: 'Cross, lead body kick', cat: 'dutch', level: 2, ref: HOOST,
    top: top(5, 'După cross, șoldul e încărcat pentru piciorul din față. Merge la toate regulile.', 'Ernesto Hoost'),
    note: 'După cross, șoldul s-a rotit și piciorul din față e încărcat, iar kick-ul cu el ajunge la ficat. Fără săritură: piciorul pleacă din loc sau după un pas mic în afară. Merge la toate regulile, iar la full contact numără la kick-urile cerute în fiecare rundă.',
  },
  {
    id: 'kb-jab-lbody', name: 'Jab – Lead Body Kick', seq: ['Jab', 'Lead Body Kick'], call: 'Jab, lead body kick', cat: 'dutch', level: 2, ref: HOOST,
    note: 'Excepția de la regula lui Ernesto Hoost: jabul nu rotește șoldul, iar Hoost îl leagă de kick-ul cu piciorul din față. Jabul îi ridică garda și privirea, iar kick-ul intră la ficat. Fără săritură: piciorul pleacă din loc sau după un pas mic în afară.',
  },
  {
    id: 'kb-hook-hook-body', name: 'Double Hook – Body Kick', seq: ['Lead Hook', 'Lead Hook', 'Rear Body Kick'], call: 'Double hook, body kick', cat: 'dutch', level: 2, ref: HOOST,
    note: 'Două croșee cu aceeași mână îl fac să-și strângă garda la cap, iar al doilea îți încarcă șoldul pentru body kick-ul din spate. O dai când e deja aproape, de exemplu după ce a intrat peste jabul tău.',
  },
  {
    id: 'kb-fake-teep-low', name: 'Fake Teep – Low Kick', seq: ['Fake teep', 'Rear Low Kick'], call: 'Fake teep, low kick', cat: 'dutch', level: 2,
    note: 'Ridici genunchiul din față ca pentru teep, iar el se oprește sau coboară mâna să-l prindă. Pui piciorul jos în față și tragi low kick-ul. Fenta merge doar dacă teep-ul tău adevărat l-a durut înainte.',
  },
  {
    id: 'kb-hoost-chain', name: 'Hoost Chain', seq: ['Cross', 'Lead Hook', 'Rear Low Kick', 'Lead Hook', 'Cross', 'Lead Body Kick'], call: 'Cross, hook, low kick. Hook, cross, lead body kick', cat: 'dutch', level: 3, ref: HOOST, bag: true,
    note: 'Lanțul lui Ernesto Hoost, de patru ori campion K-1: pumn, pumn, kick, de două ori la rând. Fiecare lovitură o încarcă pe următoarea. E exercițiu de tipar și de condiție, de aceea apelul îl dă doar la sac: în meci, un atac durează cam 2 secunde, iar seriile sunt mai scurte. Îl lucrezi întâi lent, pe bucăți, apoi legat.',
  },
  {
    id: 'kb-body-high', name: 'Body Kick – Jab – High Kick', seq: ['Rear Body Kick', 'Jab', 'Rear High Kick'], call: 'Body kick, jab, high kick', cat: 'dutch', level: 3, ref: SLACK_SCHILT,
    top: top(14, 'Body kick-urile îi coboară mâinile; abia apoi urcă piciorul la cap.', 'Schilt contra lui Daniel Ghiță; Jamal Ben Saddik (2,05 m)'),
    note: 'După mai multe body kick-uri în rundă își coboară cotul și mâinile ca să-și apere coastele, iar atunci kick-ul urcă la cap. Așa l-a terminat Semmy Schilt pe Daniel Ghiță, el cu piciorul din față. Doar cât de sus îți permite mobilitatea, cu genunchiul de sprijin ușor îndoit: un body kick curat bate un high kick smucit.',
  },
  {
    id: 'kb-verhoeven-short', name: 'Jab – Inside Low Kick – Uppercut – Circle', seq: ['Jab', 'Lead Inside Low Kick', 'Rear Uppercut', 'Circle out'], call: 'Jab, inside low kick, uppercut, circle', cat: 'dutch', level: 2, ref: GLORY_RICO,
    top: top(4, 'Low kick-ul pe interior îi mută piciorul, iar uppercut-ul intră cât își reface poziția.', 'Forma scurtă a lanțului lui Rico Verhoeven'),
    note: 'Forma scurtă a lanțului lui Rico Verhoeven. Jabul lăsat o clipă pe mănușile lui îți măsoară distanța, low kick-ul pe interior îi mută piciorul din față, iar uppercut-ul cu mâna din spate intră cât își reface poziția. Apoi ieși în cerc. Uppercut-ul din spate e lovitura care a prezis cel mai bine victoria la greii din K-1.',
  },

  // ---- knees, for whoever comes in low (K-1 only)
  {
    id: 'kb-jab-knee', name: 'Jab – Knee', seq: ['Jab', 'Rear Knee'], call: 'Jab, knee', cat: 'knees', level: 2, ref: SHERDOG,
    note: 'Jabul îl face să se aplece sau să intre pe sub el, iar genunchiul îl așteaptă. Unui adversar mai scund care intră aplecat, genunchiul tău îi ajunge înaintea pumnilor lui.',
  },
  {
    id: 'kb-upper-knee', name: 'Rear Uppercut – Lead Knee', seq: ['Rear Uppercut', 'Lead Knee'], call: 'Uppercut, lead knee', cat: 'knees', level: 3, ref: NGUYEN,
    note: 'Pentru cel care intră aplecat sub jabul tău: uppercut-ul cu mâna din spate îi ridică capul, iar șoldul rotit îți încarcă genunchiul din față, pe care îl duci la corpul lui. Johnny Nguyen dă exact uppercut-ul din spate contra celui care intră pe sub jab.',
  },
  {
    id: 'kb-123-knee', name: 'Jab – Cross – Hook – Knee', seq: ['Jab', 'Cross', 'Lead Hook', 'Rear Knee'], call: 'Jab, cross, hook, knee', cat: 'knees', level: 3,
    note: 'Pumnii îl fac să-și strângă garda și să se aplece înainte ca să scape, iar genunchiul din spate îl prinde la mijloc. După genunchi, un pas înapoi și garda sus.',
  },
  {
    id: 'kb-lknee-low', name: 'Knee Up – Low Kick', seq: ['Lead Knee', 'Rear Low Kick'], call: 'Knee up, low kick', cat: 'knees', level: 2, ref: SLACK_SCHILT,
    top: top(12, 'Genunchiul ridicat îi oprește năvala, low kick-ul îi ia piciorul.', 'Semmy Schilt contra lui Gökhan Saki'),
    note: 'Ce făcea Schilt contra lui Gökhan Saki, mult mai scund, care năvălea: ridica genunchiul exact în intrarea lui, ca un zid, iar low kick-urile lui l-au dat jos pe Saki de pe picioare. Aici ridici genunchiul din față, cel mai aproape de el, apoi pui piciorul jos și tragi low kick-ul din spate. Genunchiul ridicat te apără și de kick-urile lui.',
  },
  {
    id: 'kb-clinch-knee', name: 'Cover – Clinch – Knee – Out', seq: ['Cover', 'Clinch', 'Rear Knee', 'Frame', 'Lead Teep'], call: 'Cover, clinch, knee, frame, teep', cat: 'knees', level: 3, ref: SLACK_SCHILT,
    top: top(13, 'Oprești prima furtună când e lipit de tine, apoi îl împingi la distanța ta.', 'Schilt; Verhoeven contra lui Badr Hari, 2016'),
    note: 'Pentru prima furtună, când e deja lipit de tine: garda strânsă, îl prinzi de ceafă și stai drept, deasupra lui, un genunchi la corp, apoi antebrațele pe umerii lui și îl împingi înapoi cu un teep. Așa trecea Schilt de năvălirile celor mai scunzi, iar Verhoeven i-a rupt brațul lui Badr Hari cu un genunchi din clinci. Doar la regulile cu priză pentru un genunchi, ca la Glory; la K-1 după WAKO, clinciul nu e permis.',
  },

  // ---- counters: he attacks, you answer
  {
    id: 'lr-parry-cross', name: 'Parry – Cross', seq: ['Parry', 'Cross'], call: 'Parry, cross', cat: 'counter', level: 1,
    note: 'Mâna din spate deviază jabul lui cu o mișcare scurtă, ca și cum ai prinde o minge, și pleacă imediat înapoi în cross. Apărarea și contra sunt aproape o singură mișcare.',
  },
  {
    id: 'kb-check-cross', name: 'Check – Cross', seq: ['Check', 'Cross'], call: 'Check, cross', cat: 'counter', level: 1,
    note: 'El dă low kick, tu îl oprești cu tibia, pui piciorul jos în față și răspunzi cu cross-ul înainte să-și revină. O apărare fără răspuns îl lasă să încerce din nou.',
  },
  {
    id: 'kb-check-teep', name: 'Check – Teep', seq: ['Check', 'Lead Teep'], call: 'Check, teep', cat: 'counter', level: 2, ref: SLACK_SCHILT,
    top: top(9, 'Piciorul tău lung din față e ținta lui; piciorul ridicat pleacă direct în teep.', 'Semmy Schilt contra lui Gökhan Saki'),
    note: 'Piciorul cu care ai blocat e deja sus: îl împingi direct în teep și îl trimiți înapoi la distanța ta. Piciorul tău lung din față e ținta lui, iar Schilt îl ridica exact așa contra lui Gökhan Saki, ca să-i oprească și kick-urile, și intrările.',
  },
  {
    id: 'lr-pull-counter', name: 'Lean Back – Cross', seq: ['Lean back', 'Cross'], call: 'Pull back, cross', cat: 'counter', level: 2, ref: NGUYEN,
    top: top(10, 'Capul iese din linie peste piciorul din spate; cross-ul pe brațul care se retrage.', 'Johnny Nguyen, Expert Boxing'),
    note: 'Te lași pe piciorul din spate îndoit doar cât jabul lui să se oprească la un deget de bărbie, apoi cross-ul pe mâna lui care se întoarce. Trunchiul se mută, picioarele nu fug, iar bărbia rămâne jos: nu te lași pe spate pe picioare întinse.',
  },
  {
    id: 'kb-low-on-step', name: 'Low Kick on His Step', seq: ['Read his step', 'Rear Low Kick'], call: 'On his step, low kick', cat: 'counter', level: 2, ref: GLORY_RICO,
    note: 'Când pășește spre tine, greutatea lui e pe piciorul din față: atunci aterizează low kick-ul, exact pe pasul lui. Rico Verhoeven face același lucru cu piciorul din față, pe interior. În shadow îți imaginezi intrarea lui; cu un partener, exersați momentul.',
  },
  {
    id: 'kb-stepback-low', name: 'Step Back – Low Kick', seq: ['Step back', 'Rear Low Kick'], call: 'Step back, low kick', cat: 'counter', level: 2,
    note: 'Când vine cu un kick sau cu o serie: un pas înapoi doar cât să treacă pe lângă tine, apoi low kick pe piciorul pe care revine. Lungimea ta îți permite să ieși și să răspunzi din același loc.',
  },
  {
    id: 'kb-lean-knee', name: 'Lean Back – Knee', seq: ['Lean back', 'Rear Knee', 'Step back'], call: 'Lean back, knee', cat: 'counter', level: 3,
    note: 'Când a ajuns prea aproape și nu mai ai timp de teep: îți scoți capul din linie lăsându-te puțin pe spate și aduci genunchiul din spate în același timp. Nu rămâi pe spate: după genunchi faci un pas înapoi și revii în gardă.',
  },
  {
    id: 'kb-checkhook-low', name: 'Check Hook – Low Kick', seq: ['Lead Hook', 'Pivot out', 'Rear Low Kick'], call: 'Check hook, low kick', cat: 'counter', level: 3,
    note: 'Când năvălește peste tine: croșeu scurt cu mâna din față în timp ce pivotezi pe piciorul din față și ieși din linia lui. Rămâne întors spre locul în care erai, iar piciorul lui din față e liber pentru low kick.',
  },
  {
    id: 'lr-back-jab-body', name: 'Step Back – Jab – Body Jab', seq: ['Step back', 'Jab', 'Body Jab'], call: 'Step back, jab, body jab', cat: 'counter', level: 2, ref: NGUYEN,
    top: top(7, 'Răspunsul la overhand-ul peste jabul tău: refaci distanța și lovești de două ori.', 'Johnny Nguyen, Expert Boxing'),
    note: 'Răspunsul la overhand-ul aruncat peste jabul tău, arma cu care Badr Hari l-a copleșit pe Schilt: un pas înapoi cât să treacă, apoi jab la față și încă unul la piept, cu genunchii îndoiți. Refaci distanța și lovești de două ori.',
  },
  {
    id: 'lr-frame-cross', name: 'Frame – Cross', seq: ['Frame', 'Cross'], call: 'Frame, cross', cat: 'counter', level: 2, ref: NGUYEN,
    note: 'Când trece pe lângă jabul tău pe exterior: antebrațul din față pe umărul sau pe gâtul lui, ca o bară, îl ține la lungimea brațului cât rotești șoldurile și tragi cross-ul. Frame-ul durează o clipă; ținut mai mult, poate fi luat drept ținere.',
  },
  {
    id: 'kb-verhoeven', name: 'Verhoeven Counter', seq: ['Lean back', 'Jab', 'Lead Inside Low Kick', 'Rear Uppercut', 'Lead Inside Low Kick', 'Circle out'], call: 'Lean back, jab, inside low kick, uppercut, inside low kick, circle', cat: 'counter', level: 3, ref: GLORY_RICO,
    top: top(4, 'Contra la dreapta lui; low kick-ul pe interior îi mută piciorul, uppercut-ul intră cât se reface.', 'Rico Verhoeven (1,96 m) contra lui Benjamin Adegbuyi, 2015'),
    note: 'Ce a făcut Rico Verhoeven (1,96 m) la Glory 22, când Benjamin Adegbuyi a aruncat o dreaptă mare: s-a lăsat pe spate doar cât să treacă, a pus jabul și l-a lăsat pe mănușile lui, a lovit cu piciorul din față în interiorul coapsei exact când greutatea lui era pe ea, apoi uppercut cu mâna din spate, încă un low kick pe interior și a ieșit în cerc. Uppercut-ul din spate e lovitura care a prezis cel mai bine victoria la greii din K-1.',
  },
  {
    id: 'kb-hari-circle', name: 'Circle – Teep – Circle – Cross', seq: ['Circle out', 'Lead Teep', 'Circle out', 'Cross'], call: 'Circle, teep, circle, cross', cat: 'counter', level: 2, ref: HARI_LEKO,
    top: top(11, 'Nu ajungi la corzi: îl tragi după tine, te oprești și contrezi.', 'Badr Hari (1,98 m) contra lui Stefan Leko, 2005'),
    note: 'Revanșa lui Badr Hari (1,98 m) cu Stefan Leko, mai scund: teep la fiecare intrare și cerc continuu, ca Leko să-l urmeze în loc să-i taie ringul. Apoi Hari s-a oprit brusc, a înfipt piciorul din față și a lovit. Acolo a fost un kick din rotire; aici, cross-ul.',
  },

  // ---- defence and exits: never stay in front, never back up in a straight line
  {
    id: 'kb-teep-on-entry', name: 'Teep on His Entry – Reset', seq: ['Read his step', 'Lead Teep', 'Reset'], call: 'He steps in, teep, reset', cat: 'defense', level: 1, ref: TALL,
    note: 'Exercițiul de bază pentru un om înalt: când intră, teep la abdomen sau la piept, apoi îți refaci poziția. Nu-l lași să ajungă la distanța lui.',
  },
  {
    id: 'lr-12-pivot', name: 'Jab – Cross – Pivot Out', seq: ['Jab', 'Cross', 'Pivot out'], call: 'One, two, pivot', cat: 'defense', level: 1, ref: SLACK,
    top: top(2, 'Loviturile drepte ajung primele, iar pivotul te scoate din fața lui înainte de contră.', 'Schilt contra lui Ghiță; Klitschko cu Emanuel Steward; Badr Hari'),
    note: 'După 1-2 nu rămâi în fața lui: pivotezi pe piciorul din față și ieși în unghi, iar el răspunde spre locul în care erai. Pentru omul lung, loviturile drepte sunt arma de bază, dar una ratată îl lasă deschis; pivotul închide ușa. Emanuel Steward l-a construit așa pe Wladimir Klitschko: jab, dreapta, niciodată la corzi.',
  },
  {
    id: 'kb-circle-teep', name: 'Circle Out – Teep', seq: ['Circle out', 'Lead Teep'], call: 'Circle, teep', cat: 'defense', level: 2, ref: HARI_LEKO,
    note: 'Când te presează, nu te retragi în linie dreaptă: așa ajungi la corzi, unde lungimea ta nu mai contează. Ieși în cerc, apoi dai teep când vine după tine, cum a făcut Badr Hari cu Stefan Leko.',
  },
  {
    id: 'lr-corner-exit', name: 'Corner Exit', seq: ['Cover', 'Pivot out', 'Jab'], call: 'Cover, pivot out, jab', cat: 'defense', level: 2,
    note: 'Cu spatele la corzi sau la perete: garda strânsă, pivotezi pe piciorul din față și ieși pe lângă el, apoi jab ca să-l ții pe loc. Un om înalt în colț își pierde tot avantajul.',
  },
];

export const CAT_NAMES: Record<Cat, string> = {
  basics: 'Bazele',
  long: 'Distanță lungă',
  kicks: 'Lovituri de picior',
  dutch: 'Serii olandeze',
  knees: 'Genunchi și clinci',
  counter: 'Contre',
  defense: 'Apărare și ieșiri',
};
export const CATS: Cat[] = ['long', 'dutch', 'kicks', 'knees', 'counter', 'defense', 'basics'];

export const RULE_LIST: Rules[] = ['k1', 'k1clinch', 'lowkick', 'fullcontact'];
export const RULE_NAMES: Record<Rules, string> = { k1: 'K-1', k1clinch: 'K-1 cu clinci', lowkick: 'Low-kick', fullcontact: 'Full contact' };
export const RULE_NOTES: Record<Rules, string> = {
  k1: 'Pumni, lovituri de picior la picioare, corp și cap și genunchi fără priză. Clinciul nu e permis, cum cer schimbările WAKO din 2026 pentru K-1.',
  k1clinch: 'Ca la K-1, plus o priză scurtă pentru un singur genunchi, după care dai drumul: așa e la Glory și așa era K-1 la WAKO până în 2026.',
  lowkick: 'Pumni și lovituri de picior; la picioare doar pe coapsă, deasupra genunchiului. Fără genunchi și fără clinci.',
  fullcontact: 'Pumni și lovituri de picior doar deasupra centurii, cu cel puțin 6 lovituri de picior pe rundă. Fără low kick, genunchi sau clinci.',
};
/** Both K-1 rule sets allow knees; only one of them a hold. */
export const kneesAllowed = (rules: Rules): boolean => rules === 'k1' || rules === 'k1clinch';

// ---- what a token is
const PUNCH = /Jab|Cross|Hook|Uppercut/;
const KICKS = /Kick|Teep/;
const KNEE = /Knee/;
const LOW = /Low Kick/;
export const isPunch = (s: string): boolean => PUNCH.test(s);
export const isKick = (s: string): boolean => KICKS.test(s) && !s.startsWith('Fake');
export const isKnee = (s: string): boolean => KNEE.test(s);
/** A technique of the legs: a kick, a teep, a knee or a check (a fake teep is not one). */
export const legStrike = (s: string): boolean => isKick(s) || isKnee(s) || s === 'Check';
export const usesLegs = (c: Combo): boolean => c.seq.some(legStrike);
export const isMove = (s: string): boolean => !isPunch(s) && !legStrike(s);

/** The numbers coaches call: 1 jab, 2 cross, 3 lead hook, 4 rear hook, 5 lead uppercut, 6 rear uppercut. */
export const NUMBERS: Record<string, string> = { Jab: '1', 'Body Jab': '1', 'Step-back Jab': '1', Cross: '2', 'Lead Hook': '3', 'Rear Hook': '4', 'Lead Uppercut': '5', 'Rear Uppercut': '6' };

/** Whether a combination is legal under a ruleset. */
export function allowed(c: Combo, rules: Rules): boolean {
  const hold = c.seq.includes('Clinch');
  if (kneesAllowed(rules)) return rules === 'k1clinch' || !hold;
  if (hold || c.seq.some(isKnee)) return false;
  return rules === 'lowkick' || !c.seq.some((s) => LOW.test(s) || s === 'Check');
}

export const comboById = (id: string): Combo | undefined => COMBOS.find((c) => c.id === id);

/** Rounds of shadow and bag work that open the next level of the library. */
export const LEVEL_AT: Record<Level, number> = { 1: 0, 2: 30, 3: 90 };
export function levelFor(rounds: number): Level {
  if (rounds >= LEVEL_AT[3]) return 3;
  if (rounds >= LEVEL_AT[2]) return 2;
  return 1;
}

/**
 * One new item a week: what the tall champions and their coaches really did comes first, the top of the ranking
 * earliest, each kicking basic followed by what it opens; the combinations that rest only on a principle and the long
 * chains come last. The basics (jab, double jab, 1-2) are known and are not in it.
 */
export const LEARN = [
  'kb-teep', 'kb-teep-jab', 'lr-12-pivot', 'kb-low', 'kb-12-inside', 'kb-check', 'kb-check-teep', 'lr-jab-feint-jab',
  'kb-inside', 'kb-jab-inside', 'kb-cross-lbody', 'kb-body', 'kb-hook-low', 'kb-hook-body', 'lr-pull-counter', 'lr-back-jab-body',
  'kb-123-low', 'kb-teep-on-entry', 'kb-circle-teep', 'kb-hari-circle', 'kb-knee', 'kb-lknee', 'kb-lknee-low', 'kb-verhoeven-short',
  'lr-12-jab', 'lr-jab-out', 'lr-frame-cross', 'kb-jab-lbody', 'kb-low-on-step', 'kb-jab-knee', 'kb-upper-knee', 'kb-verhoeven',
  'kb-body-high', 'kb-clinch-knee', 'lr-cross-jab', 'kb-hook-hook-body', 'kb-jab-teep', 'kb-jab-body', 'lr-parry-cross', 'kb-check-cross',
  'kb-double-jab-low', 'kb-stepback-low', 'kb-12-teep', 'kb-fake-teep-low', 'kb-rear-teep', 'lr-corner-exit', 'b-body-jab',
  'kb-lean-knee', 'kb-checkhook-low', 'kb-123-knee', 'kb-switch', 'kb-hoost-chain',
];

/** The order under a ruleset: what it forbids is left out. */
export function learnOrder(rules: Rules): Combo[] {
  return LEARN.map(comboById).filter((c): c is Combo => c !== undefined && allowed(c, rules));
}
/** The combination of week `week` (0 = the first week). */
export function weekCombo(week: number, rules: Rules): Combo | undefined {
  const all = learnOrder(rules);
  return all.length ? all[((week % all.length) + all.length) % all.length] : undefined;
}

// ---- what the caller uses in each block
export type Focus = 'jab' | 'move' | 'slow' | 'combo' | 'power' | 'distance';
export type ThemeId = 'top' | 'long' | 'kicks' | 'dutch' | 'knees' | 'counter' | 'defense' | 'basics' | 'power' | 'punches';
export interface Theme { name: string; cue: string; pick: (c: Combo) => boolean }

const longOnly = (c: Combo) => c.seq.every((s) => isMove(s) || s === 'Jab' || s === 'Body Jab' || s.endsWith('Teep') || s === 'Cross' || s === 'Lead Inside Low Kick');

export const THEMES: Record<ThemeId, Theme> = {
  top: { name: 'Topul pentru 2 m', cue: 'Doar cele mai bune combinații pentru un om de 2 m: seria scurtă, apoi ieși.', pick: (c) => c.top !== undefined },
  long: { name: 'Jab și teep', cue: 'Doar armele lungi: teep, jab, dublu jab. Stai la capătul lor, unde tu ajungi și el nu.', pick: (c) => c.cat === 'long' || (c.cat !== 'counter' && longOnly(c)) },
  kicks: { name: 'Lovituri de picior', cue: 'Teep, low kick, body kick: pivot pe vârf, călcâiul spre țintă, genunchiul de sprijin ușor îndoit, apoi revii imediat în gardă.', pick: (c) => c.cat === 'kicks' || (c.seq.some(isKick) && c.seq.length <= 2) },
  dutch: { name: 'Serii olandeze', cue: 'Fiecare lovitură o încarcă pe următoarea: după cross, piciorul din față; după croșeu, cel din spate. La final ieși în unghi.', pick: (c) => c.cat === 'dutch' },
  knees: { name: 'Genunchi la intrare', cue: 'Când intră sau se apleacă: genunchiul, fără priză și fără săritură. Stai înalt, cu capul puțin pe spate.', pick: (c) => c.seq.some(isKnee) },
  counter: { name: 'Contre', cue: 'Îți imaginezi atacul lui înainte de fiecare apel. El lovește primul, tu răspunzi imediat.', pick: (c) => c.cat === 'counter' },
  defense: { name: 'Check, teep și ieșiri', cue: 'Check la low kick, teep când intră, ieși în cerc, nu înapoi în linie dreaptă.', pick: (c) => c.cat === 'defense' || c.id === 'kb-check-cross' || c.id === 'kb-check-teep' },
  basics: { name: 'Lent și curat', cue: 'Fiecare lovitură revine pe același drum în gardă. Viteza vine singură, forma nu.', pick: (c) => c.level === 1 && c.seq.length <= 2 },
  power: { name: 'Putere și unghiuri', cue: 'Serii lungi: fiecare lovitură o încarcă pe următoarea, iar ultima te scoate în unghi.', pick: (c) => c.seq.length >= 3 && c.seq.some((s) => isPunch(s)) },
  punches: { name: 'Doar pumni', cue: 'Genunchiul are nevoie de odihnă: azi doar pumni, eschive și pași.', pick: (c) => !usesLegs(c) },
};

/** The theme of each round, per focus; the book's focus of each block, now in kickboxing, with a round of the top. */
export const FOCUS: Record<Focus, { name: string; themes: ThemeId[] }> = {
  jab: { name: 'Jab și joc de picioare', themes: ['long', 'top', 'kicks', 'defense', 'long'] },
  move: { name: 'Mișcare și lovituri', themes: ['dutch', 'kicks', 'top', 'defense', 'dutch'] },
  slow: { name: 'Mișcări lente și curate', themes: ['basics', 'basics', 'basics'] },
  combo: { name: 'Combinații', themes: ['top', 'counter', 'knees'] },
  power: { name: 'Unghiuri și putere', themes: ['dutch', 'kicks', 'power', 'knees', 'defense', 'top', 'power', 'kicks', 'counter', 'power'] },
  distance: { name: 'Lucru pe distanță', themes: ['long', 'defense', 'counter'] },
};

export interface CallOpts { rules: Rules; kicks: boolean; level: Level; week?: Combo | undefined }

const usable = (c: Combo, o: CallOpts) => allowed(c, o.rules) && (o.kicks || !usesLegs(c)) && c.level <= o.level;

/** The theme a round really gets: no knees under rules without them, only punches while the knee rests. */
export function themeFor(id: ThemeId, o: CallOpts): ThemeId {
  if (!o.kicks) return 'punches';
  if (id === 'knees' && !kneesAllowed(o.rules)) return 'power';
  return id;
}

/** The themes of a block of `rounds` rounds. */
export function roundThemes(focus: Focus, rounds: number, o: CallOpts): ThemeId[] {
  const list = FOCUS[focus].themes;
  return Array.from({ length: rounds }, (_, i) => themeFor(list[i % list.length] ?? 'long', o));
}

/**
 * What the caller draws from in a round: the theme, at the athlete's level, with the week's combination weighted up.
 * `bag` is false in shadow rounds, where the long pattern drills are left out.
 */
export function poolFor(id: ThemeId, o: CallOpts, bag = true): Combo[] {
  const theme = THEMES[id], fits = (c: Combo) => usable(c, o) && (bag || !c.bag);
  let pool = COMBOS.filter((c) => fits(c) && theme.pick(c));
  if (pool.length < 2) pool = COMBOS.filter((c) => fits(c) && (c.cat === 'basics' || c.cat === 'long' || theme.pick(c)));
  if (pool.length < 2) pool = COMBOS.filter((c) => allowed(c, o.rules) && !usesLegs(c) && c.level === 1);
  const week = o.week;
  if (week && allowed(week, o.rules) && (o.kicks || !usesLegs(week)) && (bag || !week.bag) && theme.pick(week)) pool = [...pool.filter((c) => c.id !== week.id), week, week, week];
  return o.rules === 'fullcontact' && o.kicks ? withKicks(pool) : pool;
}

/** Full contact asks for at least six kicks a round: the kicking combinations get at least half of the draws. */
function withKicks(pool: Combo[]): Combo[] {
  const kicking = pool.filter((c) => c.seq.some(isKick)), rest = pool.length - kicking.length;
  if (!kicking.length || kicking.length >= rest) return pool;
  const times = Math.ceil(rest / kicking.length);
  return [...pool, ...Array.from({ length: times - 1 }, () => kicking).flat()];
}

/** The next combination: any but the one just called. */
export function pickNext(pool: Combo[], prev: string | null, rnd: () => number = Math.random): Combo | undefined {
  const choices = pool.length > 1 ? pool.filter((c) => c.id !== prev) : pool;
  return choices[Math.floor(rnd() * choices.length)];
}

/** Seconds to the next call, by pace, plus time for a longer combination. */
export const GAPS: Record<'calm' | 'normal' | 'fast', [number, number]> = { calm: [7, 11], normal: [5, 8], fast: [3.5, 6] };
export function gapAfter(c: Combo, pace: 'calm' | 'normal' | 'fast', rnd: () => number = Math.random): number {
  const [lo, hi] = GAPS[pace];
  return lo + rnd() * (hi - lo) + 0.7 * Math.max(0, c.seq.length - 1);
}

// ---- reaction rounds: his attack at a moment you cannot guess, your answer at once
export interface React { id: string; call: string; attack: string; answer: string[] }

export function reactCues(rules: Rules, kicks: boolean): React[] {
  const knees = kneesAllowed(rules), full = rules === 'fullcontact';
  const list: React[] = [
    { id: 'jab', call: 'Jab!', attack: 'Jab', answer: ['Lean back', 'Cross'] },
    { id: 'hook', call: 'Hook!', attack: 'Croșeu', answer: ['Cover', 'Cross'] },
    { id: 'overhand', call: 'Overhand!', attack: 'Overhand peste jabul tău', answer: ['Step back', 'Jab', 'Body Jab'] },
    { id: 'press', call: 'Pressure!', attack: 'Te presează', answer: kicks ? ['Circle out', 'Lead Teep'] : ['Circle out', 'Jab'] },
    { id: 'step', call: 'Step in!', attack: 'Intră peste tine', answer: kicks ? ['Lead Teep', 'Jab'] : ['Step-back Jab'] },
    { id: 'duck', call: 'Comes in low!', attack: 'Intră aplecat', answer: kicks && knees ? ['Rear Knee'] : ['Rear Uppercut', 'Pivot out'] },
  ];
  if (kicks && knees) list.push({ id: 'rush', call: 'Rush!', attack: 'Năvălește peste tine', answer: ['Lead Knee', 'Rear Low Kick'] });
  if (!full) list.push({ id: 'low', call: 'Low kick!', attack: 'Low kick', answer: kicks ? ['Check', 'Lead Teep'] : ['Step back', 'Jab'] });
  list.push({ id: 'body', call: 'Body kick!', attack: 'Body kick', answer: kicks && !full ? ['Step back', 'Rear Low Kick'] : ['Cover', 'Cross'] });
  if (knees) list.push({ id: 'clinch', call: 'Clinch!', attack: 'Te prinde în clinci', answer: !kicks ? ['Frame', 'Pivot out', 'Jab'] : rules === 'k1clinch' ? ['Stand tall', 'Rear Knee', 'Frame'] : ['Frame', 'Rear Knee', 'Pivot out'] });
  return list;
}
/** Seconds between two attacks: random, and long enough to answer and reset. */
export const REACT_GAP: [number, number] = [3, 7];

// ---- feet: the rope when landings are allowed, footwork on the ground when they are not
export interface FootMove { name: string; call: string; note: string }

export const ROPE_MOVES: FootMove[] = [
  { name: 'Basic Bounce', call: 'Basic bounce', note: 'Sărituri mici, pe vârfuri; încheieturile rotesc coarda, nu brațele.' },
  { name: 'Boxer Step', call: 'Boxer step', note: 'Transferi greutatea de pe un picior pe altul, relaxat.' },
  { name: 'Alternate Feet', call: 'Alternate feet', note: 'Ca o alergare pe loc: la fiecare rotație, alt picior.' },
  { name: 'Side to Side', call: 'Side to side', note: 'Sari stânga-dreapta, pași mici.' },
  { name: 'Front-Back', call: 'Front, back', note: 'Înainte-înapoi, ca la intrarea și ieșirea din distanță.' },
  { name: 'High Knees', call: 'High knees', note: 'Genunchii sus, ritm alert, 20–30 de secunde.' },
];

export const FOOT_MOVES: FootMove[] = [
  { name: 'Shadow Rope', call: 'Shadow rope', note: 'Rotești o coardă imaginară din încheieturi și pășești pe loc, de pe un picior pe altul, fără să te desprinzi de sol.' },
  { name: 'Step-Drag Forward', call: 'Step drag forward', note: 'Piciorul din față pășește, cel din spate vine după: distanța dintre picioare rămâne aceeași.' },
  { name: 'Step-Drag Back', call: 'Step drag back', note: 'Piciorul din spate pleacă primul, cel din față îl urmează.' },
  { name: 'Lateral Steps', call: 'Lateral steps', note: 'Pas lateral, apoi celălalt picior vine după. Nu încrucișezi niciodată picioarele.' },
  { name: 'In and Out', call: 'In and out', note: 'Un pas în distanță cu un jab, un pas afară. Pași scurți, pe sol.' },
  { name: 'Pivot', call: 'Pivot', note: 'Pe vârful piciorului din față, piciorul din spate face un arc de 45–90°. Garda sus.' },
  { name: 'Circle Left', call: 'Circle left', note: 'Pași mici în cerc spre stânga, în jurul unui adversar imaginar.' },
  { name: 'Circle Right', call: 'Circle right', note: 'Pași mici în cerc spre dreapta.' },
  { name: 'Angle Step', call: 'Angle step', note: 'Pas în diagonală înainte, în afara piciorului lui din față, apoi te întorci spre el.' },
  { name: 'Switch Stance', call: 'Switch stance', note: 'Schimbi garda dintr-un pas, nu dintr-o săritură, apoi revii.' },
];

/** What a tall kickboxer keeps in mind in every round, each with where it comes from. */
export const TALL_RULES: Array<{ t: string; p: string; ref?: Ref }> = [
  { t: 'Distanța e a ta', p: 'Stai la capătul jabului și al teep-ului, unde tu ajungi la el și el nu la tine. Distanța medie e cea mai proastă pentru tine: ori ești departe, ori ieși.', ref: NGUYEN },
  { t: 'Seria scurtă, apoi ieși', p: 'La nivel de elită, un atac durează cam 2 secunde și e urmat de 3–4 secunde de mișcare: 2–4 lovituri, apoi pivot, cerc sau teep. Nu rămâi în fața lui după ultima lovitură.', ref: OUERGUI },
  { t: 'Pumnul încarcă piciorul de pe partea cealaltă', p: 'După cross lovești cu piciorul din față, după croșeul cu mâna din față, cu cel din spate. Kick-ul pleacă din șoldul deja rotit, fără altă pregătire.', ref: HOOST },
  { t: 'Jabul pregătește, nu câștigă', p: 'La greii din K-1, jabul a ajuns cel mai des, dar victoria au prezis-o low kick-ul din spate, croșeul cu mâna din față și uppercut-ul din spate. Fiecare jab duce la una dintre ele sau la o ieșire.', ref: CULAR },
  { t: 'Primul schimb e cel mai periculos', p: 'Badr Hari l-a făcut KO pe Schilt în 45 de secunde, cu dreapta, după ce a trecut de piciorul lui din față. La început: garda sus și teep la fiecare intrare.', ref: SLACK_SCHILT },
  { t: 'Piciorul din față e ținta lui', p: 'Cei mai scunzi atacă piciorul lung din față: check la low kick și răspuns imediat. Cei care doar blocau au pierdut mai des.', ref: CULAR },
  { t: 'Coatele jos', p: 'Corpul tău lung e ținta lor: un kick la ficat l-a oprit pe Ben Saddik, un kick din rotire la corp pe Hari. Coatele stau lipite de coaste.', ref: WIKI_BEN },
  { t: 'Cine intră aplecat întâlnește uppercut-ul', p: 'Uppercut-ul cu mâna din spate; la K-1, și genunchiul, fără priză.', ref: NGUYEN },
  { t: 'Kick-ul vine după pumni, nu din nimic', p: 'Ben Saddik și-a tăiat tibia pe un kick blocat, Hari și-a rupt glezna pe unul ratat. Un kick pregătit cu pumni ajunge unde garda tocmai a plecat.', ref: WIKI_HARI },
  { t: 'Nu te retrage în linie dreaptă', p: 'Ieși în cerc. Cu spatele la corzi, lungimea ta nu mai contează; Emanuel Steward nu-l lăsa pe Klitschko acolo.', ref: STEWARD },
  { t: 'Pivot pe vârf, genunchiul ușor îndoit', p: 'La fiecare kick, călcâiul de sprijin se întoarce spre țintă, iar genunchiul de sprijin rămâne ușor îndoit, în linie cu degetele. La kick-urile înalte, un genunchi de sprijin întins cade mai mult spre interior.', ref: JSSM },
  { t: 'Condiția decide', p: 'De două ori Jamal Ben Saddik a început bine contra lui Rico Verhoeven și a cedat pe final. Fiecare rundă de sac și fiecare kilogram de grăsime dat jos contează.', ref: SHERDOG_RICO },
];
