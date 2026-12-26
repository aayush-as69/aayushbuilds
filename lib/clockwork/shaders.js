// Three steps make each picture. `shape` and `engrave` draw every surface as a tone broken up by engraved
// lines, `shape` and `shadow` work out what the lamp can't reach, and `cover` and `print` turn it all into gold on green.

export const head = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
`;

export const shape = `${head}
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec4 lines;
layout(location = 3) in vec2 finish;

uniform mat4 uModel, uView, uLamp;

out vec3 vPlace, vNormal, vLocal, vLamp;
out vec4 vLines;
flat out float vMaterial, vPart;

void main() {
  vec4 world = uModel * vec4(position, 1.);
  vPlace = world.xyz;
  vNormal = mat3(uModel) * normal;
  vLocal = position;
  vLines = lines;
  vMaterial = finish.x;
  vPart = finish.y;
  vLamp = (uLamp * vec4(world.xyz + normalize(vNormal) * .06, 1.)).xyz * .5 + .5;
  gl_Position = uView * world;
}`;

export const shadow = `${head}
void main() {}`;

// Chance and soft noise.
const softly = `
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`;
export const chance = `
float hash(vec2 p) {
  uvec2 q = uvec2(ivec2(floor(p))) * uvec2(1597334673u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334673u;
  return float(n >> 8) / 16777215.;
}
${softly}`;

// What every engraved surface needs to know and to draw with.
export const tools = `
in vec3 vPlace, vNormal, vLocal, vLamp;
in vec4 vLines;
flat in float vMaterial, vPart;

uniform sampler2DShadow uShadow;
uniform sampler2D uPicture;
uniform vec3 uEye, uKey, uFill;
uniform float uSpacing; // pixels between engraved lines

layout(location = 0) out vec4 oInk;  // tone, warmth and green, or a plain colour when the last value is 0
layout(location = 1) out vec4 oForm; // normal, part, whether anything is here

const float PI = 3.14159265;

// How bright, how shiny, how deeply cut, and how close together the lines are, for each material in mesh.js.
const vec4 FINISH[6] = vec4[6](
  vec4(.84, .96, .50, 1.),   // brass
  vec4(.40, 1.05, .40, .9),  // steel
  vec4(1.10, .45, .10, 1.),  // picture
  vec4(.42, .50, .22, 1.3),  // enamel
  vec4(.46, .34, .16, 1.6),  // dial
  vec4(0)                    // screen
);

${chance}

// Lines across a surface at a steady distance on screen, whatever its size or angle. As it comes closer,
// new lines grow in between the old ones instead of the old ones drifting apart.
float lines(float at, float ink, float spacing) {
  float wanted = fwidth(at) * spacing;
  if (wanted < 1e-5 || ink <= 0.) return 0.;
  float level = log2(wanted), fine = floor(level), between = level - fine;
  float p = at / exp2(fine);
  float index = floor(p + .5);
  float odd = mod(index, 2.);
  float width = .5 * ink * mix(1. + between, 1. - between, odd);
  float soft = fwidth(p) * .75;
  return (1. - smoothstep(width - soft, width + soft, abs(p - index))) * clamp(width / max(soft, 1e-4) * 2., 0., 1.);
}

float lit() {
  if (vLamp.z > 1. || any(lessThan(vLamp.xy, vec2(0))) || any(greaterThan(vLamp.xy, vec2(1)))) return 1.;
  float sum = 0.;
  const float R = 1.35 / 2048.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) sum += texture(uShadow, vec3(vLamp.xy + vec2(x, y) * R, vLamp.z - .0012));
  return sum / 9.;
}

// 1 where the distance is within the width, with a soft edge one pixel wide.
float within(float distance, float width) {
  return 1. - smoothstep(width, width + fwidth(distance), distance);
}
float ringAt(float r, float at, float width) {
  return within(abs(r - at), width);
}

