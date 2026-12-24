"use client"

import * as React from "react"

export interface MusicalClothProps {
  /** Indian classical musical notation string */
  text?: string
  columns?: number
  rows?: number
  curtainWidth?: number
  curtainHeight?: number
  hang?: "rod" | "loops" | "corners"
  gravity?: number
  damping?: number
  stretch?: number
  iterations?: number
  wind?: number
  intro?: boolean
  folds?: boolean
  pointerRadius?: number
  pointerStrength?: number
  inkColor?: string
  accentColor?: string
  rodColor?: string
  fontFamily?: string
  fontWeight?: number | string
  height?: string
  className?: string
  soundEnabled?: boolean
  onToggleSound?: (enabled: boolean) => void
  showInternalSoundButton?: boolean
}

const DEFAULT_SARGAM = "सा रे ग म प ध नि सा ♪ ♫ ♬ "

// #region Cloth Physics (Verlet Integration)
type Cloth = {
  cols: number
  rows: number
  x: Float64Array
  y: Float64Array
  px: Float64Array
  py: Float64Array
  pin: Uint8Array
  a: Int32Array
  b: Int32Array
  rest: Float64Array
  lo: Float64Array
  hi: Float64Array
  alive: Uint8Array
  down: Int32Array
  right: Int32Array
}

function isHook(c: number, cols: number, hang: "rod" | "loops" | "corners") {
  if (hang === "corners") return c === 0 || c === cols - 1
  if (hang === "loops") return c % 4 === 0 || c === cols - 1
  return true
}

function buildCloth(cols: number, rows: number, cellW: number, cellH: number, hang: "rod" | "loops" | "corners", stretch: number): Cloth {
  const n = cols * rows
  const m = cols * (rows - 1) + (cols - 1) * rows
  const cl: Cloth = {
    cols,
    rows,
    x: new Float64Array(n),
    y: new Float64Array(n),
    px: new Float64Array(n),
    py: new Float64Array(n),
    pin: new Uint8Array(n),
    a: new Int32Array(m),
    b: new Int32Array(m),
    rest: new Float64Array(m),
    lo: new Float64Array(m),
    hi: new Float64Array(m),
    alive: new Uint8Array(m).fill(1),
    down: new Int32Array(n).fill(-1),
    right: new Int32Array(n).fill(-1),
  }

  let k = 0
  const link = (i: number, j: number, rest: number, lo: number, hi: number) => {
    cl.a[k] = i
    cl.b[k] = j
    cl.rest[k] = rest
    cl.lo[k] = rest * lo
    cl.hi[k] = rest * hi
    return k++
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      cl.x[i] = cl.px[i] = c * cellW
      cl.y[i] = cl.py[i] = r * cellH
      cl.pin[i] = r === 0 && isHook(c, cols, hang) ? 1 : 0
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      if (r < rows - 1) cl.down[i] = link(i, i + cols, cellH, 0.02, stretch)
      if (c < cols - 1) cl.right[i] = link(i, i + 1, cellW, 0.6, r === 0 ? stretch : 3.5)
    }
  }

  return cl
}

function step(cl: Cloth, gravity: number, damping: number, wind: number, t: number) {
  const { cols, rows, x, y, px, py, pin } = cl
  for (let i = 0; i < x.length; i++) {
    if (pin[i]) continue
    const vx = (x[i] - px[i]) * damping
    const vy = (y[i] - py[i]) * damping
    px[i] = x[i]
    py[i] = y[i]
    let fx = 0
    if (wind) {
      const c = i % cols
      const r = (i - c) / cols
      // Gentle breathing wave
      fx = wind * 0.015 * (r / rows) * (0.6 + 0.4 * Math.sin(t * 0.9 + c * 0.18 - r * 0.05))
    }
    x[i] += vx + fx
    y[i] += vy + gravity
  }
}

function relax(cl: Cloth, iterations: number) {
  const { x, y, pin, a, b, rest, lo, hi, alive } = cl
  for (let it = 0; it < iterations; it++) {
    for (let k = 0; k < a.length; k++) {
      if (!alive[k]) continue
      const i = a[k]
      const j = b[k]
      const dx = x[j] - x[i]
      const dy = y[j] - y[i]
      const d = Math.hypot(dx, dy)
      if (d === 0) continue

      let target = 0
      if (d < lo[k]) target = lo[k]
      else if (d > hi[k]) target = hi[k]
      else continue

      const f = (target - d) / d / 2
      const ox = dx * f
      const oy = dy * f
      if (!pin[i]) {
        x[i] -= ox
        y[i] -= oy
      }
      if (!pin[j]) {
        x[j] += ox
        y[j] += oy
      }
    }
  }
}

