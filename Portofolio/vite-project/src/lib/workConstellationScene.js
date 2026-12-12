import {
  Group,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from 'three'
import gsap from 'gsap'
import {
  buildEllipseLUT,
  getConstellationLayout,
  getEllipsePoint,
  scrambleText,
} from './workConstellation.js'

const vertexShader = `varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const fragmentShader = `varying vec2 vUv;
uniform sampler2D uTexture;
uniform float uOpacity;
uniform float uGrayscale;
uniform float uZoom;
uniform float uBlack;

void main() {
  vec2 uv = (vUv - 0.5) / uZoom + 0.5;
  vec4 color = texture2D(uTexture, uv);
  float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
  vec3 finalColor = mix(color.rgb, vec3(gray), uGrayscale);
  vec3 c = mix(finalColor, vec3(0.0), uBlack);
  gl_FragColor = vec4(c, color.a * uOpacity);
}`

const MOBILE_QUERY = 768

// Port of cipher.tv's home "constellation": work planes orbit a tilted ellipse.
export default class WorkConstellationScene {
  constructor(canvas, works, { onNavigate, indexEl, labelEl, baseIndex, baseLabel }) {
    this.canvas = canvas
    this.works = works
    this.onNavigate = onNavigate
    this.indexEl = indexEl
    this.labelEl = labelEl
    this.baseIndex = baseIndex
    this.baseLabel = baseLabel

    this.width = window.innerWidth
    this.height = window.innerHeight
    this.isMobile = this.width <= MOBILE_QUERY
    this.layout = getConstellationLayout(this.isMobile)
    this.lut = buildEllipseLUT(this.layout.rx, this.layout.ry, this.layout.tilt)

    this.time = 0.8
    this.speed = 0.015
    this.baseSpeed = 0.015
    this.direction = 1
    this.scrollVelocityBonus = 0
    this.introPlaying = true
    this.outroPlaying = false
    this.destroyed = false
    this.meshes = []
    this.lastHoveredIndex = -1
    this.scrambleTimeouts = []
    this.zCounter = 0

    // Lenis-style smoothed wheel so the orbit reacts like cipher's scroll velocity.
    this.wheelTarget = 0
    this.wheelCurrent = 0

    this.scene = new Scene()
    this.camera = new PerspectiveCamera(70, this.width / this.height, 0.1, 1000)
    this.camera.position.z = 4
    this.raycaster = new Raycaster()
    this.mouse = new Vector2(9999, 9999)

    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setSize(this.width, this.height)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    this.render = this.render.bind(this)
    this.onResize = this.onResize.bind(this)
    this.onPointerMove = this.onPointerMove.bind(this)
    this.onWheel = this.onWheel.bind(this)
    this.onTouchStart = this.onTouchStart.bind(this)
    this.onTouchMove = this.onTouchMove.bind(this)
    this.onTouchEnd = this.onTouchEnd.bind(this)
    this.onContextMenu = event => event.preventDefault()
    this.onClick = this.onClick.bind(this)

    this.initPromise = this.init()
  }

  async init() {
    await this.loadTextures()
    if (this.destroyed) return
    this.meshes.forEach(group => { group.children[0].material.uniforms.uOpacity.value = 0 })
    window.addEventListener('resize', this.onResize)
    window.addEventListener('pointermove', this.onPointerMove)
    window.addEventListener('wheel', this.onWheel, { passive: true })
    window.addEventListener('touchstart', this.onTouchStart, { passive: true })
    window.addEventListener('touchmove', this.onTouchMove, { passive: true })
    window.addEventListener('touchend', this.onTouchEnd)
    window.addEventListener('touchcancel', this.onTouchEnd)
    this.canvas.addEventListener('contextmenu', this.onContextMenu)
    this.canvas.addEventListener('click', this.onClick)
    this.lastFrame = performance.now()
    this.frameId = requestAnimationFrame(this.render)
  }

  async loadTextures() {
    const loader = new TextureLoader()
    loader.setCrossOrigin('anonymous')
    const loaded = await Promise.all(this.works.map(work => new Promise(resolve => {
      loader.load(work.src, resolve, undefined, () => resolve(null))
    })))
    if (this.destroyed) {
      loaded.forEach(texture => texture?.dispose())
      return
    }
    loaded.forEach((texture, i) => {
      if (!texture) return
      const aspect = texture.image.width / texture.image.height || 1
      const h = this.layout.planeHeight
      const material = new ShaderMaterial({
        uniforms: {
          uTexture: { value: texture },
          uOpacity: { value: 1 },
          uGrayscale: { value: 0 },
          uZoom: { value: 1.2 },
          uBlack: { value: 0 },
        },
        vertexShader,
        fragmentShader,
        transparent: true,
      })
      const mesh = new Mesh(new PlaneGeometry(h * aspect, h, 1, 1), material)
      const group = new Group()
      group.add(mesh)
      group.userData.workIndex = i
      group.userData.timeOffset = this.meshes.length
      this.scene.add(group)
      this.meshes.push(group)
    })
    this.meshes.forEach((group, i) => { group.userData.timeOffset = i / this.meshes.length })
  }

  introAnimation() {
    if (this.destroyed) return
    gsap.to(this.camera.position, {
      z: 1,
      duration: 1.6,
      ease: 'power2.out',
      onComplete: () => { this.introPlaying = false },
    })
    this.speed = 0.5
    this.direction = 1
    gsap.to(this, {
      speed: this.baseSpeed,
      duration: 3.3,
      ease: 'power1.out',
      onComplete: () => { this.scrollVelocityBonus = 0 },
    })
    this.meshes.forEach((group, i) => {
      const material = group.children[0].material
      material.uniforms.uOpacity.value = 0
      const offset = i / this.meshes.length
      const reverse = this.meshes.length - 1 - i
      group.userData.timeOffset = offset + 0.5
      gsap.to(group.userData, { timeOffset: offset, duration: 1.8, ease: 'expo.out', delay: reverse * 0.045 })
      gsap.to(material.uniforms.uOpacity, { value: 1, duration: 0.65, ease: 'none', delay: reverse * 0.082 })
    })
  }

  playOutro() {
    this.outroPlaying = true
    gsap.to(this.camera.position, { z: 2.9, duration: 1, ease: 'power3.inOut' })
    gsap.to(this, { speed: 0.85, duration: 1.2, ease: 'power2.out' })
    this.meshes.forEach((group, i) => {
      gsap.to(group.children[0].material.uniforms.uOpacity, { value: 0, duration: 0.45, ease: 'none', delay: i * 0.025 })
    })
  }

  onClick(event) {
    if (this.introPlaying || this.outroPlaying || this.touchMoved) return
    // A tap need not produce pointermove before click (notably on iOS).
    this.onPointerMove(event)
    this.raycaster.setFromCamera(this.mouse, this.camera)
    const hits = this.raycaster.intersectObjects(this.meshes.map(group => group.children[0]))
    if (!hits.length) return
    const group = this.meshes.find(g => g.children[0] === hits[0].object)
    if (!group) return
    this.playOutro()
    this.onNavigate(this.works[group.userData.workIndex].path)
  }

  onPointerMove(event) {
    const bounds = this.canvas.getBoundingClientRect()
    this.mouse.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
    this.mouse.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1
  }

  onWheel(event) {
    this.wheelTarget += event.deltaY
  }

  onTouchStart(event) {
    if (event.target !== this.canvas || event.touches.length !== 1) return
    const touch = event.touches[0]
    this.touchY = touch.clientY
    this.touchOrigin = { x: touch.clientX, y: touch.clientY }
    this.touchMoved = false
    this.touchHolding = true
    this.onPointerMove(touch)
  }

  onTouchMove(event) {
    if (!this.touchOrigin) return
    const touch = event.touches[0]
    if (!touch) return
    if (!this.touchMoved && Math.hypot(touch.clientX - this.touchOrigin.x, touch.clientY - this.touchOrigin.y) <= 8) return
    this.touchMoved = true
    this.touchHolding = false
    this.mouse.set(9999, 9999)
    const y = event.touches[0]?.clientY ?? this.touchY
    this.wheelTarget += (this.touchY - y) * 2.5
    this.touchY = y
  }

  onTouchEnd() {
    if (!this.touchOrigin) return
    this.touchOrigin = null
    this.touchHolding = false
    this.mouse.set(9999, 9999)
  }

  updateScrollVelocity() {
    const previous = this.wheelCurrent
    this.wheelCurrent += (this.wheelTarget - this.wheelCurrent) * 0.1
    const velocity = this.wheelCurrent - previous
    if (Math.abs(velocity) < 0.01 || this.introPlaying || this.outroPlaying) return
    this.direction = Math.sign(velocity)
    this.scrollVelocityBonus = velocity * 0.01
  }

  triggerScramble(index, label) {
    this.scrambleTimeouts.forEach(clearTimeout)
    if (this.touchHolding) {
      this.indexEl.textContent = index
      this.labelEl.textContent = label
      this.scrambleTimeouts = []
      return
    }
    this.scrambleTimeouts = [
      ...scrambleText(this.indexEl.textContent, index, text => { this.indexEl.textContent = text }),
      ...scrambleText(this.labelEl.textContent, label, text => { this.labelEl.textContent = text }),
    ]
  }

  updateHover(hovered) {
    const hoveredGroupIndex = hovered ? this.meshes.findIndex(group => group.children[0] === hovered) : -1
    if (hoveredGroupIndex !== -1 && hoveredGroupIndex !== this.lastHoveredIndex) {
      const work = this.works[this.meshes[hoveredGroupIndex].userData.workIndex]
      this.triggerScramble(work.index, work.title)
      this.lastHoveredIndex = hoveredGroupIndex
    }
    if (!hovered && this.lastHoveredIndex !== -1) {
      this.triggerScramble(this.baseIndex, this.baseLabel)
      this.lastHoveredIndex = -1
    }
    this.canvas.style.cursor = hovered ? 'pointer' : 'default'

    this.meshes.forEach(group => {
      const mesh = group.children[0]
      const uniforms = mesh.material.uniforms
      const isHovered = hovered && mesh === hovered
      const isDimmed = hovered && mesh !== hovered
      gsap.to(uniforms.uBlack, {
        value: isDimmed ? 0.5 : 0,
        duration: isDimmed ? 0.4 : 0.6,
        ease: isDimmed ? 'power3.out' : 'power1.out',
        overwrite: true,
      })
      gsap.to(mesh.scale, {
        x: isHovered ? 1.4 : 1,
        y: isHovered ? 1.4 : 1,
        duration: isHovered ? 1.2 : 0.7,
        ease: 'expo.out',
        overwrite: true,
      })
      if (isHovered) {
        this.zCounter += 5e-7
        group.position.z = this.zCounter
      }
      gsap.to(uniforms.uZoom, {
        value: isHovered ? 1 : 1.15,
        duration: isHovered ? 1.2 : 0.7,
        ease: 'expo.out',
        overwrite: true,
      })
      gsap.to(uniforms.uGrayscale, {
        value: isDimmed ? 1 : 0,
        duration: isDimmed ? 0.4 : 0.6,
        ease: isDimmed ? 'power3.out' : 'power1.out',
        overwrite: true,
      })
    })
  }

  render(now) {
    if (this.destroyed) return
    const delta = Math.min((now - this.lastFrame) / 1000, 0.05)
    this.lastFrame = now

    this.updateScrollVelocity()
    this.scrollVelocityBonus *= 0.6
    if (!this.touchHolding) this.time -= (this.speed * this.direction + this.scrollVelocityBonus) * delta

    this.raycaster.setFromCamera(this.mouse, this.camera)
    const hits = this.raycaster.intersectObjects(this.meshes.map(group => group.children[0]))
    const hovered = hits.length && !this.introPlaying && !this.outroPlaying ? hits[0].object : null

    this.meshes.forEach(group => {
      const point = getEllipsePoint(this.lut, group.userData.timeOffset + this.time)
      group.position.x = point.x
      group.position.y = point.y
    })

    this.updateHover(hovered)
    this.renderer.render(this.scene, this.camera)
    this.frameId = requestAnimationFrame(this.render)
  }

  onResize() {
    this.width = window.innerWidth
    this.height = window.innerHeight
    const wasMobile = this.isMobile
    this.isMobile = this.width <= MOBILE_QUERY
    this.camera.aspect = this.width / this.height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(this.width, this.height)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    if (wasMobile === this.isMobile) return
    this.layout = getConstellationLayout(this.isMobile)
    this.lut = buildEllipseLUT(this.layout.rx, this.layout.ry, this.layout.tilt)
    this.meshes.forEach(group => {
      const mesh = group.children[0]
      const image = mesh.material.uniforms.uTexture.value.image
      const aspect = image.width / image.height || 1
      mesh.geometry.dispose()
      mesh.geometry = new PlaneGeometry(this.layout.planeHeight * aspect, this.layout.planeHeight, 1, 1)
    })
  }

  destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.frameId)
    this.scrambleTimeouts.forEach(clearTimeout)
    gsap.killTweensOf(this)
    gsap.killTweensOf(this.camera.position)
    this.meshes.forEach(group => {
      const mesh = group.children[0]
      gsap.killTweensOf(group.userData)
      gsap.killTweensOf(mesh.scale)
      Object.values(mesh.material.uniforms).forEach(uniform => gsap.killTweensOf(uniform))
      mesh.geometry.dispose()
      mesh.material.uniforms.uTexture.value?.dispose()
      mesh.material.dispose()
      this.scene.remove(group)
    })
    this.renderer.dispose()
    window.removeEventListener('resize', this.onResize)
    window.removeEventListener('pointermove', this.onPointerMove)
    window.removeEventListener('wheel', this.onWheel)
    window.removeEventListener('touchstart', this.onTouchStart)
    window.removeEventListener('touchmove', this.onTouchMove)
    window.removeEventListener('touchend', this.onTouchEnd)
    window.removeEventListener('touchcancel', this.onTouchEnd)
    this.canvas.removeEventListener('contextmenu', this.onContextMenu)
    this.canvas.removeEventListener('click', this.onClick)
  }
}
