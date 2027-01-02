/* A small fighter drawn in lines that shows the move on screen: a stretch or a mobility drill goes round in a loop, a
   combination is thrown strike after strike, back to the guard after each one. The poses are drawn here, in a box of
   120 × 120 with the floor at 113; the far arm and leg are drawn paler, behind the body. With reduced motion the
   figure stands in the pose that matters and does not move. */
import { still } from './dom.ts';

type Pt = readonly [number, number];
type Joint = 'h' | 'n' | 'm' | 'p' | 'le' | 'lh' | 're' | 'rh' | 'lk' | 'lf' | 'rk' | 'rf';
type Pose = Readonly<Record<Joint, Pt>>;
type Part = Partial<Record<Joint, Pt>>;
interface Frame { pose: Pose; t: number }
/** A bar to hang from, a wall, a bench: lines that do not move. */
type Prop = readonly [number, number, number, number];
interface Drill { frames: Frame[]; props?: Prop[]; key?: number }

const at = (base: Pose, part: Part): Pose => ({ ...base, ...part });
const mv = (q: Pt, dx: number, dy: number): Pt => [q[0] + dx, q[1] + dy];
const shift = (q: Pose, dx: number, dy = 0): Pose => ({
  h: mv(q.h, dx, dy), n: mv(q.n, dx, dy), m: mv(q.m, dx, dy), p: mv(q.p, dx, dy),
  le: mv(q.le, dx, dy), lh: mv(q.lh, dx, dy), re: mv(q.re, dx, dy), rh: mv(q.rh, dx, dy),
  lk: mv(q.lk, dx, dy), lf: mv(q.lf, dx, dy), rk: mv(q.rk, dx, dy), rf: mv(q.rf, dx, dy),
});
const loop = (t: number, ...poses: Pose[]): Frame[] => poses.map((pose) => ({ pose, t }));

// ---- the stances
/** Facing the screen. */
const FRONT: Pose = { h: [60, 16], n: [60, 28], m: [60, 44], p: [60, 60], le: [50, 43], lh: [47, 59], re: [70, 43], rh: [73, 59], lk: [55, 86], lf: [54, 113], rk: [65, 86], rf: [66, 113] };
/** Side on, facing right. */
const SIDE: Pose = { h: [60, 16], n: [60, 28], m: [60, 44], p: [60, 60], le: [63, 44], lh: [65, 59], re: [57, 44], rh: [55, 59], lk: [61, 86], lf: [61, 113], rk: [59, 86], rf: [59, 113] };
/** The guard, orthodox, facing right: the left hand and the left foot lead. */
const GUARD: Pose = { h: [62, 17], n: [59, 29], m: [57, 45], p: [55, 61], le: [67, 40], lh: [72, 25], re: [62, 43], rh: [66, 26], lk: [64, 86], lf: [69, 113], rk: [47, 86], rf: [41, 113] };
/** On hands and knees, head to the right. */
const FOURS: Pose = { h: [92, 76], n: [84, 84], m: [65, 84], p: [46, 84], le: [84, 98], lh: [84, 113], re: [82, 98], rh: [82, 113], lk: [46, 113], lf: [28, 113], rk: [44, 113], rf: [26, 113] };
/** A long lunge, the left foot in front. */
const LUNGE: Pose = { h: [70, 44], n: [67, 56], m: [63, 70], p: [58, 84], le: [74, 70], lh: [84, 82], re: [70, 68], rh: [80, 80], lk: [82, 88], lf: [86, 113], rk: [42, 108], rf: [24, 113] };
/** The top of a push-up. */
const PLANK: Pose = { h: [93, 80], n: [85, 87], m: [64, 92], p: [44, 97], le: [85, 100], lh: [85, 113], re: [83, 100], rh: [83, 113], lk: [32, 104], lf: [20, 113], rk: [30, 104], rf: [18, 113] };
/** Seated on the floor, legs long. */
const SEATED: Pose = { h: [46, 62], n: [47, 75], m: [47, 91], p: [48, 106], le: [53, 88], lh: [58, 102], re: [51, 88], rh: [56, 102], lk: [70, 106], lf: [92, 110], rk: [68, 106], rf: [90, 110] };
/** On the back, knees bent. */
const BACK: Pose = { h: [18, 104], n: [30, 107], m: [42, 108], p: [54, 108], le: [36, 112], lh: [44, 112], re: [34, 112], rh: [42, 112], lk: [68, 90], lf: [78, 113], rk: [66, 90], rf: [76, 113] };
/** Lying face down. */
const PRONE: Pose = { h: [88, 102], n: [78, 106], m: [62, 108], p: [48, 109], le: [82, 112], lh: [88, 112], re: [80, 112], rh: [86, 112], lk: [32, 110], lf: [16, 110], rk: [30, 110], rf: [14, 110] };

