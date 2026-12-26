import { chance, cover, head, printer, shadow, shape, tools, top } from "../shaders.js";
import { living } from "./living.js";

// The winter table is made in two halves. `engrave` and `print` draw the brass, the ice and the snow that has settled,
// which only needs doing when one of them has moved. Everything after that runs for every picture and costs little:
// the sky, what is happening on the cards, the falling snow, and the glass around it all.

// --- what has to be redrawn when something moves

export const engrave = `${head}
${tools}
${top}
uniform vec3 uSeason; // which kind of part this is (0 metal, 1 face of a card, 2 its edge), snow on it, a number of its own
uniform vec2 uGlobe;  // the glass where it meets the table: half its width and half its depth

// How deep the snow lies, below zero where there is none.
float heap(vec2 p) { return .54 * noise(p * .75) + .30 * noise(p * 2.0 + 9.) + .16 * noise(p * 5.1 + 3.); }

// Ice has clouds, cracks and bubbles inside it, which slide behind the surface as you look from another side.
float insideIce(vec2 p, vec2 look) {
  vec2 near = p + look * .08, far = p * 1.3 + look * .26 + 5.;
  float cloud = .55 * noise(near * 2.6) + .30 * noise(near * 6.1 + 2.) + .15 * noise(near * 13.);
  float crack = 0.;
  for (int i = 0; i < 4; i++) {
    float n = float(i) + uSeason.z * 4., turn = hash(vec2(n, 3.)) * 6.283, deep = .10 + .16 * float(i);
    float d = dot(p - uSeason.z + look * deep, vec2(cos(turn), sin(turn))) - (hash(vec2(n, 8.)) - .5) * .8 + (noise(p * 4. + n) - .5) * .045;
    crack += (.75 * (1. - smoothstep(.0, .006, abs(d))) + .34 * step(0., d) * (1. - smoothstep(.0, .10 + .16 * hash(vec2(n, 5.)), d))) * smoothstep(.30, .62, noise(p * 2.1 + n * 3.));
  }
  float bubble = step(.93, hash(floor(far * 21.))) * (1. - smoothstep(.10, .24, length(fract(far * 21.) - .5)));
  return .58 * cloud + .42 * crack + .26 * bubble;
}

void main() {
  int material = int(vMaterial + .5), kind = int(uSeason.x + .5);
  vec3 view = normalize(uEye - vPlace), n = normalize(vNormal);
  float sun = lit();
  oForm = vec4(0, 0, 0, 1);

  if (kind > 0 || material == ${7}) {
    vec3 across = normalize(cross(vec3(0, 1, 0), abs(n.y) > .9 ? vec3(0, 0, 1) : n)), upward = cross(n, across);
    float facing = max(dot(view, n), .05);
    vec2 look = vec2(dot(view, across), dot(view, upward)) / max(facing, .35);
    float key = max(dot(n, uKey), 0.), glance = pow(1. - facing, 3.);
    float shine = smoothstep(.90, .995, dot(reflect(-view, n), uKey));
    float tone;
    if (kind == 1) {
      vec2 p = vec2(vLines.z - .5, vLines.w * 1.4 - .7) * vec2(sign(dot(n, uKey) + 2.), 1);
      vec2 q = abs(p) - vec2(.5, .7) + .07;
      float edge = .07 - length(max(q, 0.)) - min(max(q.x, q.y), 0.);
      // A planed edge all round: bright towards the moon, dark away from it.
      vec2 way = normalize(max(q, vec2(.0001)) * sign(p));
      float bevel = 1. - smoothstep(.018, .026, edge);
      tone = .13 + .12 * key * (.3 + .7 * sun) + .24 * insideIce(p + uSeason.z, look) + .16 * smoothstep(.16, .0, edge);
      tone = mix(tone, .42 + .46 * dot(way, normalize(vec2(-.6, -.8))), bevel * .8);
      float strip = abs(p.x + .74 * p.y + .05 + 1.5 * look.x);
      tone += .13 * (1. - smoothstep(.02, .20, strip)) * (1. - bevel);
    } else {
      float streak = noise(vec2(vLocal.y * 5. + vLocal.x * 3., vLocal.z * 14. + uSeason.z * 9.));
      tone = .34 + .34 * streak + .30 * key * sun + .5 * glance;
    }
    tone += .5 * shine + .45 * glance;
    oInk = vec4(clamp(tone, 0., 1.), 0., 0., 1.);
    oForm.g = 1.;
    return;
  }

  float grain = noise(vLocal.xy * 9. + vLocal.zy * 7.) - .5;
  float drift = noise(vLocal.xz * .9 + vLocal.y) - .5;
  vec3 bumped = normalize(n + vec3(drift, noise(vLocal.yx * 1.1 + 4.) - .5, grain * .4) * .10);

  // Snow lies on whatever faces up, deepest against the rim and the glass.
  float depth = 1., fallen = 1.;
  if (material != ${6}) {
    float bias = 0.;
    if (material == 4) {
      float far = length(vLocal.xz), glass = length(vPlace.xz / uGlobe);
      bias = .26 * smoothstep(7.9, 9.3, far) + .34 * smoothstep(.20, .0, abs(glass - .99));
    }
    depth = heap(vLocal.xz + uSeason.z * 7.3) + bias + uSeason.y - 1.02;
    fallen = smoothstep(.0, .035, depth) * smoothstep(.30, .62, n.y);
  }
  if (fallen > 0.) {
    float high = .15 * smoothstep(.0, .09, depth) + .22 * max(depth, 0.);
    vec3 dx = dFdx(vPlace), dy = dFdy(vPlace);
    vec3 slope = dx * dFdx(high) / max(dot(dx, dx), 1e-9) + dy * dFdy(high) / max(dot(dy, dy), 1e-9);
    vec3 soft = material == ${6} ? bumped : normalize(n - clamp(slope, -2.5, 2.5) * .62);
    bumped = normalize(mix(bumped, soft, fallen));
  }

  float gilt = 1., green = 0., light = 1.;
  if (material == 2) {
    // The name round the side of the table.
    vec3 picture = texture(uPicture, vLines.zw).rgb;
    light = dot(picture, vec3(.2126, .7152, .0722));
    green = smoothstep(.0, .07, picture.g - picture.r) * (1. - smoothstep(.35, .75, light));
    gilt = 1. - green;
  }

  vec4 finish = FINISH[min(material, 4)];
  float key = max(dot(bumped, uKey), 0.), fill = max(dot(bumped, uFill), 0.);
  vec3 bounce = reflect(-view, bumped);
  float towards = dot(bounce, uKey);
  float side = smoothstep(.45, .95, dot(bounce, normalize(vec3(.8, -.25, .35))));
  float shine = .62 * smoothstep(.66, .97, towards) + .85 * smoothstep(.90, .995, towards) + .20 * smoothstep(-.1, .8, towards) + .34 * side;
  float tone = finish.x * (.13 + .16 * fill + .74 * key * (.12 + .88 * sun));
  tone += finish.y * shine * .56 * (.35 + .65 * sun) * gilt;
  tone *= 1. + grain * .14 + drift * .08;
  tone = 1. - exp(-1.7 * tone);
  float warm = .5 + .45 * side + .35 * drift, cut = finish.z;
  if (material == 2) tone = mix(light * (.75 + 1.25 * tone), light * (.35 + 1.05 * tone), gilt);
  if (material == 3 || material == 4) {
    green = 1.;
    if (material == 4) {
      vec2 laid = inlay(vLocal.xz);
      green = 1. - laid.x;
      tone = mix(tone * .62, tone * 1.25 + .05, laid.x) * (1. - .75 * laid.y);
      cut *= 1. - laid.x * .5;
    }
  }

  float powder = .40 + .16 * fill + .56 * key * (.30 + .70 * sun) + grain * .05;
  powder += .35 * step(.985, hash(floor(vLocal.xz * 46. + vLocal.y * 31.))) * smoothstep(.2, .7, key);

  float spacing = uSpacing * finish.w;
  float polished = step(fwidth(vLines.x) + fwidth(vLines.y), 1e-6);
  float wobble = (noise(vLocal.xy * 1.7 + vLocal.z) - .5) * .05;
  float ink = clamp((.90 - tone) / .80, 0., 1.) * .60;
  float drawn = lines(vLines.x + wobble, ink, spacing);
  float dark = clamp((.40 - tone) / .40, 0., 1.) * .62;
  if (material < 2) drawn = max(drawn, .8 * lines(vLines.y + vLines.x * .55 + wobble, dark, spacing * 1.15));
  if (material < 2) cut = mix(max(cut, .74), cut, smoothstep(.12, .50, tone));
  tone *= 1. - drawn * cut * (1. - polished);

  // A shaded line where the snow ends, as an engraver would draw it.
  if (material != ${6}) tone *= 1. - .45 * smoothstep(-.05, .0, depth) * (1. - fallen) * smoothstep(.30, .62, n.y);
  oInk = vec4(clamp(mix(tone, powder, fallen), 0., 1.), warm, green, 1.);
  oForm.r = fallen;
}`;

