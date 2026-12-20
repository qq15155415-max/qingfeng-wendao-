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
  image: SpriteSource,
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

export type SpriteSource = HTMLImageElement | HTMLCanvasElement

export function drawSheetFrame(
  ctx: CanvasRenderingContext2D,
  image: SpriteSource,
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
  const dx = (-cell * scale) / 2 - (footX - cell / 2) * scale
  const dy = -foot * scale
  ctx.drawImage(image, index * cell, 0, cell, cell, dx, dy, cell * scale, cell * scale)
  if (flash) {
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha *= 0.28
    ctx.drawImage(image, index * cell, 0, cell, cell, dx, dy, cell * scale, cell * scale)
  }
  ctx.restore()
}

export function drawSheet12(
  ctx: CanvasRenderingContext2D,
  image: SpriteSource,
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
  const dx = (-cell * scale) / 2 - (footX - cell / 2) * scale
  const dy = -foot * scale
  ctx.drawImage(image, index * cell, 0, cell, cell, dx, dy, cell * scale, cell * scale)
  if (flash) {
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha *= 0.28
    ctx.drawImage(image, index * cell, 0, cell, cell, dx, dy, cell * scale, cell * scale)
  }
  ctx.restore()
}

export function drawSheet12Blend(
  ctx: CanvasRenderingContext2D,
  image: SpriteSource,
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
  image: SpriteSource,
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

  if (pose.flash) {
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha *= 0.32
    blit(ctx, image, 0, 0, iw, ih, -w / 2, -height, w, height)
  }
  ctx.restore()
}

export function drawMountBody(
  ctx: CanvasRenderingContext2D,
  image: SpriteSource,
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

  if (tier >= 5) {
    // Azure dragon / sacred beast: 4-segment serpentine wave.
    const segs = 4
    for (let i = 0; i < segs; i++) {
      const sy = (image.height / segs) * i
      const sh = image.height / segs
      const wave = Math.sin(phase * 1.4 + i * 0.9) * (4 + blend * 5)
      blit(ctx, image, 0, sy, image.width, sh, -w / 2 + wave, -height + (height / segs) * i, w, height / segs)
    }
  } else if (tier >= 4) {
    // Qilin / phoenix: left wing, body, right wing flap.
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

  if (flash) {
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 0.3
    ctx.drawImage(image, -w / 2, -height, w, height)
  }
  ctx.restore()
}

export function makeRibbon(x: number, y: number, segs = 7, rest = 7.2): SashNode[] {
  return Array.from({ length: segs }, (_, i) => ({
    x: x - i * rest,
    y: y + i * 1.4,
    px: x - i * rest,
    py: y + i * 1.4,
  }))
}

export function makeRibbons(x: number, y: number): SashNode[][] {
  return [makeRibbon(x, y - 28, 8, 7.4), makeRibbon(x, y - 16, 7, 6.8), makeRibbon(x, y - 6, 7, 6.4)]
}

export function stepRibbon(
  nodes: SashNode[],
  anchorX: number,
  anchorY: number,
  trailX: number,
  trailY: number,
  moving: boolean,
  time: number,
  phase: number,
): void {
  nodes[0]!.x = anchorX
  nodes[0]!.y = anchorY
  const speed = Math.hypot(trailX, trailY)
  const dirX = speed > 8 ? -trailX / speed : trailX
  const dirY = speed > 8 ? -trailY / speed : 0.15
  for (let i = 1; i < nodes.length; i++) {
    const n = nodes[i]!
    const vx = (n.x - n.px) * 0.78
    const vy = (n.y - n.py) * 0.78
    n.px = n.x
    n.py = n.y
    const flutter = Math.sin(time * 3.4 + i * 0.7 + phase) * (moving ? 0.85 : 1.45)
    const lift = Math.cos(time * 2.6 + i * 0.55 + phase) * (moving ? 0.45 : 0.9)
    n.x += vx + dirX * (moving ? 2.35 : 0.42) + flutter
    n.y += vy + dirY * (moving ? 0.7 : 0.12) + 0.42 + lift
    const prev = nodes[i - 1]!
    const dx = n.x - prev.x
    const dy = n.y - prev.y
    const dist = Math.hypot(dx, dy) || 1
    const rest = 7.1
    n.x = prev.x + (dx / dist) * rest
    n.y = prev.y + (dy / dist) * rest
  }
}

export function drawRibbon(
  ctx: CanvasRenderingContext2D,
  nodes: SashNode[],
  color: string,
  edge: string,
  width: number,
): void {
  if (nodes.length < 2) return
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.globalAlpha = 0.84
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(nodes[0]!.x, nodes[0]!.y)
  for (let i = 1; i < nodes.length - 1; i++) {
    const n = nodes[i]!
    const next = nodes[i + 1]!
    ctx.quadraticCurveTo(n.x, n.y, (n.x + next.x) / 2, (n.y + next.y) / 2)
  }
  const last = nodes[nodes.length - 1]!
  ctx.lineTo(last.x, last.y)
  ctx.stroke()
  ctx.strokeStyle = edge
  ctx.lineWidth = Math.max(1.1, width * 0.38)
  ctx.stroke()
  ctx.restore()
}