// ---- the strikes, over the guard
const punch = (part: Part): Pose => at(GUARD, part);
const lead = (part: Part): Pose => at(GUARD, { n: [57, 30], h: [57, 18], m: [56, 46], rh: [44, 52], re: [52, 42], ...part });
const STRIKES: Record<string, Pose> = {
  Jab: punch({ le: [80, 27], lh: [96, 24], h: [64, 17] }),
  'Body Jab': at(shift(GUARD, 0, 6), { lf: [69, 113], rf: [41, 113], le: [78, 42], lh: [94, 44] }),
  Cross: punch({ re: [77, 27], rh: [96, 24], n: [63, 29], h: [67, 18], m: [60, 45], rk: [51, 87], rf: [44, 112], lh: [70, 21] }),
  'Lead Hook': punch({ le: [76, 27], lh: [86, 24], n: [61, 29], h: [63, 18] }),
  'Rear Hook': punch({ re: [74, 27], rh: [85, 23], n: [63, 29], h: [66, 18], rf: [44, 112] }),
  'Lead Uppercut': punch({ le: [74, 44], lh: [80, 24], n: [60, 31], h: [64, 20] }),
  'Rear Uppercut': punch({ re: [70, 46], rh: [80, 24], n: [63, 30], h: [67, 20], rf: [44, 112] }),
  'Rear Low Kick': lead({ rk: [68, 80], rf: [88, 98] }),
  'Rear Body Kick': lead({ n: [53, 31], h: [52, 19], rk: [72, 66], rf: [96, 60] }),
  'Rear High Kick': lead({ n: [49, 33], h: [47, 22], m: [52, 47], rh: [38, 54], rk: [72, 56], rf: [92, 30] }),
  'Lead Body Kick': at(GUARD, { n: [53, 31], h: [52, 19], m: [54, 46], le: [58, 46], lh: [48, 56], lk: [76, 66], lf: [98, 60] }),
  'Lead Inside Low Kick': punch({ lk: [70, 90], lf: [82, 104] }),
  'Lead Teep': punch({ n: [56, 30], h: [57, 18], lk: [74, 70], lf: [95, 72] }),
  'Rear Teep': punch({ n: [55, 30], h: [56, 18], rk: [70, 70], rf: [94, 70] }),
  'Fake teep': punch({ lk: [68, 78], lf: [76, 98] }),
  'Rear Knee': punch({ n: [62, 31], h: [66, 19], le: [76, 30], lh: [88, 26], re: [74, 32], rh: [86, 28], rk: [74, 66], rf: [64, 92] }),
  'Lead Knee': punch({ n: [60, 31], h: [64, 19], le: [76, 30], lh: [88, 26], re: [74, 32], rh: [86, 28], lk: [76, 66], lf: [66, 92] }),
  Check: punch({ lk: [68, 70], lf: [71, 92] }),
  Cover: punch({ lh: [67, 16], rh: [63, 17], le: [69, 33], re: [62, 35], h: [60, 21] }),
  Parry: punch({ lh: [74, 34], le: [66, 40] }),
  Frame: punch({ le: [74, 30], lh: [86, 32] }),
  Feint: punch({ le: [72, 32], lh: [80, 26] }),
  Clinch: punch({ le: [74, 26], lh: [86, 20], re: [72, 28], rh: [84, 22], n: [62, 30], h: [66, 19] }),
  'Lean back': punch({ h: [53, 21], n: [53, 31], m: [53, 46], p: [52, 61], lh: [66, 24], rh: [60, 25] }),
  'Step back': shift(GUARD, -12),
  'Circle out': shift(GUARD, -7, 0),
  'Pivot out': at(shift(GUARD, -4), { lf: [62, 113], rk: [52, 86], rf: [50, 113] }),
  'Switch step': at(GUARD, { lk: [50, 86], lf: [44, 113], rk: [62, 86], rf: [67, 113] }),
};
const isLegStrike = (s: string): boolean => /Kick|Teep|Knee/.test(s);

