"use client"

// Distressed Denim (Adapted as Archival Midnight Velvet for House of Swar)
// A hanging length of archival fabric you can physically tear. The cloth is a real
// mesh: a few thousand points joined by threads, gathered at the top so it falls
// in soft vertical folds, pressed in wherever the pointer rests. Drag across it
// and the threads under the stroke break; the cut opens under its own weight,
// the flaps sag and curl to show the deeper reverse, and the torn edge frays into
// muted thread highlights.
//
// WebGL1 with alpha transparency. When threads break and fragments are discarded,
// the underlying collectible is revealed directly through the torn cloth.

import * as React from "react"

export interface DenimPalette {
  /** Darkest shadow, in the fold shadows. */
  deep: string
  /** Body cloth colour. */
  indigo: string
  /** Velvet sheen on the crests / highlights. */
  wash: string
  /** Muted thread highlights & frayed edges. */
  weft: string
  /** What shows through a hole (transparent for reveal layer). */
  under: string
}

export type DenimPreset = "velvet" | "indigo" | "rinse" | "lightwash" | "black"

export interface DistressedDenimProps {
  /** Preset palette. Defaults to "velvet". */
  preset?: DenimPreset
  /** Colour overrides, merged over the preset. */
  palette?: { deep?: string; indigo?: string; wash?: string; weft?: string; under?: string }
  /** Width of one warp thread in CSS px. Defaults to 2.4. */
  thread?: number
  /** How deep the drape folds are, 0–1. Defaults to 0.65. */
  folds?: number
  /** How washed / sheened the fabric is, 0–1. Defaults to 0.5. */
  fade?: number
  /** Rips already torn when it first paints. Defaults to 0. */
  rips?: number
  /** Drag to rip, click to puncture, hover to press. Defaults to true. */
  interactive?: boolean
  /** Reshuffles the folds, starting rips and grain. */
  seed?: number
  /** Content laid over the fabric. */
  children?: React.ReactNode
  /** Root height. Defaults to "100%". */
  height?: string
  className?: string
  /** Callback fired as cloth tears, reporting progress 0–1. */
  onTearProgress?: (progress: number) => void
  /** If true, gently fades out remaining cloth. */
  revealed?: boolean
}

const PRESETS: { [K in DenimPreset]: DenimPalette } = {
  velvet: {
    deep: "#080F1B",
    indigo: "#101D30",
    wash: "#34445B",
    weft: "#4a5a73",
    under: "transparent",
  },
  indigo: {
    deep: "#080F1B",
    indigo: "#101D30",
    wash: "#34445B",
    weft: "#4a5a73",
    under: "transparent",
  },
  rinse: {
    deep: "#050b16",
    indigo: "#0d1b2a",
    wash: "#243752",
    weft: "#3b4d66",
    under: "transparent",
  },
  lightwash: {
    deep: "#14233c",
    indigo: "#1e355b",
    wash: "#47618a",
    weft: "#687f9e",
    under: "transparent",
  },
  black: {
    deep: "#040508",
    indigo: "#0a0d14",
    wash: "#1c2433",
    weft: "#333d4e",
    under: "transparent",
  },
}

// #region denim helpers
/** Small seeded PRNG (mulberry32). */
export function ddmRandom(seed: number) {
  let a = (seed >>> 0) || 1
  return function () {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Hex → [r, g, b] in 0–1, or the fallback for anything that isn't #rgb / #rrggbb. */
export function ddmHex(hex: string, fallback: number[]) {
  if (hex === "transparent") return [0, 0, 0]
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || "").trim())
  if (!m) return fallback
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1]
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]
}

/** Distance from (px, py) to the segment (ax, ay)–(bx, by). */
export function ddmSegDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax
  const dy = by - ay
  const l2 = dx * dx + dy * dy
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0
  return Math.hypot(px - ax - dx * t, py - ay - dy * t)
}

/** Grid spacing (CSS px) so a w × h cloth with margins stays under `budget` points. */
export function ddmSpacing(w: number, h: number, budget: number) {
  return Math.max(7, Math.ceil(Math.sqrt(((w * 1.2 + 40) * (h * 1.3 + 40)) / budget)))
}

