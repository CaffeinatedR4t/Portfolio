// Exact port of public/3D ASCII [ ] – X-axis spin.html (sideways spin only).
import { renderAsciiHeart } from './asciiHeart.js'
import { interpolateGlyph } from './asciiHero.js'
export const PRELOADER_DURATION_MS = 2000
export const PRELOADER_FADE_MS = 400

const W = 90
const H = 36
const RAMP = ' .,:;-=+*#%@'
const T = 0.3
const BOXES = [
  [-1.89, 0, 0, 0.24, 2.0, T], [-1.53, 1.76, 0, 0.6, 0.24, T], [-1.53, -1.76, 0, 0.6, 0.24, T],
  [1.89, 0, 0, 0.24, 2.0, T], [1.53, 1.76, 0, 0.6, 0.24, T], [1.53, -1.76, 0, 0.6, 0.24, T],
]

function buildPoints() {
  const pts = []
  const st = 0.07
  for (const [cx, cy, cz, hx, hy, hz] of BOXES) {
    const h = [hx, hy, hz]
    const c = [cx, cy, cz]
    for (let a = 0; a < 3; a++) {
      for (const sg of [-1, 1]) {
        const b = (a + 1) % 3
        const d = (a + 2) % 3
        for (let u = -h[b]; u <= h[b] + 1e-6; u += st) {
          for (let v = -h[d]; v <= h[d] + 1e-6; v += st) {
            const p = [0, 0, 0]
            const n = [0, 0, 0]
            p[a] = c[a] + sg * h[a]
            p[b] = c[b] + u
            p[d] = c[d] + v
            n[a] = sg
            pts.push([p[0], p[1], p[2], n[0], n[1], n[2]])
          }
        }
      }
    }
  }
  return pts
}

const POINTS = buildPoints()
const LIGHT = (() => {
  const L = [0.3, -0.5, -1]
  const ll = Math.hypot(...L)
  return [L[0] / ll, L[1] / ll, L[2] / ll]
})()

const RADIANS_PER_MS = 0.0009
const TAU = Math.PI * 2

// Shared clock so every spinner instance stays in phase, even after a speed change.
let speed = 1
let baseAngle = 0
let baseTime = 0

export function getSpinnerAngle(now = performance.now()) {
  return (baseAngle + (now - baseTime) * RADIANS_PER_MS * speed) % TAU
}

export function setSpinnerSpeed(nextSpeed, now = performance.now()) {
  baseAngle = getSpinnerAngle(now)
  baseTime = now
  speed = nextSpeed
}

const LOGO_CLICK_TARGET = 6
const LOGO_CLICK_GAP_MS = 800
let logoClicks = 0
let lastLogoClick = -Infinity
let heartStartedAt = null
const LOGO_MORPH_MS = 2000
const LOGO_CONTRACT_MS = 600

export function getLogoAppearance(now = performance.now(), reducedMotion = false) {
  if (heartStartedAt === null) return { shape: 'brackets', progress: 0 }
  const elapsed = Math.max(0, now - heartStartedAt)
  if (!reducedMotion && elapsed < LOGO_CONTRACT_MS) {
    const time = elapsed / LOGO_CONTRACT_MS
    return { shape: 'contract', progress: time * time * (3 - 2 * time) }
  }
  const time = Math.min(1, Math.max(0, (elapsed - LOGO_CONTRACT_MS) / (LOGO_MORPH_MS - LOGO_CONTRACT_MS)))
  const progress = reducedMotion ? 1 : 1 - (1 - time) ** 2
  return { shape: progress === 1 ? 'heart' : 'morph', progress }
}

export function getLogoColorRuns(text, progress) {
  const runs = []
  for (let index = 0; index < text.length; index++) {
    const x = index % (W + 1)
    const y = Math.floor(index / (W + 1))
    const distance = Math.hypot((x - (W - 1) / 2) / (W / 2), (y - (H - 1) / 2) / (H / 2)) / Math.SQRT2
    const noise = ((x * 17 + y * 31) % 19) / 190
    const purple = progress >= 1 || (progress > 0 && distance + noise < progress)
    const previous = runs.at(-1)
    if (previous?.purple === purple) previous.text += text[index]
    else runs.push({ purple, text: text[index] })
  }
  return runs
}

