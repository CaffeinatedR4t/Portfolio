import prompts from '../data/heroPrompts.js'
import { getHeroFrame, getTitleRows, interpolateGlyph } from './asciiHero.js'

// Motion and CRT parameters verified against the live Midjourney homepage.
// The title clock is independent so its exit never rewinds the vortex or CRT.
const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = vec2((aPosition.x + 1.0) * 0.5, (1.0 - aPosition.y) * 0.5);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
out vec4 outColor;
void main() {
  float t = min(uTime / 3000.0, 1.0);
  float curvature = t * (2.0 - t);
  vec2 uv = vUv * 2.0 - 1.0;
  uv *= 1.0 + 0.1 * curvature;
  uv *= 1.0 - 0.085 * curvature + 0.05 * curvature * pow(abs(uv.yx), vec2(2.0));
  uv = uv * 0.5 + 0.5;
  if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) {
    outColor = vec4(0.0);
    return;
  }
  float shift = 0.005 * exp(-uTime / 750.0);
  vec3 color = vec3(
    texture(uTexture, uv + vec2(shift, 0.0)).r,
    texture(uTexture, uv).g,
    texture(uTexture, uv - vec2(shift, 0.0)).b
  );
  float scanline = max(0.0, sin((uv.y + uTime * 0.0000005) * uResolution.y)) * 0.5;
  color -= scanline * 0.4;
  color *= 1.0 - length(uv - 0.5) * 0.7;
  color = 1.0 - exp(-max(color, vec3(0.0)) * 2.5);
  outColor = vec4(color, 1.0);
}`

function createPostProcessor(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const shaders = []
  let program
  let buffer
  let texture

  const dispose = () => {
    if (texture) gl.deleteTexture(texture)
    if (buffer) gl.deleteBuffer(buffer)
    if (program) gl.deleteProgram(program)
    shaders.forEach(shader => gl.deleteShader(shader))
  }

  try {
    program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX_SHADER], [gl.FRAGMENT_SHADER, FRAGMENT_SHADER]]) {
      const shader = gl.createShader(type)
      shaders.push(shader)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 1, 1, 1, -1, -1, 1, -1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const time = gl.getUniformLocation(program, 'uTime')
    const resolution = gl.getUniformLocation(program, 'uResolution')
    gl.uniform1i(gl.getUniformLocation(program, 'uTexture'), 0)

    return {
      draw(source, elapsed) {
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.useProgram(program)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
        gl.uniform1f(time, elapsed)
        gl.uniform2f(resolution, canvas.width, canvas.height)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      },
      dispose,
    }
  } catch {
    dispose()
    return null
  }
}

export function mountAsciiHero(canvas) {
  const source = document.createElement('canvas')
  const context = source.getContext('2d', { alpha: false })
  if (!context) return () => {}

  const styles = getComputedStyle(canvas.parentElement)
  const background = styles.getPropertyValue('--hero-background').trim()
  const grid = styles.getPropertyValue('--hero-grid').trim()
  const text = styles.getPropertyValue('--hero-text').trim()
  const titleColor = styles.getPropertyValue('--hero-title').trim()
  const gridOpacity = Number(styles.getPropertyValue('--hero-grid-opacity'))
  const textOpacity = Number(styles.getPropertyValue('--hero-text-opacity'))
  const processor = createPostProcessor(canvas)
  // A separate fallback canvas also handles devices where WebGL fails after
  // claiming the original canvas (a canvas cannot switch context types).
  const fallback = processor ? null : document.createElement('canvas')
  if (fallback) {
    fallback.className = canvas.className
    fallback.setAttribute('aria-hidden', 'true')
    canvas.after(fallback)
    canvas.hidden = true
  }
  const fallbackContext = fallback?.getContext('2d', { alpha: false })
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reducedMotion = motionPreference.matches
  let width = 0
  let height = 0
  let fontSize = 0
  let charWidth = 0
  let columns = 0
  let rowCount = 65
  let titles
  let elapsed = 0
  let lastTime = null
  let frameId = 0
  let inView = true
  let disposed = false

  const draw = () => {
    if (!width || !height) return
    const frame = getHeroFrame(elapsed, reducedMotion)
    const title = titles[frame.title]
    const titleLeft = Math.round((columns - title[0].length) / 2)
    const titleTop = Math.round((rowCount - title.length) / 2)
    const top = Math.round((height - rowCount * fontSize) / 2)
    const seconds = reducedMotion ? 0 : elapsed * 0.001
    context.globalAlpha = 1
    context.fillStyle = background
    context.fillRect(0, 0, width, height)
    // Paint the CRT field before the glyphs so black titles can mask the red
    // lines instead of being recolored by a minimum-brightness shader floor.
    context.globalAlpha = gridOpacity
    context.fillStyle = grid
    context.fillRect(0, 0, width, height)

    for (let row = 0; row < rowCount; row++) {
      let line = ''
      let overlay = ''
      const ny = 1 - row * 2 / rowCount
      const titleRow = title[row - titleTop]
      for (let col = 0; col < columns; col++) {
        const nx = col * 2 / columns - 1
        const radius = Math.hypot(nx, ny)
        const angle = seconds * 0.1 / Math.max(0.1, radius)
        const rotatedX = nx * Math.cos(angle) + ny * Math.sin(angle)
        const rotatedY = nx * Math.sin(angle) - ny * Math.cos(angle)
        const sampleX = Math.floor((rotatedX + 1) * 0.5 * columns)
        const sampleY = Math.floor((rotatedY + 1) * 0.5 * prompts.length) % prompts.length
        let character = sampleX < 0 || sampleX >= columns || sampleY < 0
          ? ' ' : prompts[sampleY]?.[sampleX] ?? ' '
        const index = col - titleLeft
        if (titleRow && index >= 0 && index < titleRow.length) {
          const target = titleRow[index]
          const touchesGlyph = target !== ' ' || (index > 0 && titleRow[index - 1] !== ' ')
            || (index + 1 < titleRow.length && titleRow[index + 1] !== ' ')
          if (touchesGlyph) {
            character = interpolateGlyph(character, target, frame.progress)
            overlay += character
          } else overlay += ' '
        }
        line += character
      }
      context.font = `${fontSize}px monospace`
      context.globalAlpha = textOpacity
      context.fillStyle = text
      context.fillText(line, 0, top + row * fontSize)
      if (titleRow) {
        context.font = `bold ${fontSize}px monospace`
        context.globalAlpha = frame.progress
        context.fillStyle = titleColor
        context.fillText(overlay, titleLeft * charWidth, top + row * fontSize)
      }
    }
    context.globalAlpha = 1
    if (processor) processor.draw(source, reducedMotion ? 9000 : elapsed)
    else fallbackContext?.drawImage(source, 0, 0)
    canvas.parentElement.dataset.phase = frame.title
  }

  const tick = (time) => {
    frameId = 0
    if (disposed || document.hidden || !inView) { lastTime = null; return }
    if (lastTime !== null) elapsed += time - lastTime
    lastTime = time
    draw()
    if (!reducedMotion) frameId = requestAnimationFrame(tick)
  }
  const resume = () => {
    if (!disposed && !frameId && !document.hidden && inView) {
      lastTime = null
      frameId = requestAnimationFrame(tick)
    }
  }
  const resize = () => {
    // clientWidth/clientHeight ignore the existing hero's scroll-scale transform.
    const cssWidth = canvas.parentElement.clientWidth
    const cssHeight = canvas.parentElement.clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = Math.round(cssWidth * dpr)
    height = Math.round(cssHeight * dpr)
    source.width = canvas.width = width
    source.height = canvas.height = height
    if (fallback) { fallback.width = width; fallback.height = height }
    titles = {
      greeting: getTitleRows('greeting', cssWidth <= 768),
      name: getTitleRows('name', cssWidth <= 768),
    }
    const maxTitleWidth = Math.max(titles.greeting[0].length, titles.name[0].length)
    fontSize = Math.max(1, Math.min(Math.round(Math.floor(height / 65) * 1.3), width / ((maxTitleWidth + 8) * 0.602)))
    context.font = `${fontSize}px monospace`
    charWidth = context.measureText('M').width
    columns = Math.floor(width / charWidth)
    rowCount = Math.max(65, Math.ceil(height / fontSize))
    draw()
    resume()
  }
  const onVisibility = () => {
    if (document.hidden) { cancelAnimationFrame(frameId); frameId = 0; lastTime = null }
    else resume()
  }
  const onMotionChange = () => {
    reducedMotion = motionPreference.matches
    cancelAnimationFrame(frameId)
    frameId = 0
    lastTime = null
    draw()
    if (!reducedMotion) resume()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas.parentElement)
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    if (!inView) { cancelAnimationFrame(frameId); frameId = 0; lastTime = null }
    else resume()
  })
  visibilityObserver.observe(canvas.parentElement)
  document.addEventListener('visibilitychange', onVisibility)
  motionPreference.addEventListener('change', onMotionChange)
  resize()

  return () => {
    disposed = true
    cancelAnimationFrame(frameId)
    resizeObserver.disconnect()
    visibilityObserver.disconnect()
    document.removeEventListener('visibilitychange', onVisibility)
    motionPreference.removeEventListener('change', onMotionChange)
    processor?.dispose()
    fallback?.remove()
    canvas.hidden = false
  }
}
