import * as THREE from 'three'
import type { DungeonId, MapId } from '../types'
import {
  carvedStoneTexture,
  desertSandTexture,
  dragonReliefTexture,
  iceTexture,
  lotusWaterTexture,
  roofTileTexture,
  stoneTileTexture,
  timberTexture,
  toonGradient,
} from './textures'

const gradient = toonGradient()

export interface BuiltWorld {
  group: THREE.Group
  waters: THREE.Mesh[]
  animated: THREE.Object3D[]
  sky: string
  fog: string
}

function mat(color: string, map?: THREE.Texture, extras?: THREE.MeshToonMaterialParameters): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({ color, map, gradientMap: gradient, ...extras })
}

function box(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  return m
}

function cyl(rTop: number, rBot: number, h: number, material: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 12), material)
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  return m
}

function ground(tex: THREE.Texture, color: string, y = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(7200, 5600), mat(color, tex))
  m.rotation.x = -Math.PI / 2
  m.position.set(1200, y, 750)
  m.receiveShadow = true
  return m
}

function distantHills(color: string): THREE.Group {
  const g = new THREE.Group()
  const hill = mat(color)
  const spots: [number, number, number][] = [
    [-400, -200, 180],
    [2800, -180, 220],
    [-300, 1800, 200],
    [2700, 1750, 240],
    [1200, -420, 260],
    [1200, 1980, 210],
  ]
  for (const [x, z, h] of spots) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(h * 0.9, h, 7), hill)
    m.position.set(x, h / 2 - 8, z)
    g.add(m)
  }
  return g
}

function pavilion(x: number, z: number, timber: THREE.Material, roof: THREE.Material, stone: THREE.Material): THREE.Group {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  g.add(box(128, 10, 128, stone, 0, 5, 0))
  const pillars: [number, number][] = [
    [-46, -46],
    [46, -46],
    [-46, 46],
    [46, 46],
  ]
  for (const [px, pz] of pillars) g.add(cyl(6, 7, 74, timber, px, 46, pz))
  g.add(box(132, 8, 132, timber, 0, 84, 0))
  const roofMesh = new THREE.Mesh(new THREE.ConeGeometry(124, 56, 4), mat('#d44532'))
  roofMesh.position.y = 126
  roofMesh.rotation.y = Math.PI / 4
  roofMesh.castShadow = true
  g.add(roofMesh)
  const upper = new THREE.Mesh(new THREE.ConeGeometry(78, 28, 4), mat('#e85a40'))
  upper.position.y = 154
  upper.rotation.y = Math.PI / 4
  g.add(upper)
  g.add(box(168, 6, 168, mat('#c43828'), 0, 90, 0))
  g.add(box(176, 4, 18, mat('#d4b06a'), 0, 94, 84))
  g.add(box(176, 4, 18, mat('#d4b06a'), 0, 94, -84))
  g.add(box(18, 8, 28, roof, 78, 92, 78))
  g.add(box(18, 8, 28, roof, -78, 92, 78))
  g.add(box(18, 8, 28, roof, 78, 92, -78))
  g.add(box(18, 8, 28, roof, -78, 92, -78))
  g.add(box(22, 12, 10, mat('#d4b06a'), 0, 132, 0))
  return g
}

function bridge(x: number, z: number, stone: THREE.Material): THREE.Group {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  g.add(box(108, 14, 124, mat('#efe8d8', carvedStoneTexture()), 0, 16, 0))
  g.add(box(10, 22, 110, stone, -44, 24, 0))
  g.add(box(10, 22, 110, stone, 44, 24, 0))
  const arch = new THREE.Mesh(new THREE.TorusGeometry(34, 7, 8, 18, Math.PI), stone)
  arch.rotation.y = Math.PI / 2
  arch.position.y = 10
  g.add(arch)
  return g
}

function wallRun(x: number, z: number, w: number, d: number, stone: THREE.Material): THREE.Group {
  const g = new THREE.Group()
  g.add(box(w, 28, d, stone, x, 14, z))
  const alongX = w >= d
  const count = Math.max(2, Math.floor((alongX ? w : d) / 22))
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count - 0.5
    const px = alongX ? x + t * w : x
    const pz = alongX ? z : z + t * d
    g.add(box(8, 10, 8, stone, px, 32, pz))
  }
  return g
}

function spiritPillar(x: number, z: number, color: string): THREE.Group {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  g.add(cyl(8, 10, 8, mat('#c8c0b0'), 0, 4, 0))
  g.add(cyl(5, 6, 54, mat('#d8d0c0'), 0, 34, 0))
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(8),
    new THREE.MeshToonMaterial({ color, emissive: color, emissiveIntensity: 0.85, gradientMap: gradient }),
  )
  gem.position.y = 66
  gem.name = 'spirit'
  g.add(gem)
  const light = new THREE.PointLight(color, 1.4, 160)
  light.position.y = 66
  g.add(light)
  return g
}