function push(cl: Cloth, mx: number, my: number, radius: number, strength: number, dx: number, dy: number) {
  const { x, y, pin } = cl
  const r2 = radius * radius
  for (let i = 0; i < x.length; i++) {
    if (pin[i]) continue
    const ex = x[i] - mx
    const ey = y[i] - my
    const ls = ex * ex + ey * ey
    if (ls >= r2) continue
    const f = smoothstep(r2, -0.3 * r2, ls)
    const d = Math.sqrt(ls) || 1
    x[i] += (ex / d) * f * strength * 0.65 + dx * f * 0.18
    y[i] += (ey / d) * f * strength * 0.65 + dy * f * 0.18
  }
}

function nearest(cl: Cloth, mx: number, my: number, radius: number) {
  let best = -1
  let bd = radius * radius
  for (let i = 0; i < cl.x.length; i++) {
    const d = (cl.x[i] - mx) ** 2 + (cl.y[i] - my) ** 2
    if (d < bd) {
      bd = d
      best = i
    }
  }
  return best
}

function fold(cl: Cloth, i: number) {
  const { x, y, a, b, rest, alive, right, cols } = cl
  let sum = 0
  let n = 0
  const c = i % cols
  const ls = [right[i], c > 0 ? right[i - 1] : -1]
  for (const l of ls) {
    if (l < 0 || !alive[l]) continue
    sum += Math.hypot(x[b[l]] - x[a[l]], y[b[l]] - y[a[l]]) / rest[l]
    n++
  }
  return n ? sum / n : 1
}

function bunch(cl: Cloth, k: number) {
  const { cols, x, y, px, py, pin } = cl
  for (let i = cols; i < x.length; i++) {
    if (pin[i]) continue
    const top = i % cols
    y[i] = py[i] = y[top] + (y[i] - y[top]) * k
    px[i] = x[i]
  }
}

function smoothstep(edge0: number, edge1: number, v: number) {
  const t = Math.min(1, Math.max(0, (v - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}
// #endregion

// #region Web Audio Chime Resonance
class MusicalChimeSynth {
  private ctx: AudioContext | null = null
  private lastPlayTime = 0
  private enabled = true

  constructor(enabled = true) {
    this.enabled = enabled
  }

  public setEnabled(val: boolean) {
    this.enabled = val
    if (val && !this.ctx) {
      this.initCtx()
    }
  }

  private initCtx() {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioContextClass) {
        this.ctx = new AudioContextClass()
      }
    } catch {
      // Audio not permitted or supported
    }
  }

  public playTinkle(velocity = 0.5) {
    if (!this.enabled) return
    const now = Date.now()
    if (now - this.lastPlayTime < 180) return // Limit chime density
    this.lastPlayTime = now

    if (!this.ctx) {
      this.initCtx()
    }
    if (!this.ctx) return

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {})
    }

    const t = this.ctx.currentTime

    // Indian classical tanpura / bell harmonics (E4 base notes: Sa, Pa, high Sa)
    const pitches = [659.25, 830.61, 987.77, 1318.51, 1661.22, 1975.53]
    const freq = pitches[Math.floor(Math.random() * pitches.length)]

    // Fundamental metallic bell oscillator
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    // Overtone shimmer oscillator
    const overtone = this.ctx.createOscillator()
    const overtoneGain = this.ctx.createGain()

    osc.type = "sine"
    osc.frequency.setValueAtTime(freq, t)

    overtone.type = "triangle"
    overtone.frequency.setValueAtTime(freq * 2.76, t) // metallic inharmonic ratio

    const vol = Math.min(0.12, Math.max(0.015, velocity * 0.08))
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.linearRampToValueAtTime(vol, t + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2)

    overtoneGain.gain.setValueAtTime(0.0001, t)
    overtoneGain.gain.linearRampToValueAtTime(vol * 0.35, t + 0.01)
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6)

    osc.connect(gain)
    overtone.connect(overtoneGain)
    gain.connect(this.ctx.destination)
    overtoneGain.connect(this.ctx.destination)

    osc.start(t)
    overtone.start(t)
    osc.stop(t + 1.3)
    overtone.stop(t + 0.7)
  }
}
// #endregion

type Atlas = { size: number; ink: HTMLCanvasElement[]; tint: HTMLCanvasElement[] }

