// Makes the two grain tiles of the look: light specks for the concrete, dark ones for the poster paper.
// node scripts/grain.mjs writes public/grain.png and public/grain-paper.png; the numbers are fixed, so the tiles are too.
import sharp from 'sharp';

const SIZE = 256;
/** mulberry32: the same tile on every run. */
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// grey + alpha: the colour stays, only how much of it shows changes, in a few steps so the file stays small
async function tile(file, grey, steps, seed) {
  const next = random(seed), px = Buffer.alloc(SIZE * SIZE * 2);
  for (let i = 0; i < SIZE * SIZE; i++) {
    const r = next();
    let alpha = 0;
    for (const [share, a] of steps) if (r < share) { alpha = a; break; }
    px[i * 2] = grey;
    px[i * 2 + 1] = alpha;
  }
  await sharp(px, { raw: { width: SIZE, height: SIZE, channels: 2 } }).png({ compressionLevel: 9, palette: false }).toFile(`public/${file}`);
}

await tile('grain.png', 236, [[0.012, 52], [0.09, 26], [0.3, 12]], 7);
await tile('grain-paper.png', 24, [[0.02, 70], [0.12, 34], [0.38, 14]], 11);
