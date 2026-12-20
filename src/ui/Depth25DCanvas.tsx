import { useEffect, useRef, useState } from 'react'

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uColorTex;
uniform sampler2D uDepthTex;
uniform vec2 uParallax;
uniform float uStrength;
uniform vec3 uLightDir;
uniform float uAlphaMode;
uniform vec2 uTexel;
uniform float uMetallic;

float depthAt(vec2 uv) {
  vec2 c = clamp(uv, vec2(0.002), vec2(0.998));
  return texture2D(uDepthTex, c).r;
}

vec2 parallaxUv(vec2 uv, vec2 view) {
  float h0 = depthAt(uv);
  vec2 p = uv - (h0 - 0.35) * view;
  float h1 = depthAt(p);
  p = uv - (h1 - 0.35) * view;
  float h2 = depthAt(p);
  p = uv - (h2 - 0.35) * view;
  vec2 edge = min(p, 1.0 - p);
  float fade = smoothstep(0.0, 0.018, min(edge.x, edge.y));
  return mix(uv, clamp(p, vec2(0.002), vec2(0.998)), fade);
}

void main() {
  vec2 view = uParallax * uStrength;
  vec2 uv = parallaxUv(vUv, view);
  vec4 color = texture2D(uColorTex, uv);
  if (uAlphaMode > 0.5 && color.a < 0.035) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float dL = depthAt(uv - vec2(uTexel.x, 0.0));
  float dR = depthAt(uv + vec2(uTexel.x, 0.0));
  float dD = depthAt(uv - vec2(0.0, uTexel.y));
  float dU = depthAt(uv + vec2(0.0, uTexel.y));
  float dL2 = depthAt(uv - vec2(uTexel.x * 2.0, 0.0));
  float dR2 = depthAt(uv + vec2(uTexel.x * 2.0, 0.0));
  float dD2 = depthAt(uv - vec2(0.0, uTexel.y * 2.0));
  float dU2 = depthAt(uv + vec2(0.0, uTexel.y * 2.0));
  float gx = (dL - dR) * 1.35 + (dL2 - dR2) * 0.55;
  float gy = (dD - dU) * 1.35 + (dD2 - dU2) * 0.55;
  vec3 n = normalize(vec3(gx * 3.4, gy * 3.4, 0.62));

  vec3 L = normalize(uLightDir);
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);
  float ndotl = max(dot(n, L), 0.0);
  float specPow = mix(18.0, 54.0, uMetallic);
  float spec = pow(max(dot(n, H), 0.0), specPow);
  float rim = pow(1.0 - max(dot(n, V), 0.0), 2.15);
  float depth = depthAt(uv);

  vec3 lit = color.rgb * (0.58 + 0.52 * ndotl);
  lit += spec * mix(0.38, 0.92, uMetallic) * vec3(1.0, 0.96, 0.86) * (0.35 + depth);
  lit += rim * mix(0.22, 0.4, uMetallic) * vec3(0.72, 0.86, 1.0);
  lit += color.rgb * depth * 0.08;

  float alpha = uAlphaMode > 0.5 ? color.a : 1.0;
  gl_FragColor = vec4(lit * alpha, alpha);
}
`

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

function loadTex(gl: WebGLRenderingContext, url: string): Promise<WebGLTexture> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      const tex = gl.createTexture()
      if (!tex) {
        reject(new Error('texture'))
        return
      }
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      resolve(tex)
    }
    img.onerror = () => reject(new Error(`無法載入 ${url}`))
    img.src = url
  })
}

export function Depth25DCanvas({
  colorUrl,
  depthUrl,
  alt,
  alphaMode = false,
  metallic = false,
  strength = 1,
  className = '',
}: {
  colorUrl: string
  depthUrl: string
  alt: string
  alphaMode?: boolean
  metallic?: boolean
  strength?: number
  className?: string
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      preserveDrawingBuffer: false,
    })
    if (!gl) {
      setFallback(true)
      return
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) {
      setFallback(true)
      return
    }
    const prog = gl.createProgram()
    if (!prog) {
      setFallback(true)
      return
    }
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFallback(true)
      return
    }

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(prog, 'aPos')
    const uColor = gl.getUniformLocation(prog, 'uColorTex')
    const uDepth = gl.getUniformLocation(prog, 'uDepthTex')
    const uParallax = gl.getUniformLocation(prog, 'uParallax')
    const uStrength = gl.getUniformLocation(prog, 'uStrength')
    const uLightDir = gl.getUniformLocation(prog, 'uLightDir')
    const uAlphaMode = gl.getUniformLocation(prog, 'uAlphaMode')
    const uTexel = gl.getUniformLocation(prog, 'uTexel')
    const uMetallic = gl.getUniformLocation(prog, 'uMetallic')

    let colorTex: WebGLTexture | null = null
    let depthTex: WebGLTexture | null = null
    let raf = 0
    let running = true
    let ready = false
    const dprCap = 1.6

    const drag = { active: false, px: 0, py: 0, tx: 0, ty: 0, x: 0, y: 0 }

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap)
      const w = Math.max(1, Math.floor(rect.width))
      const h = Math.max(1, Math.floor(rect.height))
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    resize()

    const localPoint = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect()
      return {
        x: ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2,
        y: ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2,
      }
    }

    const onDown = (e: PointerEvent) => {
      drag.active = true
      wrap.setPointerCapture(e.pointerId)
      const p = localPoint(e)
      drag.px = p.x
      drag.py = p.y
    }
    const onMove = (e: PointerEvent) => {
      const p = localPoint(e)
      if (drag.active) {
        drag.tx = Math.max(-1, Math.min(1, p.x)) * 0.048
        drag.ty = Math.max(-1, Math.min(1, -p.y)) * 0.048
      } else if (e.pointerType === 'mouse') {
        drag.tx = Math.max(-1, Math.min(1, p.x)) * 0.03
        drag.ty = Math.max(-1, Math.min(1, -p.y)) * 0.03
      }
    }
    const onUp = () => {
      drag.active = false
      drag.tx = 0
      drag.ty = 0
    }

    wrap.addEventListener('pointerdown', onDown)
    wrap.addEventListener('pointermove', onMove)
    wrap.addEventListener('pointerup', onUp)
    wrap.addEventListener('pointercancel', onUp)
    wrap.addEventListener('pointerleave', onUp)

    const tick = (now: number) => {
      if (!running) return
      raf = requestAnimationFrame(tick)
      if (!ready || !colorTex || !depthTex) return
      const t = now / 1000
      const orbitX = Math.sin(t * 0.72) * 0.022
      const orbitY = Math.sin(t * 0.72 * 1.37 + 0.85) * 0.022
      const spring = drag.active ? 0.28 : 0.08
      drag.x += (drag.tx - drag.x) * spring
      drag.y += (drag.ty - drag.y) * spring
      const px = orbitX + drag.x
      const py = orbitY + drag.y

      canvas.dataset.webgl = '1'
      canvas.dataset.parallaxX = px.toFixed(4)
      canvas.dataset.parallaxY = py.toFixed(4)

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.useProgram(prog)
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.enableVertexAttribArray(aPos)
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, colorTex)
      gl.uniform1i(uColor, 0)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, depthTex)
      gl.uniform1i(uDepth, 1)
      gl.uniform2f(uParallax, px, py)
      gl.uniform1f(uStrength, strength)
      gl.uniform3f(uLightDir, Math.cos(t * 0.55), Math.sin(t * 0.41) * 0.55, 0.82)
      gl.uniform1f(uAlphaMode, alphaMode ? 1 : 0)
      gl.uniform2f(uTexel, 1 / 512, 1 / 512)
      gl.uniform1f(uMetallic, metallic ? 1 : 0)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    Promise.all([loadTex(gl, colorUrl), loadTex(gl, depthUrl)])
      .then(([c, d]) => {
        if (!running) {
          gl.deleteTexture(c)
          gl.deleteTexture(d)
          return
        }
        colorTex = c
        depthTex = d
        ready = true
        canvas.dataset.ready = '1'
      })
      .catch(() => {
        if (running) setFallback(true)
      })

    raf = requestAnimationFrame(tick)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      wrap.removeEventListener('pointerdown', onDown)
      wrap.removeEventListener('pointermove', onMove)
      wrap.removeEventListener('pointerup', onUp)
      wrap.removeEventListener('pointercancel', onUp)
      wrap.removeEventListener('pointerleave', onUp)
      if (colorTex) gl.deleteTexture(colorTex)
      if (depthTex) gl.deleteTexture(depthTex)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      const lose = gl.getExtension('WEBGL_lose_context')
      lose?.loseContext()
    }
  }, [colorUrl, depthUrl, alphaMode, metallic, strength])

  if (fallback) {
    return <img className={`depth-25d-fallback ${className}`.trim()} src={colorUrl} alt={alt} />
  }

  return (
    <div ref={wrapRef} className={`depth-25d ${className}`.trim()} data-depth25d="1">
      <canvas ref={canvasRef} className="depth-25d-canvas" aria-label={alt} />
      <span className="depth-25d-hint">2.5D 可拖曳</span>
    </div>
  )
}
