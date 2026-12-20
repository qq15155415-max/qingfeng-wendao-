import * as THREE from 'three'
import { SECTS } from '../data'
import type { EnemySprite, SectId } from '../types'
import { robeTexture, toonGradient } from './textures'

const gradient = toonGradient()
const geo = {
  box: new THREE.BoxGeometry(1, 1, 1),
  sph: new THREE.SphereGeometry(1, 12, 10),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 10),
  cone: new THREE.ConeGeometry(1, 1, 8),
  cap: new THREE.CapsuleGeometry(1, 1, 4, 8),
}

function toon(color: string, map?: THREE.Texture, emissive?: string, emit = 0): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color,
    map,
    gradientMap: gradient,
    emissive: emissive ?? '#000000',
    emissiveIntensity: emit,
  })
}

function mesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  sx: number,
  sy: number,
  sz: number,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const m = new THREE.Mesh(geometry, material)
  m.scale.set(sx, sy, sz)
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  return m
}

export interface ActorRig {
  root: THREE.Group
  body: THREE.Group
  torso: THREE.Object3D
  head: THREE.Object3D
  armL: THREE.Object3D
  armR: THREE.Object3D
  legL: THREE.Object3D
  legR: THREE.Object3D
  cape: THREE.Object3D
  weapon: THREE.Object3D
  mount: THREE.Group | null
  shadow: THREE.Mesh
  kind: 'hero' | 'npc' | 'mob' | 'boss' | 'jianghu'
}

export interface AnimState {
  time: number
  moving: boolean
  mounted: boolean
  meditating: boolean
  attack: number
  hit: number
  dead: boolean
  facing: number
  leaping: boolean
}

function shadowDisc(r: number): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(r, 18),
    new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.32, depthWrite: false }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.6
  return m
}

function makeWeapon(sect: SectId): THREE.Group {
  const g = new THREE.Group()
  const glow =
    sect === 'qinglian' ? '#7dfff0' : sect === 'cangming' ? '#c9a0ff' : sect === 'xuanyang' ? '#ffb347' : '#9be7ff'
  if (sect === 'qinglian') {
    g.add(mesh(geo.box, toon('#dfe8ee', undefined, glow, 0.55), 3.2, 62, 1.4, 0, 28, 0))
    g.add(mesh(geo.box, toon('#d4b06a'), 12, 3, 3, 0, 2, 0))
    g.add(mesh(geo.cyl, toon('#5a3a18'), 1.6, 14, 1.6, 0, -8, 0))
  } else if (sect === 'cangming') {
    const blade = mesh(geo.box, toon('#2a2038', undefined, glow, 0.7), 2.4, 42, 1.2, 0, 18, 0)
    g.add(blade)
    const twin = blade.clone()
    twin.position.set(8, 16, 4)
    twin.rotation.z = 0.2
    g.add(twin)
  } else if (sect === 'xuanyang') {
    g.add(mesh(geo.box, toon('#c9a45a', undefined, glow, 0.65), 8, 78, 2.2, 0, 34, 0))
    g.add(mesh(geo.box, toon('#6a2418'), 16, 5, 4, 0, 4, 0))
    g.add(mesh(geo.cyl, toon('#3a2010'), 2, 16, 2, 0, -8, 0))
  } else {
    g.add(mesh(geo.cyl, toon('#d8eef8', undefined, glow, 0.5), 2.2, 70, 2.2, 0, 30, 0))
    g.add(mesh(geo.sph, toon('#b8f0ff', undefined, '#9be7ff', 0.9), 7, 7, 7, 0, 68, 0))
  }
  return g
}