function strikeOf(s: string): Pose {
  const bare = STRIKES[s];
  if (bare) return bare;
  if (s.startsWith('Step-back')) return shift(STRIKES['Jab'] ?? GUARD, -10);
  return shift(GUARD, 0, 2);
}

// ---- the drills of the routines
const STEP_OUT = at(FRONT, { le: [48, 22], lh: [46, 7], re: [72, 22], rh: [74, 7] });
const WIDE: Pose = at(FRONT, { lk: [46, 88], lf: [36, 113], rk: [74, 88], rf: [84, 113], p: [60, 64], m: [60, 48], n: [60, 32], h: [60, 20] });
const sinkLeft: Pose = at(WIDE, { p: [46, 88], m: [50, 72], n: [52, 58], h: [52, 46], lk: [36, 96], rk: [66, 100], le: [50, 70], lh: [58, 78], re: [60, 70], rh: [62, 78] });
const sinkRight: Pose = at(WIDE, { p: [74, 88], m: [70, 72], n: [68, 58], h: [68, 46], rk: [84, 96], lk: [54, 100], le: [60, 70], lh: [58, 78], re: [70, 70], rh: [62, 78] });
const SQUAT: Pose = at(FRONT, { h: [60, 52], n: [60, 64], m: [60, 80], p: [60, 94], le: [52, 80], lh: [58, 72], re: [68, 80], rh: [62, 72], lk: [44, 92], lf: [50, 113], rk: [76, 92], rf: [70, 113] });
const HANG: Pose = at(FRONT, { lh: [52, 6], le: [52, 19], rh: [68, 6], re: [68, 19], h: [60, 26], n: [60, 36], m: [60, 54], p: [60, 70], lk: [57, 92], lf: [56, 111], rk: [63, 92], rf: [64, 111] });
const hangUp = at(shift(HANG, 0, -4), { lh: [52, 6], rh: [68, 6], le: [50, 16], re: [70, 16] });
const FOLD: Pose = { h: [66, 84], n: [62, 74], m: [52, 64], p: [42, 60], le: [64, 94], lh: [66, 113], re: [62, 94], rh: [64, 113], lk: [41, 86], lf: [40, 113], rk: [39, 86], rf: [38, 113] };
const STAND_BACK: Pose = shift(SIDE, -18);
const sideLying: Pose = { h: [16, 100], n: [26, 104], m: [44, 106], p: [62, 106], le: [36, 96], lh: [44, 92], re: [34, 112], rh: [24, 112], lk: [84, 106], lf: [106, 106], rk: [86, 106], rf: [108, 108] };
const copen: Pose = { h: [24, 80], n: [32, 88], m: [46, 86], p: [60, 84], le: [32, 112], lh: [42, 112], re: [40, 80], rh: [48, 74], lk: [78, 80], lf: [96, 80], rk: [80, 96], rf: [92, 108] };
const WALL_SIT: Pose = { h: [38, 50], n: [38, 62], m: [38, 75], p: [38, 88], le: [46, 76], lh: [56, 86], re: [44, 76], rh: [54, 86], lk: [62, 88], lf: [62, 113], rk: [60, 88], rf: [60, 113] };
const bridgeUp = at(BACK, { p: [52, 92], m: [41, 100], rk: [70, 80], rf: [88, 70] });
const bridgeDown = at(BACK, { rk: [70, 92], rf: [88, 86] });

