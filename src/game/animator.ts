export interface BipedPose {
  phase: number
  moveBlend: number
  faceRight: boolean
  flash?: boolean
  alpha?: number
  rot?: number
  shear?: number
}

export interface SashNode {
  x: number
  y: number
  px: number
  py: number
}

function blit(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
): void {
  if (sw <= 0 || sh <= 0 || dw === 0 || dh === 0) return
  ctx.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh)
}

export function drawSheetFrame(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  frame: number,
  x: number,
  y: number,
  height: number,
  flip: boolean,
  flash = false,
  alpha = 1,
  footX = 128,
  foot = 247,
): void {
  const cell = 256
  const index = ((Math.floor(frame) % 4) + 4) % 4
  const scale = height / cell
  ctx.save()
  ctx.translate(x, y)
  if (flip) ctx.scale(-1, 1)
  ctx.globalAlpha *= alpha
  ctx.shadowColor = 'rgba(255, 214, 140, 0.35)'
  ctx.shadowBlur = 6
  if (flash) ctx.filter = 'brightness(2.8) saturate(0.12)'
  ctx.drawImage(
    image,
    index * cell,
    0,
    cell,
    cell,
    (-cell * scale) / 2 - (footX - cell / 2) * scale,
    -foot * scale,
    cell * scale,
    cell * scale,
  )
  ctx.filter = 'none'
  ctx.restore()
}

export function drawSheet12(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  frame: number,
  x: number,
  y: number,
  height: number,
  flip: boolean,
  flash = false,
  alpha = 1,
  footX = 96,
  rot = 0,
  foot = 180,
): void {
  const cell = 192
  const index = ((Math.floor(frame) % 12) + 12) % 12
  const scale = height / cell
  ctx.save()
  ctx.translate(x, y)
  if (flip) ctx.scale(-1, 1)
  if (rot) ctx.rotate(flip ? -rot : rot)
  ctx.globalAlpha *= alpha
  ctx.shadowColor = 'rgba(255, 214, 140, 0.35)'
  ctx.shadowBlur = 6
  if (flash) ctx.filter = 'brightness(2.8) saturate(0.12)'
  ctx.drawImage(
    image,
    index * cell,
    0,
    cell,
    cell,
    (-cell * scale) / 2 - (footX - cell / 2) * scale,
    -foot * scale,
    cell * scale,
    cell * scale,
  )
  ctx.filter = 'none'
  ctx.restore()
}

export function drawSheet12Blend(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  animTime: number,
  x: number,
  y: number,
  height: number,
  flip: boolean,
  flash = false,
  alpha = 1,
  footX = 96,
  rot = 0,
  blend = 0.65,
  foot = 180,
): void {
  const f = ((animTime % 12) + 12) % 12
  const idxA = Math.floor(f)
  const idxB = (idxA + 1) % 12
  const frac = f - idxA
  if (blend <= 0) {
    drawSheet12(ctx, image, idxA, x, y, height, flip, flash, alpha, footX, rot, foot)
    return
  }
  drawSheet12(ctx, image, idxA, x, y, height, flip, flash, alpha, footX, rot, foot)
  if (frac > 0.001) drawSheet12(ctx, image, idxB, x, y, height, flip, flash, alpha * frac * blend, footX, rot, foot)
}

export function drawBiped(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  height: number,
  pose: BipedPose,
): void {
  const scale = height / image.height
  const w = image.width * scale
  const blend = Math.max(0, Math.min(1, pose.moveBlend))
  const phase = pose.phase
  const breath = Math.sin(phase * 0.45) * (1.2 + blend * 0.6)
  const stride = 8 * blend
  const lift = 3.2 * blend

  ctx.save()
  ctx.translate(x, y)
  if (!pose.faceRight) ctx.scale(-1, 1)
  if (pose.shear) ctx.transform(1, 0, pose.shear, 1, 0, 0)
  if (pose.rot) ctx.rotate(pose.rot)
  ctx.globalAlpha *= pose.alpha ?? 1
  ctx.shadowColor = 'rgba(255, 214, 140, 0.42)'
  ctx.shadowBlur = 7
  if (pose.flash) ctx.filter = 'brightness(2.8) saturate(0.12)'

  const iw = image.width
  const ih = image.height
  const headH = ih * 0.18
  const torsoH = ih * 0.24
  const robeH = ih * 0.26
  const feetH = ih * 0.32

  const leftStep = Math.sin(phase)
  const rightStep = Math.sin(phase + Math.PI)
  const leftLift = Math.max(0, Math.sin(phase)) * lift
  const rightLift = Math.max(0, Math.sin(phase + Math.PI)) * lift

  // Feet: left and right halves step on opposite phases and lift on the swing.
  blit(ctx, image, 0, ih - feetH, iw / 2, feetH, -w / 2 + leftStep * stride, -feetH * scale - leftLift, w / 2, feetH * scale)
  blit(
    ctx,
    image,
    iw / 2,
    ih - feetH,
    iw / 2,
    feetH,
    leftStep * -stride * 0.15 + rightStep * stride,
    -feetH * scale - rightLift,
    w / 2,
    feetH * scale,
  )

  // Robe hem billows and trails opposite the stride.
  const robeWave = Math.sin(phase * 1.15) * (3.2 + blend * 4.5)
  const robeDrag = -blend * 4.2
  blit(
    ctx,
    image,
    0,
    headH + torsoH - 2,
    iw,
    robeH + 4,
    -w / 2 + robeWave * 0.35 + robeDrag,
    -(feetH + robeH) * scale + Math.abs(robeWave) * 0.15 - 2 * scale,
    w,
    (robeH + 4) * scale,
  )

  // Torso twists against the stride and breathes.
  const torsoTwist = Math.sin(phase + 0.6) * (0.04 + blend * 0.05)
  ctx.save()
  ctx.translate(0, -(feetH + robeH) * scale)
  ctx.rotate(torsoTwist)
  blit(ctx, image, 0, headH, iw, torsoH, -w / 2, -torsoH * scale + breath * 0.35, w, torsoH * scale)
  ctx.restore()

  // Head stays steadier, with a small hair bounce.
  const headBob = Math.sin(phase * 0.7) * (0.6 + blend * 1.1)
  blit(ctx, image, 0, 0, iw, headH, -w / 2 + Math.sin(phase) * blend * 0.8, -height + headBob, w, headH * scale)

  ctx.filter = 'none'
  ctx.restore()
}

