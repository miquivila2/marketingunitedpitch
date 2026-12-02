/**
 * OBLIVION eclipse theme change, played by the mark itself (the crescent in the shell's header).
 *
 * The crescent is the lit part of a globe seen from the front. The switch is that globe turning: its lit side travels
 * clockwise from rest (right, slightly up) to the south-west while it swings round to face the viewer, so the crescent
 * grows into a full disc. One light direction, in 3D, drives everything: the phase drawn on the globe and what the globe
 * does to the page around it, in every direction at once.
 *
 * - dark → light, the WHITE eclipse shines. Each point of the page receives what the globe sends its way, by the phase
 *   law of a lit sphere (bright towards the lit side, a little behind it, the same all round once it is full), falling
 *   off with the square of the distance and arriving late by the time light takes to get there, so the beam trails into
 *   a spiral as the globe turns. The page keeps what it receives, like film: the light ground appears where the
 *   exposure has built up. At its fullest the globe flashes and the front crosses the page at the speed of light.
 * - light → dark, the DARK eclipse absorbs. It is a black hole whose pull follows the same law, strongest where the dark
 *   face is turned. The page's light falls in at the escape speed for its distance (r^1.5 shrinks at a steady rate, so
 *   it speeds up as it closes), the far corner first. The light piles up on the closing edge, brighter and thinner the
 *   more it is squeezed, winds round the hole faster the nearer it gets, and the last ring is swallowed as the page
 *   goes dark.
 *
 * glimm draws the colour of the light. Its shader sweeps in a straight line, so one band is rendered off screen and
 * wrapped round the globe here: across the band is the distance from the light's edge, along it is the angle.
 * The theme switches only once the page is fully covered. Reduced motion or no WebGL2: an instant switch.
 */
import { accentChain, createShader } from "glimm";

export type Theme = "light" | "dark";

/** The Oblivion crescent (MorphShell's CRESCENT_D, viewBox 0 0 203 203; it rests at 348°). */
const CRESCENT = "M 17.5,43.5 C 34,26 57,17 80,17 C 128,16.5 168,55 168.5,100 C 169,147 132,181 89,187 C 74,189 61,186 49,182 C 61,185.5 74,187 88,185 C 128,179 158.5,143 160,102 C 161.5,59 127,22 82,19 C 57,17 34,29 17.5,43.5 Z";
const REST = (348 * Math.PI) / 180;
/** How far the lit side travels, clockwise, from rest to where it sets. */
const TURN = (147 * Math.PI) / 180;
/** The globe the crescent belongs to, in the crescent's own units: its outer arc's circle. */
const GLOBE = { cx: 88, cy: 101, r: 84 };

/** Oblivion tokens (components/oblivion/vendor/tokens.css): night and day grounds, the mark's colours, the blues. */
const C = {
  void: "#08090b",
  canvas: "#fcfeff",
  paper: "#fcfaf2",
  frost: "#bec6d0",
  graphite: "#1b1b1b",
  signal: "#3781bb",
  signalDeep: "#324f69",
  blueSteel: "#8d9eae",
};
/** The mark in each theme: night is Frost → Paper (the white eclipse), day is solid Graphite (the dark eclipse). */
const MARK: Record<Theme, [string, string]> = { dark: [C.frost, C.paper], light: [C.graphite, C.graphite] };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const smoother = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
const burst = (t: number) => 1 - Math.pow(1 - t, 2.6);
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];

/** How lit the crescent is at rest: a thin edge, like the SVG. */
const REST_PHASE = 0.13;

/**
 * The phase law of a lit (Lambertian) sphere, times π: how much of its light goes off at angle α from the lit side.
 * π towards it, 1 at right angles (so 1 in every direction of the page once the globe faces the viewer), 0 behind.
 */
const phaseLaw = (cosA: number) => {
  const a = Math.acos(clamp(cosA, -1, 1));
  return Math.sin(a) + (Math.PI - a) * cosA;
};

/**
 * One scenario's score, everything as a function of t in 0..1. `phase` is the lit share of the face (0 new, 1 full),
 * `rate` how fast the globe gives out light (or takes it in), `glow` how bright it looks while it does.
 */
