import { getBinaryHandLayout, getBinaryHandMotion, HAND_CROPS, HAND_FONT, HAND_GLYPHS, HAND_SHEET } from './binaryHands.js'

const VERTEX = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = vec2((aPosition.x + 1.0) * 0.5, (1.0 - aPosition.y) * 0.5);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uSheet;
uniform sampler2D uGlyphs;
uniform vec2 uSize;
uniform vec2 uCell;
uniform vec4 uLeft;
uniform vec4 uRight;
uniform vec4 uMotion;
uniform vec3 uPointer;
uniform float uTime;
uniform float uGlitch;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float darkness(vec2 uv) {
  return 1.0 - dot(texture(uSheet, uv).rgb, vec3(0.2126, 0.7152, 0.0722));
}
float hand(vec2 p, vec4 rect, float side) {
  float signX = side < 0.5 ? 1.0 : -1.0;
  vec2 center = rect.xy + rect.zw * 0.5 + vec2(signX * uMotion.y * rect.z, 0.0);
  float angle = signX * uMotion.w;
  vec2 q = p - center;
  q = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * q;
  vec2 uv = q / (rect.zw * vec2(1.0, 1.0 + uMotion.z)) + 0.5;
  if (any(lessThan(uv,vec2(0.0))) || any(greaterThan(uv,vec2(1.0)))) return 0.0;
  float x = side < 0.5 ? 0.0 : 0.53;
  float a = darkness(vec2(x,0.06) + uv * vec2(0.47,0.4));
  float b = darkness(vec2(x,0.55) + uv * vec2(0.47,0.4));
  // Fade the cut wrist edges into the black stage rather than showing a rectangle.
  float wrist = side < 0.5 ? smoothstep(0.0,0.08,uv.x) : 1.0-smoothstep(0.92,1.0,uv.x);
  return mix(a,b,uMotion.x) * wrist;
}
void main() {
  vec2 pixel = vUv * uSize;
  vec2 grid = floor(pixel / uCell);
  vec2 point = (grid + 0.5) * uCell;
  float lens = 0.0;
  if (uPointer.z > 0.5) {
    vec2 delta = point-uPointer.xy;
    lens = 1.0-smoothstep(0.0,130.0,length(delta));
    point -= delta * lens * 0.14;
  }
  point.x += sin(grid.y * 1.7 + uTime * 19.0) * uGlitch;
  float tone = max(hand(point,uLeft,0.0),hand(point,uRight,1.0));
  if (tone < 0.045) { outColor = vec4(0.0,0.0,0.0,1.0); return; }
  float binary = step(0.5,fract(hash(grid) + floor(uTime*7.0)*0.618));
  vec2 glyphUv = vec2((fract(pixel.x/uCell.x)+binary)*0.5,fract(pixel.y/uCell.y));
  float glyph = texture(uGlyphs,glyphUv).r;
  float density = smoothstep(0.045,0.45,tone);
  float occupied = step(hash(grid+vec2(17.0)),min(1.0,density+0.28));
  vec3 primary = vec3(242.0,38.0,19.0)/255.0;
  vec3 secondary = vec3(236.0,36.0,60.0)/255.0;
  vec3 ink = mix(secondary,primary,smoothstep(0.1,0.75,tone));
  float shade = min(1.0,0.25+pow(tone,0.65)*0.9+lens*0.15);
  outColor = vec4(ink * glyph * occupied * shade,1.0);
}`

function createGpuRenderer(canvas, sheet, atlas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance',
  })
  if (!gl) return null
  const shaders = []
  const textures = []
  let program
  let buffer
  const dispose = () => {
    textures.forEach(texture => gl.deleteTexture(texture))
    shaders.forEach(shader => gl.deleteShader(shader))
    if (buffer) gl.deleteBuffer(buffer)
    if (program) gl.deleteProgram(program)
  }
  try {
    program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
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
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    for (const [index, source] of [sheet, atlas].entries()) {
      const texture = gl.createTexture()
      textures.push(texture)
      gl.activeTexture(gl.TEXTURE0 + index)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
    }
    const uniforms = Object.fromEntries(['uSheet','uGlyphs','uSize','uCell','uLeft','uRight',
      'uMotion','uPointer','uTime','uGlitch'].map(name => [name,gl.getUniformLocation(program,name)]))
    gl.uniform1i(uniforms.uSheet,0)
    gl.uniform1i(uniforms.uGlyphs,1)
    return {
      mode: 'webgl2',
      draw(width, height, layout, motion, pointer, elapsed) {
        gl.viewport(0,0,canvas.width,canvas.height)
        gl.useProgram(program)
        gl.uniform2f(uniforms.uSize,width,height)
        gl.uniform2f(uniforms.uCell,layout.cell.width,layout.cell.height)
        for (const [key,rect] of [['uLeft',layout.left],['uRight',layout.right]]) {
          gl.uniform4f(uniforms[key],rect.x,rect.y,rect.width,rect.height)
        }
        gl.uniform4f(uniforms.uMotion,motion.blend,motion.reach,motion.breathe,motion.roll)
        gl.uniform3f(uniforms.uPointer,pointer.x,pointer.y,pointer.active ? 1 : 0)
        gl.uniform1f(uniforms.uTime,elapsed/1000)
        gl.uniform1f(uniforms.uGlitch,motion.glitch)
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
      },
      dispose,
    }
  } catch (error) {
    dispose()
    console.warn('Binary hands WebGL unavailable; using the canvas fallback.', error)
    return null
  }
}

function createFallbackRenderer(canvas, sheet) {
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) return null
  const mask = document.createElement('canvas')
  mask.width = 320
  mask.height = Math.round(sheet.height/sheet.width*mask.width)
  const maskCtx = mask.getContext('2d', { willReadFrequently: true })
  maskCtx.drawImage(sheet,0,0,mask.width,mask.height)
  // Read the source once; the fallback never reads back the animation canvas.
  const pixels = maskCtx.getImageData(0,0,mask.width,mask.height).data
  const toneAt = (u,v) => {
    const index = (Math.min(mask.height-1,Math.floor(v*mask.height))*mask.width
      +Math.min(mask.width-1,Math.floor(u*mask.width)))*4
    return 1-(pixels[index]*0.2126+pixels[index+1]*0.7152+pixels[index+2]*0.0722)/255
  }
  const sample = (x,y,rect,motion,side) => {
    const sign = side === 0 ? 1 : -1
    const px = x-rect.x-rect.width/2-sign*motion.reach*rect.width
    const py = y-rect.y-rect.height/2
    const angle = sign*motion.roll
    const u = (px*Math.cos(angle)+py*Math.sin(angle))/rect.width+0.5
    const v = (-px*Math.sin(angle)+py*Math.cos(angle))/(rect.height*(1+motion.breathe))+0.5
    if (u<0 || u>=1 || v<0 || v>=1) return 0
    const [a,b] = [HAND_CROPS[side],HAND_CROPS[side+2]]
    const first = toneAt(a[0]+u*a[2],a[1]+v*a[3])
    const second = toneAt(b[0]+u*b[2],b[1]+v*b[3])
    const wrist = Math.min(1,(side === 0 ? u : 1-u)/0.08)
    return (first*(1-motion.blend)+second*motion.blend)*wrist
  }
  return {
    mode: 'canvas2d',
    draw(width,height,layout,motion,pointer,elapsed) {
      ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0)
      ctx.fillStyle = '#000000'
      ctx.fillRect(0,0,width,height)
      const { width: cw, height: ch } = layout.cell
      ctx.font = `400 ${ch}px "${HAND_FONT}", monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (let row=0;row<height/ch;row++) for (let col=0;col<width/cw;col++) {
        let x = (col+0.5)*cw
        let y = (row+0.5)*ch
        if (pointer.active) {
          const influence = Math.max(0,1-Math.hypot(x-pointer.x,y-pointer.y)/130)
          x -= (x-pointer.x)*influence*0.14
          y -= (y-pointer.y)*influence*0.14
        }
        const tone = Math.max(sample(x,y,layout.left,motion,0),sample(x,y,layout.right,motion,1))
        if (tone<0.045) continue
        const noise = Math.sin(col*127.1+row*311.7)*43758.5453
        const digit = (noise-Math.floor(noise)+Math.floor(elapsed/140)*0.618)%1>=0.5 ? 1 : 0
        ctx.fillStyle = `rgba(${tone>0.4 ? '242,38,19' : '236,36,60'},${Math.min(1,0.25+tone*0.9)})`
        ctx.fillText(HAND_GLYPHS[digit],(col+0.5)*cw,(row+0.5)*ch)
      }
    },
    dispose() {},
  }
}

