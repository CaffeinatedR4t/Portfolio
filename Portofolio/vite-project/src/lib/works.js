// Published Turugshan scroll-target keyframes and spring configuration.
export const WORK_SPRING = { damping: 60, stiffness: 236, mass: 1 }
const TARGETS = [{ scale: 1, y: 0 }, { scale: 0.85, y: -60 },
  { scale: 0.8, y: -70 }, { scale: 0.75, y: -90 }, { scale: 0.7, y: -100 }]

export function getWorkTransform(progress, index, count, reducedMotion = false, viewportWidth = 1536) {
  const passedPanels = reducedMotion ? 0 : Math.max(0, Math.min(progress, count - index - 1))
  const targets = TARGETS.map(target => ({ ...target }))
  if (index === 0 && viewportWidth < 810) {
    targets[1] = { scale: 0.86, y: viewportWidth < 390 ? -50 : -52 }
    if (viewportWidth >= 390) targets[2].y = -65
    if (viewportWidth < 390) targets[4] = { scale: 0.65, y: -70 }
  }
  const stage = Math.min(Math.floor(passedPanels), targets.length - 1)
  const from = targets[stage]
  const to = targets[Math.min(stage + 1, targets.length - 1)]
  const t = passedPanels - stage
  return { scale: from.scale + (to.scale - from.scale) * t, y: from.y + (to.y - from.y) * t }
}

export function getWorkProgress(scrollY, boxes, index, viewportHeight) {
  for (let next = index + 1; next < boxes.length; next++) {
    const start = boxes[next].top - viewportHeight * 0.5
    const end = Math.min(start + boxes[next].height,
      boxes[next + 1] ? boxes[next + 1].top - viewportHeight * 0.5 - 1 : Infinity)
    if (scrollY <= start) return next - index - 1
    if (scrollY < end) return next - index - 1 + (scrollY - start) / Math.max(1, end - start)
  }
  return boxes.length - index - 1
}

export function getWorkExitOffset(scrollY, stackTop, stride, count, lastStickyTop, normalFlow = false, hold = 0) {
  if (normalFlow) return 0
  const exitStart = stackTop + (count - 1) * stride - lastStickyTop + hold
  return -Math.max(0, scrollY - exitStart) || 0
}

export function getWorkScene(scrollY, stackTop, stride, count, viewportHeight, stackHeight, allWorksTop = Infinity) {
  const top = stackTop - scrollY
  const activeIndex = Math.max(0, Math.min(count - 1,
    Math.floor((scrollY - stackTop + viewportHeight * 0.55) / Math.max(1, stride))))
  // Sticky WORKS title / project name clear as soon as All Works crosses into the viewport.
  const headingVisible = allWorksTop - scrollY >= viewportHeight
  return {
    activeIndex,
    headingVisible,
    // Last work (EcoSort) keeps its title until All Works enters.
    visible: top < viewportHeight * 0.8
      && top + stackHeight > viewportHeight * 0.35
      && headingVisible,
  }
}
