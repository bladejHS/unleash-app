// Cuts the opening film's picture into what the film needs (src/opening). The picture is the user's own, from their
// computer (2027-01-01): a lone traveller on a ledge and, behind him, a wolf of storm against the moon.
// node scripts/opening.mjs "<the picture, 941 × 1672>"
// Writes public/opening/: beast.webp, the picture in grey; near.webp, where the ledge and the man are, so the camera can
// pull back past them while the wolf rises; patch.webp, the mist behind the man, for the far layer.
import { mkdirSync, statSync } from 'node:fs';
import sharp from 'sharp';

const from = process.argv[2];
if (!from) { console.error('node scripts/opening.mjs "<picture>"'); process.exit(1); }
const OUT = 'public/opening';
mkdirSync(OUT, { recursive: true });

const { data: grey, info } = await sharp(from).greyscale().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
if (W !== 941 || H !== 1672) throw new Error(`the film is placed on a picture of 941 × 1672, not ${W} × ${H}`);

// where the near rock can be: the ledge, the man on it and the rocks down to the stream. Inside it, the dark is rock;
// the light it closes in (wet stone) is rock too, the light that reaches in from outside is mist
const ROCK = [[0, 1100], [100, 1110], [200, 1132], [296, 1120], [296, 990], [376, 990], [376, 1120], [430, 1125], [480, 1210], [525, 1300], [565, 1420], [640, 1500], [760, 1530], [941, 1545], [941, 1672], [0, 1672]];
/** The man is darker than the clouds that touch his head. */
const MAN = { x: 296, y: 990, w: 80, h: 172 };
const inMan = (x, y) => x >= MAN.x && x < MAN.x + MAN.w && y >= MAN.y && y < MAN.y + MAN.h;
function inRock(x, y) {
  let c = false;
  for (let i = 0, j = ROCK.length - 1; i < ROCK.length; j = i++) {
    const [xi, yi] = ROCK[i], [xj, yj] = ROCK[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const n = W * H, region = new Uint8Array(n), dark = new Uint8Array(n);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, r = inRock(x + 0.5, y + 0.5);
  region[i] = r ? 1 : 0;
  dark[i] = r && grey[i] < (inMan(x, y) && y < 1150 ? 36 : 55) ? 1 : 0;
}
const outside = new Uint8Array(n), todo = [];
for (let i = 0; i < n; i++) if (!region[i]) { outside[i] = 1; todo.push(i); }
while (todo.length) {
  const i = todo.pop(), x = i % W, y = (i - x) / W;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy, j = ny * W + nx;
    if (nx < 0 || ny < 0 || nx >= W || ny >= H || outside[j] || dark[j]) continue;
    outside[j] = 1; todo.push(j);
  }
}
const near = Buffer.alloc(n);
for (let i = 0; i < n; i++) near[i] = outside[i] ? 0 : 255;

// the mist behind the man: his shape a little wider, filled from its edge inwards, with the grain of the mist beside him
const P = { x: MAN.x, y: MAN.y, w: MAN.w, h: MAN.h };
const hole = new Uint8Array(P.w * P.h), patch = new Float64Array(P.w * P.h);
for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) {
  let any = false;
  for (let dy = -4; dy <= 4 && !any; dy++) for (let dx = -4; dx <= 4 && !any; dx++) {
    const gx = P.x + x + dx, gy = P.y + y + dy;
    if (gx >= 0 && gy >= 0 && gx < W && gy < H && inMan(gx, gy) && near[gy * W + gx] && gy < 1152) any = true;
  }
  hole[y * P.w + x] = any ? 1 : 0;
  patch[y * P.w + x] = grey[(P.y + y) * W + P.x + x];
}
let mean = 0, count = 0;
for (let i = 0; i < hole.length; i++) if (!hole[i]) { mean += patch[i]; count++; }
mean = count ? mean / count : 128;
for (let i = 0; i < hole.length; i++) if (hole[i]) patch[i] = mean;
for (let round = 0; round < 3000; round++) {
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) {
    const i = y * P.w + x;
    if (!hole[i]) continue;
    const at = (xx, yy) => patch[Math.min(P.h - 1, Math.max(0, yy)) * P.w + Math.min(P.w - 1, Math.max(0, xx))];
    patch[i] = (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1)) / 4;
  }
}
const blurred = (gx, gy) => {
  let s = 0;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) s += grey[Math.min(H - 1, Math.max(0, gy + dy)) * W + Math.min(W - 1, Math.max(0, gx + dx))];
  return s / 49;
};
const patchBytes = Buffer.alloc(P.w * P.h);
for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) {
  const i = y * P.w + x, gx = P.x + x - 86, gy = P.y + y;
  const grain = hole[i] ? grey[gy * W + gx] - blurred(gx, gy) : 0;
  patchBytes[i] = Math.max(0, Math.min(255, Math.round(patch[i] + grain * 0.8)));
}

await sharp(grey, { raw: { width: W, height: H, channels: 1 } }).webp({ quality: 82, effort: 6 }).toFile(`${OUT}/beast.webp`);
await sharp(near, { raw: { width: W, height: H, channels: 1 } }).blur(0.8).webp({ lossless: true, effort: 6 }).toFile(`${OUT}/near.webp`);
await sharp(patchBytes, { raw: { width: P.w, height: P.h, channels: 1 } }).webp({ quality: 88, effort: 6 }).toFile(`${OUT}/patch.webp`);
for (const f of ['beast', 'near', 'patch']) console.log(`${f}.webp ${Math.round(statSync(`${OUT}/${f}.webp`).size / 1024)} KB`);
