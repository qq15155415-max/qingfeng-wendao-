import * as THREE from 'three'
import type { SkillFx } from '../types'

export interface SlashRibbon {
  mesh: THREE.Mesh
  life: number
  max: number
}

export function makeSlashRibbon(color: string, facing: number, x: number, z: number, reach: number): SlashRibbon {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.quadraticCurveTo(reach * 0.5, reach * 0.42, reach * 1.15, 0)
  shape.quadraticCurveTo(reach * 0.5, -reach * 0.16, 0, 0)
  const geo = new THREE.ShapeGeometry(shape)
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  )
  mesh.rotation.x = -Math.PI / 2.4
  mesh.rotation.z = -facing
  mesh.position.set(x, 36, z)
  return { mesh, life: 0.42, max: 0.42 }
}

export function makeShockwave(x: number, z: number, color: string, radius: number): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.2, radius * 0.28, 32),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }),
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(x, 1.4, z)
  mesh.userData.life = 0.4
  mesh.userData.max = 0.4
  mesh.userData.grow = radius
  return mesh
}

export function makeFireSpiral(x: number, z: number): THREE.Group {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  for (let i = 0; i < 10; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(4 + (i % 3), 8, 8),
      new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffb347' : '#ff5a2a', transparent: true, opacity: 0.85 }),
    )
    const a = (i / 10) * Math.PI * 2
    p.position.set(Math.cos(a) * 16, 8 + i * 6, Math.sin(a) * 16)
    g.add(p)
  }
  g.userData.life = 0.55
  g.userData.max = 0.55
  return g
}

export function makeFrostBurst(x: number, z: number): THREE.Group {
  const g = new THREE.Group()
  g.position.set(x, 4, z)
  for (let i = 0; i < 8; i++) {
    const shard = new THREE.Mesh(
      new THREE.ConeGeometry(3, 16, 5),
      new THREE.MeshBasicMaterial({ color: '#c8f0ff', transparent: true, opacity: 0.9 }),
    )
    const a = (i / 8) * Math.PI * 2
    shard.position.set(Math.cos(a) * 18, 8, Math.sin(a) * 18)
    shard.rotation.z = a
    g.add(shard)
  }
  g.userData.life = 0.45
  g.userData.max = 0.45
  return g
}

export function makeArrow(x: number, z: number, color: string): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.ConeGeometry(2.2, 18, 6),
    new THREE.MeshBasicMaterial({ color }),
  )
  mesh.position.set(x, 22, z)
  mesh.rotation.x = Math.PI / 2
  return mesh
}

export function makeLootPillar(x: number, z: number, color: string, tall: number): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(3, 6, tall, 10, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }),
  )
  mesh.position.set(x, tall / 2, z)
  return mesh
}

export function makeTaijiRing(x: number, z: number): THREE.Group {
  const g = new THREE.Group()
  g.position.set(x, 1.5, z)
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(22, 28, 32),
    new THREE.MeshBasicMaterial({ color: '#ffd36a', transparent: true, opacity: 0.8, side: THREE.DoubleSide }),
  )
  ring.rotation.x = -Math.PI / 2
  const inner = new THREE.Mesh(
    new THREE.RingGeometry(10, 14, 24),
    new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.7, side: THREE.DoubleSide }),
  )
  inner.rotation.x = -Math.PI / 2
  g.add(ring, inner)
  g.name = 'taiji'
  return g
}

export function fxColor(fx: SkillFx): string {
  if (fx.kind === 'fire') return '#ff8a3a'
  if (fx.kind === 'ice') return '#9be7ff'
  if (fx.kind === 'seal') return '#ffd36a'
  if (fx.kind === 'shield') return '#ffe7a8'
  return '#ffe08a'
}