type Score = {
  duration: number;
  /** When the page is fully covered and the theme flips. */
  switchAt: number;
  /** When the field has left and the page is clear again. */
  clear: number;
  limb: (t: number) => number;
  phase: (t: number) => number;
  swell: (t: number) => number;
  rate: (t: number) => number;
  glow: (t: number) => number;
  /** The old globe's opacity after the hand-over. */
  body: (t: number) => number;
  band: (t: number) => number;
  /** The other eclipse rising at rest. */
  rise: [number, number];
};

/** Fraction of the run light takes to cross the page: fast enough to read as light, slow enough to see the front. */
const CROSSING = 0.15;

/** dark → light. The crescent sweeps its beam round as it fills, flashes when full, then sets into its own light. */
const EMIT: Score = (() => {
  const rise = (t: number) => smoother(span(t, 0.05, 0.36));
  const set = (t: number) => smoother(span(t, 0.44, 0.68));
  const phase = (t: number) => (rise(t) < 1 ? REST_PHASE + (1 - REST_PHASE) * rise(t) : 1 - set(t));
  // How far the lit ground has reached, as a share of the page: a pool that follows the beam, then the flash.
  // Brightness falls with distance squared, so the energy given out is that reach squared.
  const reach = (t: number) => 0.21 * smooth(span(t, 0.04, 0.28)) + 1.25 * burst(span(t, 0.32, 0.5));
  const h = 1 / 512;
  return {
    duration: 2600,
    switchAt: 0.62,
    clear: 0.88,
    limb: (t) => REST + smoother(span(t, 0.04, 0.7)) * TURN,
    phase,
    swell: (t) => 1 + 0.9 * Math.sin(Math.PI * span(t, 0.04, 0.7)),
    rate: (t) => (reach(t + h) ** 2 - reach(t) ** 2) / h,
    glow: (t) => (0.3 + 0.7 * smooth(span(phase(t), 0.45, 1))) * (1 - set(t)),
    body: () => 1,
    band: (t) => smooth(span(t, 0.05, 0.18)) * (1 - smooth(span(t, 0.56, 0.72))),
    rise: [0.72, 0.92],
  };
})();

/** light → dark. The dark crescent fills into a black hole and stays full until it has taken everything. */
const ABSORB: Score = {
  duration: 3200,
  switchAt: 0.8,
  clear: 0.94,
  limb: (t) => REST + smoother(span(t, 0.04, 0.8)) * TURN,
  phase: (t) => REST_PHASE + (1 - REST_PHASE) * smoother(span(t, 0.05, 0.38)),
  swell: (t) => 1 + 0.9 * smooth(span(t, 0.04, 0.4)) * (1 - smooth(span(t, 0.8, 0.9))),
  // Its mass comes with the phase, then grows with what it has eaten, so the pull builds and the end comes fast.
  rate: (t) => smooth(span(t, 0.04, 0.36)) + 2.4 * span(t, 0.3, 0.8) ** 2,
  glow: (t) => smooth(span(t, 0.04, 0.4)),
  body: (t) => 1 - smooth(span(t, 0.8, 0.88)),
  band: (t) => smooth(span(t, 0.08, 0.22)) * (1 - smooth(span(t, 0.785, 0.805))),
  rise: [0.83, 0.95],
};

