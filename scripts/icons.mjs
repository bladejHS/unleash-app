// Makes the app icons from the mark drawn below (three red claw slashes on dark concrete) and the launch images of the iPhones.
// node scripts/icons.mjs prints the <link> lines of the launch images, kept in index.html.
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

// the icons keep the concrete they were drawn on; the launch images are the black of the pit the app opens on
const PAGE = '#12110f', BLOOD = '#d4201a', PIT = '#000000';
/** A slash pointed at both ends: two curves between the same ends, bowed apart in the middle. */
const slash = ([ax, ay], [bx, by], [ox, oy], [ix, iy]) => `M${ax} ${ay}Q${ox} ${oy} ${bx} ${by}Q${ix} ${iy} ${ax} ${ay}Z`;
const CLAWS = [
  slash([250, 850], [548, 150], [296, 468], [452, 520]),
  slash([436, 886], [722, 176], [478, 500], [640, 548]),
  slash([628, 834], [842, 318], [656, 560], [796, 592]),
];
function art(scale) {
  const k = scale, shift = (1 - k) * 512;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs><radialGradient id="glow" cx="54%" cy="50%" r="62%"><stop offset="0" stop-color="#26221d"/><stop offset=".7" stop-color="${PAGE}"/></radialGradient></defs>
  <rect width="1024" height="1024" fill="url(#glow)"/>
  <g transform="translate(${shift} ${shift}) scale(${k})" fill="${BLOOD}">${CLAWS.map((d) => `<path d="${d}"/>`).join('')}</g>
</svg>`;
}
mkdirSync('design', { recursive: true });
writeFileSync('design/icon.svg', art(0.92));
writeFileSync('design/icon-maskable.svg', art(0.7));

const icon = (from, px, file) => sharp(Buffer.from(from), { density: 300 }).resize(px, px, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(`public/${file}`);
await icon(art(0.92), 512, 'icon-512.png');
await icon(art(0.92), 192, 'icon-192.png');
await icon(art(0.7), 512, 'icon-maskable-512.png');
await icon(art(0.92), 180, 'apple-touch-icon.png');
await icon(art(0.92), 32, 'favicon-32.png');

// Without its own launch image an iPhone shows a white page before the first paint; the plain black runs into the app.
const PHONES = [[440, 956, 3], [430, 932, 3], [428, 926, 3], [420, 912, 3], [414, 896, 3], [414, 896, 2], [414, 736, 3], [402, 874, 3], [393, 852, 3], [390, 844, 3], [375, 812, 3], [375, 667, 2], [320, 568, 2]];
mkdirSync('public/start', { recursive: true });
for (const [w, h, d] of PHONES) {
  const width = w * d, height = h * d;
  await sharp({ create: { width, height, channels: 3, background: PIT } }).png({ palette: true, colours: 2, compressionLevel: 9 }).toFile(`public/start/${width}x${height}.png`);
  console.log(`<link rel="apple-touch-startup-image" href="start/${width}x${height}.png" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)">`);
}