export function createHeroModel(sect: SectId, scale = 2.05): ActorRig {
  const def = SECTS[sect]
  const root = new THREE.Group()
  const body = new THREE.Group()
  const robe = robeTexture(def.robe, def.accent)
  const skin = toon('#f0d2b0')
  const cloth = toon(def.robe === '#1f6b52' ? '#f4f7f2' : def.robe, robe)
  const trim = toon(def.accent)
  const hair = toon(sect === 'hanshuang' ? '#d8e8f4' : sect === 'cangming' ? '#1a1224' : '#2a2018')

  const torso = mesh(geo.cap, cloth, 11, 16, 8, 0, 28, 0)
  const head = mesh(geo.sph, skin, 8.2, 8.6, 8.2, 0, 50, 0)
  const hairM = mesh(geo.sph, hair, 8.6, 6.2, 8.6, 0, 54, -0.6)
  const bun = mesh(geo.sph, hair, 3.4, 3.4, 3.4, 0, 60, -2)
  head.add(hairM)
  head.add(bun)
  const armL = mesh(geo.cap, cloth, 3.4, 12, 3.4, -13, 30, 0)
  const armR = mesh(geo.cap, cloth, 3.4, 12, 3.4, 13, 30, 0)
  const legL = mesh(geo.cap, toon('#2a241c'), 3.6, 12, 3.6, -5, 12, 0)
  const legR = mesh(geo.cap, toon('#2a241c'), 3.6, 12, 3.6, 5, 12, 0)
  const cape = mesh(geo.box, toon(def.color, undefined, def.color, 0.15), 16, 28, 1.4, 0, 30, -8)
  const sash = mesh(geo.box, trim, 18, 3.2, 9, 0, 22, 0)
  const weapon = makeWeapon(sect)
  weapon.position.set(16, 22, 6)
  if (sect === 'hanshuang') weapon.position.set(18, 8, 4)
  if (sect === 'xuanyang') weapon.scale.setScalar(1.15)

  body.add(torso, head, armL, armR, legL, legR, cape, sash, weapon)
  if (sect === 'cangming') {
    const hood = mesh(geo.sph, toon('#241838'), 9, 7, 9, 0, 54, 0)
    body.add(hood)
  }
  if (sect === 'qinglian') {
    body.add(mesh(geo.box, toon('#ffffff'), 15, 24, 8, 0, 28, 1))
    body.add(mesh(geo.box, toon('#7dcea0'), 16, 3, 8.4, 0, 22, 1))
  }
  const shadow = shadowDisc(18)
  root.add(shadow, body)
  root.scale.setScalar(scale)
  return { root, body, torso, head, armL, armR, legL, legR, cape, weapon, mount: null, shadow, kind: 'hero' }
}

