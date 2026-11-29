// Pure helpers for the WORK page orbit (ported from cipher.tv's home scene).

export function getConstellationLayout(isMobile) {
  return isMobile
    ? { rx: 0.43, ry: 0.23, tilt: Math.PI / 6, planeHeight: 0.17 }
    : { rx: 0.58, ry: 0.32, tilt: Math.PI / 7, planeHeight: 0.21 }
}

// Arc-length lookup table so items keep even spacing along the tilted ellipse.
export function buildEllipseLUT(rx, ry, tilt, samples = 1000) {
  const lut = []
  let length = 0
  for (let i = 0; i <= samples; i++) {
    const angle = (i / samples) * Math.PI * 2
    const ex = Math.cos(angle) * rx
    const ey = Math.sin(angle) * ry
    const x = ex * Math.cos(tilt) - ey * Math.sin(tilt)
    const y = ex * Math.sin(tilt) + ey * Math.cos(tilt)
    if (i > 0) {
      const prev = lut[i - 1]
      length += Math.hypot(x - prev.x, y - prev.y)
    }
    lut.push({ x, y, length })
  }
  lut.forEach(point => { point.t = point.length / length })
  return lut
}

export function getEllipsePoint(lut, t) {
  const wrapped = ((t % 1) + 1) % 1
  let lo = 0
  let hi = lut.length - 1
  while (lo < hi - 1) {
    const mid = Math.floor((lo + hi) / 2)
    if (lut[mid].t < wrapped) lo = mid
    else hi = mid
  }
  const a = lut[lo]
  const b = lut[hi]
  const f = (wrapped - a.t) / (b.t - a.t)
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }
}

export function toConstellationWorks(projects) {
  return projects.map((project, i) => ({
    src: project.image,
    title: project.title,
    index: String(i + 1).padStart(3, '0'),
    path: project.path,
  }))
}

const SCRAMBLE_GLYPHS = 'ɔıdɥǝɹ'

// Swaps each changed character through a random glyph, in random order.
export function scrambleText(from, to, onUpdate) {
  const length = Math.max(from.length, to.length)
  const current = from.padEnd(length, ' ').split('')
  const target = to.padEnd(length, ' ').split('')
  const timeouts = []
  current
    .map((char, i) => (char !== ' ' || target[i] !== ' ' ? i : null))
    .filter(i => i !== null)
    .sort(() => Math.random() - 0.5)
    .forEach((i, order) => {
      const delay = order * (30 + Math.random() * 25)
      timeouts.push(setTimeout(() => {
        current[i] = SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)]
        onUpdate(current.join('').trimEnd())
      }, delay))
      timeouts.push(setTimeout(() => {
        current[i] = target[i] ?? ' '
        onUpdate(current.join('').trimEnd())
      }, delay + 100))
    })
  return timeouts
}