// The slots in the top of the table that the cards slide in: x is their brass border, y the shade inside them.
vec2 slots(vec2 p) {
  float r = length(p), turn = atan(p.x, p.y) / (2. * PI);
  float place = (fract(turn * 12. + .5) - .5) / 12. * 2. * PI;
  float off = abs(sin(place) * r), reach = cos(place) * r;
  float slot = within(off, .085) * step(6.1, reach) * step(reach, 8.5);
  return vec2((1. - slot) * within(off, .125) * step(6.06, reach) * step(reach, 8.54), slot);
}

vec2 fold(vec3 n) {
  n /= abs(n.x) + abs(n.y) + abs(n.z);
  vec2 e = n.z >= 0. ? n.xy : (1. - abs(n.yx)) * vec2(n.x >= 0. ? 1. : -1., n.y >= 0. ? 1. : -1.);
  return e * .5 + .5;
}`;

// Brass laid into the green top of the table: x is the brass, y the shade of the slots.
export const top = `
vec2 inlay(vec2 p) {
  float r = length(p), a = atan(p.x, p.y), turn = a / (2. * PI);
  float gold = max(ringAt(r, 9.10, .03), ringAt(r, 8.86, .014));
  gold = max(gold, max(ringAt(r, 5.55, .035), ringAt(r, 5.35, .014)));

  // 72 ticks, one for each tooth of the gear.
  float t = turn * 72.;
  gold = max(gold, (1. - smoothstep(.07, .07 + fwidth(t), .5 - abs(fract(t) - .5))) * step(5.35, r) * step(r, 5.55) * step(fwidth(t), .5));

  vec2 slot = slots(p);
  gold = max(gold, slot.x);

  // A star in the middle.
  float half_ = PI / 12.;
  float side = mod(a + half_, 2. * half_) - half_;
  bool long_ = mod(floor((a + half_) / (2. * half_)), 3.) < .5;
  float edge = mix(long_ ? 5.1 : 3.4, 1.35, abs(side) / half_);
  if (r < edge) gold = max(gold, side > 0. ? .95 : .30);
  gold = max(gold, ringAt(r, edge, .022) * step(r, 5.2));
  return vec2(gold, slot.y);
}`;

// The engraving, with what each look adds to it: what it `declare`s, a word about each `face`, how its top is `laid`, and
// what it passes on at the `end`.
const engraver = ({ declare, face = "", laid, end }) => `${head}
${tools}
${declare}

