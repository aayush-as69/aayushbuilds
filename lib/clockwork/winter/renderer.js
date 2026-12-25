import { Renderer } from "../renderer.js";
import { FAR, NEAR } from "../scene.js";
import { TALL, WIDE } from "../objects/cards.js";
import { FACE } from "./scene.js";
import * as shaders from "./shaders.js";
import { FIELDS } from "./weather.js";

const LIGHTS = [256, 96];
// The night from top to bottom. The stylesheet has the same three colours, and the header the first of them.
const SKY = [[0x07, 0x12, 0x25], [0x0e, 0x25, 0x46], [0x0a, 0x1a, 0x34]].map((colour) => colour.map((part) => part / 255));

// The brass table under snow and glass. `paint` draws the table, as in other seasons, and `show` puts the sky, the
// cards' own pictures, the falling snow and the glass on it.
export class WinterRenderer extends Renderer {
  constructor(canvas, options) {
    super(canvas, options);
    const { gl } = this;
    this.lights = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.lights);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, ...LIGHTS);
    this.sampling(gl.LINEAR);
    this.lightsFrame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.lightsFrame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.lights, 0);

    this.corners = gl.createVertexArray();
    gl.bindVertexArray(this.corners);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.air = gl.createVertexArray();
    this.airBuffer = gl.createBuffer();
    gl.bindVertexArray(this.air);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.airBuffer);
    for (const [place, size, from] of [[0, 4, 0], [1, 3, 4]]) {
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place, size, gl.FLOAT, false, FIELDS * 4, from * 4);
    }
    gl.bindVertexArray(null);
    this.cold = this.warmth(new Uint8Array(1), 1, 1);
  }

  sources() {
    const { air, cardFace, cardShape, cover, engrave, flake, flakeShape, glass, lights, print, shadow, shape } = shaders;
    return {
      shadow: [shape, shadow], engrave: [shape, engrave], print: [cover, print], lights: [cover, lights], air: [cover, air],
      face: [cardShape, cardFace], flake: [flakeShape, flake], glass: [cover, glass],
    };
  }

  layers(width, height) {
    if (this.width === width && this.height === height) return;
    super.layers(width, height);
    // The table is shown at another size than it is drawn at.
    this.gl.bindTexture(this.gl.TEXTURE_2D, this.sum);
    this.sampling(this.gl.LINEAR);
  }

  // A small map of how much each part of a card has been warmed.
  warmth(data, width, height, made = this.gl.createTexture()) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, width, height, 0, gl.RED, gl.UNSIGNED_BYTE, data);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    this.sampling(gl.LINEAR);
    return made;
  }

  // A picture in shades of grey, used as it is.
  plain(image) {
    const { gl } = this, made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
    this.sampling(gl.LINEAR);
    return made;
  }

  fill(name, textures, values) {
    const { gl } = this;
    this.use(name, textures);
    this.set[name](values);
    gl.bindVertexArray(this.empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // `band` is the size of the whole picture, and `sheet` where the table's own one is on it, both from the top left and
  // in the picture's pixels, with how much finer the table is drawn. `bare` leaves out the sky.
  show({ band, sheet, time, shine, gale, fresh, faces, look, glass, card, weather, flakes, solid = 1, bare = false }) {
    const { gl } = this, [wide, high] = band;
    const low = high - sheet.y - sheet.height, place = [sheet.x, low, sheet.finer], aim = [card.x, high - card.y];
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    if (fresh) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.lightsFrame);
      gl.viewport(0, 0, ...LIGHTS);
      this.fill("lights", {}, { uTime: time, uShape: wide / high });
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, wide, high);
    const [uHigh, uMiddle, uLow] = SKY;
    this.fill("air", { uTable: this.sum, uLights: this.lights }, {
      uSheet: place, uBand: band, uGlow: [card.x / wide, 1 - card.y / high], uHigh, uMiddle, uLow, uTime: time, uShine: shine, uBare: bare ? 1 : 0,
    });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (faces.length) {
      this.use("face", { uDepth: this.depth, uPicture: this.cold, uFrost: this.frost, uWarmth: this.cold });
      this.set.face({
        uSheet: place, uView: look.view, uEye: look.eye, uSize: [WIDE, TALL, FACE], uShine: shine,
        uFit: [sheet.width / wide, sheet.height / high, (2 * sheet.x + sheet.width) / wide - 1, (2 * low + sheet.height) / high - 1],
      });
      gl.bindVertexArray(this.corners);
      for (const { index, model, lit, picture, warmth, since, clock, cold, kind } of faces) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, picture);
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, warmth ?? this.cold);
        this.set.face({ uModel: model, uLit: lit, uSince: since, uTime: clock, uCold: cold, uKind: kind, uSeed: index * 3.7 });
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }

    const { behind = 0, front = 0 } = flakes ?? {}, lens = [NEAR, FAR];
    const snow = (from, count) => {
      if (!count) return;
      this.use("flake", { uDepth: this.depth });
      this.set.flake({ uSheet: place, uBand: band, uLens: lens });
      gl.bindVertexArray(this.air);
      gl.drawArrays(gl.POINTS, from, count);
    };
    if (behind + front) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.airBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, weather, gl.DYNAMIC_DRAW, 0, (behind + front) * FIELDS);
    }
    snow(0, behind);

    // Only where the table is, since the glass goes no further.
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(sheet.x, low, sheet.width, sheet.height);
    this.fill("glass", { uDepth: this.depth }, {
      uSheet: place, uEye: look.eye, uRight: look.right, uUp: look.up, uBack: look.back, uMiddle: glass.middle, uHalf: glass.half,
      uAim: [...aim, look.zoom, solid], uLens: lens, uTime: time, uShine: shine, uStorm: gale, uBare: bare ? 1 : 0,
    });
    gl.disable(gl.SCISSOR_TEST);
    snow(behind, front);
    gl.disable(gl.BLEND);
  }
}
