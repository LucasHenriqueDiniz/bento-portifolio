import { STRIDE } from "./mesh";
import { box, clamp, mmul, perspective, place, seenFrom, STILL, turn, type Mat4, type Quat, type Vec3 } from "./math";

/** The light of a scene. Colors are light, not paint: they go over 1. */
export interface Light {
  /** The main one, with shadows: from far away, like the sun, or from a point, like a flashlight. */
  key: { from: Vec3; rgb: Vec3; isLamp?: boolean };
  /** From behind, on the edges. */
  rim: { from: Vec3; rgb: Vec3 };
  sky: Vec3;
  ground: Vec3;
  fog: { rgb: Vec3; from: number; to: number };
  /** How dark the shadows on the ground are. */
  shade: number;
}
export interface Shot {
  /** The part of the picture that fits in the card: left, top, width and height, from 0 to 1. */
  crop: [number, number, number, number];
  /** Half of what the camera sees, as a slope, over the whole picture. */
  tan: [number, number];
  at: Vec3;
  turn: Quat;
  /** How much of that turn is from a blow, around x, y and z: the picture of the street moves with it. */
  shake: Vec3;
  light: Light;
  /** Where the flashlight points on the card, and how wide: 0 leaves it out. */
  torch: [number, number, number];
  rain: number;
  /** Where the steam of the street is in the picture: x, y and size. */
  steam: [number, number, number];
  /** Out of focus, from 0 to 1. */
  blur: number;
  flash: number;
  time: number;
  /** Where the middle of the shadows is. */
  middle: Vec3;
}
export interface Thing {
  mesh: Mesh;
  model: Mat4;
  /** On the hand of who plays: always lit, and casts no shadow. */
  isHeld?: boolean;
}
export interface Mesh {
  array: WebGLVertexArrayObject;
  buffer: WebGLBuffer;
  count: number;
}

const LIT = `
uniform vec3 uKeyFrom, uKeyRgb, uRimFrom, uRimRgb, uSky, uGround, uFogRgb, uEye;
uniform vec4 uFog; uniform vec4 uTorch; uniform float uIsLamp; uniform mat4 uShadowView;
uniform highp sampler2DShadow uShadow;
float shadowAt(vec3 p, vec3 n) {
  vec4 q = uShadowView * vec4(p + n * 0.018, 1.0);
  vec3 s = q.xyz / q.w * 0.5 + 0.5;
  if (q.w < 0.0 || s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0 || s.z > 1.0) return 1.0;
  float sum = 0.0;
  for (int i = 0; i < 4; i++) sum += texture(uShadow, vec3(s.xy + (vec2(i & 1, i >> 1) - 0.5) * 0.0013, s.z - 0.0012));
  return sum * 0.25;
}
float torchAt(vec2 screen) {
  if (uTorch.z <= 0.0) return 1.0;
  float far = length((screen - uTorch.xy) * vec2(uTorch.w, 1.0)) / uTorch.z;
  return mix(0.05, 1.0, smoothstep(1.0, 0.25, far)) + 0.35 * smoothstep(0.45, 0.0, far);
}
vec3 tone(vec3 c) {
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}
vec3 lit(vec3 paint, vec3 p, vec3 n, float corner, float wet, float held, vec2 screen) {
  vec3 toKey = uIsLamp > 0.5 ? uKeyFrom - p : uKeyFrom;
  float far = length(toKey); toKey /= far;
  float shade = held > 0.5 ? 1.0 : shadowAt(p, n);
  float key = max(dot(n, toKey), 0.0) * shade * torchAt(screen) * (uIsLamp > 0.5 ? 1.0 / (0.35 + 0.22 * far * far) : 1.0) * (held > 0.5 ? (uIsLamp > 0.5 ? 0.2 : 0.5) : 1.0);
  vec3 eye = normalize(uEye - p);
  float edge = pow(1.0 - max(dot(n, eye), 0.0), 2.0);
  float back = max(dot(n, normalize(uRimFrom)), 0.0);
  vec3 light = mix(uGround, uSky, n.y * 0.5 + 0.5) * corner + uKeyRgb * key * mix(0.55, 1.0, corner) + uRimRgb * back * (0.35 + edge);
  vec3 color = paint * light;
  float shine = pow(max(dot(n, normalize(toKey + eye)), 0.0), 28.0);
  color += (uKeyRgb * key * 0.5 + uRimRgb * back * 0.12) * shine * wet;
  if (held < 0.5) color = mix(color, uFogRgb, smoothstep(uFog.x, uFog.y, distance(uEye, p)) * uFog.z);
  return color;
}`;