const VERT = `#version 300 es
in vec2 a;
void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;      // device px
uniform float uDpr;
uniform vec2 uO;        // the globe's centre, CSS px
uniform float uT;       // 0..1
uniform float uAbsorb;  // 0 emit, 1 absorb
uniform float uFar;     // distance to the far corner
uniform float uC;       // speed of light, px per unit of t
uniform float uRs;      // where the inverse-square law levels off near the globe
uniform float uR;       // globe radius now
uniform float uR0;      // globe radius at rest
uniform float uLimb;
uniform float uCosB;    // lit axis against the viewer: 2 * phase - 1
uniform float uGlow;
uniform float uBand;
uniform float uCover;   // forces full cover just before the switch
uniform float uFade;    // the whole field's opacity (it leaves after the switch)
uniform float uBodyA;
uniform float uNewA;
uniform float uNewCosB;
uniform float uRest;
uniform vec3 uVeil;
uniform vec3 uMarkA;
uniform vec3 uMarkB;
uniform vec3 uNewA3;
uniform vec3 uNewB3;
uniform vec3 uLight;
uniform sampler2D uG;     // x: time, y: angle. Light given (or taken) in that direction so far.
uniform sampler2D uS;     // x: time. The globe's state then: limb, cosB, glow.
uniform sampler2D uGlimm; // one glimm band: x across it, y along it
out vec4 o;

const float PI = 3.14159265359;
const float NT = 256.0;

float phaseLaw(float ca){
  float a = acos(clamp(ca, -1.0, 1.0));
  return sin(a) + (PI - a) * ca;
}
float tx(float t){ return (clamp(t, 0.0, 1.0) * (NT - 1.0) + 0.5) / NT; }

// The band, wrapped round the globe. u: across the band (0.5 on the crest), turns: the angle. glimm's foil does not
// tile along the band, so two copies half a turn apart are cross-faded over the seam.
vec4 glimm(float u, float turns){
  float v = fract(turns);
  float w = smoothstep(0.0, 0.12, v) * smoothstep(1.0, 0.88, v);
  float edge = smoothstep(0.0, 0.08, u) * smoothstep(1.0, 0.92, u);
  u = clamp(u, 0.0, 1.0);
  return mix(texture(uGlimm, vec2(u, fract(v + 0.5))), texture(uGlimm, vec2(u, v)), w) * edge;
}

// The globe: a sphere lit from one direction, drawn flat in the mark's colours. Premultiplied.
vec4 globe(vec2 d, float R, float limb, float cosB, vec3 ca, vec3 cb, float alpha){
  if (alpha <= 0.0) return vec4(0.0);
  vec2 q = d / R;
  float rr = dot(q, q);
  float disc = smoothstep(R + 0.75 / uDpr, R - 0.75 / uDpr, length(d));
  float z = sqrt(max(0.0, 1.0 - rr));
  vec2 l = vec2(cos(limb), sin(limb));
  float nl = sqrt(max(0.0, 1.0 - cosB * cosB)) * dot(q, l) + cosB * z;
  float aa = clamp(fwidth(nl) * 0.75, 0.002, 0.06);
  float lit = smoothstep(-aa, aa, nl);
  float A = disc * lit * alpha;
  return vec4(mix(cb, ca, 0.5 + 0.5 * dot(q, l)) * A, A);
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 d = p - uO;
  float r = length(d);
  float th = atan(d.y, d.x);
  float turns = th / (2.0 * PI);
  vec3 rgb;
  float alpha;

  if (uAbsorb < 0.5) {
    // What reaches this point left the globe r / c ago.
    float tau = uT - r / uC;
    float G = tau > 0.0 ? texture(uG, vec2(tx(tau), turns)).r : 0.0;
    float E = G * (uFar * uFar + uRs * uRs) / (r * r + uRs * uRs);
    // Film: density rises with the log of the exposure.
    float s = log(E * 1.94 + 1e-5);
    float D = max(smoothstep(-0.4, 0.4, s), uCover);
    // The front: glimm rides the line where the exposure crosses over, whatever its shape.
    float dist = s / max(length(vec2(dFdx(s), dFdy(s))) * uDpr, 1e-4);
    float bw = uFar * (0.16 + 0.3 * r / uFar);
    // Only near that line: the first faint light, far ahead of it, carries no band.
    vec4 g = glimm(0.5 - dist / bw, turns - 0.35 * uT) * smoothstep(-2.6, -0.9, s);
    // The light in the air right now: the beam, as it was when it left.
    vec4 S = texture(uS, vec2(tx(max(tau, 0.0)), 0.5));
    float lobe = phaseLaw(sqrt(max(0.0, 1.0 - S.g * S.g)) * cos(th - S.r)) / 2.3;
    float nearG = exp(-max(r - uR, 0.0) / (uR * 2.5));
    float farG = 1.0 / (1.0 + pow(r / (uFar * 0.22), 2.0));
    float beam = tau > 0.0 ? S.b * lobe * (0.6 * nearG + 0.4 * farG) : 0.0;
    vec3 light = uLight * beam * 0.8 + g.rgb * uBand;
    rgb = (uVeil * D + light * (1.0 - 0.6 * D)) * uFade;
    alpha = D * uFade;
  } else {
    // The page's light, falling in. Per direction: r^1.5 shrinks by what the hole has pulled that way.
    float G = texture(uG, vec2(tx(uT), turns)).r;
    float start = uFar * 1.06;
    float Rout = start * pow(max(0.0, 1.0 - G), 2.0 / 3.0);
    float comp = clamp(1.0 - Rout / start, 0.0, 1.0);
    float soft = uFar * mix(0.12, 0.012, comp);
    float Dout = smoothstep(Rout - soft * 0.25, Rout + soft, r);
    // Round the hole nothing gets out: a shadow that deepens with its mass, on the side the dark face is turned.
    float lobe = clamp(phaseLaw(sqrt(max(0.0, 1.0 - uCosB * uCosB)) * cos(th - uLimb)), 0.0, 2.0);
    float reach = uR * (1.4 + 1.8 * uGlow + 5.0 * comp * comp);
    float Din = 1.0 - exp(-3.0 * uGlow * lobe * exp(-max(r - uR, 0.0) / reach));
    float D = max(1.0 - (1.0 - Dout) * (1.0 - Din), uCover);
    // The squeezed light on the closing edge: thinner and brighter as it closes, wound round faster near the hole.
    float bw = uFar * mix(0.46, 0.1, comp);
    float wind = 0.22 * uT + 0.55 * comp * pow(uR0 * 6.0 / max(r, uR0), 1.5);
    vec4 g = glimm(0.5 + (Rout - r) / bw, turns - wind);
    float I = uBand * mix(0.6, 1.7, comp * comp);
    float ga = clamp(g.a * min(I, 1.0), 0.0, 1.0);
    rgb = g.rgb * min(I, 1.0) + uVeil * D * (1.0 - ga) + g.rgb * max(I - 1.0, 0.0);
    alpha = ga + D * (1.0 - ga);
    rgb *= uFade;
    alpha *= uFade;
  }

  vec4 body = globe(d, uR, uLimb, uCosB, uMarkA, uMarkB, uBodyA);
  rgb = body.rgb + rgb * (1.0 - body.a);
  alpha = body.a + alpha * (1.0 - body.a);
  vec4 next = globe(d, uR0, uRest, uNewCosB, uNewA3, uNewB3, uNewA);
  rgb = next.rgb + rgb * (1.0 - next.a);
  alpha = next.a + alpha * (1.0 - next.a);
  o = vec4(min(rgb, vec3(1.0)), clamp(alpha, 0.0, 1.0));
}`;

