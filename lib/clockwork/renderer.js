import { STRIDE } from "./mesh.js";
import * as shaders from "./shaders.js";

const SHADOW = 2048;

// The gold in the project cards' artwork, measured from dark to light.
const GOLD = [
  [4, 12, 2], [12, 20, 8], [23, 30, 16], [44, 41, 21], [61, 52, 27], [77, 63, 34], [92, 75, 41], [106, 86, 49], [121, 98, 56],
  [136, 110, 65], [150, 122, 74], [163, 133, 83], [177, 145, 92], [190, 157, 102], [203, 169, 111], [216, 181, 120],
  [229, 193, 131], [239, 205, 142], [248, 217, 156], [255, 230, 174], [255, 243, 192], [255, 248, 214],
];

function program(gl, vertex, fragment) {
  const made = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  return made;
}

// Looks each uniform up once and picks the right call for the value it is given.
function uniforms(gl, made) {
  const places = new Map();
  return (values) => {
    for (const [name, value] of Object.entries(values)) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(made, name));
      const place = places.get(name);
      if (!place) continue;
      if (value.length === 16) gl.uniformMatrix4fv(place, false, value);
      else if (Array.isArray(value)) gl[`uniform${value.length}fv`](place, value);
      else if (value instanceof Float32Array) gl.uniform1fv(place, value);
      else gl.uniform1f(place, value);
    }
  };
}

