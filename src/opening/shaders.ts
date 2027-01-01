/* The film's two programs: the picture with its light, mist, eye and claws, drawn over the whole screen; and the words,
   drawn on it. Both know the wounds, so what opens shows the app under everything. Lengths are CSS pixels of the
   screen, or the picture's own pixels (941 across) where it says `q`. */

/** The slashes of the app's mark and the wounds they open at the end: the same test as isOpen in film.ts. */
const WOUNDS = `
uniform vec4 claws[3];
uniform vec3 halves;
uniform float opening;
uniform float diag;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
/** How far a point is outside the open wound of one slash; below 0, inside. */
float wound(vec2 p, vec4 ab, float wid) {
  vec2 d = ab.zw - ab.xy;
  float len = length(d);
  vec2 u = d / len;
  float grow = opening * 1.6 * len, full = len + 2.0 * grow;
  float s = (dot(p - ab.xy, u) + grow) / full;
  float side = abs(u.x * (p.y - ab.y) - u.y * (p.x - ab.x));
  float k = clamp(s, 0.0, 1.0);
  float w = 4.0 * wid * k * (1.0 - k) * (1.0 + 7.0 * opening) + pow(opening, 1.6) * diag * 0.78;
  float ragged = (noise(p * 0.07 + ab.xy * 0.01) - 0.5) * 14.0 * min(opening * 5.0, 1.0);
  return max(side - w + ragged, (abs(s - 0.5) - 0.5) * full);
}
float woundAt(vec2 p) {
  return min(wound(p, claws[0], halves.x), min(wound(p, claws[1], halves.y), wound(p, claws[2], halves.z)));
}
`;

export const QUAD = `
layout(location = 0) in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }
`;