const PART_VERTEX = `#version 300 es
layout(location=0) in vec4 aAt; layout(location=1) in vec4 aRgb;
uniform mat4 uModel, uView;
out vec3 vAt; out vec3 vRgb; out float vCorner; flat out vec3 vN; flat out float vWet;
const vec3 N[6] = vec3[6](vec3(1,0,0), vec3(-1,0,0), vec3(0,1,0), vec3(0,-1,0), vec3(0,0,1), vec3(0,0,-1));
void main() {
  vec4 p = uModel * vec4(aAt.xyz, 1.0);
  vAt = p.xyz; vN = normalize(mat3(uModel) * N[int(aAt.w)]);
  vRgb = pow(aRgb.rgb, vec3(2.2)); float a = floor(aRgb.a * 255.0 + 0.5);
  vWet = mod(a, 80.0) > 0.5 ? 1.0 : 0.0; vCorner = 0.34 + 0.66 * floor(a / 80.0) / 3.0;
  gl_Position = uView * p;
}`;
const PART_FRAGMENT = `#version 300 es
precision highp float; precision highp int;
in vec3 vAt; in vec3 vRgb; in float vCorner; flat in vec3 vN; flat in float vWet;
uniform vec2 uScreen; uniform float uHeld; out vec4 color;
${LIT}
void main() { color = vec4(tone(lit(vRgb, vAt, vN, vCorner, vWet, uHeld, gl_FragCoord.xy / uScreen)), 1.0); }`;

const BIT_VERTEX = `#version 300 es
layout(location=0) in vec3 aAt; layout(location=1) in vec3 aN;
layout(location=2) in vec4 iAt; layout(location=3) in vec4 iTurn; layout(location=4) in vec4 iRgb;
uniform mat4 uView; out vec3 vAt; out vec3 vRgb; flat out vec3 vN; flat out float vWet;
vec3 spin(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vAt = iAt.xyz + spin(iTurn, aAt * iAt.w); vN = spin(iTurn, aN); vRgb = pow(iRgb.rgb, vec3(2.2)); vWet = iRgb.a;
  gl_Position = uView * vec4(vAt, 1.0);
}`;
const BIT_FRAGMENT = `#version 300 es
precision highp float; precision highp int;
in vec3 vAt; in vec3 vRgb; flat in vec3 vN; flat in float vWet; uniform vec2 uScreen; out vec4 color;
${LIT}
void main() { color = vec4(tone(lit(vRgb, vAt, vN, 1.0, vWet, 0.0, gl_FragCoord.xy / uScreen)), 1.0); }`;

const ONLY_DEPTH = `#version 300 es
precision mediump float; void main() {}`;

const FULL_VERTEX = `#version 300 es
out vec2 vUv; void main() { vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0; gl_Position = vec4(vUv * 2.0 - 1.0, 0.9999, 1.0); }`;

/** The street, as the game draws it: a picture of it by night, and by day where the flashlight points. */
const STREET_FRAGMENT = `#version 300 es
precision highp float; in vec2 vUv; out vec4 color;
uniform sampler2D uPicture, uLitPicture; uniform vec4 uCrop, uTorch; uniform vec3 uSteam, uTint, uShift; uniform float uTime, uBlur, uHasLit;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
vec3 take(sampler2D from, vec2 uv) {
  if (uBlur <= 0.0) return texture(from, uv).rgb;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 12; i++) { float r = sqrt((float(i) + 0.5) / 12.0), a = float(i) * 2.39996; sum += texture(from, uv + vec2(cos(a), sin(a) * 1.78) * r * uBlur * 0.006).rgb; }
  return sum / 12.0;
}
void main() {
  vec2 c = vUv - 0.5; c.x *= uTorch.w; float s = sin(uShift.z), o = cos(uShift.z); c = mat2(o, s, -s, o) * c; c.x /= uTorch.w;
  vec2 uv = uCrop.xy + vec2(c.x + 0.5, 0.5 - c.y) * uCrop.zw + uShift.xy;
  // The steam that comes out of the street keeps going up.
  vec2 d = (uv - uSteam.xy) * vec2(1.78, 1.0) / max(uSteam.z, 0.001);
  float steam = uSteam.z > 0.0 ? smoothstep(1.0, 0.2, length(d * vec2(2.6, 0.62))) : 0.0;
  uv += steam * uSteam.z * 0.13 * (vec2(noise(uv * vec2(70.0, 40.0) + vec2(0.0, uTime * 2.6)), noise(uv * vec2(52.0, 34.0) + vec2(9.0, uTime * 2.2))) - 0.5);
  vec3 street = take(uPicture, uv) * uTint;
  if (uHasLit > 0.5) {
    float far = length((vUv - uTorch.xy) * vec2(uTorch.w, 1.0)) / uTorch.z;
    float beam = smoothstep(1.0, 0.2, far);
    street = mix(street, take(uLitPicture, uv) * vec3(1.02, 0.95, 0.8), beam * 0.62) + vec3(0.05, 0.043, 0.03) * smoothstep(1.4, 0.0, far);
  }
  color = vec4(street, 1.0);
}`;

