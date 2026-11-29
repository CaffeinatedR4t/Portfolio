// Design lock: 1920×1080 Windows display at 125% zoom → 1536×864 CSS px.
// Scale 1.0 at that width; fluid down below 1K and up through 2K / 3K / 4K.

export const FLUID_REF_VP = 1536
export const FLUID_MIN_VP = 360
export const FLUID_MAX_VP = 3840

export function fluidScale(viewportWidth) {
  const raw = viewportWidth / FLUID_REF_VP
  const min = FLUID_MIN_VP / FLUID_REF_VP
  const max = FLUID_MAX_VP / FLUID_REF_VP
  return Math.min(max, Math.max(min, raw))
}

function round(n, digits = 6) {
  const p = 10 ** digits
  return Math.round(n * p) / p
}

/** CSS clamp() that equals `px` exactly at the design width. */
export function fluidPx(px, { minVp = FLUID_MIN_VP, maxVp = FLUID_MAX_VP } = {}) {
  const min = round(px * (minVp / FLUID_REF_VP), 4)
  const preferred = round((px * 100) / FLUID_REF_VP, 6)
  const max = round(px * (maxVp / FLUID_REF_VP), 4)
  return `clamp(${min}px, ${preferred}vw, ${max}px)`
}

export function fluidRem(rem, options) {
  return fluidPx(rem * 16, options)
}
