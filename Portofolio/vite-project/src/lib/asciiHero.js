import banners from '../data/heroBanners.js'

// The title has its own clock. The vortex and CRT always use total elapsed time.
export function getHeroFrame(elapsedMs, reducedMotion = false) {
  if (reducedMotion) return { title: 'name', progress: 1 }
  const time = Math.max(0, elapsedMs)
  const ease = (progress) => 1 - (1 - progress) ** 2

  if (time < 2000) return { title: 'greeting', progress: ease(time / 2000) }
  if (time < 5000) return { title: 'greeting', progress: 1 }
  if (time < 7000) return { title: 'greeting', progress: ease((7000 - time) / 2000) }
  return { title: 'name', progress: ease(Math.min((time - 7000) / 2000, 1)) }
}

export function interpolateGlyph(background, target, progress) {
  return String.fromCharCode(Math.round(
    background.charCodeAt(0) * (1 - progress) + target.charCodeAt(0) * progress,
  ))
}

export function getTitleRows(title, mobile) {
  const words = title === 'greeting'
    ? ['HELLO WORLD']
    : mobile ? ['JEREMY', 'JOSEPH', 'POHAR'] : ['JEREMY JOSEPH POHAR']
  const blocks = words.map(word => banners[word].filter(row => row.trim()))
  const width = Math.max(...blocks.flat().map(row => row.length))
  return blocks.flatMap((block, index) => [
    ...(index ? [' '.repeat(width)] : []),
    ...block.map(row => row.padStart(row.length + Math.floor((width - row.length) / 2)).padEnd(width)),
  ])
}