/** What falls on the street: the shadows of who stands on it, and the blood. */
const GROUND_VERTEX = `#version 300 es
uniform mat4 uView; uniform vec4 uField; out vec3 vAt; out vec2 vUv;
void main() { vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1); vAt = vec3(uField.x + (vUv.x - 0.5) * uField.z, 0.0, uField.y + (vUv.y - 0.5) * uField.z); gl_Position = uView * vec4(vAt, 1.0); }`;
const GROUND_FRAGMENT = `#version 300 es
precision highp float; precision highp int; in vec3 vAt; in vec2 vUv; out vec4 color;
uniform vec2 uScreen; uniform float uShade; uniform sampler2D uBlood;
${LIT}
void main() {
  vec2 screen = gl_FragCoord.xy / uScreen; float dark = (1.0 - shadowAt(vAt, vec3(0, 1, 0))) * uShade * torchAt(screen);
  float blood = texture(uBlood, vUv).r; vec3 wet = tone(lit(vec3(0.17, 0.004, 0.006), vAt, vec3(0, 1, 0), 1.0, 0.6, 0.0, screen));
  float a = max(dark, blood * 0.88); color = vec4(blood > 0.02 ? wet * (1.0 - dark * 0.6) : vec3(0.02, 0.025, 0.04), a);
}`;

const AIR_FRAGMENT = `#version 300 es
precision highp float; in vec2 vUv; out vec4 color; uniform float uTime, uRain, uFlash; uniform vec4 uTorch;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
void main() {
  float drops = 0.0;
  if (uRain > 0.0) for (int i = 0; i < 3; i++) {
    float k = 1.0 + float(i) * 0.7; vec2 p = vec2(vUv.x * uTorch.w + vUv.y * 0.07, vUv.y) * vec2(34.0, 1.5) * k; float lane = floor(p.x);
    p.y += uTime * (3.4 + hash(vec2(lane, i)) * 1.6) + hash(vec2(lane, 7.0)) * 9.0; float on = step(0.72, hash(vec2(lane, floor(p.y))));
    vec2 f = fract(p); drops += on * smoothstep(0.5, 0.44, abs(f.x - 0.5) * 5.0) * smoothstep(0.0, 0.3, f.y) * smoothstep(0.42, 0.3, f.y) / k;
  }
  float far = uTorch.z > 0.0 ? smoothstep(1.3, 0.0, length((vUv - uTorch.xy) * vec2(uTorch.w, 1.0)) / uTorch.z) : 0.5;
  float a = drops * uRain * (0.08 + 0.34 * far);
  color = vec4(mix(vec3(0.86, 0.9, 1.0), vec3(1.0, 0.95, 0.86), uFlash) , clamp(a + uFlash * 0.34, 0.0, 1.0));
}`;

const CUBE = (() => {
  const out: number[] = [];
  for (const axis of [0, 1, 2])
    for (const side of [-1, 1]) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      const corners = side > 0 ? [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] : [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]];
      for (const [p, q] of corners) {
        const at = [0, 0, 0], n = [0, 0, 0];
        at[axis] = side / 2; at[u] = p / 2; at[v] = q / 2; n[axis] = side;
        out.push(...at, ...n);
      }
    }
  return new Float32Array(out);
})();

/** Position and size, rotation, and color, of each bit that flies. */
export const BIT = 12;
/** The blood on the ground: a square of so many voxels. */
export const FIELD = 256;

const SHADOWS = 1024;