export type EclipseOptions = {
  from: Theme;
  to: Theme;
  /** The crescent's <svg> in the header: everything happens from and into it. */
  mark: Element | null;
  /** Flip the theme. Called once, when the page is fully covered. */
  onSwitch: () => void;
  /** Called after the last frame, when the real mark can show again. */
  onDone?: () => void;
  /** Overrides the scenario's own length (2.6 s to light, 3.2 s to dark). */
  duration?: number;
};

export function playEclipse({ from, to, mark, onSwitch, onDone, duration }: EclipseOptions) {
  let switched = false;
  const doSwitch = () => {
    if (!switched) {
      switched = true;
      onSwitch();
    }
  };
  const instant = () => {
    doSwitch();
    onDone?.();
    return { cancel: () => {} };
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !mark) return instant();

  const absorb = from === "light"; // the dark eclipse swallows the light
  const score = absorb ? ABSORB : EMIT;
  const total = duration ?? score.duration;
  const W = innerWidth;
  const H = innerHeight;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const box = mark.getBoundingClientRect();
  const P = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  const unit = box.width / 203;
  // The globe's centre on screen: the crescent's outer circle, rotated with the mark's resting angle.
  const gx = (GLOBE.cx - 101.5) * unit;
  const gy = (GLOBE.cy - 101.5) * unit;
  const O = { x: P.x + gx * Math.cos(REST) - gy * Math.sin(REST), y: P.y + gx * Math.sin(REST) + gy * Math.cos(REST) };
  const R0 = GLOBE.r * unit;
  const farR = Math.max(Math.hypot(O.x, O.y), Math.hypot(W - O.x, O.y), Math.hypot(O.x, H - O.y), Math.hypot(W - O.x, H - O.y)) + 40;

  // Layers, bottom to top: glimm's own canvas (never shown, only read), the field, then the SVG mark's double.
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText = "position:fixed;inset:0;z-index:2147483000;pointer-events:none;contain:strict;overflow:hidden";
  const band = document.createElement("canvas");
  band.style.cssText = "position:absolute;left:0;top:0;width:512px;height:256px;visibility:hidden";
  const field = document.createElement("canvas");
  field.width = Math.round(W * dpr);
  field.height = Math.round(H * dpr);
  const ink = document.createElement("canvas");
  ink.width = Math.round(W * dpr);
  ink.height = Math.round(H * dpr);
  field.style.cssText = ink.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  host.append(band, field, ink);
  document.body.appendChild(host);

  const palette = absorb ? accentChain([C.canvas, C.blueSteel, C.signal, C.signalDeep]) : accentChain([C.paper, C.frost, C.signal, C.blueSteel]);
  const shader = createShader({ canvas: band, palette, direction: "ltr", bandTight: 26, brightness: absorb ? 0.95 : 1.05, swellAmount: 0.8, rippleAmount: 1.4, feather: 0 });
  const gl = field.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  const program = gl && shader ? build(gl) : null;
  if (!gl || !shader || !program) {
    shader?.destroy();
    host.remove();
    return instant();
  }
  // Held at its midpoint: the crest sits in the middle of glimm's canvas, at full strength, and only its foil moves.
  shader.setProgress(0.5);
  shader.setAlpha(1);

  // What each direction has been sent (or had taken) by each moment: the turn, integrated once, up front.
  const NT = 256;
  const NA = 128;
  const G = new Float32Array(NT * NA);
  const S = new Float32Array(NT * 4);
  const acc = new Float32Array(NA);
  for (let j = 0; j < NT; j++) {
    const t = j / (NT - 1);
    const limb = score.limb(t);
    const cosB = 2 * score.phase(t) - 1;
    const sinB = Math.sqrt(1 - cosB * cosB);
    S.set([limb, cosB, score.glow(t), 0], j * 4);
    for (let i = 0; i < NA; i++) {
      G[i * NT + j] = acc[i];
      acc[i] += (score.rate(t) * phaseLaw(sinB * Math.cos((2 * Math.PI * (i + 0.5)) / NA - limb))) / (NT - 1);
    }
  }
  // Scale it so the slowest direction that is on screen is done just before the switch: for light, exposed at the
  // far corner (allowing for the trip there); for dark, fallen all the way in.
  const jRef = Math.round((score.switchAt - (absorb ? 0.015 : 0.04 + CROSSING)) * (NT - 1));
  let slowest = Infinity;
  for (let i = 0; i < NA; i++) {
    const a = (2 * Math.PI * (i + 0.5)) / NA;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const toEdge = Math.min(dx > 0 ? (W - O.x) / dx : dx < 0 ? -O.x / dx : Infinity, dy > 0 ? (H - O.y) / dy : dy < 0 ? -O.y / dy : Infinity);
    if (toEdge > R0 * 4) slowest = Math.min(slowest, G[i * NT + jRef]);
  }
  for (let i = 0; i < G.length; i++) G[i] /= slowest;

  gl.useProgram(program);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(aLoc);
  gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const texture = (unitIndex: number, name: string, wrapT: number) => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unitIndex);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapT);
    gl.uniform1i(gl.getUniformLocation(program, name), unitIndex);
    return tex;
  };
  texture(0, "uG", gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, NT, NA, 0, gl.RED, gl.FLOAT, G);
  texture(1, "uS", gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, NT, 1, 0, gl.RGBA, gl.FLOAT, S);
  texture(2, "uGlimm", gl.CLAMP_TO_EDGE);
  // glimm's canvas is premultiplied, highlights included: take it as it is.
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));

  const U = (name: string) => gl.getUniformLocation(program, name);
  const f = (name: string, ...v: number[]) => (v.length === 3 ? gl.uniform3f(U(name), v[0], v[1], v[2]) : v.length === 2 ? gl.uniform2f(U(name), v[0], v[1]) : gl.uniform1f(U(name), v[0]));
  gl.viewport(0, 0, field.width, field.height);
  f("uRes", field.width, field.height);
  f("uDpr", dpr);
  f("uO", O.x, O.y);
  f("uAbsorb", absorb ? 1 : 0);
  f("uFar", farR);
  f("uC", farR / CROSSING);
  f("uRs", R0 * 3);
  f("uR0", R0);
  f("uRest", REST);
  f("uVeil", ...rgb(absorb ? C.void : C.paper));
  f("uLight", ...rgb(C.paper));
  f("uMarkA", ...rgb(MARK[from][0]));
  f("uMarkB", ...rgb(MARK[from][1]));
  f("uNewA3", ...rgb(MARK[to][0]));
  f("uNewB3", ...rgb(MARK[to][1]));

  const ctx = ink.getContext("2d")!;
  ctx.scale(dpr, dpr);
  const crescent = new Path2D(CRESCENT);
  let start = -1;
  let raf = 0;
  let done = false;

  /** The SVG mark itself, at rest: used to hand over to and from the globe without a jump. */
  const drawRestMark = (colors: [string, string], alpha: number) => {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(P.x, P.y);
    ctx.rotate(REST);
    ctx.scale(unit, unit);
    ctx.translate(-101.5, -101.5);
    const g = ctx.createLinearGradient(203, 0, 0, 0);
    g.addColorStop(0, colors[0]);
    g.addColorStop(1, colors[1]);
    ctx.fillStyle = g;
    ctx.fill(crescent);
    ctx.restore();
  };

  const frame = (now: number) => {
    // One clock for every frame: rAF's own timestamp, starting at the first frame.
    if (start < 0) start = now;
    const t = clamp((now - start) / total);
    if (t >= score.switchAt) doSwitch();

    // glimm drew its band earlier in this frame (its loop was started first): take it before the browser presents.
    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, band);

    const handIn = smooth(span(t, 0, 0.07));
    const riseNew = smoother(span(t, score.rise[0], score.rise[1]));
    f("uT", t);
    f("uR", R0 * score.swell(t));
    f("uLimb", score.limb(t));
    f("uCosB", 2 * score.phase(t) - 1);
    f("uGlow", score.glow(t));
    f("uBand", score.band(t));
    f("uCover", smooth(span(t, score.switchAt - 0.04, score.switchAt - 0.005)));
    f("uFade", 1 - smooth(span(t, score.switchAt + 0.015, score.clear)));
    f("uBodyA", handIn * score.body(t));
    f("uNewA", riseNew);
    f("uNewCosB", 2 * REST_PHASE * riseNew - 1);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // Hand-over from the SVG mark to the globe at the start, and back to it at the end.
    ctx.clearRect(0, 0, W, H);
    drawRestMark(MARK[from], 1 - handIn);
    drawRestMark(MARK[to], smooth(span(t, 0.95, 1)));

    if (t < 1) raf = requestAnimationFrame(frame);
    else finish();
  };

  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    doSwitch();
    shader.destroy();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    host.remove();
    onDone?.();
  };

  raf = requestAnimationFrame(frame);
  // A second press lands the switch at once, so the toggle never feels blocked.
  return { cancel: finish };
}

function build(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error("[eclipse] shader:", gl.getShaderInfoLog(s));
      return null;
    }
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}