export function mountBinaryHands(canvas, fallback, reveal) {
  const host = canvas.parentElement
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  let reduced = preference.matches
  let disposed = false
  let renderer = null
  let frame = 0
  let elapsed = 0
  let lastTime = null
  let lastDraw = -Infinity
  let active = false
  let width = 0
  let height = 0
  let layout
  const pointer = { x: 0, y: 0, active: false }
  host.dataset.state = 'loading'
  const draw = () => {
    if (!renderer || !width || !height) return
    renderer.draw(width,height,layout,getBinaryHandMotion(elapsed,reduced),
      reduced ? { x: 0, y: 0, active: false } : pointer,reduced ? 0 : elapsed)
  }
  const pause = () => { cancelAnimationFrame(frame); frame=0; lastTime=null }
  const tick = time => {
    frame=0
    if (disposed || !active || document.hidden || !width || !renderer) return
    if (lastTime!==null) elapsed+=time-lastTime
    lastTime=time
    const interval = renderer.mode === 'webgl2' ? 1000/30 : 1000/15
    if (time-lastDraw>=interval) { draw(); lastDraw=time }
    if (!reduced) frame=requestAnimationFrame(tick)
  }
  const resume = () => {
    if (!disposed && active && !document.hidden && renderer && width) {
      draw()
      if (!reduced && !frame) frame=requestAnimationFrame(tick)
    }
  }
  const resize = () => {
    pointer.active=false
    width=host.clientWidth
    height=host.clientHeight
    if (!width || !height) { pause(); return }
    const dpr=Math.min(devicePixelRatio || 1,1.5)
    for (const target of [canvas,fallback]) {
      target.width=Math.round(width*dpr)
      target.height=Math.round(height*dpr)
    }
    layout=getBinaryHandLayout(width,height)
    draw()
    resume()
  }
  const observe = new IntersectionObserver(([entry]) => {
    active=entry.isIntersecting
    host.dataset.active=String(active)
    if (active) resume()
    else { pointer.active=false; pause() }
  }, { threshold: 0.01 })
  // Observe the reveal opening, not the always-fixed drawing surface behind it.
  observe.observe(reveal || host)
  const resizeObserver=new ResizeObserver(resize)
  resizeObserver.observe(host)
  const move = event => {
    if (!active || reduced || event.pointerType==='touch') return
    const rect=host.getBoundingClientRect()
    const opening=reveal?.getBoundingClientRect()
    pointer.x=event.clientX-rect.left
    pointer.y=event.clientY-rect.top
    pointer.active=event.clientY>=Math.max(rect.top,opening?.top ?? rect.top)
      && pointer.x>=0 && pointer.x<width && pointer.y>=0 && pointer.y<height
  }
  const leave = () => { pointer.active=false }
  const visibility = () => { if (document.hidden) pause(); else resume() }
  const motionChange = () => { reduced=preference.matches; pause(); resume() }
  const contextLost = event => {
    event.preventDefault()
    pause()
    renderer?.dispose()
    renderer=null
    host.dataset.state='context-lost'
  }
  const contextRestored = () => {
    renderer=createGpuRenderer(canvas,sheet,atlas)
    host.dataset.state=renderer ? 'ready' : 'unavailable'
    resume()
  }
  document.addEventListener('pointermove',move,{ passive: true })
  document.addEventListener('pointerleave',leave)
  document.addEventListener('visibilitychange',visibility)
  preference.addEventListener('change',motionChange)
  canvas.addEventListener('webglcontextlost',contextLost)
  canvas.addEventListener('webglcontextrestored',contextRestored)

  const sheet=new Image()
  const atlas=document.createElement('canvas')
  atlas.width=128
  atlas.height=64
  sheet.src=HAND_SHEET
  Promise.all([sheet.decode(),document.fonts.load(`400 56px "${HAND_FONT}"`)]).then(() => {
    if (disposed) return
    const ctx=atlas.getContext('2d',{ alpha: false })
    ctx.fillStyle='#000000'
    ctx.fillRect(0,0,128,64)
    ctx.font=`400 56px "${HAND_FONT}"`
    ctx.fillStyle='#ffffff'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    for (let i=0;i<HAND_GLYPHS.length;i++) ctx.fillText(HAND_GLYPHS[i],i*64+32,34)
    renderer=createGpuRenderer(canvas,sheet,atlas)
    if (!renderer) {
      renderer=createFallbackRenderer(fallback,sheet)
      canvas.style.display='none'
      fallback.style.display='block'
    } else fallback.style.display='none'
    host.dataset.renderer=renderer?.mode || 'unavailable'
    host.dataset.font=HAND_FONT
    host.dataset.glyphs=HAND_GLYPHS
    host.dataset.state=renderer ? 'ready' : 'unavailable'
    resize()
    resume()
  }).catch(error => {
    if (!disposed) { host.dataset.state='error'; console.warn('Binary hands could not load.',error) }
  })
  resize()
  return () => {
    disposed=true
    pause()
    renderer?.dispose()
    observe.disconnect()
    resizeObserver.disconnect()
    document.removeEventListener('pointermove',move)
    document.removeEventListener('pointerleave',leave)
    document.removeEventListener('visibilitychange',visibility)
    preference.removeEventListener('change',motionChange)
    canvas.removeEventListener('webglcontextlost',contextLost)
    canvas.removeEventListener('webglcontextrestored',contextRestored)
  }
}
