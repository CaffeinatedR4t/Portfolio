// Rendering-independent footer hand layout and animation.
export const HAND_FONT = 'IBM Plex Mono'
export const HAND_GLYPHS = '01'
export const HAND_SHEET = '/images/binary-hands/hand-poses.webp'
export const HAND_CROPS = [[0, 0.06, 0.47, 0.4], [0.53, 0.06, 0.47, 0.4],
  [0, 0.55, 0.47, 0.4], [0.53, 0.55, 0.47, 0.4]]

export function getBinaryHandLayout(width, height) {
  // Width controls the scale. Short reveals intentionally crop the hands rather
  // than shrinking them inward and leaving floating wrists on wide displays.
  const handWidth = width <= 768 ? Math.max(width * 0.56, height * 0.78 * (1263.36 / 608)) : width * 0.56
  const handHeight = handWidth / (1263.36 / 608)
  const gap = Math.min(width * 0.035, handWidth * 0.1)
  const cellWidth = Math.max(4, Math.min(9, width / 220))
  return {
    left: { x: width / 2 - gap / 2 - handWidth, y: (height - handHeight) / 2, width: handWidth, height: handHeight },
    right: { x: width / 2 + gap / 2, y: (height - handHeight) / 2, width: handWidth, height: handHeight },
    cell: { width: cellWidth, height: cellWidth * 1.6 },
  }
}

const smooth = (a, b, value) => {
  const t = Math.max(0, Math.min(1, (value - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function getBinaryHandMotion(elapsed, reducedMotion = false) {
  if (reducedMotion) return { blend: 0, reach: 0, breathe: 0, roll: 0, glitch: 0 }
  const phase = ((elapsed % 20000) + 20000) % 20000 / 20000
  const wave = Math.sin(phase * Math.PI * 2)
  return {
    blend: smooth(0.28, 0.36, phase) * (1 - smooth(0.72, 0.8, phase)),
    reach: wave * 0.035,
    breathe: Math.sin(phase * Math.PI * 4) * 0.018,
    roll: wave * 0.035,
    glitch: (smooth(0.14, 0.15, phase) * (1 - smooth(0.16, 0.17, phase))
      + smooth(0.62, 0.63, phase) * (1 - smooth(0.64, 0.65, phase))) * 3,
  }
}