function buildAtlas(chars: string[], fontSize: number, font: string, ink: string, accent: string, dpr: number): Atlas {
  const size = Math.ceil(fontSize * 1.5)
  const draw = (ch: string, color: string) => {
    const c = document.createElement("canvas")
    c.width = c.height = Math.ceil(size * dpr)
    const g = c.getContext("2d")
    if (!g) return c
    g.scale(dpr, dpr)
    g.font = font
    g.textAlign = "center"
    g.textBaseline = "middle"
    g.fillStyle = color
    g.fillText(ch, size / 2, size / 2)
    return c
  }
  return {
    size,
    ink: chars.map((ch) => draw(ch, ink)),
    tint: accent ? chars.map((ch) => draw(ch, accent)) : [],
  }
}

export default function MusicalCloth({
  text = DEFAULT_SARGAM,
  columns = 24,
  rows = 36,
  curtainWidth = 520,
  curtainHeight = 540,
  hang = "loops",
  gravity = 0.16,
  damping = 0.988,
  stretch = 1.08,
  iterations = 4,
  wind = 0.18,
  intro = true,
  folds = true,
  pointerRadius = 80,
  pointerStrength = 3.6,
  inkColor = "#E8DDC8", // Warm ivory
  accentColor = "#A98B58", // Muted antique brass
  rodColor = "#A98B58",
  fontFamily = "'Noto Sans Devanagari', 'Devanagari Sangam MN', 'Kohinoor Devanagari', 'Cinzel', 'Cormorant Garamond', serif, sans-serif",
  fontWeight = 500,
  height = "clamp(340px, calc(100dvh - 330px), 540px)",
  className = "",
  soundEnabled = true,
  onToggleSound,
  showInternalSoundButton = false,
}: MusicalClothProps) {
  const rootRef = React.useRef<HTMLElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const [internalSound, setInternalSound] = React.useState(soundEnabled)
  const [hasInteracted, setHasInteracted] = React.useState(false)
  const chimeSynth = React.useRef<MusicalChimeSynth | null>(null)

  // Sync internal sound state with prop
  React.useEffect(() => {
    setInternalSound(soundEnabled)
    if (chimeSynth.current) {
      chimeSynth.current.setEnabled(soundEnabled)
    }
  }, [soundEnabled])

  // Instantiate chime synth
  React.useEffect(() => {
    chimeSynth.current = new MusicalChimeSynth(internalSound)
  }, [internalSound])

  const toggleSound = () => {
    const next = !internalSound
    setInternalSound(next)
    if (chimeSynth.current) chimeSynth.current.setEnabled(next)
    if (onToggleSound) onToggleSound(next)
  }

  const cols = Math.max(2, Math.round(columns))
  const rws = Math.max(2, Math.round(rows))

  React.useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!root || !canvas || !ctx) return

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const woven = text.replace(/\s+/g, " ") || " "
    const chars = [...new Set(woven)].filter((ch) => ch !== " ")
    const charIndex = new Map(chars.map((ch, i) => [ch, i]))

    let W = 0
    let H = 0
    let dpr = 1
    let ox = 0
    let oy = 0
    let cw = 0
    let chh = 0
    let cell = 0
    let fontSize = 14
    let cl = buildCloth(cols, rws, 1, 1, hang, stretch)
    let glyph = new Int16Array(0)
    let atlas: Atlas | null = null

    let grabbed = -1
    let gx = 0
    let gy = 0
    let hovering = false
    let mx = 0
    let my = 0
    let lastMx = 0
    let lastMy = 0
    let t = 0
    let acc = 0
    let last = 0
    let raf = 0
    let visible = true

    const rebuildAtlas = () => {
      const font = `${fontWeight} ${fontSize.toFixed(2)}px ${fontFamily}`
      atlas = buildAtlas(chars, fontSize, font, inkColor, accentColor, dpr)
    }

    const hangSheet = () => {
      cw = Math.max(120, Math.min(curtainWidth, W))
      chh = Math.max(160, Math.min(curtainHeight, H - 8))
      const cellW = cw / (cols - 1)
      const cellH = chh / (rws - 1)
      cell = Math.min(cellW, cellH)
      ox = (W - cw) / 2
      oy = 16
      cl = buildCloth(cols, rws, cellW, cellH, hang, stretch)
      glyph = new Int16Array(cols * rws)
      for (let r = 0; r < rws; r++) {
        for (let c = 0; c < cols; c++) {
          // Organic variation in individual strand lengths (wave modulation on hemlines)
          const variance = Math.sin(c * 0.45) * 0.08 + Math.cos(c * 0.85) * 0.05
          const strandMaxRow = Math.floor(rws * (0.89 + variance))
          if (r > strandMaxRow) {
            glyph[r * cols + c] = -1
          } else {
            const ch = woven[(c + r * cols) % woven.length]
            glyph[r * cols + c] = ch === " " ? -1 : (charIndex.get(ch) ?? -1)
          }
        }
      }
      grabbed = -1

      const fs = Math.max(10, cellH * 1.15)
      if (fs !== fontSize || !atlas) {
        fontSize = fs
        rebuildAtlas()
      }

      if (mq.matches) {
        for (let i = 0; i < 200; i++) {
          step(cl, gravity, damping, 0, t)
          relax(cl, iterations)
        }
      } else if (intro) {
        bunch(cl, 0.08)
      }
    }

    const tick = () => {
      const breeze = mq.matches ? 0 : wind
      if (grabbed >= 0) {
        cl.px[grabbed] = cl.x[grabbed]
        cl.py[grabbed] = cl.y[grabbed]
        cl.x[grabbed] = gx
        cl.y[grabbed] = gy
      }
      step(cl, gravity, damping, breeze, t)
      relax(cl, iterations)
      t += 1 / 60
    }

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (!atlas) return

      const { x, y, down, alive, a, b, rest, pin } = cl
      const size = atlas.size
      const half = size / 2
      const tinting = atlas.tint.length > 0
      const reach = pointerRadius
      const strain = Math.max(0.05, stretch * 0.6)

      // Antique Brass Suspension Rod
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const ry = oy - fontSize * 0.65

      // Fine antique gold suspension rod concealed beneath roof eaves
      const rodGrad = ctx.createLinearGradient(ox, ry, ox + cw, ry)
      rodGrad.addColorStop(0, "rgba(169, 139, 88, 0.2)")
      rodGrad.addColorStop(0.15, "rgba(169, 139, 88, 0.7)")
      rodGrad.addColorStop(0.5, "#dfba73")
      rodGrad.addColorStop(0.85, "rgba(169, 139, 88, 0.7)")
      rodGrad.addColorStop(1, "rgba(169, 139, 88, 0.2)")

      ctx.strokeStyle = rodGrad
      ctx.lineWidth = 1.5
      ctx.lineCap = "round"
      ctx.beginPath()
      ctx.moveTo(ox, ry)
      ctx.lineTo(ox + cw, ry)
      ctx.stroke()

      // Minimal brass hanging rings
      if (hang !== "rod") {
        ctx.lineWidth = 1.0
        ctx.strokeStyle = "rgba(169, 139, 88, 0.65)"
        for (let c = 0; c < cols; c++) {
          if (!isHook(c, cols, hang) || !pin[c]) continue
          ctx.beginPath()
          ctx.arc(x[c] + ox, ry + 2, Math.max(2.5, cell * 0.32), 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      // Render Each Sargam Character with realistic cloth draping
      for (let i = 0; i < glyph.length; i++) {
        const g = glyph[i]
        if (g < 0) continue

        let l = down[i]
        if (l < 0 || !alive[l]) l = i >= cols ? down[i - cols] : -1
        let cos = 1
        let sin = 0
        let tint = 0

        if (l >= 0 && alive[l]) {
          const dx = x[b[l]] - x[a[l]]
          const dy = y[b[l]] - y[a[l]]
          const d = Math.hypot(dx, dy)
          if (d > 0) {
            cos = dy / d
            sin = -dx / d
            if (tinting) tint = (d / rest[l] - stretch - 0.1) / strain
          }
        }

        if (tinting && hovering && grabbed < 0) {
          const pd = Math.hypot(x[i] - mx, y[i] - my)
          if (pd < reach) tint = Math.max(tint, (1 - pd / reach) * 0.85)
        }

        if (tinting && grabbed >= 0) {
          const pd = Math.hypot(x[i] - x[grabbed], y[i] - y[grabbed])
          if (pd < cell * 3.5) tint = Math.max(tint, 1 - pd / (cell * 3.5))
        }

        // Pleats squeeze characters and modulate illumination
        let sx = 1
        let sy = 1
        let light = 1
        if (folds) {
          const across = fold(cl, i)
          const along = l >= 0 && alive[l] ? (Math.hypot(x[b[l]] - x[a[l]], y[b[l]] - y[a[l]]) / rest[l]) * 1.1 : 1
          sx = Math.min(1, Math.max(0.35, across))
          sy = Math.min(1, Math.max(0.35, along))
          light = 0.35 + 0.65 * smoothstep(0.4, 0.95, Math.min(across, along))
        }

        const tx = x[i] + ox
        const ty = y[i] + oy
        ctx.setTransform(dpr * cos * sx, dpr * sin * sx, -dpr * sin * sy, dpr * cos * sy, dpr * tx, dpr * ty)

        if (tint > 0.02) {
          tint = Math.min(1, tint)
          ctx.globalAlpha = (1 - tint) * light
          ctx.drawImage(atlas.ink[g], -half, -half, size, size)
          ctx.globalAlpha = tint * Math.max(light, 0.7)
          ctx.drawImage(atlas.tint[g], -half, -half, size, size)
        } else {
          ctx.globalAlpha = light
          ctx.drawImage(atlas.ink[g], -half, -half, size, size)
        }
      }

      ctx.globalAlpha = 1
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible) {
        last = now
        return
      }
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
      last = now
      acc += dt
      let n = 0
      while (acc >= 1 / 60 && n < 4) {
        tick()
        acc -= 1 / 60
        n++
      }
      if (n === 4) acc = 0
      draw()
    }

    const resize = () => {
      const r = root.getBoundingClientRect()
      const w = Math.round(r.width)
      const h = Math.round(r.height)
      if (w === W && h === H) return
      W = w
      H = h
      const nd = Math.min(window.devicePixelRatio || 1, 2)
      const dprChanged = nd !== dpr
      dpr = nd
      canvas.width = Math.max(1, Math.round(W * dpr))
      canvas.height = Math.max(1, Math.round(H * dpr))
      canvas.style.width = W + "px"
      canvas.style.height = H + "px"
      if (dprChanged) atlas = null
      hangSheet()
      draw()
    }

    const local = (e: PointerEvent | MouseEvent) => {
      const r = canvas.getBoundingClientRect()
      return [e.clientX - r.left - ox, e.clientY - r.top - oy]
    }

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      setHasInteracted(true)
      const [px, py] = local(e)
      mx = lastMx = px
      my = lastMy = py
      const i = nearest(cl, px, py, Math.max(20, cell * 2))
      if (i < 0) return
      grabbed = i
      gx = px
      gy = py
      canvas.setPointerCapture(e.pointerId)
      canvas.style.cursor = "grabbing"

      // Trigger delicate chime pluck on interaction
      if (chimeSynth.current) {
        chimeSynth.current.playTinkle(0.7)
      }
    }

    const onMove = (e: PointerEvent) => {
      const [px, py] = local(e)
      hovering = true
      mx = px
      my = py

      const speed = Math.hypot(px - lastMx, py - lastMy)
      const isNearNotation = grabbed >= 0 || nearest(cl, px, py, pointerRadius) >= 0
      if (speed > 3.5 && isNearNotation && chimeSynth.current && Math.random() < 0.18) {
        chimeSynth.current.playTinkle(Math.min(1, speed / 12))
      }

      if (grabbed >= 0) {
        gx = px
        gy = py
      } else {
        push(cl, px, py, pointerRadius, pointerStrength, px - lastMx, py - lastMy)
        canvas.style.cursor = nearest(cl, px, py, Math.max(20, cell * 2)) >= 0 ? "grab" : "default"
      }
      lastMx = px
      lastMy = py
    }

    const release = () => {
      if (grabbed < 0) return
      const i = grabbed
      const vx = cl.x[i] - cl.px[i]
      const vy = cl.y[i] - cl.py[i]
      const v = Math.hypot(vx, vy)
      const cap = cell * 2.8
      if (v > cap) {
        cl.px[i] = cl.x[i] - (vx / v) * cap
        cl.py[i] = cl.y[i] - (vy / v) * cap
      }
      grabbed = -1
      canvas.style.cursor = "grab"
    }

    const onLeave = () => {
      hovering = false
    }

    const observer = new ResizeObserver(resize)
    observer.observe(root)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(root)

    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerup", release)
    canvas.addEventListener("pointercancel", release)
    canvas.addEventListener("pointerleave", onLeave)

    resize()
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      io.disconnect()
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerup", release)
      canvas.removeEventListener("pointercancel", release)
      canvas.removeEventListener("pointerleave", onLeave)
    }
  }, [text, cols, rws, hang, stretch, curtainWidth, curtainHeight, inkColor, accentColor, rodColor, fontFamily, fontWeight, intro, folds, gravity, damping, wind, pointerRadius, pointerStrength, iterations])

  return (
    <section
      ref={rootRef}
      tabIndex={0}
      aria-label="Interactive Indian Classical Musical Textile. Sargam notation suspended in air."
      className={"relative w-full select-none overflow-hidden outline-none " + className}
      style={{
        height,
        backgroundColor: "transparent",
        touchAction: "none",
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute left-0 top-0 block"
        style={{ touchAction: "none", maxWidth: "none" }}
      />
    </section>
  )
}