export function createMountModel(tier: number): THREE.Group {
  const g = new THREE.Group()
  const palette =
    tier >= 4
      ? { body: '#2f6f8a', mane: '#9be7ff', glow: '#7fe7ff' }
      : tier >= 3
        ? { body: '#d45222', mane: '#ffd36a', glow: '#ffb347' }
        : tier >= 2
          ? { body: '#6d7c8a', mane: '#dfe8ee', glow: '#cfe8ff' }
          : { body: '#a14a32', mane: '#5a2418', glow: '#ffd36a' }
  const hide = toon(palette.body, undefined, palette.glow, 0.18)
  const mane = toon(palette.mane, undefined, palette.glow, 0.35)
  if (tier >= 4) {
    g.add(mesh(geo.cap, hide, 10, 28, 10, 0, 22, 0))
    g.add(mesh(geo.sph, hide, 8, 7, 10, 0, 28, 22))
    for (let i = 0; i < 5; i++) g.add(mesh(geo.sph, mane, 6, 6, 6, 0, 24, -8 - i * 10))
    const wingL = mesh(geo.box, mane, 22, 1.4, 10, -16, 28, 0)
    const wingR = mesh(geo.box, mane, 22, 1.4, 10, 16, 28, 0)
    wingL.name = 'wingL'
    wingR.name = 'wingR'
    g.add(wingL, wingR)
  } else if (tier >= 3) {
    g.add(mesh(geo.sph, hide, 12, 10, 16, 0, 22, 0))
    g.add(mesh(geo.sph, hide, 7, 7, 8, 0, 28, 16))
    const wingL = mesh(geo.box, toon('#ff8a3a', undefined, '#ffd36a', 0.5), 28, 1.6, 12, -20, 26, 0)
    const wingR = mesh(geo.box, toon('#ff8a3a', undefined, '#ffd36a', 0.5), 28, 1.6, 12, 20, 26, 0)
    wingL.name = 'wingL'
    wingR.name = 'wingR'
    g.add(wingL, wingR)
    g.add(mesh(geo.cone, mane, 4, 12, 4, 0, 24, -18))
  } else if (tier >= 2) {
    g.add(mesh(geo.cap, hide, 9, 18, 10, 0, 18, 0))
    g.add(mesh(geo.sph, hide, 7, 6.5, 9, 0, 24, 16))
    g.add(mesh(geo.cone, mane, 3, 8, 3, -3, 30, 16))
    g.add(mesh(geo.cone, mane, 3, 8, 3, 3, 30, 16))
    g.add(mesh(geo.cyl, hide, 2.4, 12, 2.4, -6, 8, 8))
    g.add(mesh(geo.cyl, hide, 2.4, 12, 2.4, 6, 8, 8))
    g.add(mesh(geo.cyl, hide, 2.4, 12, 2.4, -6, 8, -8))
    g.add(mesh(geo.cyl, hide, 2.4, 12, 2.4, 6, 8, -8))
    g.add(mesh(geo.cone, mane, 3, 14, 3, 0, 20, -18))
  } else {
    g.add(mesh(geo.cap, hide, 10, 20, 12, 0, 20, 0))
    g.add(mesh(geo.box, hide, 8, 8, 14, 0, 26, 16))
    g.add(mesh(geo.sph, hide, 6, 6, 7, 0, 30, 24))
    g.add(mesh(geo.box, mane, 3, 10, 12, 0, 30, 10))
    g.add(mesh(geo.cyl, hide, 2.6, 14, 2.6, -6, 8, 10))
    g.add(mesh(geo.cyl, hide, 2.6, 14, 2.6, 6, 8, 10))
    g.add(mesh(geo.cyl, hide, 2.6, 14, 2.6, -6, 8, -10))
    g.add(mesh(geo.cyl, hide, 2.6, 14, 2.6, 6, 8, -10))
    g.add(mesh(geo.box, toon('#d4b06a', undefined, '#ffd36a', 0.25), 14, 3, 16, 0, 28, 0))
    const armor = mesh(geo.box, toon('#c9a45a'), 16, 8, 18, 0, 22, 0)
    g.add(armor)
  }
  const aura = new THREE.Mesh(
    new THREE.RingGeometry(16, 22, 24),
    new THREE.MeshBasicMaterial({ color: palette.glow, transparent: true, opacity: 0.45, side: THREE.DoubleSide }),
  )
  aura.rotation.x = -Math.PI / 2
  aura.position.y = 1.2
  aura.name = 'aura'
  g.add(aura)
  return g
}