void main() {
  int material = int(vMaterial + .5);
  vec4 finish = FINISH[material];
  vec3 view = normalize(uEye - vPlace);
  vec3 n = normalize(vNormal);
  if (material == 5) {
    // A lit screen keeps its own colours.
    oInk = vec4(texture(uPicture, vLines.zw).rgb, 0.);
    oForm = vec4(fold(n), (vPart + 1.) / 255., 1.);
    return;
  }

  float grain = noise(vLocal.xy * 9. + vLocal.zy * 7.) - .5;
  float drift = noise(vLocal.xz * .9 + vLocal.y) - .5;
  // Flat metal is never quite flat, and the light shows it.
  vec3 bumped = normalize(n + vec3(drift, noise(vLocal.yx * 1.1 + 4.) - .5, grain * .4) * .10);

  float gilt = 1., green = 0., light = 1.;
  if (material == 2) {
    vec3 picture = texture(uPicture, vLines.zw).rgb;
    light = dot(picture, vec3(.2126, .7152, .0722));
    green = smoothstep(.0, .07, picture.g - picture.r) * (1. - smoothstep(.35, .75, light));
    gilt = 1. - green;
    // The gold on a card stands a hair above the green, so it catches the light as the card turns.
    vec3 right = dFdx(vPlace), up = dFdy(vPlace);
    float slope = 26. * gilt;
    bumped = normalize(bumped - (normalize(right) * dFdx(light) + normalize(up) * dFdy(light)) * slope * .06);
  }

  float sun = lit();
  float key = max(dot(bumped, uKey), 0.), fill = max(dot(bumped, uFill), 0.);
  vec3 bounce = reflect(-view, bumped);
  float towards = dot(bounce, uKey);
  float side = smoothstep(.45, .95, dot(bounce, normalize(vec3(.8, -.25, .35))));
  float shine = .62 * smoothstep(.66, .97, towards) + .85 * smoothstep(.90, .995, towards) + .20 * smoothstep(-.1, .8, towards) + .34 * side;

  float tone = finish.x * (.13 + .16 * fill + .74 * key * (.12 + .88 * sun));
  tone += finish.y * shine * .56 * (.35 + .65 * sun) * gilt;
  tone *= 1. + grain * .14 + drift * .08;
  tone = 1. - exp(-1.7 * tone);
  float warm = .5 + .45 * side + .35 * drift;
  float cut = finish.z;

  if (material == 2) {
    tone = mix(light * (.75 + 1.25 * tone), light * (.35 + 1.05 * tone), gilt);
    ${face}
  }
  if (material == 3 || material == 4) {
    green = 1.;
    if (material == 4) {
      ${laid}
      green = 1. - laid.x;
      tone = mix(tone * .62, tone * 1.25 + .05, laid.x) * (1. - .75 * laid.y);
      cut *= 1. - laid.x * .5;
    }
  }

  // Thin lines in the light, thick ones in the shade, and a second set across them where it is darkest.
  float spacing = uSpacing * finish.w;
  // Polished parts are given no direction for their lines, so they get none.
  float polished = step(fwidth(vLines.x) + fwidth(vLines.y), 1e-6);
  float wobble = (noise(vLocal.xy * 1.7 + vLocal.z) - .5) * .05;
  float ink = clamp((.90 - tone) / .80, 0., 1.) * .60;
  float drawn = lines(vLines.x + wobble, ink, spacing);
  float dark = clamp((.40 - tone) / .40, 0., 1.) * .62;
  if (material < 2) drawn = max(drawn, .8 * lines(vLines.y + vLines.x * .55 + wobble, dark, spacing * 1.15));
  if (material < 2) cut = mix(max(cut, .74), cut, smoothstep(.12, .50, tone));
  tone *= 1. - drawn * cut * (1. - polished);
  ${end}
}`;

export const engrave = engraver({
  declare: `${top}
uniform sampler2D uCrystal;
uniform float uIce;
uniform float uRubySide; // Christmas card front (1), patterned back (-1), or any other surface (0)`,
  laid: "vec2 laid = inlay(vLocal.xz);",
  end: `
  // Mark the two sides of the card in the ink, leaving the table and its signature green.
  bool ruby = uRubySide != 0.;
  if (ruby) {
    vec2 centre = vLines.zw - .5;
    tone *= 1. + green * (.075 - .55 * dot(centre, centre));
  }
  oInk = vec4(clamp(tone, 0., 1.), warm, green, ruby ? .75 : 1.);
  oForm = vec4(fold(n), (vPart + 1.) / 255., 1.);
  if (uRubySide > 0. && uIce > .5) {
    // Keep the original engraving under the glass. The reflection moves in the
    // card's own coordinates as either the card or the viewer turns.
    vec2 uv = vLines.zw;
    vec4 ice = texture(uCrystal, uv);
    float angle = dot(view, cross(vec3(0, 1, 0), n));
    float strip = abs(uv.x + .74 * uv.y - .55 + 2.5 * angle);
    float glint = .19 * (1. - smoothstep(.02, .18, strip)) + .15 * (1. - smoothstep(.0, .012, strip));
    glint *= 1. - smoothstep(.75, .86, uv.y);
    float opacity = ice.a + (1. - ice.a) * glint;
    vec3 glass = mix(ice.rgb, vec3(.87, .98, 1.), glint / max(opacity, .001));
    float facing = max(0., dot(n, view));
    opacity *= .50 + .50 * facing * facing;
    // This pass only needs the presence bit for the print. Reserve the upper
    // half of alpha for surfaces, with room there for the coating's opacity.
    oForm = vec4(glass, 1. - .5 * opacity);
  }`,
});

export const cover = `${head}
void main() {
  gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0., 1.);
}`;