function bambooGrove(x: number, z: number, n: number): THREE.Group {
  const g = new THREE.Group()
  const stalk = mat('#3f8a3a')
  const leaf = mat('#6fbf55')
  for (let i = 0; i < n; i++) {
    const ox = ((i * 37) % 90) - 45
    const oz = ((i * 53) % 90) - 45
    const h = 70 + (i % 5) * 10
    g.add(cyl(2.2, 2.6, h, stalk, x + ox, h / 2, z + oz))
    g.add(box(16, 2, 6, leaf, x + ox + 6, h - 8, z + oz))
  }
  return g
}

function stairs(x: number, z: number, stone: THREE.Material): THREE.Group {
  const g = new THREE.Group()
  for (let i = 0; i < 6; i++) g.add(box(70, 6, 14, stone, x, 3 + i * 6, z + i * 12))
  return g
}

function brazier(x: number, z: number, color: string): THREE.Group {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  g.add(cyl(8, 10, 10, mat('#6a5a48'), 0, 5, 0))
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(6, 16, 8),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }),
  )
  flame.position.y = 18
  flame.name = 'flame'
  g.add(flame)
  g.add(new THREE.PointLight(color, 1.6, 140))
  return g
}

function tent(x: number, z: number): THREE.Group {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  const canvas = mat('#c4a060')
  g.add(box(50, 4, 40, mat('#8a6232'), 0, 2, 0))
  const roof = new THREE.Mesh(new THREE.ConeGeometry(36, 28, 4), canvas)
  roof.position.y = 20
  roof.rotation.y = Math.PI / 4
  g.add(roof)
  return g
}

function crystal(x: number, z: number, h: number): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.ConeGeometry(10, h, 6),
    new THREE.MeshToonMaterial({
      color: '#d7f4ff',
      emissive: '#8fd4ff',
      emissiveIntensity: 0.45,
      gradientMap: gradient,
      transparent: true,
      opacity: 0.92,
    }),
  )
  m.position.set(x, h / 2, z)
  m.castShadow = true
  return m
}

function waterPlane(x: number, z: number, w: number, d: number, tex: THREE.Texture): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(w, d, 24, 12)
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshPhongMaterial({
      map: tex,
      color: '#7fe8e0',
      transparent: true,
      opacity: 0.88,
      shininess: 90,
      specular: '#d8ffff',
    }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.set(x, 1.4, z)
  m.receiveShadow = true
  m.name = 'water'
  return m
}

function plaza(x: number, z: number, w: number, d: number, stone: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), stone)
  m.rotation.x = -Math.PI / 2
  m.position.set(x, 0.4, z)
  m.receiveShadow = true
  return m
}