// Draws the table in green and gold on a solid ground, or in the colours of a `look`, which can be seen through around it.
export class Renderer {
  constructor(canvas, { look = null, ...options } = {}) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: Boolean(look), ...options });
    if (!gl) throw new Error("WebGL 2 is not available");
    this.gl = gl;
    this.canvas = canvas;
    this.look = look;

    // Start every program first and check them afterwards, so the browser can compile them side by side.
    this.programs = Object.fromEntries(Object.entries(this.sources()).map(([name, pair]) => [name, program(gl, ...pair)]));

    this.gold = this.texture({ width: GOLD.length, height: 1, data: new Uint8Array(GOLD.flatMap(([r, g, b]) => [r, g, b, 255])) });
    this.shadowMap = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.shadowMap);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
    this.sampling(gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    this.shadowFrame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFrame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowMap, 0);
    gl.drawBuffers([gl.NONE]);
    this.empty = gl.createVertexArray();
  }

  sources() {
    if (this.look) return shaders.look(this.look);
    return {
      shadow: [shaders.shape, shaders.shadow],
      engrave: [shaders.shape, shaders.engrave],
      print: [shaders.cover, shaders.print],
    };
  }

  // Throws if a shader didn't build. Asking waits for the compiler, so ask once everything else is ready.
  check() {
    const { gl } = this;
    this.set = {};
    for (const [name, made] of Object.entries(this.programs)) {
      if (!gl.getProgramParameter(made, gl.LINK_STATUS)) {
        const logs = gl.getAttachedShaders(made).map((shader) => gl.getShaderInfoLog(shader));
        throw new Error([`${name} did not build`, gl.getProgramInfoLog(made), ...logs].filter(Boolean).join("\n"));
      }
      this.set[name] = uniforms(gl, made);
    }
  }

  // Has the browser finished compiling? Browsers that can't say are asked to wait instead.
  ready() {
    const { gl } = this;
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    return !parallel || Object.values(this.programs).every((made) => gl.getProgramParameter(made, parallel.COMPLETION_STATUS_KHR));
  }

  sampling(filter, wrap = this.gl.CLAMP_TO_EDGE) {
    const { gl } = this;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? filter : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  }

  texture({ width, height, data }) {
    const { gl } = this;
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    this.sampling(gl.LINEAR);
    return made;
  }

  // A picture drawn on a canvas, sharp at any size and angle.
  picture(canvas, wrap = this.gl.CLAMP_TO_EDGE) {
    const { gl } = this;
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    this.sampling(gl.LINEAR_MIPMAP_LINEAR, wrap);
    const sharper = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(sharper.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return made;
  }

  setMesh(mesh) {
    const { gl } = this;
    this.mesh = gl.createVertexArray();
    gl.bindVertexArray(this.mesh);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.vertices), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(mesh.triangles), gl.STATIC_DRAW);
    let offset = 0;
    [3, 3, 4, 2].forEach((size, place) => {
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
      offset += size;
    });
    gl.bindVertexArray(null);
  }

  // Says whether anything changed, because the picture starts afresh then.
  resize(width, height) {
    if (this.width === width && this.height === height) return false;
    this.canvas.width = width;
    this.canvas.height = height;
    this.layers(width, height);
    return true;
  }

  // What the table is drawn on before it is shown.
  layers(width, height) {
    if (this.width === width && this.height === height) return;
    const { gl } = this;
    this.width = width;
    this.height = height;
    for (const old of [this.ink, this.form, this.depth, this.sum]) gl.deleteTexture(old);
    for (const old of [this.frame, this.sheet]) gl.deleteFramebuffer(old);
    const layer = (format) => {
      const made = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, made);
      gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
      this.sampling(gl.NEAREST);
      return made;
    };
    this.ink = layer(gl.RGBA8);
    this.form = layer(gl.RGBA8);
    this.depth = layer(gl.DEPTH_COMPONENT24);
    this.sum = layer(gl.RGBA8);
    const frame = (parts) => {
      const made = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, made);
      for (const [place, texture] of parts) gl.framebufferTexture2D(gl.FRAMEBUFFER, place, gl.TEXTURE_2D, texture, 0);
      return made;
    };
    this.frame = frame([[gl.COLOR_ATTACHMENT0, this.ink], [gl.COLOR_ATTACHMENT1, this.form], [gl.DEPTH_ATTACHMENT, this.depth]]);
    this.sheet = frame([[gl.COLOR_ATTACHMENT0, this.sum]]);
  }

  use(name, textures) {
    const { gl } = this;
    gl.useProgram(this.programs[name]);
    Object.entries(textures).forEach(([place, texture], slot) => {
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(gl.getUniformLocation(this.programs[name], place), slot);
    });
  }

  draw(name, parts, values) {
    const { gl } = this;
    this.set[name](values);
    for (const { start, count, model, picture, cardSide, season, who = 13 } of parts) {
      this.set[name]({ uModel: model });
      if (season) this.set[name]({ uSeason: season });
      if (name === "engrave" && this.ruby) this.set[name]({ uRubySide: cardSide ?? 0 });
      if (name === "engrave" && this.look) this.set[name]({ uWho: who, uFront: cardSide === 1 ? 1 : 0 });
      if (picture) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, picture);
      }
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, start * 4);
    }
  }

  // The second picture in a row counts for a half, the third for a third and so on, which leaves their average.
  render(scene, inARow = 1) {
    this.paint(scene, { share: 1 / inARow, seed: inARow });
    const { gl, width, height } = this;
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  }

  // Draws the table without showing it. `share` is how much this picture counts against the ones before it, and
  // `shadows` can be left as they were if nothing has moved.
  paint({ solid, lamp, view, eye, key, fill, spacing, lens, glow, ground, fade, ...more }, { share = 1, seed = 1, shadows = true } = {}) {
    const { gl, width, height } = this;
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.mesh);

    if (shadows) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFrame);
      gl.viewport(0, 0, SHADOW, SHADOW);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      this.use("shadow", {});
      this.draw("shadow", solid.filter(({ casts }) => casts !== false), { uView: lamp, uLamp: lamp });
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.viewport(0, 0, width, height);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.use("engrave", { uShadow: this.shadowMap, uPicture: this.gold, uCrystal: this.crystal || this.gold });
    this.draw("engrave", solid, {
      uView: view, uLamp: lamp, uEye: eye, uKey: key, uFill: fill, uSpacing: spacing,
      uRubySide: 0, uIce: this.crystal ? 1 : 0, ...more,
    });

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sheet);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendColor(0, 0, 0, share);
    gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    gl.bindVertexArray(this.empty);
    this.use("print", { uInk: this.ink, uForm: this.form, uDepth: this.depth, uGold: this.gold });
    this.set.print({ uSize: [width, height], uLens: lens, uGlow: glow, uGround: ground, uFade: fade, uSeed: seed, ...more });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND);
  }

  // Is there no graphics chip, so that the processor would have to draw everything? Browsers don't always notice.
  software() {
    const { gl } = this;
    const known = gl.getExtension("WEBGL_debug_renderer_info");
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(known ? known.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  }

  dispose() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