// The last step, with the colours, and what to do with them on and around the table, left open for each look.
export const printer = ({ colours, paint, empty, finish }) => `${head}
uniform sampler2D uInk, uForm;
uniform highp sampler2D uDepth;
uniform sampler2D uGold;
uniform vec2 uSize;
uniform vec4 uLens;   // near, far, size of a pixel one unit away, scale of the drawn lines
uniform vec2 uGlow;   // where the light behind the cards is brightest
uniform vec3 uGround; // the colour of the page around the picture
uniform vec4 uFade;   // how much of the picture fades out at its left, right, top and bottom
uniform float uSeed;  // changes the grain of the soft shade, so that averaging pictures smooths it out
out vec4 oColour;

const float PI = 3.14159265;
const vec2 WAYS[4] = vec2[4](vec2(1, 0), vec2(0, 1), vec2(.7071, .7071), vec2(.7071, -.7071));

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float depthAt(vec2 at) { return texelFetch(uDepth, clamp(ivec2(at), ivec2(0), ivec2(uSize) - 1), 0).r; }

${colours}

void main() {
  vec2 at = gl_FragCoord.xy;
  vec4 ink = texelFetch(uInk, ivec2(at), 0);
  vec4 form = texelFetch(uForm, ivec2(at), 0);
  bool here = form.a >= .5;
  float d = depthAt(at);
  float k = uLens.w;

  // Depth values lie on a straight line across anything flat, so a bend in that line is an edge.
  float z = 1. / (1. / uLens.x - d * (1. / uLens.x - 1. / uLens.y));
  float grow = z * z * (1. / uLens.x - 1. / uLens.y);
  float pixel = z * uLens.z;
  float near = 0., gap = 0., close = 0.;
  vec2 away = vec2(0);
  for (int i = 0; i < 4; i++) {
    // Whole pixels, or the two sides would be different distances away.
    vec2 way = round(WAYS[i] * 1.25 * k);
    float a = depthAt(at + way), b = depthAt(at - way);
    float bend = (a + b - 2. * d) * grow / (pixel * length(way));
    near = max(near, bend);
    gap = max(gap, -bend);
    away += WAYS[i] * (a - b) * grow;
    vec2 further = round(WAYS[i] * 3.4 * k);
    close = max(close, (d - min(depthAt(at + further), depthAt(at - further))) * grow - pixel * length(further) * 2.5);
  }

  vec3 colour;
  float solid = 1.; // less for what the page behind can be seen through
  if (here && ink.a < .5) {
    colour = ink.rgb;
  } else if (here) {
    float tone = ink.r;
    // Soft shade in the corners.
    float spin = hash(floor(at / 2.) + uSeed) * PI;
    float hollow = 0.;
    for (int i = 0; i < 3; i++) {
      float reach = (7. + 11. * float(i)) * k;
      for (int j = 0; j < 2; j++) {
        float angle = spin + float(j) * 1.5708 + float(i) * .7;
        vec2 way = round(vec2(cos(angle), sin(angle)) * reach);
        float bend = (2. * d - depthAt(at + way) - depthAt(at - way)) * grow / (pixel * reach);
        hollow += clamp(bend, 0., 1.4) * step(bend, 14.);
      }
    }
    tone *= 1. - .40 * clamp(hollow / 4.2, 0., 1.);

    // A lit line along every near edge, and a dark one behind it on whatever it overlaps.
    float lamp = .5 + .62 * dot(length(away) > 1e-6 ? normalize(away) : vec2(0), normalize(vec2(-.62, .78)));
    float rim = smoothstep(.42, 1.1, near) * (1. - .55 * ink.b);
    tone = mix(tone, max(tone, mix(.50, .93, clamp(lamp, 0., 1.))), rim * .82);
    tone *= 1. - .62 * smoothstep(.45, 1.6, gap);
    tone *= 1. - .58 * smoothstep(0., .16, close);
    ${paint}
  } else {
    ${empty}
  }

  // Fade into the page at the edges.
  vec2 low = at / uSize, high = 1. - low;
  vec4 shown = smoothstep(vec4(0), max(uFade, vec4(1e-4)), vec4(low.x, high.x, high.y, low.y));
  float there = shown.x * shown.y * shown.z * shown.w, grain = (hash(at) - .5) * .012;
  ${finish}
}`;

