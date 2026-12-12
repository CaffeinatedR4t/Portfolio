const smoothstep = value => value * value * (3 - 2 * value)

export function wrapProfileScroll(position, height) {
  return height > 0 ? ((position % height) + height) % height : 0
}

export function getProfileLogoScale(position, viewportHeight) {
  return 0.4 + 0.6 * smoothstep(Math.min(1, Math.abs(position) / Math.max(1, viewportHeight * 0.55)))
}

export function settleProfileRotation(angle) {
  return Math.round(angle / 360) * 360
}

export function getProfileRowOffset(row, logo) {
  const feather = logo.height * 0.22
  const distance = Math.abs(row.top + row.height / 2 - logo.top - logo.height / 2)
  const influence = smoothstep(Math.min(1, Math.max(0, (logo.height / 2 + feather - distance) / feather)))
  const gap = (logo.right - logo.left) * 0.07
  const target = row.side === 'left' ? logo.left - gap - row.width : logo.right + gap
  return (target - row.left) * influence || 0
}

function advanceSpring(state, delta, reduced) {
  if (reduced) { state.value = state.target; state.velocity = 0; return }
  const steps = Math.max(1, Math.ceil(delta / (1 / 120)))
  const step = delta / steps
  for (let index = 0; index < steps; index++) {
    state.velocity += ((state.target - state.value) * 95 - state.velocity * 20) * step
    state.value += state.velocity * step
  }
  if (Math.abs(state.value - state.target) < 0.05 && Math.abs(state.velocity) < 0.5) {
    state.value = state.target
    state.velocity = 0
  }
}

