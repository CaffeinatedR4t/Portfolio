const phase = (travel, start, end) => Math.max(0, Math.min(1, (travel - start) / (end - start)))

export function getCertificationCardProgress(progress, index, count) {
  const start = count <= 1 ? 0 : index / (count - 1) * 0.55
  const value = phase(progress, start, start + 0.45)
  return 1 - (1 - value) ** 3
}

export function retainCertificationEntrance(previous, next) {
  return {
    title: Math.max(previous.title, next.title),
    content: Math.max(previous.content, next.content),
    details: Math.max(previous.details, next.details),
  }
}

export function getSectionEntrance(kind, travel, viewportHeight, reducedMotion = false, mobile = false) {
  if (reducedMotion) return { title: 1, content: 1, details: 1 }
  const distance = travel / Math.max(1, viewportHeight)
  if (kind === 'about') {
    const content = phase(distance, 0.08, 0.63)
    return { title: 1, content, details: content }
  }
  if (mobile) return {
    title: phase(distance, 0.02, 0.12),
    content: phase(distance, 0.14, 0.79),
    details: phase(distance, 0.79, 0.91),
  }
  return {
    title: phase(distance, 0.08, 0.28),
    content: phase(distance, 0.32, 1.42),
    details: phase(distance, 1.42, 1.62),
  }
}