export const SCENE = `
uniform vec2 size;
uniform float density;
/** The column's left edge and width, the feet and the floor at rest. */
uniform vec4 column;
/** For each layer: the point of the picture in the column's middle, and screen pixels to one of the picture's. */
uniform vec3 near;
uniform vec3 far;
uniform vec2 shake;
uniform float now;
/** base, man, flash, fog */
uniform vec4 light;
/** eye, mouth, dark */
uniform vec3 glow;
uniform vec3 drawn;
/** tear, split, heat */
uniform vec3 cut;
uniform sampler2D picture;
uniform sampler2D nearness;
uniform sampler2D mist;
out vec4 color;
${WOUNDS}
const vec2 PIC = vec2(941.0, 1672.0);
const vec4 PATCH = vec4(296.0, 990.0, 80.0, 172.0);
const vec2 MAN = vec2(334.0, 1072.0);
const vec2 EYE = vec2(406.0, 612.0);
const vec2 MOUTH = vec2(395.0, 815.0);
const vec3 CONCRETE = vec3(0.0706, 0.0667, 0.0588);
const vec3 BONE = vec3(0.925, 0.898, 0.839);
const vec3 BLOOD = vec3(0.831, 0.125, 0.102);
const vec3 HOT = vec3(0.941, 0.290, 0.212);
const vec3 DEEP = vec3(0.34, 0.03, 0.025);
const vec3 WHITE = vec3(1.0, 0.95, 0.9);

vec2 middle() { return vec2(column.x + column.y * 0.5, size.y * 0.5); }
float inside(vec2 q) { return step(0.0, q.x) * step(0.0, q.y) * step(q.x, PIC.x) * step(q.y, PIC.y); }
// the picture ends in the dark, under the ground the words stand on
float grey(vec2 q) { return texture(picture, q / PIC).r * inside(q) * smoothstep(PIC.y, PIC.y - 90.0, q.y); }
float farGrey(vec2 q) {
  vec2 r = (q - PATCH.xy) / PATCH.zw;
  float there = step(0.0, r.x) * step(0.0, r.y) * step(r.x, 1.0) * step(r.y, 1.0);
  return mix(grey(q), texture(mist, r).r, there);
}
/** The grey at a point of the screen, how near it is, and the point of the far layer there. */
vec3 scene(vec2 p, out vec2 qf) {
  vec2 qn = near.xy + (p - middle()) / near.z;
  qf = far.xy + (p - middle()) / far.z;
  float a = texture(nearness, qn / PIC).r * inside(qn);
  float g = mix(farGrey(qf), grey(qn), a);
  // the eye is shut until its moment: its white is put out
  float lid = smoothstep(26.0, 12.0, length(qf - EYE)) * smoothstep(0.28, 0.6, g);
  g = mix(g, 0.03, lid * (1.0 - min(glow.x, 1.0)));
  // before the lightning only the mist behind the man is lit, not the beast above him
  vec2 d = (qn - MAN - vec2(0.0, 34.0)) / vec2(185.0, 165.0);
  float lit = max(light.x, light.y * exp(-dot(d, d))) + light.z;
  return vec3(g, a, lit);
}
vec3 grade(float v) {
  float t = v * 1.16;
  return mix(CONCRETE, BONE, clamp(t, 0.0, 1.0)) + max(t - 1.0, 0.0) * 0.55 * WHITE;
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

/** Pulls the picture apart along the slashes: each side slides away from the cut. */
vec2 torn(vec2 p) {
  vec2 off = vec2(0.0);
  for (int i = 0; i < 3; i++) {
    vec4 ab = claws[i];
    float wid = i == 0 ? halves.x : i == 1 ? halves.y : halves.z, shown = i == 0 ? drawn.x : i == 1 ? drawn.y : drawn.z;
    vec2 d = ab.zw - ab.xy;
    float len = length(d);
    vec2 u = d / len;
    float s = dot(p - ab.xy, u) / len, side = u.x * (p.y - ab.y) - u.y * (p.x - ab.x);
    float k = clamp(s, 0.0, 1.0), w = 4.0 * wid * k * (1.0 - k);
    float there = step(1.0 - shown, s) * step(s, 1.0) * step(0.0001, shown);
    off -= vec2(-u.y, u.x) * sign(side) * cut.x * exp(-max(abs(side) - w, 0.0) / 30.0) * there * 4.0 * k * (1.0 - k);
  }
  return off;
}

/** The scars: red, white-hot while the paw goes through, with a dark lip where the picture is cut. */
vec4 scars(vec2 p, out float lip) {
  vec3 col = vec3(0.0);
  float cover = 0.0;
  lip = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 ab = claws[i];
    float wid = i == 0 ? halves.x : i == 1 ? halves.y : halves.z, shown = i == 0 ? drawn.x : i == 1 ? drawn.y : drawn.z;
    vec2 d = ab.zw - ab.xy;
    float len = length(d);
    vec2 u = d / len;
    float s = dot(p - ab.xy, u) / len, side = abs(u.x * (p.y - ab.y) - u.y * (p.x - ab.x));
    float k = clamp(s, 0.0, 1.0), w = 4.0 * wid * k * (1.0 - k);
    // a torn edge, not a drawn one, and fine scratches along the slash
    float f = side - w + (noise(p * 0.35 + float(i) * 7.0) - 0.5) * 3.0 + (noise(p * 0.08 + float(i) * 3.0) - 0.5) * 4.0;
    float there = step(1.0 - shown, s) * step(s, 1.0) * step(0.0001, shown);
    float c = smoothstep(0.9, -0.9, f) * there, inner = clamp(1.0 - side / max(w, 0.001), 0.0, 1.0);
    float tip = exp(-abs(s - (1.0 - shown)) * 16.0) * (1.0 - step(0.999, shown));
    float across = u.x * (p.y - ab.y) - u.y * (p.x - ab.x), lines = noise(vec2(across * 0.9, dot(p - ab.xy, u) * 0.012 + float(i) * 5.0));
    vec3 red = mix(BLOOD * (0.8 + 0.3 * lines), DEEP, smoothstep(0.45, 1.0, 1.0 - inner) * 0.55);
    // white-hot for a moment, cooling to the red of the mark
    red = mix(red, vec3(1.0, 0.52, 0.32), clamp(cut.z * 0.95 + tip, 0.0, 1.0));
    red = mix(red, WHITE, clamp((cut.z * inner * 0.8 + tip) * 0.75, 0.0, 1.0));
    col = mix(col, red, c);
    cover = max(cover, c);
    lip = max(lip, exp(-max(f, 0.0) / 5.0) * there * (1.0 - c));
  }
  return vec4(col, cover);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * density - gl_FragCoord.y) / density;
  vec2 at = p - shake;
  // the slashes cost nothing before the strike
  vec2 q = cut.x > 0.0 ? at + torn(at) : at, qf;
  vec3 s = scene(q, qf);
  vec3 col = grade(s.x * s.z);
  // a press that prints the red off its place: only under the blows
  if (cut.y > 0.05) {
    vec2 qr;
    vec3 r = scene(q + vec2(cut.y, -cut.y * 0.4), qr);
    col.r = grade(r.x * r.z).r;
  }
  // mist drifting through the valley and round the man, lit by the same light
  float m = smoothstep(0.42, 0.95, fbm(qf / 120.0 + vec2(now * 0.09, now * 0.012))) * smoothstep(0.3, 0.9, fbm(qf / 60.0 - vec2(now * 0.14, 0.0)));
  col += BONE * m * light.w * 0.3 * clamp(s.z, 0.0, 1.3) * (1.0 - 0.7 * s.y) * smoothstep(300.0, 700.0, qf.y);
  // the eye on fire, the bloom round it, the line of light across the lens; and the red in the jaw
  vec2 de = p - (middle() + (EYE - far.xy) * far.z) - shake;
  float r = length(de) / far.z;
  float lid = smoothstep(26.0, 12.0, length(qf - EYE)) * smoothstep(0.28, 0.6, texture(picture, qf / PIC).r);
  float e = glow.x;
  col = mix(col, mix(HOT, WHITE, 0.25 * min(e, 1.6)), lid * min(e, 1.0));
  col += BLOOD * exp(-r / 46.0) * e * 0.7 + HOT * exp(-r * r / 40.0) * e * 0.9;
  col += HOT * exp(-abs(de.y) / (1.0 + 0.5 * far.z)) * exp(-abs(de.x) / (130.0 * far.z)) * e * 0.5;
  vec2 dm = (qf - MOUTH) / vec2(42.0, 9.0);
  col = mix(col, HOT, smoothstep(0.3, 0.65, s.x) * exp(-dot(dm, dm) * 0.5) * glow.y);
  // the ground under the man goes dark for the words
  col = mix(col, CONCRETE * 0.78, smoothstep(column.z + 4.0, column.z + 0.13 * size.y, p.y) * glow.z * 0.9);
  // the claws of the strike
  if (drawn.x > 0.0) {
    float lip;
    vec4 sc = scars(at, lip);
    col = mix(col * (1.0 - 0.6 * lip), sc.rgb, sc.a);
  }
  vec2 v = (p - middle()) / vec2(column.y, size.y);
  col *= 1.0 - 0.42 * smoothstep(0.36, 0.9, length(v * vec2(1.1, 0.95)));
  // a wide screen: concrete at the sides of the column
  col = mix(CONCRETE * 0.9, col, smoothstep(0.0, 36.0, min(p.x - column.x, column.x + column.y - p.x)));
  col += (hash(floor(gl_FragCoord.xy / max(1.0, density * 0.75)) + floor(now * 24.0) * vec2(7.13, 3.71)) - 0.5) * 0.05;
  float hole = 0.0;
  if (opening > 0.0) {
    float f = woundAt(p);
    hole = smoothstep(0.8, -0.8, f);
    col = mix(col, mix(HOT, WHITE, 0.3), exp(-max(f, 0.0) / 7.0) * (1.0 - hole) * min(opening * 6.0, 1.0));
  }
  float a = 1.0 - hole;
  color = vec4(clamp(col, 0.0, 1.0) * a, a);
}
`;

export const WORDS_VERTEX = `
layout(location = 0) in vec2 at;
layout(location = 1) in vec2 uv;
layout(location = 2) in vec4 tint;
uniform vec2 size;
out vec2 place;
out vec2 spot;
out vec4 ink;
void main() {
  place = uv; spot = at; ink = tint;
  gl_Position = vec4(at.x / size.x * 2.0 - 1.0, 1.0 - at.y / size.y * 2.0, 0.0, 1.0);
}
`;

export const WORDS_FRAGMENT = `
uniform sampler2D letters;
in vec2 place;
in vec2 spot;
in vec4 ink;
out vec4 color;
${WOUNDS}
void main() {
  float a = texture(letters, place).r * ink.a;
  if (opening > 0.0) a *= smoothstep(-0.8, 0.8, woundAt(spot));
  color = vec4(ink.rgb * a, a);
}
`;