const gold = `vec3 gold(float tone, float warm) {
  vec3 c = texture(uGold, vec2(clamp(tone, 0., 1.) * .98 + .01, .5)).rgb;
  float k = (warm - .5) * 1.6 * smoothstep(.08, .3, tone) * (1. - smoothstep(.68, 1.02, tone));
  return c + vec3(.051, -.012, -.075) * k;
}`;

export const print = printer({
  colours: `${gold}
vec3 enamel(float tone) {
  vec3 low = mix(vec3(.012, .045, .036), vec3(.052, .180, .145), smoothstep(0., .28, tone));
  return mix(low, vec3(.40, .62, .52), smoothstep(.26, 1., tone));
}
vec3 ruby(float tone) {
  vec3 low = mix(vec3(.15, .008, .028), vec3(.61, .036, .115), smoothstep(0., .29, tone));
  return mix(low, vec3(.97, .39, .41), smoothstep(.27, .85, tone));
}

// Plain green, a little lighter behind the cards.
vec3 background(vec2 at) {
  float glow = 1. - smoothstep(0., .95, length(at - uGlow * uSize) / uSize.y);
  return uGround + vec3(.020, .062, .050) * glow * glow;
}`,
  paint: `vec3 lacquer = ink.a < .9 ? ruby(tone) : enamel(tone);
    colour = mix(gold(tone, ink.g), lacquer, ink.b * (1. - rim));
    if (form.a < 1.) colour = mix(colour, form.rgb, 2. * (1. - form.a));`,
  empty: "colour = background(at) * (1. - .35 * smoothstep(0., .3, close));",
  finish: "oColour = vec4(mix(uGround, colour, there) + grain, 1.);",
});

// The same steps for a look in lib/clockwork/looks, which brings its own colours, its own pattern for the top of the table
// and its own light. What isn't the table is left out, so that the page behind it can be seen.
export const look = ({ uniforms = "", inlay, glow, face, enamel, gold: metal = gold, light, rim = ".34" }) => ({
  shadow: [shape, shadow],
  engrave: [shape, engraver({
    declare: `
uniform float uWho;   // which card this belongs to, 13 for the table, or 14 and up for the look's own pieces
uniform float uFront; // 1 on the front of a card
float other = 0.;     // what \`inlay\` says besides brass and shade
${uniforms}
${inlay ?? `${top.replace("vec2 inlay", "vec2 classic")}
vec3 inlay(vec2 p) { return vec3(classic(p), 0.); }`}
${glow ?? "float glow(vec3 place, vec3 normal, int who) { return 0.; }"}
${face ?? ""}`,
    face: face ? "if (uFront > .5) face(vLines.zw, int(uWho + .5), tone, green);" : "",
    laid: "vec3 laid = inlay(vLocal.xz); other = laid.z;",
    end: `int who = material == 4 ? 12 : int(uWho + .5);
  oInk = vec4(clamp(tone, 0., 1.), warm, green, 1.);
  oForm = vec4(clamp(glow(vPlace, bumped, who), 0., 1.), float(who) / 255., other, 1.);`,
  })],
  print: [cover, printer({
    colours: `${softly}
${uniforms}
${metal}
${enamel}
${light ?? "vec3 light(vec3 colour, float glow, float tone) { return colour * (1. + 1.5 * glow) + vec3(1., .62, .26) * glow * (.05 + .16 * tone); }"}`,
    paint: `colour = mix(gold(tone, ink.g), enamel(tone, int(form.g * 255. + .5), form.b), ink.b * (1. - rim));
    if (form.r > 0.) colour = light(colour, form.r, tone);`,
    empty: `colour = vec3(0); solid = ${rim} * smoothstep(0., .3, close);`,
    finish: "there *= solid; oColour = vec4(clamp(colour + grain, 0., 1.) * there, there);",
  })],
});
