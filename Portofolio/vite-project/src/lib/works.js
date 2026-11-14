export function getWorkTransform(progress, index, count, reducedMotion = false) {
  const passedPanels = reducedMotion ? 0 : Math.max(0, Math.min(progress, count - index - 1))
  return { scale: 1 - passedPanels * 0.07, y: -passedPanels * 32 || 0 }
}