export const print = printer({
  colours: `
vec3 gold(float tone, float warm) {
  vec3 c = texture(uGold, vec2(clamp(tone, 0., 1.) * .98 + .01, .5)).rgb;
  float k = (warm - .5) * 1.6 * smoothstep(.08, .3, tone) * (1. - smoothstep(.68, 1.02, tone));
  c = mix(c + vec3(.051, -.012, -.075) * k, vec3(dot(c, vec3(.3, .55, .15))), .10) * .97;
  return mix(c, vec3(.95, .97, 1.), .42 * smoothstep(.74, 1., tone)); // moonlight on the brightest places
}
vec3 enamel(float tone) {
  vec3 low = mix(vec3(.018, .040, .088), vec3(.058, .128, .245), smoothstep(0., .28, tone));
  return mix(low, vec3(.47, .62, .82), smoothstep(.26, 1., tone));
}
vec3 snow(float tone) {
  vec3 low = mix(vec3(.15, .25, .43), vec3(.55, .69, .87), smoothstep(.08, .52, tone));
  return mix(low, vec3(.975, .985, 1.), smoothstep(.42, .86, tone));
}
vec3 ice(float tone) {
  vec3 low = mix(vec3(.030, .085, .175), vec3(.105, .265, .445), smoothstep(.04, .34, tone));
  low = mix(low, vec3(.44, .68, .88), smoothstep(.30, .64, tone));
  return mix(low, vec3(.94, .985, 1.), smoothstep(.60, .98, tone));
}`,
  paint: `float raw = ink.r;
    colour = mix(gold(tone, ink.g), enamel(tone), ink.b * (1. - rim));
    colour = mix(colour, snow(mix(tone, raw, .45)), form.r);
    colour = mix(colour, ice(mix(raw, tone, .55)), form.g);
    solid = 1. - .13 * form.g * (1. - rim);`,
  empty: "colour = vec3(0); solid = .34 * smoothstep(0., .3, close);",
  finish: "there *= solid; oColour = vec4(clamp(colour + grain, 0., 1.) * there, there);",
});

