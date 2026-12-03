// Sideways ray-marched heart from public/3D ASCII heart.html.
// Center it on the bracket renderer's 90 × 36 grid so the dock never shifts.
const WIDTH = 90
const HEIGHT = 36
const SCALE = 13.5
const ASPECT = 1.7
const RAMP = ' .,:;-=+*#%@'
const lightLength = Math.hypot(-0.3, 0.5, -1)
const LIGHT = [-0.3 / lightLength, 0.5 / lightLength, -1 / lightLength]

function surface(x, y, z) {
  const a = x * x + 2.25 * y * y + z * z - 1
  const z3 = z * z * z
  return a * a * a - x * x * z3 - 0.1125 * y * y * z3
}

export function renderAsciiHeart(angle, scale = 1) {
  const ca = Math.cos(angle)
  const sa = Math.sin(angle)
  const inside = (x, y, depth) => surface(x * ca + depth * sa, -x * sa + depth * ca, y) < 0
  let output = ''
  for (let row = 0; row < HEIGHT; row++) {
    for (let column = 0; column < WIDTH; column++) {
      const x = (column + 0.5 - WIDTH / 2) / (SCALE * scale * ASPECT)
      const y = (HEIGHT / 2 - (row + 0.5)) / (SCALE * scale)
      if (Math.abs(x) > 1.8 || Math.abs(y) > 1.8) { output += ' '; continue }
      let hit = null
      let previous = -1.8
      for (let depth = -1.8; depth <= 1.8; depth += 0.04) {
        if (inside(x, y, depth)) {
          let low = previous
          let high = depth
          for (let step = 0; step < 5; step++) {
            const middle = (low + high) / 2
            if (inside(x, y, middle)) high = middle
            else low = middle
          }
          hit = high
          break
        }
        previous = depth
      }
      if (hit === null) { output += ' '; continue }
      const hx = x * ca + hit * sa
      const hy = -x * sa + hit * ca
      const hz = y
      const epsilon = 0.01
      let gx = surface(hx + epsilon, hy, hz) - surface(hx - epsilon, hy, hz)
      let gy = surface(hx, hy + epsilon, hz) - surface(hx, hy - epsilon, hz)
      let gz = surface(hx, hy, hz + epsilon) - surface(hx, hy, hz - epsilon)
      const length = Math.hypot(gx, gy, gz) || 1
      gx /= length; gy /= length; gz /= length
      const nx = gx * ca - gy * sa
      const depthNormal = gx * sa + gy * ca
      const luminosity = Math.max(0, nx * LIGHT[0] + gz * LIGHT[1] + depthNormal * LIGHT[2])
      output += RAMP[Math.min(RAMP.length - 1, Math.floor((0.12 + 0.88 * luminosity) * RAMP.length))]
    }
    output += '\n'
  }
  return output
}
