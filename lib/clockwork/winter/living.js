// What each card does once it has thawed. The numbers are places on its engraving, from its top left corner to 1 at the
// other side. A picture's own gold is moved or lit up wherever that is enough, and drawn anew only for the gears, the
// rings and the sound.
export const KINDS = ["flowforge", "annsetu", "handover", "briefready", "brandguard", "maskchat", "terrasync", "mentiq", "exceptionpilot", "bharatcode-atlas", "voiceops", "meetloop"];

export const living = `
const float PI = 3.14159265, FROST = 448. / 544.;
const vec4 ART = vec4(.078, .17709, .844, .60269); // where the engraving is on the card
vec2 GX, GY;
struct Life { vec2 ink; vec3 glow; float melt, snow; }; // brightness and presence of the gold, light of its own, warmth, snow

vec3 picture(vec2 uv) { return textureGrad(uPicture, uv, GX, GY).rgb; }
vec2 gilt(vec3 c) {
  float light = dot(c, vec3(.2126, .7152, .0722));
  return vec2(light, 1. - smoothstep(0., .07, c.g - c.r) * (1. - smoothstep(.35, .75, light)));
}
vec2 engraving(vec2 a) { return gilt(picture(clamp(a, 0., 1.) * ART.zw + ART.xy)); }
// Champagne gold, as it looks by moonlight.
vec3 metal(float light) {
  vec3 c = mix(vec3(.050, .068, .115), vec3(.44, .355, .235), smoothstep(.05, .34, light));
  c = mix(c, vec3(.93, .80, .565), smoothstep(.30, .64, light));
  return mix(c, vec3(1., .985, .945), smoothstep(.58, .92, light));
}
float spot(vec2 a, vec2 at, float size) { vec2 d = (a - at) / size; return exp(-dot(d, d)); }
float segment(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
vec2 spun(vec2 p, float angle) { float c = cos(angle), s = sin(angle); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }

// A gear built from one tooth and one spoke of FlowForge's largest.
vec2 gear(vec2 a, vec2 at, float size, float teeth, float angle, vec2 behind) {
  vec2 p = (a - at) / size; float r = length(p);
  if (r > 1.05) return behind;
  float turn = atan(p.y, p.x) / (2. * PI) + angle;
  vec2 where = r < .735 ? vec2(fract(turn * 5.) * 126. + 1., 0) : vec2(fract(turn * teeth) * 30. + 129., 0);
  if (r < .29) where.x = fract((atan(p.y, p.x) / (2. * PI)) * 5.) * 126. + 1.; // the hub is turned metal and looks the same all the way round
  float light = textureLod(uFrost, vec2(where.x / 960., (449. + r / 1.05 * 94.) / 544.), 0.).r;
  float gold = r < .29 ? 1. : smoothstep(.15, .24, light);
  light *= 1. + .30 * dot(p / max(r, .01), normalize(vec2(-.6, -.75))) * smoothstep(.3, .8, r);
  // Dark in the gaps, so the gear that doesn't move can't be seen through it.
  return mix(vec2(.10, .74 * (1. - smoothstep(1.0, 1.05, r))), vec2(light, 1.), gold);
}

void gears(vec2 a, inout Life life) {
  float go = max(uSince - 1.0, 0.), pull = .006 * sin(uTime * 46.) * smoothstep(.35, .95, uSince) * step(uSince, 1.0);
  float turn = .052 * (go - 1.5 * (1. - exp(-go / 1.5))) + pull;
  life.ink = gear(a, vec2(.7744, .3261), .126, 12., -turn * 26. / 12. + .013, life.ink);
  life.ink = gear(a, vec2(.3783, .4200), .287, 26., turn, life.ink);
  life.ink = gear(a, vec2(.5830, .6343), .227, 21., -turn * 26. / 21., life.ink);
}

// Thin ice over the whole of FlowForge's card. It cracks from the middle outwards, and lets go plate by plate.
void thinIce(vec2 uv, inout Life life) {
  float far = length((uv - vec2(.5, .455)) * vec2(1, 1.4));
  float crack = textureLod(uFrost, vec2((1. + clamp(uv.x, .004, .996)) / 3., uv.y * FROST), 0.).r;
  float plate = textureLod(uFrost, vec2((2. + clamp(uv.x, .004, .996)) / 3., uv.y * FROST), 0.).r;
  float cracked = smoothstep(far - .05, far + .05, (uSince - .25) * 1.5), gone = smoothstep(.0, .16, uSince - 1.0 - far * .9 - plate * .75);
  float held = (1. - gone) * step(.01, uSince);
  life.glow += held * (.10 * vec3(.62, .82, 1.) * (.6 + .8 * plate) + crack * cracked * vec3(.80, .93, 1.) * .85);
  life.melt = max(life.melt, gone * smoothstep(.62, .40, far));
}

void steam(vec2 a, inout Life life) {
  // The three curls sway, more the higher they are, and real steam rises between them.
  float up = .30 - a.y, near = smoothstep(.36, .26, abs(a.x - .5)) * smoothstep(-.01, .10, up);
  if (near > 0.) life.ink = engraving(a + vec2(sin(a.y * 15. + uTime * 1.5) * .017 * near * smoothstep(0., .22, up), 0));
  float h = .36 - a.y, wide = .11 + .34 * max(h, 0.), x = (a.x - .5 + .03 * sin(h * 11. - uTime * 1.1)) / wide;
  vec2 q = vec2(x * 1.5, h * 6.5 - uTime * .62);
  float puff = .55 * noise(q * 1.6) + .30 * noise(q * 3.4 + 4.) + .15 * noise(q * 7. + 1.);
  float body = exp(-x * x * 1.3) * smoothstep(.0, .06, h) * smoothstep(.50, .10, h) * smoothstep(.34, .74, puff);
  life.glow += vec3(1., .90, .76) * body * .85 + vec3(1., .62, .26) * spot(a, vec2(.5, .36), .19) * (.20 + .05 * sin(uTime * 2.3));
  life.melt = max(life.melt, 1.5 * spot(a, vec2(.5, .33), .36));
}

void key(vec2 a, inout Life life) {
  float d = segment(a, vec2(.583, .31), vec2(.583, .675)) + (noise(a * 17.) - .5) * .05;
  float reach = .05 + .24 * (1. - exp(-max(uSince - .3, 0.) * .9)) + .014 * sin(uTime * .9);
  life.melt = max(life.melt, smoothstep(reach, reach - .10, d));
  float gold = life.ink.y * smoothstep(.075, .045, d) * smoothstep(.0, 1.2, uSince), sweep = mix(.18, .84, fract(uTime * .24) * 1.6);
  life.glow += vec3(1., .74, .36) * (exp(-d * d * 190.) * (.24 + .07 * sin(uTime * 1.7)) + gold * exp(-(a.y - sweep) * (a.y - sweep) * 700.) * .75);
  // A drop of meltwater falls into the hand below.
  float t = fract(uTime * .37), y = .69 + .055 * t * t;
  life.glow += vec3(.72, .90, 1.) * spot(a, vec2(.583, y), .0095) * smoothstep(0., .15, t) * smoothstep(1., .9, t) * step(1.6, uSince);
}

void quill(vec2 a, inout Life life) {
  vec2 nib = vec2(.437, .663), p = a - nib; float r = length(p), way = atan(-p.y, p.x);
  float feather = smoothstep(.52, .34, abs(way - .90)) * smoothstep(.10, .34, r);
  if (feather > 0.) life.ink = engraving(nib + spun(p, .030 * sin(uTime * 1.15) * feather));
  // The signature is written again in ice.
  float line = (1. - smoothstep(.10, .30, life.ink.x)) * smoothstep(.0, .02, a.x - .315) * smoothstep(.0, .02, .655 - a.x) * smoothstep(.0, .02, a.y - .645) * smoothstep(.0, .02, .755 - a.y);
  float pen = mix(.29, .70, clamp(fract(uTime * .16) * 1.7, 0., 1.)), fade = smoothstep(1., .82, fract(uTime * .16));
  life.glow += line * smoothstep(pen + .01, pen - .01, a.x) * fade * vec3(.42, .78, 1.) * 1.1 + vec3(.6, .88, 1.) * spot(a, vec2(min(pen, .655), .70), .022) * fade * step(pen, .66) * .8;
  life.melt = max(life.melt, 1.3 * spot(a, vec2(.48, .62), .40));
}

vec3 aurora(vec2 p, float t) {
  float fold = .6 * sin(p.x * 5. + t * .55) + .5 * (noise(vec2(p.x * 3., t * .25)) - .5), h = p.y * 2.1 - fold * .35;
  float ray = .45 + .9 * noise(vec2(p.x * 19. + fold * 3., t * .5));
  return ray * (vec3(.12, 1., .62) * exp(-pow(fract(h - t * .12) - .32, 2.) * 26.) + vec3(.48, .34, 1.) * exp(-pow(fract(h - t * .12) - .72, 2.) * 22.));
}
void shield(vec2 a, inout Life life) {
  float x = abs(a.x - .5), half_ = a.y < .44 ? .315 : .315 * sqrt(max(1. - pow((a.y - .44) / .42, 2.), 0.));
  float top = .245 - .05 * smoothstep(.33, .0, x), in_ = smoothstep(half_ + .006, half_ - .012, x) * smoothstep(top - .01, top + .012, a.y);
  vec3 night = aurora(vec2(a.x + vLook.x * .012, a.y), uTime) * smoothstep(.2, 1.6, uSince) * in_;
  life.glow += night * (.10 + 1.25 * life.ink.x * life.ink.x + .30 * life.ink.x);
  life.ink.x *= 1. - .35 * in_;
  life.melt = max(life.melt, 1.3 * spot(a, vec2(.5, .5), .40));
}

void mask_(vec2 a, inout Life life) {
  // Someone is behind the mask: the eyes light up and blink, and an answer is being typed.
  float open = 1. - smoothstep(.93, .96, sin(uTime * .9)) , wake = smoothstep(.4, 1.6, uSince);
  vec2 l = spun(a - vec2(.424, .493), .14) / vec2(.125, .050 * open + .004), r = spun(a - vec2(.761, .424), .36) / vec2(.105, .048 * open + .004);
  life.glow += vec3(.46, .82, 1.) * (exp(-dot(l, l) * 1.5) + exp(-dot(r, r) * 1.5)) * (.55 + .12 * sin(uTime * 1.3)) * wake;
  bool second = fract(uTime * .22) > .5; vec2 at = second ? vec2(.707, .787) : vec2(.630, .716);
  for (int i = 0; i < 3; i++) {
    float hop = max(sin(uTime * 7. - float(i) * .9), 0.) * .010, d = length(a - at - vec2((float(i) - 1.) * .032, -hop));
    float dot_ = (1. - smoothstep(.0085, .0125, d)) * wake; life.ink = mix(life.ink, vec2(.07, 1.), dot_);
  }
  float feather = smoothstep(.36, .16, a.y) * smoothstep(.62, .40, a.x);
  if (feather > 0.) life.ink = engraving(a + vec2(sin(a.y * 9. + uTime * 1.2), 0) * .007 * feather);
  life.melt = max(life.melt, 1.3 * spot(a, vec2(.55, .55), .42));
}

void globe(vec2 a, inout Life life) {
  // Warm rings spread from the pin over a frozen world.
  vec2 middle = vec2(.441, .409), tip = vec2(.537, .372); float in_ = smoothstep(.309, .300, length(a - middle));
  float d = length((a - tip) * vec2(1., 1.45)), t = uTime * .33;
  for (int i = 0; i < 2; i++) { float s = fract(t + .5 * float(i)); life.glow += vec3(1., .74, .38) * exp(-pow((d - s * .36) * 90., 2.)) * (1. - s) * in_ * .85 * smoothstep(.3, 1.2, uSince); }
  life.glow += vec3(1., .66, .30) * spot(a, vec2(.537, .30), .085) * (.42 + .12 * sin(uTime * 2.));
  float pole = smoothstep(.02, -.03, a.y - .165 - .05 * noise(a * vec2(13., 9.)) - 1.2 * pow(a.x - .44, 2.)) * in_;
  life.snow = max(life.snow, pole);
  life.melt = max(life.melt, 1.4 * spot(a, vec2(.52, .40), .36));
}

void stars(vec2 a, inout Life life) {
  const vec2 at[7] = vec2[7](vec2(.340, .190), vec2(.782, .132), vec2(.556, .289), vec2(.203, .430), vec2(.413, .455), vec2(.736, .391), vec2(.519, .541));
  float wake = smoothstep(.2, 1.4, uSince);
  for (int i = 0; i < 7; i++) {
    float beat = .5 + .5 * sin(uTime * (1.1 + .23 * float(i)) + float(i) * 2.1); vec2 d = abs(a - at[i]);
    life.glow += vec3(.78, .91, 1.) * (exp(-dot(d, d) * 1500.) + .5 * exp(-d.x * 95. - d.y * 900.) + .5 * exp(-d.y * 95. - d.x * 900.)) * beat * .75 * wake;
  }
  // A spark runs along the lines between them.
  const int from[6] = int[6](3, 0, 2, 2, 4, 4), to[6] = int[6](0, 2, 1, 5, 2, 6);
  float t = uTime * .55; int n = int(mod(floor(t), 6.));
  life.glow += vec3(.62, .88, 1.) * spot(a, mix(at[from[n]], at[to[n]], fract(t)), .016) * wake;
  float s = fract(uTime * .13) * 5.; vec2 head_ = vec2(.10 + s * .75, .02 + s * .30), tail = head_ - vec2(.16, .064);
  life.glow += vec3(.85, .95, 1.) * step(s, 1.2) * exp(-segment(a, tail, head_) * 260.) * clamp(dot(a - tail, head_ - tail) / dot(head_ - tail, head_ - tail), 0., 1.) * step(a.y, .5);
  life.melt = max(life.melt, 1.4 * spot(a, vec2(.5, .36), .44));
}

void scales(vec2 a, inout Life life) {
  // Snow gathers on one side, the beam tips, and it slides off again.
  float t = fract(uTime * .11), load = smoothstep(.05, .55, t) * (1. - smoothstep(.62, .70, t)) * smoothstep(.3, 1., uSince);
  float tip = .075 * load + .016 * sin(uTime * 1.9) * (1. - load), side = sign(a.x - .5), x = a.x - .5;
  float beam = smoothstep(.030, .05, abs(x)) * smoothstep(.345, .33, abs(x)) * smoothstep(.215, .20, a.y) * smoothstep(.06, .075, a.y);
  float hung = smoothstep(.10, .115, abs(x)) * smoothstep(.42, .405, abs(x)) * smoothstep(.195, .21, a.y) * smoothstep(.605, .59, a.y);
  float drop = -x * tip / .265 * .265, fall = -side * tip * .265;
  if (beam > .5) life.ink = engraving(a - vec2(0, drop));
  else if (hung > .5) life.ink = engraving(vec2(a.x, max(a.y - fall, .19)));
  vec2 p = (a - vec2(.242, .492 + tip * .265)) / vec2(.105, .055 * load + .001);
  life.snow = max(life.snow, (1. - smoothstep(.85, 1., length(p) + .18 * (noise(a * 60.) - .5))) * step(p.y, .25) * step(.02, load));
  float slid = (t - .62) / .16;
  if (slid > 0. && slid < 1.) for (int i = 0; i < 14; i++) {
    float n = float(i), from = hash(vec2(n, 2.)); vec2 at = vec2(.242 - .10 * hash(vec2(n, 4.)) - .07 * slid + .06 * from, .50 + (.10 + .30 * from) * slid * slid + .05 * slid);
    life.snow = max(life.snow, (1. - smoothstep(.55, 1., length(a - at) / (.006 + .007 * hash(vec2(n, 6.))))) * smoothstep(1., .75, slid));
  }
  life.melt = max(life.melt, 1.4 * spot(a, vec2(.5, .42), .42));
}

void compass(vec2 a, inout Life life) {
  // The needle swings until it has found north.
  vec2 at = vec2(.5, .4217), p = a - at; float r = length(p);
  float swing = .95 * exp(-max(uSince - .4, 0.) * .62) * cos(max(uSince - .4, 0.) * 3.1) * smoothstep(.0, .5, uSince) + .028 * sin(uTime * .8);
  if (r < .2235) life.ink = engraving(at + spun(p, -swing));
  float north = spot(a, vec2(.5, .175), .05);
  life.glow += vec3(.55, .86, 1.) * north * (.35 + .25 * sin(uTime * 1.6)) * smoothstep(1., 3., uSince);
  life.melt = max(life.melt, 1.5 * spot(a, at, .34));
}

void voice(vec2 a, inout Life life) {
  float area = max(smoothstep(.24, .27, a.x) * smoothstep(.305, .325, a.y) * smoothstep(.45, .43, a.y), smoothstep(.485, .50, a.x) * smoothstep(.15, .17, a.y) * smoothstep(.58, .56, a.y));
  life.ink.y *= 1. - area * smoothstep(-.001, .0, a.x - .235);
  float wake = smoothstep(.3, 1.4, uSince), x = a.x, ends = smoothstep(.27, .42, x) * smoothstep(.985, .84, x);
  float loud = .30 + .70 * abs(sin(uTime * .9) * sin(uTime * 2.3 + 1.));
  float tall = (.010 + .175 * ends * loud * abs(sin(x * 21. - uTime * 2.6) * (.45 + .55 * sin(x * 7.3 + uTime * 1.3)))) * wake + .004;
  float y = abs(a.y - .376), bar = abs(fract(x * 46.) - .5) * 2.;
  float in_ = smoothstep(.27, .30, x) * smoothstep(.985, .96, x), solid = smoothstep(tall + .006, tall - .004, y) * smoothstep(.78, .52, bar) * in_;
  float halo = exp(-max(y - tall * .6, 0.) * 21.) * in_ * (.35 + .65 * ends);
  life.glow += vec3(.70, .92, 1.) * solid * (.95 - .35 * y / max(tall, .01)) + vec3(.16, .50, .95) * halo * (.18 + .42 * loud) * wake;
  life.melt = max(life.melt, 1.35 * spot(a, vec2(.58, .40), .42));
}

// A band of gold as wide as the world, seen from the front: where a line of sight first meets it.
vec4 band(vec2 p, vec3 u, vec3 v, float size, float wide) {
  vec3 n = cross(u, v); vec4 best = vec4(-9., 0, 0, 0); // depth, brightness, the way it faces up, which side
  vec2 o = vec2(dot(vec3(p, 0), u), dot(vec3(p, 0), v)), d = vec2(u.z, v.z); float on = dot(vec3(p, 0), n);
  float a = dot(d, d), b = dot(o, d), c = dot(o, o) - size * size, root = b * b - a * c;
  if (root < 0. || a < 1e-5) return best;
  for (int i = 0; i < 2; i++) {
    float s = (-b + (i == 0 ? 1. : -1.) * sqrt(root)) / a, at = on + s * n.z;
    if (abs(at) > wide || s < best.x) continue;
    vec2 m = (o + s * d) / size; vec3 face = u * m.x + v * m.y; float out_ = sign(face.z); face *= out_;
    float turn = atan(m.y, m.x), light = .30 + .55 * max(dot(face, normalize(vec3(-.5, .62, .6))), 0.) + .5 * pow(max(dot(face, normalize(vec3(-.2, .35, .9))), 0.), 18.);
    float hatch = .5 + .5 * sin(turn * 190.); light *= mix(.62, 1., smoothstep(.25, .75, hatch + light - .35)) * (out_ > 0. ? 1. : .62);
    light *= mix(.55, 1., smoothstep(wide, wide * .80, abs(at)));
    best = vec4(s, light, face.y, out_);
  }
  return best;
}
void rings(vec2 a, inout Life life) {
  life.melt = max(life.melt, 1.5 * spot(a, vec2(.5, .36), .46));
  if (a.y > .522) return;
  life.ink = vec2(0);
  vec2 p = (a - vec2(.50, .255)) * vec2(1, -1); float go = max(uSince - .5, 0.), t = .62 * (go - 1.2 * (1. - exp(-go / 1.2))) + .7;
  vec4 best = vec4(-9., 0, 0, 0);
  for (int i = 0; i < 2; i++) {
    float turn = i == 0 ? t : -t * .8 + 1.9, lean = i == 0 ? 1.12 : .95, tilt = i == 0 ? .42 : -.38;
    vec3 u = vec3(cos(turn), 0, sin(turn)), v = vec3(-sin(turn) * cos(lean), sin(lean), cos(turn) * cos(lean));
    u.xy = spun(u.xy, tilt); v.xy = spun(v.xy, tilt);
    vec4 hit = band(p, u, v, i == 0 ? .300 : .252, .034);
    if (hit.x > best.x) best = hit;
    // A bead on each ring.
    float s = uTime * .5 + float(i) * 2.4; vec3 bead = (u * cos(s) + v * sin(s)) * (i == 0 ? .300 : .252); float r = length(p - bead.xy);
    if (r < .036 && bead.z > best.x - .036) { float z = sqrt(max(1. - r * r / .001296, 0.)); best = vec4(bead.z + .036, .30 + .75 * pow(max(dot(vec3((p - bead.xy) / .036, z), normalize(vec3(-.45, .6, .65))), 0.), 1.6), (p.y - bead.y) / .036 * .9, 1.); }
  }
  if (best.x > -5.) {
    life.ink = vec2(best.y, 1.);
    life.snow = smoothstep(.50, .74, best.z + .22 * (noise(a * 34.) - .5)) * step(0., best.w) * smoothstep(.0, 5., uSince + 1.4);
  }
  // Flakes drawn along by the turning.
  for (int i = 0; i < 9; i++) {
    float n = float(i), s = t * (1.1 + .13 * n) + n * 2.399; vec2 at = vec2(cos(s) * (.25 + .018 * n), sin(s) * .06 + .05 * sin(n * 1.7) + .02 * sin(uTime * .7 + n)); float size = .0065 + .004 * fract(n * .37);
    if (sin(s) < .25 || best.x < -5.) life.glow += vec3(.88, .95, 1.) * spot(p, at, size) * .9;
  }
}

void live(int kind, vec2 a, inout Life life) {
  if (kind == 0) gears(a, life);
  else if (kind == 1) steam(a, life);
  else if (kind == 2) key(a, life);
  else if (kind == 3) quill(a, life);
  else if (kind == 4) shield(a, life);
  else if (kind == 5) mask_(a, life);
  else if (kind == 6) globe(a, life);
  else if (kind == 7) stars(a, life);
  else if (kind == 8) scales(a, life);
  else if (kind == 9) compass(a, life);
  else if (kind == 10) voice(a, life);
  else rings(a, life);
  // Nothing moves, shines or melts on a card that is still frozen.
  float awake = smoothstep(.0, .7, uSince);
  if (kind != 0) life.glow *= awake;
  // The ice melts in a ragged round patch that ends before the engraving does, or its straight edges would show.
  life.melt *= awake * smoothstep(.49, .27, length(a - .5) + .16 * (noise(a * 6. + float(kind)) - .5) + .05 * (noise(a * 21.) - .5));
}`;