// --- what runs for every picture

// Northern lights: curtains that hang in folds, bright along their lower edge. Drawn small, since they are so soft.
export const lights = `${head}
uniform float uTime, uShape; // seconds, and how much wider than tall the sky is
out vec4 oColour;
${chance}
vec3 curtain(vec2 p, float t, float seed, float low) {
  float x = p.x * uShape;
  float fold = .30 * sin(x * 1.5 + t * .10 + seed) + .22 * sin(x * 3.1 - t * .07 + seed * 2.3) + .5 * (noise(vec2(x * .9 + seed, t * .05)) - .5);
  float h = p.y - low - .17 * fold - .05 * x;
  // Some rays reach much higher than others.
  float tall = mix(2.2, 6.2, noise(vec2(x * 8. + fold * 5. + seed * 3., t * .13)));
  float ray = .34 + .55 * noise(vec2(x * 15. + fold * 9. + seed * 5., t * .22)) + .34 * noise(vec2(x * 43. - fold * 6., t * .31 + seed));
  float body = smoothstep(-.03, .045, h) * exp(-max(h, 0.) * tall) * ray * (.40 + .60 * noise(vec2(x * 1.3 - t * .06, seed * 3.)));
  return body * mix(vec3(.14, .94, .64), vec3(.46, .34, 1.), smoothstep(.02, .34, h));
}
void main() {
  vec2 p = gl_FragCoord.xy / vec2(256, 96);
  vec3 c = curtain(p, uTime, 1.7, .56) + .75 * curtain(p, uTime * 1.2, 4.9, .72) + .45 * curtain(p, uTime * .8, 8.3, .43);
  oColour = vec4(c, 1.);
}`;

const placed = `
uniform highp sampler2D uDepth;
uniform vec3 uSheet; // where the table's own picture starts on this one, and how much finer it is
float sceneAt(vec2 at) {
  vec2 p = (at - uSheet.xy) * uSheet.z; ivec2 size = textureSize(uDepth, 0);
  return any(lessThan(p, vec2(0))) || any(greaterThanEqual(p, vec2(size))) ? 1. : texelFetch(uDepth, ivec2(p), 0).r;
}`;