export function mountProfileInteraction({ stage, reel, logo, spin, closeBrackets, renderLogo, safeRendering = false }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const scroll = { value: 0, target: 0, velocity: 0 }
  const angle = { value: 0, target: 0, velocity: 0 }
  const opening = { value: 0, target: 0, velocity: 0 }
  const tilt = { x: 0, y: 0, targetX: 0, targetY: 0 }
  let frame = 0
  let lastTime = performance.now()
  let settleTimer = 0
  let disposed = false
  let drag = null
  let suppressClick = false
  let suppressClickTimer = 0
  let touch = null
  let loopHeight = 1
  let rows = []
  let dimensions = { width: 1, height: 1, logoWidth: 1, logoHeight: 1, logoTop: 0 }
  let orientationOrigin = null
  const priorOverflow = document.body.style.overflow

  const paint = () => {
    const offset = wrapProfileScroll(scroll.value, loopHeight)
    reel.style.transform = safeRendering ? `translate(-50%, ${-offset}px)` : `translate3d(-50%, ${-offset}px, 0)`
    const scale = getProfileLogoScale(scroll.value, dimensions.height)
    const translate = -(1 - scale) * dimensions.logoHeight / 2
    logo.style.transform = safeRendering ? `translate(-50%, ${translate}px) scale(${scale})` : `translate3d(-50%, ${translate}px, 0) scale(${scale})`
    logo.dataset.scale = scale.toFixed(3)
    if (renderLogo) renderLogo({ rotation: reduced.matches ? 0 : angle.value + tilt.x, tilt: reduced.matches ? 0 : tilt.y, opening: opening.value })
    else spin.style.transform = reduced.matches ? '' : `rotateX(${tilt.y}deg) rotateY(${angle.value + tilt.x}deg)`
    const reservedWidth = dimensions.logoWidth * scale * (1 + opening.value * 0.32)
    const logoBox = {
      left: (dimensions.width - reservedWidth) / 2,
      right: (dimensions.width + reservedWidth) / 2,
      top: dimensions.logoTop,
      height: dimensions.logoHeight * scale,
    }
    rows.forEach(row => {
      const shift = getProfileRowOffset({ ...row, top: row.top - offset }, logoBox)
      row.element.style.transform = safeRendering ? `translate(${shift}px, 0)` : `translate3d(${shift}px, 0, 0)`
    })
    stage.dataset.loopPosition = offset.toFixed(2)
  }
  const tick = time => {
    frame = 0
    if (disposed) return
    const delta = Math.min(0.064, Math.max(0, (time - lastTime) / 1000))
    lastTime = time
    advanceSpring(scroll, delta, reduced.matches)
    advanceSpring(angle, delta, reduced.matches)
    advanceSpring(opening, delta, reduced.matches)
    const smoothing = 1 - Math.exp(-6 * delta)
    tilt.x += (tilt.targetX - tilt.x) * smoothing
    tilt.y += (tilt.targetY - tilt.y) * smoothing
    paint()
    if (scroll.value !== scroll.target || angle.value !== angle.target || opening.value !== opening.target
      || Math.abs(tilt.x - tilt.targetX) > 0.02 || Math.abs(tilt.y - tilt.targetY) > 0.02) schedule()
  }
  const schedule = () => {
    if (!frame && !disposed) { lastTime = performance.now(); frame = requestAnimationFrame(tick) }
  }
  const measure = () => {
    const bounds = stage.getBoundingClientRect()
    loopHeight = reel.firstElementChild.getBoundingClientRect().height
    dimensions = {
      width: bounds.width, height: bounds.height,
      logoWidth: logo.offsetWidth, logoHeight: logo.offsetHeight, logoTop: logo.offsetTop,
    }
    const reelLeft = (bounds.width - reel.offsetWidth) / 2
    rows = [...reel.querySelectorAll('[data-profile-row]')].map(element => {
      element.style.transform = ''
      const rect = element.getBoundingClientRect()
      const reelRect = reel.getBoundingClientRect()
      return { element, left: reelLeft + rect.left - reelRect.left, top: reel.offsetTop + rect.top - reelRect.top,
        width: rect.width, height: rect.height, side: element.closest('[data-side]').dataset.side }
    })
    paint()
  }
  const rotate = delta => {
    if (reduced.matches) return
    closeBrackets()
    angle.target += delta
    clearTimeout(settleTimer)
    settleTimer = setTimeout(() => { angle.target = settleProfileRotation(angle.target); schedule() }, 180)
    schedule()
  }
  const move = delta => {
    scroll.target += delta
    rotate(delta * 0.8)
    schedule()
  }
  const wheel = event => {
    if (event.ctrlKey) return
    event.preventDefault()
    const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
    move(delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? dimensions.height : 1))
  }
  const pointerDown = event => {
    if (event.button > 0 || event.pointerType === 'touch') return
    drag = { x: event.clientX, total: 0 }
    if (event.isTrusted) spin.setPointerCapture?.(event.pointerId)
  }
  const pointerMove = event => {
    if (!drag) return
    const delta = event.clientX - drag.x
    drag.x = event.clientX
    drag.total += Math.abs(delta)
    if (drag.total > 5) rotate(delta * 1.2)
  }
  const pointerUp = () => {
    if (drag?.total > 5) {
      suppressClick = true
      clearTimeout(suppressClickTimer)
      suppressClickTimer = setTimeout(() => { suppressClick = false }, 0)
    }
    drag = null
  }
  const click = event => {
    if (!suppressClick) return
    event.preventDefault()
    event.stopPropagation()
    suppressClick = false
  }
  const touchStart = event => {
    if (event.touches.length !== 1) { touch = null; return }
    touch = { y: event.touches[0].clientY, last: performance.now(), velocity: 0 }
  }
  const touchMove = event => {
    if (!touch || event.touches.length !== 1) return
    event.preventDefault()
    const y = event.touches[0].clientY
    const now = performance.now()
    const delta = touch.y - y
    touch.velocity = 0.6 * touch.velocity + delta / Math.max(8, now - touch.last) * 400
    touch.y = y
    touch.last = now
    move(delta)
  }
  const touchEnd = () => {
    if (touch && performance.now() - touch.last < 80) move(touch.velocity * 0.325)
    touch = null
  }
  const keyDown = event => {
    if (event.target.closest('a,button,input,textarea,select')) return
    const delta = { ArrowDown: 60, ArrowUp: -60, PageDown: dimensions.height * 0.75, PageUp: -dimensions.height * 0.75, ' ': dimensions.height * (event.shiftKey ? -0.75 : 0.75) }[event.key]
    if (delta !== undefined) { event.preventDefault(); move(delta) }
  }
  const orientation = event => {
    if (reduced.matches || event.beta == null || event.gamma == null) return
    if (!orientationOrigin) orientationOrigin = { beta: event.beta, gamma: event.gamma }
    tilt.targetX = Math.max(-8, Math.min(8, (event.gamma - orientationOrigin.gamma) * 0.45))
    tilt.targetY = Math.max(-6, Math.min(6, -(event.beta - orientationOrigin.beta) * 0.35))
    schedule()
  }
  const logoToggle = () => {
    opening.target = spin.getAttribute('aria-pressed') === 'true' ? 1 : 0
    schedule()
  }
  const focus = event => {
    const row = event.target.closest('[data-profile-row]')
    if (!row) return
    const copy = event.target.closest('[data-profile-copy]')
    scroll.target = scroll.value = wrapProfileScroll(row.getBoundingClientRect().top - copy.getBoundingClientRect().top + reel.offsetTop - dimensions.height / 2, loopHeight)
    schedule()
  }
  // Validate layout before locking scrolling or attaching interaction listeners.
  measure()
  const observer = new ResizeObserver(measure)
  if (!safeRendering) document.body.style.overflow = 'hidden'
  window.lenis?.stop()
  observer.observe(stage)
  observer.observe(reel.firstElementChild)
  stage.addEventListener('wheel', wheel, { passive: false })
  stage.addEventListener('touchstart', touchStart, { passive: true })
  stage.addEventListener('touchmove', touchMove, { passive: false })
  stage.addEventListener('touchend', touchEnd)
  spin.addEventListener('pointerdown', pointerDown)
  window.addEventListener('pointermove', pointerMove)
  window.addEventListener('pointerup', pointerUp)
  window.addEventListener('pointercancel', pointerUp)
  spin.addEventListener('click', click, true)
  window.addEventListener('keydown', keyDown)
  window.addEventListener('deviceorientation', orientation)
  stage.addEventListener('focusin', focus)
  stage.addEventListener('profile-logo-toggle', logoToggle)
  const fontsReady = () => { if (!disposed) measure() }
  document.fonts.ready.then(fontsReady)
  measure()
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    clearTimeout(settleTimer)
    clearTimeout(suppressClickTimer)
    observer.disconnect()
    if (!safeRendering) document.body.style.overflow = priorOverflow
    window.lenis?.start()
    stage.removeEventListener('wheel', wheel)
    stage.removeEventListener('touchstart', touchStart)
    stage.removeEventListener('touchmove', touchMove)
    stage.removeEventListener('touchend', touchEnd)
    spin.removeEventListener('pointerdown', pointerDown)
    window.removeEventListener('pointermove', pointerMove)
    window.removeEventListener('pointerup', pointerUp)
    window.removeEventListener('pointercancel', pointerUp)
    spin.removeEventListener('click', click, true)
    window.removeEventListener('keydown', keyDown)
    window.removeEventListener('deviceorientation', orientation)
    stage.removeEventListener('focusin', focus)
    stage.removeEventListener('profile-logo-toggle', logoToggle)
  }
}
