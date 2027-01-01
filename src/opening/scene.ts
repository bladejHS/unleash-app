/* One frame of the film: the picture with its light, mist, eye and claws, then the words on it. Everything comes from
   the second and the stage (film.ts), so the same moment always looks the same. */
import type { Art } from './art.ts';
import { AT, cameraAt, clamp, clawsFor, cutAt, drawnAt, farCentre, layout, lightAt, nameAt, offAt, openAt, recordAt, shakeAt, underAt, type Box, type Claw, type Facts, type Layout, type Stage } from './film.ts';
import { grey, program, shape, type GL } from './gl.ts';
import { QUAD, SCENE, WORDS_FRAGMENT, WORDS_VERTEX } from './shaders.ts';
import { drawWords, type Word } from './words.ts';

const BONE = [0.925, 0.898, 0.839], BLOOD = [0.831, 0.125, 0.102], ON_BLOOD = [0.965, 0.937, 0.886], WHITE = [1, 0.97, 0.94];

export interface Film {
  size: (s: Stage, density: number) => void;
  /** `leaving`: seconds since the wounds began to open, or below 0. */
  draw: (t: number, leaving: number) => void;
}

export function makeFilm(gl: GL, art: Art, facts: Facts): Film {
  const scene = program(gl, QUAD, SCENE), words = program(gl, WORDS_VERTEX, WORDS_FRAGMENT);
  const picture = grey(gl, art.picture), nearness = grey(gl, art.near), mist = grey(gl, art.patch, false);
  const sheet = drawWords(facts.stamps), letters = grey(gl, sheet.canvas);
  const screen = shape(gl, [2], new Float32Array([-1, -1, 3, -1, -1, 3])), corners = shape(gl, [2, 2, 4], new Float32Array(0));
  let stage: Stage | null = null, density = 1, placed: Layout | null = null, claws: Claw[] = [];

  /** A word on its box, grown by `scale` round the middle, moved by `dx`, `dy`. */
  const put = (into: number[], w: Word, box: Box, rgb: number[], alpha: number, scale = 1, dx = 0, dy = 0) => {
    const k = box.h / w.cap, cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    const at = (x: number, y: number): [number, number] => [cx + (box.x + (x - w.capLeft) * k - cx) * scale + dx, cy + (box.y + (y - w.capTop) * k - cy) * scale + dy];
    quad(into, at(w.left, w.top), at(w.right, w.bottom), [w.u0, w.v0, w.u1, w.v1], rgb, alpha);
  };
  const plate = (into: number[], box: Box, rgb: number[], alpha: number, scale: number) => {
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, { u, v } = sheet.plate;
    quad(into, [cx - (box.w / 2) * scale, cy - (box.h / 2) * scale], [cx + (box.w / 2) * scale, cy + (box.h / 2) * scale], [u, v, u, v], rgb, alpha);
  };

  return {
    size: (s, d) => { stage = s; density = d; placed = layout(s, sheet.measures); claws = clawsFor(s); },
    draw: (t, leaving) => {
      const s = stage, l = placed;
      if (!s || !l) return;
      const cam = cameraAt(s, t), far = farCentre(cam), shake = shakeAt(t), light = lightAt(t), cut = cutAt(t);
      const open = leaving >= 0 ? openAt(leaving) : 0, struck = leaving >= 0 ? clamp(leaving / 0.06) : 0;
      const drawn = [0, 1, 2].map((i) => Math.max(drawnAt(t, i), struck));
      const wounds = claws.flatMap((c) => [c.a.x, c.a.y, c.b.x, c.b.y]), diag = Math.hypot(s.width, s.height);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.BLEND);
      scene.use();
      scene.put('size', s.width, s.height); scene.put('density', density);
      scene.put('column', s.left, s.wide, s.feet, s.floor);
      scene.put('near', cam.x, cam.y, s.unit * cam.zoom); scene.put('far', far.x, far.y, s.unit * cam.zoom * cam.depth);
      scene.put('shake', shake.x, shake.y); scene.put('now', t);
      scene.put('light', light.base, light.man, light.flash, light.fog); scene.put('glow', light.eye, light.mouth, light.dark);
      scene.put('drawn', drawn[0] ?? 0, drawn[1] ?? 0, drawn[2] ?? 0); scene.put('cut', cut.tear, cut.split, cut.heat);
      scene.fours('claws', wounds); scene.put('halves', claws[0]?.half ?? 0, claws[1]?.half ?? 0, claws[2]?.half ?? 0);
      scene.put('opening', open); scene.put('diag', diag);
      scene.look('picture', 0, picture); scene.look('nearness', 1, nearness); scene.look('mist', 2, mist);
      screen.draw();

      const into: number[] = [];
      l.plates.forEach((box, i) => {
        const r = recordAt(t, i), w = sheet.stamps[i], letters = l.stamps[i];
        if (r.seen <= 0 || !w || !letters) return;
        plate(into, box, BLOOD, r.seen, r.scale);
        const k = r.scale, cx = box.x + box.w / 2, cy = box.y + box.h / 2;
        put(into, w, { x: cx + (letters.x - cx) * k, y: cy + (letters.y - cy) * k, w: letters.w * k, h: letters.h * k }, mixed(ON_BLOOD, WHITE, r.heat), r.seen);
      });
      const u = underAt(t);
      if (u.seen > 0) put(into, sheet.under, l.under, BONE, u.seen * 0.92, 1, u.shift, 0);
      const n = nameAt(t);
      if (n.seen > 0) {
        const off = offAt(t) * l.name.h;
        put(into, sheet.name, l.name, BLOOD, n.seen * 0.8, n.scale, off, off * 0.78);
        put(into, sheet.name, l.name, mixed(BONE, WHITE, n.heat), n.seen, n.scale);
      }
      if (!into.length) return;
      corners.fill(new Float32Array(into));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      words.use();
      words.put('size', s.width, s.height);
      words.fours('claws', wounds); words.put('halves', claws[0]?.half ?? 0, claws[1]?.half ?? 0, claws[2]?.half ?? 0);
      words.put('opening', open); words.put('diag', diag);
      words.look('letters', 0, letters);
      corners.draw();
    },
  };
}

const mixed = (a: number[], b: number[], k: number) => a.map((v, i) => v + ((b[i] ?? v) - v) * clamp(k));

/** Two triangles from corner `a` to corner `b`, with their places in the sheet and their colour. */
function quad(into: number[], a: [number, number], b: [number, number], uv: [number, number, number, number], rgb: number[], alpha: number): void {
  const [r = 1, g = 1, bl = 1] = rgb, corner = (x: number, y: number, u: number, v: number) => into.push(x, y, u, v, r, g, bl, alpha);
  const [u0, v0, u1, v1] = uv;
  corner(a[0], a[1], u0, v0); corner(b[0], a[1], u1, v0); corner(a[0], b[1], u0, v1);
  corner(a[0], b[1], u0, v1); corner(b[0], a[1], u1, v0); corner(b[0], b[1], u1, v1);
}

/** The moments that need everything the film has, to prepare it all before anything is seen. */
export const REHEARSED = [0.2, AT.flash + 0.02, AT.record + 0.05, AT.eye + 0.2, AT.claw + 0.04, AT.name + 0.03, AT.under + 0.1, 5];