// The night, and the table in front of it.
export const air = `${head}
uniform sampler2D uTable, uLights;
uniform vec3 uSheet;
uniform vec2 uBand, uGlow;
uniform vec3 uHigh, uMiddle, uLow; // the sky from top to bottom, as in the stylesheet
uniform float uTime, uBare, uShine;
out vec4 oColour;
${chance}
void main() {
  vec2 at = gl_FragCoord.xy, p = at / uBand;
  vec3 colour = p.y > .38 ? mix(uMiddle, uHigh, (p.y - .38) / .62) : mix(uLow, uMiddle, p.y / .38);
  float far = length((at - uGlow * uBand) / uBand.y);
  colour += vec3(.030, .072, .125) * exp(-far * far * 3.2) * smoothstep(1., .80, p.y); // nothing at the top, where the header is
  colour += texture(uLights, p).rgb * (.40 + .16 * uShine) * smoothstep(1., .82, p.y) * mix(.55, 1., smoothstep(.2, .6, p.x));
  // A few stars.
  float cell = max(46., uBand.y / 13.); vec2 c = at / cell, i = floor(c), spot = .2 + .6 * vec2(hash(i), hash(i + 71.));
  float star = step(.60, hash(i + 13.)) * (.45 + .55 * sin(uTime * (.4 + hash(i + 5.)) + 40. * hash(i + 9.)));
  colour += vec3(.80, .89, 1.) * max(star, 0.) * (1. - smoothstep(.25, 1.25, length(fract(c) - spot) * cell / max(1., uBand.y / 620.))) * smoothstep(.30, .75, p.y);
  float there = 1.;
  if (uBare > .5) { colour = vec3(0); there = 0.; }
  vec2 size = vec2(textureSize(uTable, 0)), s = (at - uSheet.xy) * uSheet.z / size;
  if (all(greaterThan(s, vec2(0))) && all(lessThan(s, vec2(1)))) {
    vec4 table = texture(uTable, s);
    colour = colour * (1. - table.a) + table.rgb;
    there = max(there, table.a);
  }
  oColour = vec4(colour + (hash(at) - .5) * .010 * there, there);
}`;

export const cardShape = `${head}
layout(location = 0) in vec2 corner;
uniform mat4 uModel, uView;
uniform vec4 uFit;  // from the table's picture to this one
uniform vec3 uEye, uSize;
out vec2 vUv;
out vec3 vLook;
void main() {
  vec4 world = uModel * vec4(corner.x * uSize.x * .5, corner.y * uSize.y, uSize.z, 1.);
  vUv = vec2(.5 + .5 * corner.x, 1. - corner.y);
  vec3 look = uEye - world.xyz;
  vLook = vec3(dot(look, uModel[0].xyz), dot(look, uModel[1].xyz), dot(look, uModel[2].xyz));
  vec4 clip = uView * world;
  gl_Position = vec4(clip.xy * uFit.xy + clip.w * uFit.zw, clip.zw);
}`;