/** Draws the scene. It knows of parts, bits and light, and nothing of zombies. `null` when the browser cannot. */
export function makeRenderer(canvas: HTMLCanvasElement) {
  const maybe = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "low-power" });
  if (!maybe) return null;
  const gl = maybe;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  function program(vertex: string, fragment: string) {
    const made = gl.createProgram()!;
    gl.attachShader(made, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(made, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made) || [vertex, fragment].map((source, i) => gl.getShaderInfoLog(compile(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER, source))).join("\n") || "link");
    const places = new Map<string, WebGLUniformLocation | null>();
    const where = (name: string) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(made, name));
      return places.get(name)!;
    };
    return {
      use: () => gl.useProgram(made),
      f1: (name: string, x: number) => gl.uniform1f(where(name), x),
      f2: (name: string, x: number, y: number) => gl.uniform2f(where(name), x, y),
      f3: (name: string, v: ArrayLike<number>) => gl.uniform3f(where(name), v[0], v[1], v[2]),
      f4: (name: string, v: ArrayLike<number>) => gl.uniform4f(where(name), v[0], v[1], v[2], v[3]),
      m4: (name: string, m: Mat4) => gl.uniformMatrix4fv(where(name), false, m),
      i1: (name: string, x: number) => gl.uniform1i(where(name), x),
    };
  }
  type Program = ReturnType<typeof program>;
  const parts = program(PART_VERTEX, PART_FRAGMENT);
  const partShadows = program(PART_VERTEX, ONLY_DEPTH);
  const bits = program(BIT_VERTEX, BIT_FRAGMENT);
  const bitShadows = program(BIT_VERTEX, ONLY_DEPTH);
  const street = program(FULL_VERTEX, STREET_FRAGMENT);
  const ground = program(GROUND_VERTEX, GROUND_FRAGMENT);
  const air = program(FULL_VERTEX, AIR_FRAGMENT);

  const nothing = gl.createVertexArray();
  const cube = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cube);
  gl.bufferData(gl.ARRAY_BUFFER, CUBE, gl.STATIC_DRAW);
  const bitArray = gl.createVertexArray();
  const bitBuffer = gl.createBuffer();
  gl.bindVertexArray(bitArray);
  for (const [i, offset] of [[0, 0], [1, 12]]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, offset);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, bitBuffer);
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(2 + i);
    gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, BIT * 4, i * 16);
    gl.vertexAttribDivisor(2 + i, 1);
  }

  const shadowMap = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, shadowMap);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOWS, SHADOWS);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const shadowTarget = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowTarget);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0);

  const texture = (filter: number) => {
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return made;
  };
  const pictures = [texture(gl.LINEAR), texture(gl.LINEAR)];
  let hasLit = false;
  const blood = texture(gl.NEAREST);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, FIELD, FIELD, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(FIELD * FIELD));

  function light(p: Program, shot: Shot, shadowView: Mat4) {
    const { key, rim, sky, ground: floor, fog } = shot.light;
    const length = Math.hypot(...key.from);
    p.f3("uKeyFrom", key.isLamp ? key.from : [key.from[0] / length, key.from[1] / length, key.from[2] / length]);
    p.f3("uKeyRgb", key.rgb);
    p.f1("uIsLamp", key.isLamp ? 1 : 0);
    p.f3("uRimFrom", rim.from);
    p.f3("uRimRgb", rim.rgb);
    p.f3("uSky", sky);
    p.f3("uGround", floor);
    p.f3("uFogRgb", fog.rgb);
    p.f4("uFog", [fog.from, fog.to, 1, 0]);
    p.f3("uEye", shot.at);
    p.f4("uTorch", [...shot.torch, canvas.width / canvas.height]);
    p.m4("uShadowView", shadowView);
    p.f2("uScreen", canvas.width, canvas.height);
    p.i1("uShadow", 0);
  }

  return {
    mesh(): Mesh {
      const array = gl.createVertexArray()!;
      const buffer = gl.createBuffer()!;
      gl.bindVertexArray(array);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 4, gl.UNSIGNED_BYTE, false, STRIDE, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, STRIDE, 4);
      return { array, buffer, count: 0 };
    },
    fill(mesh: Mesh, data: Uint8Array) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      mesh.count = data.length / STRIDE;
    },
    drop(mesh: Mesh) {
      gl.deleteBuffer(mesh.buffer);
      gl.deleteVertexArray(mesh.array);
    },
    picture(which: 0 | 1, image: TexImageSource) {
      gl.bindTexture(gl.TEXTURE_2D, pictures[which]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      if (which === 1) hasLit = true;
    },
    blood(field: Uint8Array) {
      gl.bindTexture(gl.TEXTURE_2D, blood);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, FIELD, FIELD, gl.RED, gl.UNSIGNED_BYTE, field);
    },

    draw(shot: Shot, things: Thing[], flying: Float32Array, count: number, field: [number, number, number]) {
      const [left, top, width, height] = shot.crop;
      // The camera sees the whole picture; this takes from it only what the card shows.
      const cut = new Float32Array([1 / width, 0, 0, 0, 0, 1 / height, 0, 0, 0, 0, 1, 0, -(left * 2 + width - 1) / width, (top * 2 + height - 1) / height, 0, 1]);
      const view = mmul(mmul(cut, perspective(shot.tan[0], shot.tan[1], 0.06, 40)), seenFrom(shot.at, shot.turn));
      const { key } = shot.light;
      const shadowView = key.isLamp
        ? mmul(perspective(0.95, 0.95, 0.25, 12), lookAt(key.from, shot.middle))
        : mmul(box(3.6, 0.1, 16), lookAt([shot.middle[0] + key.from[0] * 8, shot.middle[1] + key.from[1] * 8, shot.middle[2] + key.from[2] * 8], shot.middle));

      gl.bindBuffer(gl.ARRAY_BUFFER, bitBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, flying.subarray(0, count * BIT), gl.DYNAMIC_DRAW);

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.depthMask(true);

      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowTarget);
      gl.viewport(0, 0, SHADOWS, SHADOWS);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.5, 3);
      partShadows.use();
      partShadows.m4("uView", shadowView);
      for (const { mesh, model, isHeld } of things) {
        if (isHeld || !mesh.count) continue;
        partShadows.m4("uModel", model);
        gl.bindVertexArray(mesh.array);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
      }
      if (count) {
        bitShadows.use();
        bitShadows.m4("uView", shadowView);
        gl.bindVertexArray(bitArray);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count);
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.DEPTH_BUFFER_BIT);

      gl.depthMask(false);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(nothing);
      street.use();
      street.f4("uCrop", shot.crop);
      street.f4("uTorch", [...shot.torch, canvas.width / canvas.height]);
      street.f3("uSteam", shot.steam);
      street.f3("uTint", [1, 1, 1]);
      // The picture is far away: when the camera turns, it slides, and when it leans, it leans.
      const [x, y, z] = shot.shake;
      street.f3("uShift", [-y / 2 / shot.tan[0], -x / 2 / shot.tan[1], z]);
      street.f1("uTime", shot.time);
      street.f1("uBlur", shot.blur);
      street.f1("uHasLit", hasLit && shot.torch[2] > 0 ? 1 : 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, pictures[0]);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, pictures[1]);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, blood);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, shadowMap);
      street.i1("uPicture", 1);
      street.i1("uLitPicture", 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      ground.use();
      light(ground, shot, shadowView);
      ground.m4("uView", view);
      ground.f4("uField", [field[0], field[1], field[2], 0]);
      ground.f1("uShade", shot.light.shade);
      ground.i1("uBlood", 3);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.BLEND);

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.depthMask(true);
      parts.use();
      light(parts, shot, shadowView);
      const draw = (held: boolean) => {
        parts.f1("uHeld", held ? 1 : 0);
        parts.m4("uView", view);
        for (const { mesh, model, isHeld } of things) {
          if (Boolean(isHeld) !== held || !mesh.count) continue;
          parts.m4("uModel", model);
          gl.bindVertexArray(mesh.array);
          gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
        }
      };
      draw(false);
      if (count) {
        bits.use();
        light(bits, shot, shadowView);
        bits.m4("uView", view);
        gl.bindVertexArray(bitArray);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count);
      }
      // What is in the hand never goes into what is in front of it.
      gl.clear(gl.DEPTH_BUFFER_BIT);
      parts.use();
      draw(true);

      if (shot.rain > 0 || shot.flash > 0.01) {
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
        gl.enable(gl.BLEND);
        air.use();
        air.f1("uTime", shot.time);
        air.f1("uRain", shot.rain);
        air.f1("uFlash", clamp(shot.flash));
        air.f4("uTorch", [...shot.torch, canvas.width / canvas.height]);
        gl.bindVertexArray(nothing);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    },
    lose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
export type Renderer = NonNullable<ReturnType<typeof makeRenderer>>;

/** The world as a light sees it. */
function lookAt(from: Vec3, to: Vec3): Mat4 {
  const [x, y, z] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const yaw = Math.atan2(-x, -z);
  const pitch = Math.atan2(y, Math.hypot(x, z));
  const across = turn([0, 1, 0], yaw);
  const up = turn([1, 0, 0], pitch);
  // yaw first, then pitch around the turned x
  const both: Quat = [
    across[3] * up[0] + across[0] * up[3] + across[1] * up[2] - across[2] * up[1],
    across[3] * up[1] - across[0] * up[2] + across[1] * up[3] + across[2] * up[0],
    across[3] * up[2] + across[0] * up[1] - across[1] * up[0] + across[2] * up[3],
    across[3] * up[3] - across[0] * up[0] - across[1] * up[1] - across[2] * up[2],
  ];
  return seenFrom(from, both);
}
export const NOWHERE = place([0, -100, 0], STILL, 0.0001);