/** Starting rips: short slashes clustered round the middle, in 0–1 coordinates. */
export function ddmSlashes(count: number, seed: number) {
  const rand = ddmRandom(seed)
  const out = [] as number[][]
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(rand()) * 0.27
    const cx = 0.5 + Math.cos(a) * r * 0.8
    const cy = 0.5 + Math.sin(a) * r
    const len = 0.018 + rand() * 0.03
    const tilt = (rand() - 0.5) * 0.7
    out.push([cx - Math.cos(tilt) * len, cy - Math.sin(tilt) * len, cx + Math.cos(tilt) * len, cy + Math.sin(tilt) * len])
  }
  return out
}
// #endregion

const VERT = `
attribute vec3 aPos;
attribute vec3 aNor;
attribute vec2 aUv;
attribute vec2 aFray;
uniform vec2 uRes;
varying vec3 vNor;
varying vec2 vUv;
varying vec2 vFray;
varying float vZ;
void main() {
  vNor = aNor;
  vUv = aUv;
  vFray = aFray;
  vZ = aPos.z;
  gl_Position = vec4(aPos.x / uRes.x * 2.0 - 1.0, 1.0 - aPos.y / uRes.y * 2.0, -aPos.z / 4000.0, 1.0);
}
`

const FRAG = `
precision highp float;
uniform float uThread;
uniform float uFade;
uniform float uSeed;
uniform float uAmp;
uniform vec2 uLight;
uniform vec3 uDeep;
uniform vec3 uIndigo;
uniform vec3 uWash;
uniform vec3 uWeft;
varying vec3 vNor;
varying vec2 vUv;
varying vec2 vFray;
varying float vZ;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

void main() {
  vec2 p = vUv;
  float t = uThread;
  vec3 L = normalize(vec3(uLight, 0.75));
  float fray = vFray.x;
  float wear = vFray.y;

  // Torn edge: threads break, and between them fragments discard to reveal underneath
  float row = floor(p.y / (t * 1.6));
  float inRow = fract(p.y / (t * 1.6));
  float weftLine = smoothstep(0.34, 0.12, abs(inRow - 0.5));
  float ragged = noise(vec2(p.x * 0.06, row * 0.9 + uSeed)) * 0.55 + noise(vec2(row * 2.3, p.x * 0.4)) * 0.25 + noise(p * 0.3) * 0.2;
  float gone = wear * 1.25 + fray * 0.9 - ragged * 0.75;
  float fringe = smoothstep(0.05, 0.4, gone);
  float loose = step(0.22, noise(vec2(row * 3.1 + uSeed, p.x * 0.03)));
  float strand = weftLine * loose;

  // Discard fragments where cloth is torn so underlying layer shows through
  if (gone > 0.5 && strand < 0.5) discard;
  if (gone > 1.15) discard;

  // Velvet / Fine archival weave texture (softened, no harsh diagonal denim twill)
  float rib = 0.88 + 0.12 * sin(p.y / (t * 0.85) * 3.14159);
  float slub = noise(vec2(p.x / (t * 3.5) + uSeed, p.y / (t * 16.0)));
  float heather = noise(p / t * vec2(0.85, 0.35) + uSeed * 3.0);
  float mottle = fbm(p / 110.0 + uSeed * 1.3);
  float washArea = smoothstep(0.35, 0.85, fbm(p / 400.0 + uSeed * 0.7));

  vec3 warp = mix(uDeep, uIndigo, 0.42 + 0.45 * slub + 0.35 * (mottle - 0.5));
  warp = mix(warp, uWash, clamp(uFade * (0.12 + 0.4 * heather + 0.5 * (mottle - 0.4) + 0.45 * washArea), 0.0, 0.75));
  vec3 face = warp * rib;
  vec3 back = face * 0.52;

  vec3 n = normalize(vNor);
  vec3 col = face;
  if (!gl_FrontFacing) { n = -n; col = back; fringe = 0.0; }

  // Muted thread frayed halo along tear
  col = mix(col, mix(uWash, uWeft, 0.4), clamp(wear * 1.5, 0.0, 0.7) * (0.5 + 0.5 * noise(p * 0.08)));
  float fuzz = noise(p * 0.9) * noise(p * 0.23 + 7.0);
  col = mix(col, uWeft * (0.75 + 0.25 * fuzz), clamp(fringe * (0.4 + 0.5 * fuzz), 0.0, 1.0));
  col = mix(col, uWeft * (0.8 + 0.2 * noise(p * 0.5)), smoothstep(0.4, 0.55, gone) * strand);

  // Soft museum cloth lighting: velvet sheen on crests, deep rich shadows in folds
  float diff = clamp((dot(n, L) + 0.45) / 1.45, 0.0, 1.0);
  float ao = clamp(0.72 + vZ / (uAmp * 2.8 + 1.0), 0.4, 1.12);
  float sheen = pow(1.0 - clamp(abs(n.z), 0.0, 1.0), 2.2);
  float spec = pow(clamp(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 16.0);
  col *= (0.24 + 0.92 * diff * diff) * ao;
  col += uWash * (sheen * 0.28 + spec * 0.12);
  col += (hash(p + uSeed) - 0.5) * 0.02;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

const DDM_CSS = `
.ddm-root { position: relative; width: 100%; overflow: hidden; isolation: isolate; touch-action: pan-y; }
.ddm-root canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; max-width: none; }
.ddm-fallback {
  position: absolute; inset: 0;
  background:
    radial-gradient(120% 90% at 50% 40%, rgba(52, 68, 91, 0.95), rgba(16, 29, 48, 0.98) 55%, rgba(8, 15, 27, 1)),
    repeating-linear-gradient(90deg, rgba(223, 186, 115, 0.04) 0 2px, transparent 2px 28px);
}
.ddm-over { position: relative; z-index: 2; height: 100%; pointer-events: none; }
.ddm-over a, .ddm-over button, .ddm-over [data-interactive] { pointer-events: auto; }
`

export default function DistressedDenim({
  preset = "velvet",
  palette,
  thread = 2.4,
  folds = 0.65,
  fade = 0.5,
  rips = 0,
  interactive = true,
  seed = 7,
  children,
  height = "100%",
  className = "",
  onTearProgress,
  revealed = false,
}: DistressedDenimProps) {
  const colors = { ...(PRESETS[preset] || PRESETS.velvet), ...(palette || {}) }
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const [failed, setFailed] = React.useState(false)
  const opts = React.useRef({ thread, fade, interactive })
  opts.current = { thread, fade, interactive }
  const onTearProgressRef = React.useRef(onTearProgress)
  onTearProgressRef.current = onTearProgress

  const key = [colors.deep, colors.indigo, colors.wash, colors.weft, colors.under, rips, seed, folds].join("|")

  React.useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return

    // Initialize WebGL with alpha: true to allow underlying layers to show through cuts
    const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: false })
    if (!gl) {
      setFailed(true)
      return
    }

    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)
      if (!s) return null
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
    }

    const vs = compile(gl.VERTEX_SHADER, VERT)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG)
    const program = gl.createProgram()
    if (!vs || !fs || !program) {
      setFailed(true)
      return
    }

    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFailed(true)
      return
    }
    gl.useProgram(program)

    const U: { [k: string]: WebGLUniformLocation | null } = {}
    for (const name of ["uRes", "uThread", "uFade", "uSeed", "uAmp", "uLight", "uDeep", "uIndigo", "uWash", "uWeft"]) {
      U[name] = gl.getUniformLocation(program, name)
    }

    const fallback = [0.06, 0.11, 0.19]
    gl.uniform3fv(U.uDeep, ddmHex(colors.deep, fallback))
    gl.uniform3fv(U.uIndigo, ddmHex(colors.indigo, [0.06, 0.11, 0.19]))
    gl.uniform3fv(U.uWash, ddmHex(colors.wash, [0.2, 0.27, 0.36]))
    gl.uniform3fv(U.uWeft, ddmHex(colors.weft, [0.29, 0.35, 0.45]))
    gl.uniform1f(U.uSeed, (seed % 97) * 0.37)

    // Clear color is transparent so tears reveal underlying content
    gl.clearColor(0, 0, 0, 0)
    gl.enable(gl.DEPTH_TEST)
    gl.frontFace(gl.CW)

    const buf = {
      pos: gl.createBuffer(),
      nor: gl.createBuffer(),
      uv: gl.createBuffer(),
      fray: gl.createBuffer(),
      idx: gl.createBuffer(),
    }

    const attr = (name: string, b: WebGLBuffer | null, size: number) => {
      const loc = gl.getAttribLocation(program, name)
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
    }
    attr("aPos", buf.pos, 3)
    attr("aNor", buf.nor, 3)
    attr("aUv", buf.uv, 2)
    attr("aFray", buf.fray, 2)

    // Cloth mesh configuration
    let w = 1
    let h = 1
    let nx = 0
    let ny = 0
    let s = 10
    let amp = 0
    let pos = new Float32Array(0)
    let prev = new Float32Array(0)
    let home = new Float32Array(0)
    let nor = new Float32Array(0)
    let fray = new Float32Array(0)
    let pinned = new Uint8Array(0)
    let cA = new Int32Array(0)
    let cB = new Int32Array(0)
    let cR = new Float32Array(0)
    let alive = new Uint8Array(0)
    let offV = 0
    let offD = 0
    let hOff = 0
    let tris = 0
    let topo = true
    const rand = ddmRandom(seed * 31 + 5)
    const pointer = { x: 0, y: 0, on: false }
    let drag: null | { x: number; y: number; moved: boolean } = null
    let still = 0
    let raf = 0
    let visible = true

    const build = () => {
      s = ddmSpacing(w, h, 14000)
      const mx = w * 0.1 + 2 * s
      const top = -2 * s
      nx = Math.ceil((w + 2 * mx) / s) + 1
      ny = Math.ceil((h * 1.25 - top) / s) + 1
      const n = nx * ny
      amp = Math.max(0, Math.min(1, folds)) * Math.min(150, w * 0.085 + 24)
      pos = new Float32Array(n * 3)
      prev = new Float32Array(n * 3)
      home = new Float32Array(n)
      nor = new Float32Array(n * 3)
      fray = new Float32Array(n * 2)
      pinned = new Uint8Array(n)
      const uv = new Float32Array(n * 2)
      const k = (seed % 97) * 0.61

      // Soft vertical drapes & velvet folds
      const fold = (x: number, y: number) =>
        amp *
        (0.62 * Math.sin(x / 120 + k + Math.sin(y / 420 + k) * 0.6) +
          0.3 * Math.sin(x / 47 + k * 2 + y / 700) +
          0.14 * Math.sin(x / 19 + k * 3 + Math.sin(y / 160) * 1.5))

      for (let j = 0; j < ny; j++) {
        let u = 0
        for (let i = 0; i < nx; i++) {
          const p = j * nx + i
          const x = -mx + i * s
          const y = top + j * s
          const z = fold(x, y)
          if (i > 0) {
            const q = (p - 1) * 3
            u += Math.hypot(x - pos[q], z - pos[q + 2])
          }
          pos[p * 3] = prev[p * 3] = x
          pos[p * 3 + 1] = prev[p * 3 + 1] = y
          pos[p * 3 + 2] = prev[p * 3 + 2] = z
          home[p] = z
          uv[p * 2] = u
          uv[p * 2 + 1] = j * s
          pinned[p] = j === 0 || j === ny - 1 ? 1 : 0
        }
      }

      const nc = nx * (ny - 1) + (nx - 1) * ny + (nx - 1) * (ny - 1)
      cA = new Int32Array(nc)
      cB = new Int32Array(nc)
      cR = new Float32Array(nc)
      alive = new Uint8Array(nc).fill(1)
      let c = 0
      const link = (a: number, b: number) => {
        cA[c] = a
        cB[c] = b
        cR[c] = Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2])
        c++
      }
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx; i++) link(j * nx + i, (j + 1) * nx + i)
      offV = 0
      const offH = c
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx - 1; i++) link(j * nx + i, j * nx + i + 1)
      offD = c
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) link(j * nx + i, (j + 1) * nx + i + 1)
      hOff = offH

      gl.bindBuffer(gl.ARRAY_BUFFER, buf.uv)
      gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW)
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.pos)
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW)
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.nor)
      gl.bufferData(gl.ARRAY_BUFFER, nor, gl.DYNAMIC_DRAW)
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.fray)
      gl.bufferData(gl.ARRAY_BUFFER, fray, gl.DYNAMIC_DRAW)
      topo = true
    }

    const vIdx = (i: number, j: number) => offV + j * nx + i
    const hIdx = (i: number, j: number) => hOff + j * (nx - 1) + i
    const dIdx = (i: number, j: number) => offD + j * (nx - 1) + i

    // Tear thread cut execution
    const cut = (ax: number, ay: number, bx: number, by: number, r: number) => {
      let any = false
      const sl = Math.hypot(bx - ax, by - ay)
      const weftBreak = sl > 0 ? 0.2 + (0.75 * Math.abs(by - ay)) / sl : 0.45
      for (let c = 0; c < alive.length; c++) {
        if (!alive[c]) continue
        const a = cA[c] * 3
        const b = cB[c] * 3
        if (pinned[cA[c]] && pinned[cB[c]]) continue
        const weft = c >= hOff && c < offD
        if (ddmSegDist((pos[a] + pos[b]) / 2, (pos[a + 1] + pos[b + 1]) / 2, ax, ay, bx, by) < (weft ? r : r * 1.6)) {
          if (weft && rand() > weftBreak) continue
          alive[c] = 0
          any = true
        }
      }
      if (!any) return

      const dx = bx - ax
      const dy = by - ay
      const len = Math.hypot(dx, dy) || 1
      const px = -dy / len
      const py = dx / len
      for (let p = 0; p < nx * ny; p++) {
        if (pinned[p]) continue
        const q = p * 3
        const d = ddmSegDist(pos[q], pos[q + 1], ax, ay, bx, by)
        if (d > r * 2.4) continue
        const side = (pos[q] - ax) * px + (pos[q + 1] - ay) * py
        const sign = len > 1 ? (side < 0 ? -1 : 1) : 0
        const rx = len > 1 ? px * sign : pos[q] - ax
        const ry = len > 1 ? py * sign : pos[q + 1] - ay
        const rl = Math.hypot(rx, ry) || 1
        const f = (1 - d / (r * 2.4)) * 1.6
        prev[q] -= (rx / rl) * f
        prev[q + 1] -= (ry / rl) * f
      }
      topo = true
      still = 0
    }

    const step = () => {
      const n = nx * ny
      const g = 0.025
      const press = pointer.on && !reduced
      const R = Math.max(70, s * 7)
      let moving = 0
      for (let p = 0; p < n; p++) {
        if (pinned[p]) continue
        const q = p * 3
        const vx = (pos[q] - prev[q]) * 0.985
        const vy = (pos[q + 1] - prev[q + 1]) * 0.985
        const vz = (pos[q + 2] - prev[q + 2]) * 0.985
        prev[q] = pos[q]
        prev[q + 1] = pos[q + 1]
        prev[q + 2] = pos[q + 2]
        pos[q] += vx
        pos[q + 1] += vy + g
        pos[q + 2] += vz + (home[p] - pos[q + 2]) * 0.004
        if (press) {
          const dx = pos[q] - pointer.x
          const dy = pos[q + 1] - pointer.y
          const d2 = dx * dx + dy * dy
          if (d2 < R * R) {
            const fall = 1 - Math.sqrt(d2) / R
            const target = home[p] - fall * fall * (amp * 0.9 + 18)
            if (pos[q + 2] > target) pos[q + 2] += (target - pos[q + 2]) * 0.18
          }
        }
        const m = Math.abs(vx) + Math.abs(vy) + Math.abs(vz)
        if (m > moving) moving = m
      }
      const isMobilePerf = window.innerWidth <= 768
      const solverIters = isMobilePerf ? 4 : 12
      for (let it = 0; it < solverIters; it++) {
        for (let c = 0; c < alive.length; c++) {
          if (!alive[c]) continue
          const a = cA[c]
          const b = cB[c]
          const ia = a * 3
          const ib = b * 3
          const dx = pos[ib] - pos[ia]
          const dy = pos[ib + 1] - pos[ia + 1]
          const dz = pos[ib + 2] - pos[ia + 2]
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6
          const r = cR[c]
          const wa = pinned[a] ? 0 : 1
          const wb = pinned[b] ? 0 : 1
          const ws = wa + wb
          if (!ws) continue
          const k = (d - r) / d / ws
          pos[ia] += dx * k * wa
          pos[ia + 1] += dy * k * wa
          pos[ia + 2] += dz * k * wa
          pos[ib] -= dx * k * wb
          pos[ib + 1] -= dy * k * wb
          pos[ib + 2] -= dz * k * wb
        }
      }
      return moving
    }

    const normals = () => {
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const l = (j * nx + Math.max(0, i - 1)) * 3
          const r = (j * nx + Math.min(nx - 1, i + 1)) * 3
          const u = (Math.max(0, j - 1) * nx + i) * 3
          const d = (Math.min(ny - 1, j + 1) * nx + i) * 3
          const ax = pos[r] - pos[l]
          const ay = pos[r + 1] - pos[l + 1]
          const az = pos[r + 2] - pos[l + 2]
          const bx = pos[d] - pos[u]
          const by = pos[d + 1] - pos[u + 1]
          const bz = pos[d + 2] - pos[u + 2]
          const x = ay * bz - az * by
          const y = az * bx - ax * bz
          const z = ax * by - ay * bx
          const len = Math.hypot(x, y, z) || 1
          const q = (j * nx + i) * 3
          nor[q] = x / len
          nor[q + 1] = y / len
          nor[q + 2] = z / len
        }
      }
    }

    const retopo = () => {
      const index = new Uint16Array((nx - 1) * (ny - 1) * 6)
      tris = 0
      for (let j = 0; j < ny - 1; j++) {
        for (let i = 0; i < nx - 1; i++) {
          const a = j * nx + i
          const dg = alive[dIdx(i, j)]
          if (dg && alive[hIdx(i, j)] && alive[vIdx(i + 1, j)]) {
            index[tris++] = a
            index[tris++] = a + 1
            index[tris++] = a + nx + 1
          }
          if (dg && alive[vIdx(i, j)] && alive[hIdx(i, j + 1)]) {
            index[tris++] = a
            index[tris++] = a + nx + 1
            index[tris++] = a + nx
          }
        }
      }

      // Calculate tear progress ratio accurately from exposed mesh triangles
      const maxTris = (nx - 1) * (ny - 1) * 6
      const activeFraction = maxTris > 0 ? tris / maxTris : 1
      const progress = Math.max(0, Math.min(1, 1 - activeFraction))
      if (onTearProgressRef.current) {
        onTearProgressRef.current(progress)
      }

      const n = nx * ny
      const deg = new Float32Array(n)
      const broke = new Float32Array(n)
      for (let c = 0; c < alive.length; c++) {
        deg[cA[c]]++
        deg[cB[c]]++
        if (!alive[c]) {
          broke[cA[c]]++
          broke[cB[c]]++
        }
      }
      const sharp = new Float32Array(n)
      for (let p = 0; p < n; p++) sharp[p] = Math.min(1, (broke[p] / (deg[p] || 1)) * 2.2)
      let wear = sharp
      for (let pass = 0; pass < 3; pass++) {
        const out = new Float32Array(n)
        for (let j = 0; j < ny; j++) {
          for (let i = 0; i < nx; i++) {
            const p = j * nx + i
            let sum = wear[p] * 2
            let cnt = 2
            if (i > 0) {
              sum += wear[p - 1]
              cnt++
            }
            if (i < nx - 1) {
              sum += wear[p + 1]
              cnt++
            }
            if (j > 0) {
              sum += wear[p - nx]
              cnt++
            }
            if (j < ny - 1) {
              sum += wear[p + nx]
              cnt++
            }
            out[p] = Math.max(wear[p], (sum / cnt) * 1.15)
          }
        }
        wear = out
      }
      for (let p = 0; p < n; p++) {
        fray[p * 2] = sharp[p]
        fray[p * 2 + 1] = wear[p]
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.fray)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, fray)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.idx)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index.subarray(0, tris), gl.DYNAMIC_DRAW)
      topo = false
    }

    const render = () => {
      if (topo) retopo()
      normals()
      const o = opts.current
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform2f(U.uRes, w, h)
      gl.uniform1f(U.uThread, Math.max(1.5, Math.min(10, o.thread)))
      gl.uniform1f(U.uFade, Math.max(0, Math.min(1, o.fade)))
      gl.uniform1f(U.uAmp, amp)
      const lx = pointer.on ? (pointer.x / w - 0.5) * 0.5 : 0
      gl.uniform2f(U.uLight, -0.7 + lx, -0.55)
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.pos)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos)
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.nor)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, nor)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.idx)
      gl.drawElements(gl.TRIANGLES, tris, gl.UNSIGNED_SHORT, 0)
    }

    const frame = () => {
      raf = 0
      if (!visible) return
      const moving = window.innerWidth <= 768 ? step() : Math.max(step(), step())
      render()
      still = moving < 0.03 && !pointer.on ? still + 1 : 0
      if (still < (window.innerWidth <= 768 ? 24 : 40)) raf = requestAnimationFrame(frame)
    }

    function wake() {
      still = 0
      if (!raf && visible) raf = requestAnimationFrame(frame)
    }

    const resize = () => {
      const rect = root.getBoundingClientRect()
      const nw = Math.max(1, Math.round(rect.width))
      const nh = Math.max(1, Math.round(rect.height))
      const dpr =
        window.innerWidth <= 768
          ? Math.min(window.devicePixelRatio || 1, 1.25)
          : Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(nw * dpr)
      canvas.height = Math.round(nh * dpr)
      if (nw === w && nh === h) return render()
      w = nw
      h = nh
      build()
      if (rips > 0) {
        for (const sl of ddmSlashes(Math.min(24, rips), seed)) cut(sl[0] * w, sl[1] * h, sl[2] * w, sl[3] * h, s * 0.75)
        for (let i = 0; i < 160; i++) step()
      }
      render()
      wake()
    }

    const local = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect()
      return [e.clientX - b.left, e.clientY - b.top]
    }
    const onMove = (e: PointerEvent) => {
      const p = local(e)
      pointer.x = p[0]
      pointer.y = p[1]
      pointer.on = true
      if (drag && opts.current.interactive) {
        if (Math.hypot(p[0] - drag.x, p[1] - drag.y) > s * 0.5) {
          cut(drag.x, drag.y, p[0], p[1], s * 1.35)
          drag = { x: p[0], y: p[1], moved: true }
        }
      }
      wake()
    }
    const onDown = (e: PointerEvent) => {
      if (!opts.current.interactive) return
      if ((e.target as HTMLElement).closest("a,button,input,textarea,select,[data-interactive]")) return
      const p = local(e)
      drag = { x: p[0], y: p[1], moved: false }
      wake()
    }
    const onUp = () => {
      if (drag && !drag.moved) cut(drag.x, drag.y, drag.x, drag.y, s * 0.9)
      drag = null
      wake()
    }
    const onLeave = () => {
      drag = null
      pointer.on = false
      wake()
    }

    const lost = (ev: Event) => {
      ev.preventDefault()
      cancelAnimationFrame(raf)
      raf = 0
      setFailed(true)
    }

    canvas.addEventListener("webglcontextlost", lost)
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerdown", onDown)
    window.addEventListener("pointerup", onUp)
    root.addEventListener("pointerleave", onLeave)

    const ro = new ResizeObserver(resize)
    ro.observe(root)
    const io = new IntersectionObserver((entries) => {
      visible = entries[0] ? entries[0].isIntersecting : true
      if (visible) wake()
    })
    io.observe(root)
    resize()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener("webglcontextlost", lost)
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      root.removeEventListener("pointerleave", onLeave)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      for (const b of Object.values(buf)) gl.deleteBuffer(b)
    }
  }, [key])

  return (
    <div
      ref={rootRef}
      className={`ddm-root ${className}`}
      style={
        {
          height,
          background: "transparent",
          opacity: revealed ? 0 : 1,
          pointerEvents: revealed ? "none" : "auto",
          transition: "opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1)",
          "--ddm-deep": colors.deep,
          "--ddm-indigo": colors.indigo,
          "--ddm-wash": colors.wash,
        } as React.CSSProperties
      }
      role="img"
      aria-label="Archival velvet cloth covering the Mayuri Veena collectible. Drag across it to tear and reveal the instrument."
    >
      <style>{DDM_CSS}</style>
      {failed ? (
        <div
          className="ddm-fallback"
          style={{
            opacity: revealed ? 0 : 1,
            transition: "opacity 1.2s ease",
          }}
          aria-hidden="true"
        />
      ) : (
        <canvas ref={canvasRef} aria-hidden="true" />
      )}
      {children ? <div className="ddm-over">{children}</div> : null}
    </div>
  )
}