const neck = (part: Part): Drill => ({ frames: loop(1.1, at(FRONT, part), at(FRONT, { ...part, h: [60, 17] })) });

const DRILLS: Record<string, Drill> = {
  'Step Jacks': { frames: loop(0.5, FRONT, at(STEP_OUT, { lk: [48, 86], lf: [38, 113] }), FRONT, at(STEP_OUT, { rk: [72, 86], rf: [82, 113] })), key: 1 },
  'Arm Circles': { frames: loop(0.4, at(FRONT, { le: [45, 30], lh: [31, 29], re: [75, 30], rh: [89, 29] }), at(FRONT, { le: [52, 14], lh: [48, 1], re: [68, 14], rh: [72, 1] }), at(FRONT, { le: [45, 24], lh: [33, 16], re: [75, 24], rh: [87, 16] }), FRONT), key: 1 },
  'Neck Mobility': { frames: loop(1.2, at(FRONT, { h: [60, 20] }), at(FRONT, { h: [53, 18] }), FRONT, at(FRONT, { h: [67, 18] })), key: 1 },
  'Neck Stretch': { frames: loop(2.4, at(FRONT, { h: [53, 18], le: [48, 20], lh: [52, 10] }), at(FRONT, { h: [67, 18], re: [72, 20], rh: [68, 10] })) },
  'Neck Hold: Front': neck({ le: [50, 24], lh: [58, 10], re: [70, 24], rh: [62, 10] }),
  'Neck Hold: Back': neck({ le: [44, 16], lh: [56, 10], re: [76, 16], rh: [64, 10] }),
  'Neck Hold: Left': neck({ le: [44, 24], lh: [51, 16] }),
  'Neck Hold: Right': neck({ re: [76, 24], rh: [69, 16] }),
  'Torso Twists': { frames: loop(0.7, at(FRONT, { h: [58, 16], le: [46, 38], lh: [34, 46], re: [62, 38], rh: [52, 46] }), at(FRONT, { h: [62, 16], le: [58, 38], lh: [68, 46], re: [74, 38], rh: [86, 46] })), key: 0 },
  'Hip Circles': { frames: loop(0.55, ...[[-5, 0], [0, 4], [5, 0], [0, -3]].map(([dx = 0, dy = 0]) => at(FRONT, { p: [60 + dx, 60 + dy], m: [60 + dx / 2, 44 + dy / 2], le: [50, 43], lh: [54 + dx, 58 + dy], re: [70, 43], rh: [66 + dx, 58 + dy] }))) },
  'Wrist Circles': { frames: loop(0.35, ...[[0, -4], [4, 0], [0, 4], [-4, 0]].map(([dx = 0, dy = 0]) => at(FRONT, { le: [50, 46], lh: [54 + dx, 38 + dy], re: [70, 46], rh: [66 - dx, 38 + dy] }))) },
  'Leg Swings': { frames: loop(0.6, at(SIDE, { lk: [72, 80], lf: [88, 98], le: [70, 40], lh: [82, 36] }), at(SIDE, { lk: [52, 84], lf: [40, 104], le: [70, 40], lh: [82, 36] })), props: [[84, 20, 84, 113]], key: 0 },
  'Leg Swings (Side)': { frames: loop(0.6, at(FRONT, { rk: [74, 82], rf: [88, 102], le: [44, 30], lh: [32, 28] }), at(FRONT, { rk: [60, 86], rf: [50, 108], le: [44, 30], lh: [32, 28] })), props: [[24, 20, 24, 113]], key: 0 },
  Inchworm: { frames: [{ pose: STAND_BACK, t: 0.9 }, { pose: FOLD, t: 0.9 }, { pose: at(PLANK, { lk: [32, 104], lf: [40, 113], rk: [30, 104], rf: [38, 113], p: [52, 95], m: [68, 91] }), t: 1.1 }, { pose: FOLD, t: 1.1 }], key: 2 },
  'Cat-Cow': { frames: loop(1.6, at(FOURS, { m: [65, 72], h: [88, 92] }), at(FOURS, { m: [65, 92], h: [94, 72] })), key: 0 },
  'Thoracic Rotations': { frames: loop(0.9, at(FOURS, { le: [76, 78], lh: [86, 70] }), at(FOURS, { le: [84, 70], lh: [78, 56] })), key: 1 },
  'Thread the Needle': { frames: loop(1.4, at(FOURS, { le: [84, 66], lh: [84, 48] }), at(FOURS, { le: [76, 104], lh: [62, 110], h: [86, 92] })), key: 0 },
  'Open Book Stretch': { frames: loop(1.6, at(sideLying, { le: [36, 96], lh: [46, 94] }), at(sideLying, { le: [30, 92], lh: [20, 86] })), key: 1 },
  "World's Greatest Stretch": { frames: loop(1.2, at(LUNGE, { le: [78, 96], lh: [82, 112] }), at(LUNGE, { le: [72, 40], lh: [76, 24] })), key: 1 },
  'Hip Flexor Stretch': { frames: loop(1.6, at(LUNGE, { h: [62, 44], n: [60, 56], m: [59, 70], p: [56, 84] }), at(LUNGE, { h: [66, 44], n: [64, 56], m: [62, 70], p: [62, 86] })) },
  'Couch Stretch': { frames: loop(1.8, at(LUNGE, { h: [58, 44], n: [57, 56], m: [57, 70], p: [56, 84], rf: [32, 92] }), at(LUNGE, { h: [60, 44], n: [59, 56], m: [59, 70], p: [59, 85], rf: [32, 92] })), props: [[28, 80, 28, 113]] },
  'Lizard Stretch': { frames: loop(1.8, at(LUNGE, { h: [84, 74], n: [76, 80], m: [66, 84], le: [76, 96], lh: [76, 113], re: [74, 96], rh: [74, 113] }), at(LUNGE, { h: [84, 78], n: [76, 84], m: [66, 88], p: [58, 90], le: [76, 98], lh: [76, 113], re: [74, 98], rh: [74, 113] })) },
  'Split-Squat Hold': { frames: loop(1.4, at(LUNGE, { h: [60, 44], n: [60, 56], m: [59, 70], p: [58, 84], le: [54, 70], lh: [52, 84], re: [64, 70], rh: [66, 84] }), at(LUNGE, { h: [60, 46], n: [60, 58], m: [59, 72], p: [58, 86], le: [54, 72], lh: [52, 86], re: [64, 72], rh: [66, 86], rk: [42, 110] })) },
  'Shoulder Dislocates': { frames: loop(0.9, at(SIDE, { le: [68, 44], lh: [76, 60], re: [66, 44], rh: [74, 60] }), at(SIDE, { le: [62, 14], lh: [62, 0], re: [60, 14], rh: [60, 0] }), at(SIDE, { le: [52, 44], lh: [44, 60], re: [50, 44], rh: [42, 60] }), at(SIDE, { le: [62, 14], lh: [62, 0], re: [60, 14], rh: [60, 0] })), key: 1 },
  'Band External Rotation': { frames: loop(0.9, at(FRONT, { le: [52, 44], lh: [58, 46], re: [68, 44], rh: [62, 46] }), at(FRONT, { le: [52, 44], lh: [38, 42], re: [68, 44], rh: [82, 42] })), key: 1 },
  'Band Pull-Aparts': { frames: loop(0.9, at(FRONT, { le: [54, 32], lh: [57, 33], re: [66, 32], rh: [63, 33] }), at(FRONT, { le: [42, 31], lh: [26, 32], re: [78, 31], rh: [94, 32] })), key: 1 },
  'Scapular Push-ups': { frames: loop(0.7, PLANK, at(PLANK, { n: [85, 91], h: [93, 84], m: [64, 94] })) },
  'Easy Push-ups': { frames: loop(0.8, PLANK, at(PLANK, { n: [85, 102], h: [93, 98], m: [64, 104], p: [44, 105], le: [76, 104], re: [74, 104] })), key: 1 },
  'Scapular Pulls': { frames: loop(0.8, HANG, hangUp), props: [[36, 6, 84, 6]] },
  'Active Hang': { frames: loop(1.2, HANG, hangUp), props: [[36, 6, 84, 6]] },
  'Lat Stretch': { frames: loop(1.8, at(FOURS, { h: [92, 94], n: [82, 96], le: [94, 104], lh: [106, 112], re: [92, 104], rh: [104, 112], m: [64, 94], p: [44, 96] }), at(FOURS, { h: [90, 98], n: [80, 100], le: [94, 106], lh: [106, 112], re: [92, 106], rh: [104, 112], m: [62, 98], p: [40, 100] })) },
  "Child's Pose": { frames: loop(2, at(FOURS, { h: [80, 104], n: [72, 104], le: [88, 108], lh: [104, 112], re: [86, 108], rh: [102, 112], m: [56, 100], p: [40, 100] }), at(FOURS, { h: [80, 102], n: [72, 102], le: [88, 107], lh: [104, 112], re: [86, 107], rh: [102, 112], m: [56, 97], p: [40, 98] })) },
  'Easy Shadow': { frames: [{ pose: GUARD, t: 0.5 }, { pose: STRIKES['Jab'] ?? GUARD, t: 0.18 }, { pose: GUARD, t: 0.22 }, { pose: STRIKES['Cross'] ?? GUARD, t: 0.2 }, { pose: GUARD, t: 0.25 }], key: 1 },
  'Cossack Squats': { frames: loop(1.1, WIDE, sinkLeft, WIDE, sinkRight), key: 1 },
  'Wide Hip Shifts': { frames: loop(0.9, sinkLeft, sinkRight), key: 0 },
  'Straddle Sink': { frames: loop(1.4, WIDE, at(WIDE, { p: [60, 86], m: [60, 70], n: [60, 56], h: [60, 44], lk: [42, 98], rk: [78, 98], le: [54, 68], lh: [52, 84], re: [66, 68], rh: [68, 84] })), key: 1 },
  'Deep Squat Hold': { frames: loop(1.4, SQUAT, shift(at(SQUAT, { lf: [50, 111], rf: [70, 111] }), 0, 2)) },
  '90/90 Hip Switches': { frames: loop(1, at(SEATED, { lk: [66, 96], lf: [80, 110], rk: [34, 96], rf: [26, 110] }), at(SEATED, { lk: [30, 96], lf: [16, 110], rk: [62, 96], rf: [74, 110] })), key: 0 },
  'Pigeon Stretch': { frames: loop(1.8, at(LUNGE, { lk: [74, 104], lf: [64, 108], p: [58, 100], rk: [40, 110], rf: [16, 112], m: [64, 88], n: [70, 76], h: [74, 66], le: [78, 92], lh: [80, 112], re: [76, 92], rh: [78, 112] }), at(LUNGE, { lk: [74, 104], lf: [64, 108], p: [58, 102], rk: [40, 110], rf: [16, 112], m: [70, 96], n: [80, 96], h: [88, 96], le: [92, 106], lh: [100, 112], re: [90, 106], rh: [98, 112] })), key: 1 },
  'Frog Stretch': { frames: loop(1.8, at(FOURS, { lk: [40, 113], lf: [22, 106], p: [36, 86] }), at(FOURS, { lk: [40, 113], lf: [22, 106], p: [30, 92], m: [58, 90] })) },
  'Butterfly Stretch': { frames: loop(1.8, at(SEATED, { lk: [66, 96], lf: [72, 108], rk: [64, 94], rf: [70, 108], lh: [70, 106], rh: [68, 106] }), at(SEATED, { lk: [66, 100], lf: [72, 108], rk: [64, 98], rf: [70, 108], n: [58, 80], h: [64, 72], m: [52, 94], lh: [70, 106], rh: [68, 106] })) },
  'Seated Hamstring Stretch': { frames: loop(2, SEATED, at(SEATED, { n: [64, 86], h: [74, 86], m: [54, 96], le: [76, 96], lh: [88, 106], re: [74, 96], rh: [86, 106] })), key: 1 },
  'Cobra Stretch': { frames: loop(1.8, PRONE, at(PRONE, { n: [74, 80], h: [80, 70], m: [62, 98], le: [80, 96] })), key: 1 },
  'Calf Stretch': { frames: loop(1.8, at(SIDE, { n: [66, 30], h: [70, 18], m: [62, 46], p: [58, 62], le: [74, 36], lh: [84, 36], re: [72, 38], rh: [82, 38], lk: [66, 88], lf: [68, 113], rk: [48, 88], rf: [38, 113] }), at(SIDE, { n: [68, 30], h: [72, 18], m: [64, 46], p: [60, 62], le: [76, 37], lh: [84, 36], re: [74, 39], rh: [82, 38], lk: [70, 88], lf: [68, 113], rk: [50, 88], rf: [38, 113] })), props: [[86, 10, 86, 113]] },
  'Doorway Chest Stretch': { frames: loop(1.8, at(SIDE, { le: [50, 28], lh: [42, 18], lk: [66, 86], lf: [68, 113] }), at(SIDE, { n: [63, 28], h: [64, 16], m: [62, 44], le: [52, 28], lh: [42, 18], lk: [68, 86], lf: [70, 113] })), props: [[42, 4, 42, 113]] },
  'Triceps Stretch': { frames: loop(1.8, at(FRONT, { re: [66, 8], rh: [58, 22], le: [52, 14], lh: [62, 8] }), at(FRONT, { re: [67, 6], rh: [60, 24], le: [52, 12], lh: [63, 6], h: [58, 17] })) },
  'Sleeper Stretch': { frames: loop(1.8, at(sideLying, { le: [36, 92], lh: [36, 80], re: [40, 98], rh: [42, 88] }), at(sideLying, { le: [36, 92], lh: [44, 88], re: [40, 98], rh: [48, 90] })) },
  'Wall Sit': { frames: loop(2, WALL_SIT, at(WALL_SIT, { h: [38, 49] })), props: [[30, 0, 30, 113]] },
  'Single-Leg Glute Bridge': { frames: loop(0.9, bridgeDown, bridgeUp), key: 1 },
  'Side-Lying Abduction': { frames: loop(0.9, sideLying, at(sideLying, { lk: [82, 96], lf: [102, 84] })), key: 1 },
  'Copenhagen Hold': { frames: loop(1.6, copen, at(copen, { p: [60, 82], m: [46, 84] })), props: [[70, 92, 104, 92], [74, 92, 74, 113], [100, 92, 100, 113]] },
  'Backward Walk': { frames: loop(0.6, at(SIDE, { lk: [58, 86], lf: [52, 113], rk: [62, 86], rf: [66, 113], le: [56, 44], lh: [52, 58], re: [64, 44], rh: [68, 58] }), at(SIDE, { lk: [62, 86], lf: [66, 113], rk: [58, 86], rf: [52, 113], le: [64, 44], lh: [68, 58], re: [56, 44], rh: [52, 58] })), key: 0 },
  'Tibialis Raise': { frames: loop(0.8, at(SIDE, { p: [56, 60], m: [54, 44], n: [52, 28], h: [52, 16], lk: [62, 86], lf: [68, 113], rk: [60, 86], rf: [66, 113] }), at(SIDE, { p: [56, 60], m: [54, 44], n: [52, 28], h: [52, 16], lk: [62, 86], lf: [70, 106], rk: [60, 86], rf: [68, 106] })), props: [[46, 0, 46, 113]] },
};
const SAME: Record<string, string> = {
  'Leg Swings (Front-Back)': 'Leg Swings', 'Dynamic Mobility': 'Leg Swings', 'Shoulder Prep': 'Arm Circles',
  Stretch: 'Seated Hamstring Stretch', 'Cool-down Stretch': 'Seated Hamstring Stretch',
};