// What is on a card of ice: its picture in gold, alive or frozen, with frost over it.
export const cardFace = `${head}
in vec2 vUv;
in vec3 vLook;
${placed}
uniform sampler2D uPicture; // the card as it looks in other seasons
uniform sampler2D uFrost;   // frost, cracks and broken plates side by side, with a tooth and a spoke of a gear under them
uniform sampler2D uWarmth;  // where someone's pointer has melted it
uniform float uTime, uSince, uCold, uKind, uShine, uLit, uSeed;
out vec4 oColour;
${chance}
${living}
void main() {
  vec2 uv = vUv;
  vec2 corner = abs((uv - .5) * vec2(3.3, 4.62)) - vec2(1.65, 2.31) + .2;
  float edge = length(max(corner, 0.)) + min(max(corner.x, corner.y), 0.) - .2, soft = fwidth(edge);
  float inside = 1. - smoothstep(-.03 - soft, -.03, edge);
  if (inside <= 0. || gl_FragCoord.z > sceneAt(gl_FragCoord.xy) + .0003 + 2.5 * fwidth(gl_FragCoord.z)) discard;
  GX = dFdx(uv); GY = dFdy(uv);

  Life life = Life(gilt(picture(uv)), vec3(0), 0., 0.);
  vec2 a = (uv - ART.xy) / ART.zw;
  if (all(greaterThan(a, vec2(-.02))) && all(lessThan(a, vec2(1.02)))) live(int(uKind + .5), a, life);
  if (uKind < .5) thinIce(uv, life);

  // Frost grows in from the edges. It is thinnest in the middle, and gives way to warmth.
  float fern = textureLod(uFrost, vec2(clamp(uv.x, .002, .998) / 3., uv.y * FROST), 0.).r;
  float side = min(min(uv.x, 1. - uv.x), 1.4 * min(uv.y, 1. - uv.y));
  float order = side * 1.75 + (noise(uv * vec2(6., 8.4) + uSeed) - .5) * .36, cold = uCold * 1.22;
  float thick = smoothstep(cold, cold - .36, order), warm = clamp(texture(uWarmth, uv).r + life.melt, 0., 1.);
  float frost = thick * (1. - smoothstep(.22, .72, warm)), wet = thick * smoothstep(.08, .45, warm) * (1. - smoothstep(.45, 1., warm));
  frost = max(frost, life.snow);
  float words = max(1. - smoothstep(.115, .135, uv.y), smoothstep(.835, .85, uv.y));
  vec3 white = mix(vec3(.55, .73, .92), vec3(.985, .995, 1.), max(fern, life.snow));
  float covers = frost * mix(.20 + .78 * fern, 1., life.snow) * mix(1., .30, words * life.ink.y);
  // The name is always wiped clean, by hand, so that it can be read on a card that is still frozen.
  vec2 off = max(abs(uv - vec2(.5, .918)) - vec2(.38, .027), 0.) * vec2(1., 1.4);
  float wiped = smoothstep(.072, .012, length(off) + .030 * (noise(uv * vec2(13., 18.) + uSeed) - .5) + .012 * (noise(uv * vec2(47., 63.)) - .5));
  covers *= 1. - .97 * wiped;
  life.glow *= 1. - .85 * wiped; // and no crack runs through it

  float shade = mix(.46, 1.16, uLit);
  life.ink.x = mix(life.ink.x, max(life.ink.x, .74 + .16 * wiped), words * smoothstep(.2, .5, life.ink.x)); // names stay easy to read
  vec4 c = vec4(metal(life.ink.x) * mix(shade, max(shade, 1.12), wiped), 1.) * life.ink.y * .97;
  float behind = mix(.20, .74, thick) * wiped * (1. - c.a); // clear ice is darker than the frost
  c += vec4(vec3(.050, .135, .285) * behind, behind);
  c = vec4(white * shade * covers + c.rgb * (1. - covers), covers + c.a * (1. - covers));
  c.rgb += wet * vec3(.09, .15, .21) + life.glow;
  // Two reflections cross the ice as it turns, or as you lean.
  float strip = uv.x + .74 * uv.y - .55 + 1.5 * vLook.x / max(vLook.z, 4.), flash = 1. + 1.1 * uShine;
  float glint = .10 * (1. - smoothstep(.02, .19, abs(strip))) + .16 * (1. - smoothstep(.0, .011, abs(strip - .03))) + .07 * (1. - smoothstep(.0, .03, abs(strip + .34)));
  c.rgb += glint * flash * shade * vec3(.74, .90, 1.) * (1. - .6 * words);
  oColour = vec4(c.rgb, max(c.a, max(c.r, max(c.g, c.b)) * .6)) * inside;
}`;

// Snowflakes, given as places on the picture with a distance, so that they pass behind the cards and in front of them.
export const flakeShape = `${head}
layout(location = 0) in vec4 spot; // across, down, distance, size
layout(location = 1) in vec3 kind; // how solid, how far it has spun, which shape
uniform vec2 uBand, uLens;
out vec4 vKind;
void main() {
  float a = (uLens.y + uLens.x) / (uLens.x - uLens.y), b = 2. * uLens.x * uLens.y / (uLens.x - uLens.y);
  gl_Position = vec4((spot.x / uBand.x * 2. - 1.) * spot.z, (1. - spot.y / uBand.y * 2.) * spot.z, -a * spot.z + b, spot.z);
  gl_PointSize = spot.w;
  vKind = vec4(kind, spot.w);
}`;