export function drawMountBody(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  height: number,
  flip: boolean,
  tier: number,
  phase: number,
  moveBlend: number,
  flash = false,
): void {
  const scale = height / image.height
  const w = image.width * scale
  const blend = Math.max(0.15, Math.min(1, moveBlend))
  ctx.save()
  ctx.translate(x, y)
  if (flip) ctx.scale(-1, 1)
  ctx.shadowColor = 'rgba(255, 214, 140, 0.42)'
  ctx.shadowBlur = 7
  if (flash) ctx.filter = 'brightness(2.8) saturate(0.12)'

  if (tier >= 4) {
    // Azure dragon: 4-segment serpentine wave.
    const segs = 4
    for (let i = 0; i < segs; i++) {
      const sy = (image.height / segs) * i
      const sh = image.height / segs
      const wave = Math.sin(phase * 1.4 + i * 0.9) * (4 + blend * 5)
      blit(ctx, image, 0, sy, image.width, sh, -w / 2 + wave, -height + (height / segs) * i, w, height / segs)
    }
  } else if (tier >= 3) {
    // Phoenix: left wing, body, right wing flap.
    const flap = Math.sin(phase * 1.8) * (8 + blend * 10)
    const third = image.width / 3
    blit(ctx, image, 0, 0, third, image.height, -w / 2, -height - flap, w / 3, height)
    blit(ctx, image, third, 0, third, image.height, -w / 6, -height + Math.sin(phase) * 2, w / 3, height)
    blit(ctx, image, third * 2, 0, third, image.height, w / 6, -height + flap, w / 3, height)
  } else {
    // Horse / wolf: front half and rear half gallop out of phase, body pitches.
    const pitch = Math.sin(phase) * 0.06 * blend
    ctx.rotate(pitch)
    const front = Math.sin(phase)
    const rear = Math.sin(phase + Math.PI * 0.7)
    const half = image.width / 2
    blit(ctx, image, 0, 0, half, image.height, -w / 2 + rear * 5 * blend, -height + Math.max(0, rear) * 3 * blend, w / 2, height)
    blit(ctx, image, half, 0, half, image.height, front * 6 * blend, -height + Math.max(0, -front) * 3.5 * blend, w / 2, height)
    // Mane / head bob on the leading half.
    blit(
      ctx,
      image,
      half,
      0,
      half,
      image.height * 0.38,
      front * 6 * blend,
      -height + Math.sin(phase * 1.2) * 2.4 * blend,
      w / 2,
      height * 0.38,
    )
  }

  ctx.filter = 'none'
  ctx.restore()
}

export function makeSash(x: number, y: number): SashNode[] {
  return Array.from({ length: 6 }, (_, i) => ({
    x: x - i * 6,
    y: y - 40 + i * 2,
    px: x - i * 6,
    py: y - 40 + i * 2,
  }))
}

export function stepSash(
  nodes: SashNode[],
  anchorX: number,
  anchorY: number,
  faceRight: boolean,
  moving: boolean,
  time: number,
): void {
  const dir = faceRight ? -1 : 1
  nodes[0]!.x = anchorX
  nodes[0]!.y = anchorY
  for (let i = 1; i < nodes.length; i++) {
    const n = nodes[i]!
    const vx = (n.x - n.px) * 0.82
    const vy = (n.y - n.py) * 0.82
    n.px = n.x
    n.py = n.y
    const breeze = Math.sin(time * 2.2 + i) * (moving ? 0.4 : 1.1)
    n.x += vx + dir * (moving ? 1.8 : 0.35) + breeze
    n.y += vy + 0.55
    const prev = nodes[i - 1]!
    const dx = n.x - prev.x
    const dy = n.y - prev.y
    const dist = Math.hypot(dx, dy) || 1
    const rest = 7.5
    n.x = prev.x + (dx / dist) * rest
    n.y = prev.y + (dy / dist) * rest
  }
}

export function drawSash(ctx: CanvasRenderingContext2D, nodes: SashNode[], color: string): void {
  if (nodes.length < 2) return
  ctx.save()
  ctx.globalAlpha = 0.72
  ctx.strokeStyle = color
  ctx.lineWidth = 3.2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(nodes[0]!.x, nodes[0]!.y)
  for (let i = 1; i < nodes.length; i++) {
    const prev = nodes[i - 1]!
    const n = nodes[i]!
    ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + n.x) / 2, (prev.y + n.y) / 2)
  }
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255, 244, 214, 0.55)'
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.restore()
}

export function sashColor(sect: string): string {
  if (sect === 'cangming') return '#b08cff'
  if (sect === 'xuanyang') return '#ff8a4c'
  if (sect === 'hanshuang') return '#8fd4ff'
  return '#d8f3e4'
}