export function morphAsciiFrames(from, to, progress) {
  if (progress <= 0) return from
  if (progress >= 1) return to
  return [...from].map((glyph, index) => glyph === '\n' ? '\n'
    : interpolateGlyph(glyph, to[index], progress)).join('')
}

// Returns true on the 6th click in a row.
export function registerLogoClick(now = performance.now()) {
  if (heartStartedAt !== null) return true
  logoClicks = now - lastLogoClick <= LOGO_CLICK_GAP_MS ? logoClicks + 1 : 1
  lastLogoClick = now
  if (logoClicks < LOGO_CLICK_TARGET) return false
  heartStartedAt = now
  return true
}

export function resetSpinnerEasterEgg() {
  heartStartedAt = null
  logoClicks = 0
  lastLogoClick = -Infinity
  if (speed !== 1) setSpinnerSpeed(1)
}

export function renderAsciiBrackets(angle, scale = 1) {
const ca = Math.cos(angle)
const sa = Math.sin(angle)
const buf = new Array(W * H).fill(' ')
const zb = new Float32Array(W * H).fill(1e9)
const K = 9
const sc = 7.2 * scale

for (const [x, y, z, nx, ny, nz] of POINTS) {
  // mode === "side" — X-axis / sideways spin from the HTML demo
  const x2 = x * ca - z * sa
  const y2 = y
  const z2 = x * sa + z * ca
  const nx2 = nx * ca - nz * sa
  const ny2 = ny
  const nz2 = nx * sa + nz * ca
  const zz = z2 + K
  // monospace chars are ~1.7x taller than wide
  const sx = Math.round(W / 2 + x2 * sc * K / zz * 1.7)
  const sy = Math.round(H / 2 - y2 * sc * K / zz)
  if (sx < 0 || sx >= W || sy < 0 || sy >= H) continue
  const i = sy * W + sx
  if (zz >= zb[i]) continue
  zb[i] = zz
  const lum = Math.max(0, nx2 * LIGHT[0] + ny2 * LIGHT[1] + nz2 * LIGHT[2])
  const k = Math.min(RAMP.length - 1, Math.floor((0.12 + 0.88 * lum) * RAMP.length))
  buf[i] = RAMP[k]
}

let s = ''
for (let r = 0; r < H; r++) s += buf.slice(r * W, (r + 1) * W).join('') + '\n'
  return s
}

export function mountAsciiBracketSpinner(preEl, { easterEgg = false, shape = 'brackets' } = {}) {
  if (!preEl) return () => {}
  let rafId = 0
  let alive = true
  let lastTick = -1
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

  const frame = () => {
    if (!alive) return
    if (!document.hidden && preEl.getClientRects().length > 0) {
      const now = performance.now()
      const appearance = easterEgg ? getLogoAppearance(now, reducedMotion.matches) : { shape, progress: shape === 'heart' ? 1 : 0 }
      preEl.style.opacity = '1'
      preEl.dataset.shape = appearance.shape
      preEl.style.color = appearance.shape === 'heart' ? '#b266ff' : ''
      const angle = reducedMotion.matches ? 0 : getSpinnerAngle(now)
      const tick = reducedMotion.matches ? appearance.shape : Math.floor(now / (1000 / 30))
      if (tick !== lastTick) {
        if (appearance.shape === 'morph') {
          const brackets = renderAsciiBrackets(angle, 0.2)
          const heart = renderAsciiHeart(angle, 0.2 + 0.8 * appearance.progress)
          const text = morphAsciiFrames(brackets, heart, appearance.progress)
          const fragment = document.createDocumentFragment()
          for (const run of getLogoColorRuns(text, appearance.progress ** 2)) {
            const span = document.createElement('span')
            span.style.color = run.purple ? '#b266ff' : '#ffffff'
            span.textContent = run.text
            fragment.append(span)
          }
          preEl.replaceChildren(fragment)
        } else {
          preEl.textContent = appearance.shape === 'heart' ? renderAsciiHeart(angle)
            : renderAsciiBrackets(angle, appearance.shape === 'contract' ? 1 - 0.8 * appearance.progress : 1)
        }
        lastTick = tick
      }
    }
    rafId = requestAnimationFrame(frame)
  }

  frame()
  return () => {
    alive = false
    cancelAnimationFrame(rafId)
  }
}