export function createMonsterModel(sprite: EnemySprite, boss: boolean, color: string): ActorRig {
  const root = new THREE.Group()
  const body = new THREE.Group()
  const hide = toon(color, undefined, boss ? '#ffb347' : color, boss ? 0.28 : 0.08)
  const dark = toon('#2a2018')
  let torso: THREE.Object3D
  let head: THREE.Object3D
  let armL: THREE.Object3D
  let armR: THREE.Object3D
  let legL: THREE.Object3D
  let legR: THREE.Object3D
  if (sprite === 'serpent' || sprite === 'dragon') {
    torso = mesh(geo.cap, hide, boss ? 14 : 8, boss ? 22 : 12, boss ? 14 : 8, 0, 16, 0)
    head = mesh(geo.sph, hide, boss ? 10 : 7, boss ? 8 : 6, boss ? 12 : 8, 0, 22, 14)
    armL = mesh(geo.cone, hide, 3, 10, 3, -10, 14, 4)
    armR = mesh(geo.cone, hide, 3, 10, 3, 10, 14, 4)
    legL = mesh(geo.cyl, hide, 2.4, 8, 2.4, -6, 6, -6)
    legR = mesh(geo.cyl, hide, 2.4, 8, 2.4, 6, 6, -6)
    if (sprite === 'serpent' && !boss) {
      torso.scale.set(10, 8, 16)
      head.position.set(0, 14, 16)
      armL.rotation.z = 1.1
      armR.rotation.z = -1.1
    }
  } else if (sprite === 'golem') {
    torso = mesh(geo.box, hide, 18, 22, 14, 0, 22, 0)
    head = mesh(geo.box, hide, 12, 10, 12, 0, 40, 0)
    armL = mesh(geo.box, hide, 6, 18, 6, -14, 22, 0)
    armR = mesh(geo.box, hide, 6, 18, 6, 14, 22, 0)
    legL = mesh(geo.box, dark, 6, 12, 6, -5, 8, 0)
    legR = mesh(geo.box, dark, 6, 12, 6, 5, 8, 0)
  } else if (sprite === 'wolf' || sprite === 'phoenix') {
    torso = mesh(geo.cap, hide, 10, 16, 12, 0, 16, 0)
    head = mesh(geo.sph, hide, 7, 6, 9, 0, 22, 14)
    armL = mesh(geo.cyl, hide, 2.4, 10, 2.4, -7, 8, 8)
    armR = mesh(geo.cyl, hide, 2.4, 10, 2.4, 7, 8, 8)
    legL = mesh(geo.cyl, hide, 2.4, 10, 2.4, -7, 8, -8)
    legR = mesh(geo.cyl, hide, 2.4, 10, 2.4, 7, 8, -8)
  } else {
    torso = mesh(geo.cap, hide, 10, 14, 8, 0, 26, 0)
    head = mesh(geo.sph, toon('#e8c8a0'), 7.4, 7.6, 7.4, 0, 46, 0)
    armL = mesh(geo.cap, hide, 3.2, 11, 3.2, -12, 28, 0)
    armR = mesh(geo.cap, hide, 3.2, 11, 3.2, 12, 28, 0)
    legL = mesh(geo.cap, dark, 3.4, 11, 3.4, -5, 11, 0)
    legR = mesh(geo.cap, dark, 3.4, 11, 3.4, 5, 11, 0)
    body.add(mesh(geo.box, toon('#6a3a22'), 4, 28, 1.4, 14, 24, 4))
  }
  const cape = mesh(geo.box, hide, 12, 16, 1.2, 0, 26, -7)
  const weapon = mesh(geo.box, toon('#c9a45a'), 2, 24, 2, 14, 22, 4)
  body.add(torso, head, armL, armR, legL, legR, cape, weapon)
  const shadow = shadowDisc(boss ? 28 : 16)
  root.add(shadow, body)
  const s = boss ? 3.1 : 1.9
  root.scale.setScalar(s)
  if (boss) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(18, 24, 28),
      new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.7, side: THREE.DoubleSide }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 1
    ring.name = 'bossAura'
    root.add(ring)
  }
  return {
    root,
    body,
    torso,
    head,
    armL,
    armR,
    legL,
    legR,
    cape,
    weapon,
    mount: null,
    shadow,
    kind: boss ? 'boss' : 'mob',
  }
}

export function createCartModel(): THREE.Group {
  const g = new THREE.Group()
  g.add(mesh(geo.box, toon('#6a3d1c'), 28, 16, 40, 0, 16, 0))
  g.add(mesh(geo.box, toon('#c9a45a'), 30, 3, 42, 0, 25, 0))
  g.add(mesh(geo.cyl, toon('#3a2412'), 7, 3, 7, -14, 7, 12))
  g.add(mesh(geo.cyl, toon('#3a2412'), 7, 3, 7, 14, 7, 12))
  g.add(mesh(geo.cyl, toon('#3a2412'), 7, 3, 7, -14, 7, -12))
  g.add(mesh(geo.cyl, toon('#3a2412'), 7, 3, 7, 14, 7, -12))
  const horse = createMountModel(0)
  horse.position.set(0, 0, 36)
  horse.scale.setScalar(1.35)
  g.add(horse)
  g.scale.setScalar(1.2)
  return g
}