export const flake = `${head}
in vec4 vKind;
${placed}
out vec4 oColour;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  float r = length(p), light = exp(-r * r * 3.4) * smoothstep(1., .55, r);
  if (vKind.z > .5) {
    // Six arms, each with two pairs of twigs.
    float c = cos(vKind.y), s = sin(vKind.y); p = mat2(c, -s, s, c) * p;
    float turn = atan(p.y, p.x), sixth = 1.0471976, fold = abs(mod(turn + sixth * .5, sixth) - sixth * .5);
    vec2 q = r * vec2(cos(fold), sin(fold)); float w = max(.055, 1.5 / vKind.w);
    float arm = (1. - smoothstep(w * .4, w, q.y)) * smoothstep(.96, .90, q.x);
    for (int i = 0; i < 2; i++) { float at = .36 + .28 * float(i); vec2 t = q - vec2(at, 0); float d = abs(t.x * .866 - t.y * .5); arm = max(arm, (1. - smoothstep(w * .35, w * .85, d)) * step(0., t.y) * smoothstep(.27 - .09 * float(i), .20 - .09 * float(i), length(t))); }
    light = max(arm, (1. - smoothstep(.10, .20, r)) * .8) + .16 * exp(-r * r * 4.);
  }
  float alpha = clamp(light, 0., 1.) * vKind.x;
  if (alpha < .004 || gl_FragCoord.z > sceneAt(gl_FragCoord.xy)) discard;
  oColour = vec4(vec3(.90, .955, 1.) * alpha, alpha);
}`;