export function buildWorld(mapId: MapId, dungeon: DungeonId | null): BuiltWorld {
  const group = new THREE.Group()
  const waters: THREE.Mesh[] = []
  const animated: THREE.Object3D[] = []
  const stoneTex = stoneTileTexture('#d5cfc0', '#9a9284', '#e4ddd0')
  const stone = mat('#e8e2d4', stoneTex)
  const carved = mat('#ddd4c2', carvedStoneTexture())
  const timber = mat('#9a3a24', timberTexture())
  const roof = mat('#a83228', roofTileTexture())
  const lotus = lotusWaterTexture()

  if (dungeon) {
    const floorTex = dungeon === 'maze' ? iceTexture() : dungeon === 'beasts' ? dragonReliefTexture() : stoneTex
    group.add(ground(floorTex, dungeon === 'beasts' ? '#c4b48a' : '#d8d2c4'))
    group.add(distantHills('#8aa0b0'))
    const cx = 1200
    const cz = dungeon === 'combo' ? 780 : 760
    group.add(plaza(cx, cz, 760, 560, stone))
    group.add(wallRun(cx, cz - 300, 800, 24, carved))
    group.add(wallRun(cx, cz + 300, 800, 24, carved))
    group.add(wallRun(cx - 400, cz, 24, 600, carved))
    group.add(wallRun(cx + 400, cz, 24, 600, carved))
    group.add(spiritPillar(cx - 180, cz - 160, '#ffd36a'))
    group.add(spiritPillar(cx + 180, cz - 160, '#7fe7ff'))
    group.add(spiritPillar(cx - 180, cz + 160, '#ff8a4c'))
    group.add(spiritPillar(cx + 180, cz + 160, '#c9a0ff'))
    if (dungeon === 'beasts') {
      group.add(box(90, 18, 90, mat('#c4b48a', dragonReliefTexture()), cx, 9, cz - 40))
      group.add(brazier(cx - 70, cz - 90, '#4dffb0'))
      group.add(brazier(cx + 70, cz - 90, '#f4f0e0'))
      group.add(brazier(cx - 70, cz + 20, '#ff6a3a'))
      group.add(brazier(cx + 70, cz + 20, '#6ec8ff'))
    }
    return { group, waters, animated, sky: '#8ec8ea', fog: '#cfe6f4' }
  }

  if (mapId === 'bamboo') {
    group.add(ground(stoneTileTexture('#cfc6b4', '#8f8778', '#ddd6c6'), '#d8d0c0'))
    group.add(distantHills('#7f9a78'))
    group.add(plaza(430, 1160, 520, 320, stone))
    const water = waterPlane(530, 1006, 760, 78, lotus)
    waters.push(water)
    group.add(water)
    group.add(bridge(434, 1006, carved))
    group.add(pavilion(640, 1188, timber, roof, carved))
    group.add(wallRun(268, 1180, 28, 220, carved))
    group.add(wallRun(718, 1180, 28, 220, carved))
    group.add(wallRun(430, 1290, 420, 22, carved))
    group.add(stairs(430, 1088, carved))
    group.add(spiritPillar(340, 1120, '#7dcea0'))
    group.add(spiritPillar(520, 1120, '#7fe7ff'))
    group.add(bambooGrove(980, 700, 18))
    group.add(bambooGrove(1180, 860, 14))
    group.add(bambooGrove(1500, 1000, 16))
    group.add(pavilion(1688, 430, timber, roof, carved))
    group.add(box(80, 16, 80, mat('#c4b48a', dragonReliefTexture()), 2088, 8, 286))
    group.add(spiritPillar(2040, 250, '#ffd36a'))
    group.add(spiritPillar(2136, 250, '#ff8a4c'))
    return { group, waters, animated, sky: '#8fd0f0', fog: '#d4eef8' }
  }

  if (mapId === 'desert') {
    group.add(ground(desertSandTexture(), '#e2c07a'))
    group.add(distantHills('#c4a060'))
    group.add(plaza(380, 1100, 360, 240, stone))
    group.add(tent(300, 1040))
    group.add(tent(360, 1000))
    group.add(box(150, 36, 70, timber, 375, 18, 1040))
    group.add(pavilion(520, 1120, timber, roof, carved))
    group.add(wallRun(1680, 380, 120, 20, carved))
    group.add(spiritPillar(980, 680, '#ffd36a'))
    group.add(spiritPillar(1500, 1040, '#ffb347'))
    group.add(box(70, 14, 70, carved, 2090, 7, 270))
    group.add(brazier(2050, 240, '#ff8a3a'))
    group.add(brazier(2130, 240, '#ffd36a'))
    return { group, waters, animated, sky: '#f0d9a0', fog: '#f4e4bc' }
  }

  if (mapId === 'frost') {
    group.add(ground(iceTexture(), '#d7eef8'))
    group.add(distantHills('#9bb8c8'))
    group.add(plaza(380, 1100, 340, 220, stone))
    const water = waterPlane(1320, 940, 280, 160, lotus)
    waters.push(water)
    group.add(water)
    group.add(bridge(1320, 940, carved))
    group.add(wallRun(220, 1110, 28, 240, carved))
    group.add(wallRun(640, 1070, 28, 180, carved))
    group.add(stairs(380, 1000, carved))
    group.add(crystal(980, 700, 70))
    group.add(crystal(1020, 740, 54))
    group.add(crystal(1500, 1080, 80))
    group.add(crystal(1680, 400, 64))
    group.add(spiritPillar(360, 1040, '#9be7ff'))
    group.add(box(70, 16, 70, carved, 2090, 8, 270))
    return { group, waters, animated, sky: '#c5e4f4', fog: '#e4f4fc' }
  }

  group.add(ground(stoneTileTexture('#c8b89a', '#8a7a62', '#d8c8aa'), '#d0c0a0'))
  group.add(distantHills('#8a7060'))
  group.add(plaza(380, 1100, 340, 220, stone))
  group.add(box(160, 22, 90, mat('#c4b48a', dragonReliefTexture()), 2090, 11, 250))
  group.add(pavilion(2090, 320, timber, roof, carved))
  group.add(brazier(2020, 220, '#4dffb0'))
  group.add(brazier(2160, 220, '#f4f0e0'))
  group.add(brazier(2020, 300, '#ff6a3a'))
  group.add(brazier(2160, 300, '#6ec8ff'))
  group.add(spiritPillar(980, 700, '#c9a0ff'))
  group.add(spiritPillar(1500, 1080, '#ff8a4c'))
  group.add(spiritPillar(1680, 400, '#ffd36a'))
  group.add(wallRun(360, 1040, 80, 24, carved))
  return { group, waters, animated, sky: '#d8b48a', fog: '#ead8bc' }
}

export function animateWorld(built: BuiltWorld, time: number): void {
  for (const water of built.waters) {
    const mat = water.material as THREE.MeshPhongMaterial
    if (mat.map) {
      mat.map.offset.x = time * 0.04
      mat.map.offset.y = Math.sin(time * 0.6) * 0.03
    }
    const pos = water.geometry.getAttribute('position')
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      pos.setZ(i, Math.sin(time * 2 + x * 0.04 + y * 0.05) * 1.6)
    }
    pos.needsUpdate = true
  }
  built.group.traverse((obj) => {
    if (obj.name === 'spirit' || obj.name === 'flame') {
      obj.rotation.y = time * 1.4
      obj.position.y += Math.sin(time * 3 + obj.id) * 0.02
    }
  })
}