export function attachMount(rig: ActorRig, tier: number): void {
  if (rig.mount) {
    rig.root.remove(rig.mount)
    rig.mount = null
  }
  const mount = createMountModel(tier)
  rig.mount = mount
  rig.root.add(mount)
  rig.body.position.y = 34
  rig.body.position.z = 2
  rig.legL.visible = false
  rig.legR.visible = false
  rig.shadow.scale.setScalar(1.8)
}

export function detachMount(rig: ActorRig): void {
  if (rig.mount) {
    rig.root.remove(rig.mount)
    rig.mount = null
  }
  rig.body.position.y = 0
  rig.body.position.z = 0
  rig.legL.visible = true
  rig.legR.visible = true
  rig.shadow.scale.setScalar(1)
}

export function animateRig(rig: ActorRig, s: AnimState): void {
  rig.root.rotation.y = s.facing
  const t = s.time
  if (s.dead) {
    rig.body.rotation.x = Math.min(1.35, rig.body.rotation.x + 0.08)
    rig.body.position.y = Math.max(4, rig.body.position.y - 0.6)
    return
  }
  rig.body.rotation.x = 0
  const breath = Math.sin(t * 2.2) * 0.6
  if (s.meditating) {
    rig.body.position.y = 18 + Math.sin(t * 2.4) * 3
    rig.legL.rotation.x = 1.2
    rig.legR.rotation.x = 1.2
    rig.armL.rotation.x = -0.6
    rig.armR.rotation.x = -0.6
    rig.cape.rotation.x = 0.2
    return
  }
  const stride = s.moving ? Math.sin(t * (s.mounted ? 10 : 12)) : 0
  if (!s.mounted) {
    rig.body.position.y = s.leaping ? 0 : breath
    rig.legL.rotation.x = stride * 0.7
    rig.legR.rotation.x = -stride * 0.7
    rig.armL.rotation.x = -stride * 0.55
    rig.armR.rotation.x = stride * 0.45
  } else {
    rig.body.position.y = 34 + Math.sin(t * 10) * 1.6
    if (rig.mount) {
      rig.mount.position.y = Math.abs(Math.sin(t * 10)) * 2.4
      const wingL = rig.mount.getObjectByName('wingL')
      const wingR = rig.mount.getObjectByName('wingR')
      if (wingL && wingR) {
        wingL.rotation.z = Math.sin(t * 8) * 0.45
        wingR.rotation.z = -Math.sin(t * 8) * 0.45
      }
      const aura = rig.mount.getObjectByName('aura')
      if (aura) aura.rotation.z = t * 1.4
    }
  }
  rig.cape.rotation.x = 0.15 + Math.sin(t * 3.2) * 0.12 + (s.moving ? 0.18 : 0)
  rig.head.rotation.y = Math.sin(t * 0.7) * 0.08
  if (s.attack > 0) {
    const k = s.attack / 0.22
    rig.armR.rotation.x = -1.4 * k
    rig.weapon.rotation.z = -1.6 * k
    rig.torso.rotation.y = 0.45 * k
  } else {
    rig.weapon.rotation.z *= 0.8
    rig.torso.rotation.y *= 0.8
  }
  if (s.hit > 0) rig.body.position.z = -4 * (s.hit / 0.12)
  else rig.body.position.z *= 0.7
}

export function setHitFlash(rig: ActorRig, on: boolean): void {
  rig.root.traverse((obj) => {
    const m = obj as THREE.Mesh
    if (!m.isMesh) return
    const mat = m.material as THREE.MeshToonMaterial
    if (mat && 'emissiveIntensity' in mat) {
      mat.emissiveIntensity = on ? 0.9 : mat.userData.baseEmit ?? mat.emissiveIntensity
    }
  })
}