// The glass, worked out for each point from where the reader stands: a clear egg that ends at the table.
export const glass = `${head}
${placed}
uniform vec3 uEye, uRight, uUp, uBack; // the reader and which way they face
uniform vec3 uMiddle, uHalf;           // the middle of the glass, and half its size each way
uniform vec4 uAim;                     // the front card's middle, how large one unit is one unit away, how solid
uniform vec4 uStorm;                   // how strong it is, how far it has turned, how far it has sunk, how high it reaches
uniform vec2 uLens;
uniform float uTime, uShine, uBare;
out vec4 oColour;
${chance}
float distanceAt(float d) { return 1. / (1. / uLens.x - d * (1. / uLens.x - 1. / uLens.y)); }

// A blizzard whirls round the cards on four rings, with far too many flakes to follow one by one. Every ring is cut
// into rows, and each row into cells with one flake in them. Says how much snow and how much haze there is.
vec2 blizzard(vec3 ray, float scene) {
  vec2 o = uEye.xz / uHalf.xz, d = ray.xz / uHalf.xz, found = vec2(0);
  float a = dot(d, d), b = dot(o, d), c = dot(o, o);
  for (int i = 0; i < 8; i++) {
    float ring = float(i / 2), size = .36 + .17 * ring, root = b * b - a * (c - size * size);
    if (root < 0.) continue;
    float near = float(i % 2), side = near * 2. - 1., s = (-b - side * sqrt(root)) / a;
    vec3 q = uEye + ray * s, r = (q - uMiddle) / uHalf; float out_ = dot(r, r);
    if (s > scene || q.y < 0. || out_ > .985) continue;
    // Thinner where a ring turns away from the reader and where it meets a card or the glass, or its edges would show.
    float there = smoothstep(.0, .55, root / (a * size * size)) * smoothstep(.0, .9, scene - s) * smoothstep(.985, .84, out_) * smoothstep(uStorm.w, uStorm.w - 3., q.y);
    float turned = uStorm.y * (1.15 - .2 * ring), c_ = cos(turned), s_ = sin(turned);
    vec2 p = vec2(c_ * r.x - s_ * r.z, s_ * r.x + c_ * r.z);
    float turn = atan(p.y, p.x) / 6.2831853;
    found.y += there * smoothstep(.22, .80, noise(p * 3.1 + vec2(.32, .55) * q.y + ring * 7.)) * mix(.20, .62, near);
    float tall = .50 - .05 * ring, up = (q.y + .5 * sin(turn * 18.85 + ring * 2. + uStorm.y * .7) + uStorm.z * (1. + .2 * ring)) / tall, row = floor(up);
    float often = floor(14. + 62. * size * size), along = turn * often + uStorm.y * (hash(vec2(row, ring + 3.)) - .5) * 5. + hash(vec2(ring, row)) * 9., cell = mod(floor(along), often);
    vec3 own = vec3(hash(vec2(cell, row + ring * 41.)), hash(vec2(row + 7., cell + ring * 23.)), hash(vec2(cell + 3.7, row * 1.3 + ring)));
    vec2 e = vec2((fract(along) - .5 - (own.x - .5) * .4) * 50. * size / often, (fract(up) - .5 - (own.y - .5) * .6) * tall);
    // The wind draws each flake out into a streak, some more than others.
    float wide = mix(.026, .058, own.x * own.x);
    e = vec2(e.x / (wide * (1. + 4.6 * uStorm.x * own.y)), (e.y + e.x * side * (.10 + .22 * own.z)) / wide);
    found.x += exp(-dot(e, e) * 1.2) * smoothstep(own.z - .02, own.z + .16, uStorm.x * 1.12) * there * mix(.55, 1., near);
  }
  return min(found, vec2(1., .78)) * vec2(1, uStorm.x);
}
void main() {
  vec2 at = gl_FragCoord.xy, p = (at - uAim.xy) / uAim.z;
  vec3 ray = uRight * p.x + uUp * p.y - uBack; // reaches one unit further from the reader for every unit along it
  vec3 o = (uEye - uMiddle) / uHalf, d = ray / uHalf;
  float a = dot(d, d), b = dot(o, d), c = dot(o, o) - 1., root = b * b - a * c;
  float soft = fwidth(root);
  if (root < -soft) discard;
  float reach = sqrt(max(root, 0.)), scene = distanceAt(sceneAt(at));
  vec3 colour = vec3(0); float solid = 0., silhouette = smoothstep(-soft, soft, root);
  for (int i = 0; i < 2; i++) {
    float s = (-b + (i == 0 ? reach : -reach)) / a; // the far side first, then the near one
    vec3 q = uEye + ray * s, n = normalize((q - uMiddle) / (uHalf * uHalf)), v = normalize(-ray);
    if (q.y < .04 || (i == 0 && s > scene) || (i == 1 && s > scene + 1.5)) continue;
    float facing = abs(dot(n, v)), turn = 1. - facing, near = float(i);
    vec2 m = vec2(dot(n, uRight), dot(n, uUp));
    float round_ = length(m), upper = dot(m / max(round_, 1e-4), normalize(vec2(-.74, .67))), lower = dot(m / max(round_, 1e-4), normalize(vec2(.80, -.60)));
    float edge = .34 * pow(turn, 2.6) + .75 * pow(turn, 9.);
    // A window of moonlight on the shoulder, a thinner one inside it, and warm brass on the other side.
    float window = smoothstep(.075, .035, abs(round_ - .845)) * smoothstep(.66, .86, upper) + .5 * smoothstep(.018, .004, abs(round_ - .735)) * smoothstep(.74, .92, upper);
    float brass = smoothstep(.055, .015, abs(round_ - .88)) * smoothstep(.62, .95, lower);
    float moon = pow(max(dot(reflect(-v, n), normalize(vec3(-.80, .58, .16))), 0.), 300.);
    float misted = smoothstep(2.1, .0, q.y) * (.35 + .65 * noise(q.xz * 1.9 + q.y * 2.3)) * .5;
    float drift = .5 + .5 * sin(q.x * .8 + q.y * 1.1 + uTime * .23);
    vec3 tint = mix(vec3(.62, .80, 1.), mix(vec3(.36, .95, .78), vec3(.62, .58, 1.), drift), .38);
    float boost = 1. + .35 * uShine;
    colour += (tint * edge + vec3(.86, .94, 1.) * window * .50 * near / boost + vec3(1., .80, .52) * brass * .28 * near + vec3(.8, .9, 1.) * moon * .7 * near) * boost * (near > .5 ? 1. : .45);
    solid += misted * (.35 + .65 * turn) * near * .8;
  }
  colour += vec3(.80, .89, 1.) * solid;
  if (uStorm.x > .003) {
    // The haze is darker than the ice, so that the snow stands out from both.
    vec2 snow = blizzard(ray, scene);
    colour = mix(colour, vec3(.27, .44, .72), snow.y) + vec3(.95, .98, 1.) * snow.x; solid = max(max(solid, snow.y), snow.x);
  }
  colour *= silhouette * uAim.w; solid *= silhouette * uAim.w;
  // On a picture without a sky the glass has to say how much of it is there, or its colours are lost.
  float light = max(colour.r, max(colour.g, colour.b));
  oColour = vec4(colour, clamp(max(solid + light * .35, light * uBare), 0., 1.));
}`;

export { cover, shadow, shape };