// ---- drawing
const pts = (ps: Pt[]): string => ps.map(([x, y]) => `${x},${y}`).join(' ');
const LIMBS: Array<{ far: boolean; js: Joint[] }> = [
  { far: true, js: ['n', 're', 'rh'] }, { far: true, js: ['p', 'rk', 'rf'] },
  { far: false, js: ['n', 'm', 'p'] }, { far: false, js: ['p', 'lk', 'lf'] }, { far: false, js: ['n', 'le', 'lh'] },
];
const EASE = '.45 0 .25 1';
const r4 = (x: number): string => String(Math.round(x * 10000) / 10000);

function svg(d: Drill): string {
  const frames = d.frames, first = frames[0];
  if (!first) return '';
  const moving = frames.length > 1 && !still();
  const rest = frames[Math.min(d.key ?? 0, frames.length - 1)]?.pose ?? first.pose;
  let limbs: string, head: string;
  if (moving) {
    const times = [0];
    for (let i = 1; i < frames.length; i++) times.push((times[i - 1] ?? 0) + (frames[i]?.t ?? 0.5));
    const total = (times[times.length - 1] ?? 0) + first.t, poses = [...frames.map((f) => f.pose), first.pose];
    const keyTimes = [...times.map((x) => r4(x / total)), '1'].join(';'), splines = poses.slice(1).map(() => EASE).join(';');
    const anim = (attr: string, values: string[]): string => `<animate attributeName="${attr}" dur="${r4(total)}s" repeatCount="indefinite" calcMode="spline" keyTimes="${keyTimes}" keySplines="${splines}" values="${values.join(';')}"/>`;
    limbs = LIMBS.map((l) => `<polyline${l.far ? ' class="far"' : ''} points="${pts(l.js.map((j) => first.pose[j]))}">${anim('points', poses.map((q) => pts(l.js.map((j) => q[j]))))}</polyline>`).join('');
    head = `<circle r="7.5" cx="${first.pose.h[0]}" cy="${first.pose.h[1]}">${anim('cx', poses.map((q) => String(q.h[0])))}${anim('cy', poses.map((q) => String(q.h[1])))}</circle>`;
  } else {
    limbs = LIMBS.map((l) => `<polyline${l.far ? ' class="far"' : ''} points="${pts(l.js.map((j) => rest[j]))}"/>`).join('');
    head = `<circle r="7.5" cx="${rest.h[0]}" cy="${rest.h[1]}"/>`;
  }
  const props = (d.props ?? []).map(([x1, y1, x2, y2]) => `<line class="prop" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`).join('');
  return `<svg class="fig" viewBox="-4 -4 128 124" aria-hidden="true"><line class="floor" x1="0" y1="116" x2="120" y2="116"/>${props}${limbs}${head}</svg>`;
}

/** The figure of a stretch or a drill, by the name on the timer; '' for a move it has no drawing for. */
export function moveFigure(name: string): string {
  const d = DRILLS[SAME[name] ?? name];
  return d ? svg(d) : '';
}

/** A combination thrown by the figure, strike after strike, back to the guard after each. */
export function comboFigure(seq: string[]): string {
  if (!seq.length) return '';
  const frames: Frame[] = [{ pose: GUARD, t: 0.55 }];
  for (const s of seq) {
    const legs = isLegStrike(s);
    frames.push({ pose: strikeOf(s), t: legs ? 0.28 : 0.17 }, { pose: strikeOf(s), t: legs ? 0.1 : 0.07 }, { pose: GUARD, t: legs ? 0.3 : 0.2 });
  }
  frames.push({ pose: GUARD, t: 0.7 });
  return svg({ frames, key: 1 });
}
