import { STRIDE } from "./mesh.js";
import { Renderer } from "./renderer.js";
import { cover, head } from "./shaders.js";

const vertex = `${head}
layout(location = 0) in vec3 position;
uniform mat4 uModel, uView;
uniform vec2 uShift;
out float vFar;
void main() {
  gl_Position = uView * (uModel * vec4(position, 1.));
  vFar = gl_Position.w;
  gl_Position.xy += uShift * gl_Position.w;
}`;
const thread = `${head}
uniform float uShow;
uniform vec2 uReach; // how far away the nearest and the furthest wires are
in float vFar;
out vec4 oColour;
void main() {
  float near = 1. - clamp((vFar - uReach.x) / (uReach.y - uReach.x), 0., 1.);
  oColour = vec4(.93, .80, .52, 1.) * uShow * mix(.10, .62, near * near);
}`;
const curtain = `${head}
uniform vec3 uGround;
uniform float uShow;
out vec4 oColour;
void main() { oColour = vec4(uGround, 1.) * uShow; }`;

// Also draws the table as the bare triangles it is made of.
export class WireRenderer extends Renderer {
  sources() {
    return { ...super.sources(), wire: [vertex, thread], veil: [cover, curtain] };
  }

  setMesh(mesh) {
    super.setMesh(mesh);
    const { gl } = this, edges = new Uint32Array(mesh.triangles.length * 2);
    for (let i = 0; i < mesh.triangles.length; i += 3) {
      const [a, b, c] = mesh.triangles.slice(i, i + 3);
      edges.set([a, b, b, c, c, a], i * 2);
    }
    this.wires = gl.createVertexArray();
    gl.bindVertexArray(this.wires);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.vertices), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE * 4, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, edges, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }

  // `show` goes from 0, the finished table, to 1, nothing but its wires. `shifts` moves them by parts of a pixel, and the
  // average of the lot has smooth lines.
  render(scene, inARow = 1, show = 0, shifts = [[0, 0]]) {
    super.render(scene, inARow);
    if (!show) return;
    const { gl, width, height } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(this.empty);
    this.use("veil", {});
    this.set.veil({ uGround: scene.ground, uShow: show * 0.94 });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(this.wires);
    this.use("wire", {});
    this.set.wire({ uView: scene.view, uShow: show / shifts.length, uReach: scene.reach });
    for (const [right, down] of shifts) {
      this.set.wire({ uShift: [(right * 2) / width, (down * 2) / height] });
      for (const { start, count, model } of scene.solid) {
        this.set.wire({ uModel: model });
        gl.drawElements(gl.LINES, count * 2, gl.UNSIGNED_INT, start * 8);
      }
    }
    gl.disable(gl.BLEND);
  }
}
