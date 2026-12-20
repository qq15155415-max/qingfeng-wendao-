import * as THREE from 'three'
import { CART_COLORS, CART_NAMES, SECTS } from '../data'
import { npcMark, titleBadge } from '../quests'
import type { GameEngine } from '../engine'
import type { Enemy, SectId } from '../types'
import {
  animateRig,
  attachMount,
  createCartModel,
  createHeroModel,
  createMonsterModel,
  detachMount,
  type ActorRig,
} from './models'
import { animateWorld, buildWorld, type BuiltWorld } from './world3d'
import {
  fxColor,
  makeArrow,
  makeFireSpiral,
  makeFrostBurst,
  makeLootPillar,
  makeShockwave,
  makeSlashRibbon,
  makeTaijiRing,
  type SlashRibbon,
} from './vfx'

const ISO_PITCH = Math.atan(1 / Math.SQRT2)
const ISO_YAW = Math.PI / 4
const CAM_DIST = 1600

interface Tracked {
  rig: ActorRig
  deadFor: number
}

export class IsoRenderer {
  canvas: HTMLCanvasElement
  overlay: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  renderer: THREE.WebGLRenderer
  scene = new THREE.Scene()
  camera: THREE.OrthographicCamera
  world: BuiltWorld | null = null
  worldKey = ''
  player: ActorRig
  playerMountTier = -1
  playerMounted = false
  npcs = new Map<string, ActorRig>()
  enemies = new Map<number, Tracked>()
  jianghu = new Map<number, ActorRig>()
  portals = new Map<string, THREE.Group>()
  loot = new Map<number, THREE.Mesh>()
  cart: THREE.Group | null = null
  taiji: THREE.Group | null = null
  ribbons: SlashRibbon[] = []
  fxNodes: THREE.Object3D[] = []
  raycaster = new THREE.Raycaster()
  ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  look = new THREE.Vector3()
  lastSlash = 0
  disposed = false
  viewW = 800
  viewH = 600

  constructor(canvas: HTMLCanvasElement, overlay: HTMLCanvasElement, sect: SectId) {
    this.canvas = canvas
    this.overlay = overlay
    const ctx = overlay.getContext('2d')
    if (!ctx) throw new Error('無法建立名條畫布')
    this.ctx = ctx
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.NoToneMapping
    this.camera = new THREE.OrthographicCamera(-400, 400, 300, -300, 0.1, 5000)
    const hemi = new THREE.HemisphereLight('#fff4dc', '#8aa070', 1.15)
    const sun = new THREE.DirectionalLight('#fff1d0', 1.35)
    sun.position.set(280, 520, 180)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.camera.left = -500
    sun.shadow.camera.right = 500
    sun.shadow.camera.top = 500
    sun.shadow.camera.bottom = -500
    this.scene.add(hemi, sun, new THREE.AmbientLight('#ffffff', 0.28))
    this.player = createHeroModel(sect, 2.15)
    this.scene.add(this.player.root)
  }

  resize(w: number, h: number, dpr: number): void {
    this.viewW = w
    this.viewH = h
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(w, h, false)
    this.overlay.width = Math.floor(w * dpr)
    this.overlay.height = Math.floor(h * dpr)
    this.overlay.style.width = `${w}px`
    this.overlay.style.height = `${h}px`
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const aspect = w / h
    const view = h < 500 ? 210 : w < 500 ? 230 : 248
    this.camera.left = -view * aspect
    this.camera.right = view * aspect
    this.camera.top = view
    this.camera.bottom = -view
    this.camera.updateProjectionMatrix()
  }

  screenToWorld(sx: number, sy: number): { x: number; y: number } {
    const ndc = new THREE.Vector2((sx / this.viewW) * 2 - 1, -(sy / this.viewH) * 2 + 1)
    this.raycaster.setFromCamera(ndc, this.camera)
    const hit = new THREE.Vector3()
    this.raycaster.ray.intersectPlane(this.ground, hit)
    return { x: hit.x, y: hit.z }
  }

  worldToScreen(x: number, y: number, h = 0): { x: number; y: number } {
    const v = new THREE.Vector3(x, h, y).project(this.camera)
    return { x: (v.x * 0.5 + 0.5) * this.viewW, y: (-v.y * 0.5 + 0.5) * this.viewH }
  }

  private rebuildWorld(g: GameEngine): void {
    const key = g.dungeon ? `dungeon:${g.dungeon.id}` : g.viewMapId()
    if (this.worldKey === key && this.world) return
    if (this.world) {
      this.scene.remove(this.world.group)
      this.world.group.traverse((obj) => {
        const m = obj as THREE.Mesh
        if (m.isMesh) {
          m.geometry.dispose()
        }
      })
    }
    this.world = buildWorld(g.viewMapId(), g.dungeon?.id ?? null)
    this.worldKey = key
    this.scene.add(this.world.group)
    this.scene.background = new THREE.Color(this.world.sky)
    this.scene.fog = new THREE.Fog(this.world.fog, 1400, 3200)
    this.clearActors()
  }

  private clearActors(): void {
    for (const rig of this.npcs.values()) this.scene.remove(rig.root)
    for (const t of this.enemies.values()) this.scene.remove(t.rig.root)
    for (const rig of this.jianghu.values()) this.scene.remove(rig.root)
    for (const p of this.portals.values()) this.scene.remove(p)
    for (const m of this.loot.values()) this.scene.remove(m)
    this.npcs.clear()
    this.enemies.clear()
    this.jianghu.clear()
    this.portals.clear()
    this.loot.clear()
    if (this.cart) {
      this.scene.remove(this.cart)
      this.cart = null
    }
  }

  private ensureNpc(id: string, sect: SectId): ActorRig {
    let rig = this.npcs.get(id)
    if (!rig) {
      rig = createHeroModel(sect, 1.95)
      rig.kind = 'npc'
      this.npcs.set(id, rig)
      this.scene.add(rig.root)
    }
    return rig
  }

  private ensureEnemy(e: Enemy): Tracked {
    let t = this.enemies.get(e.id)
    if (!t) {
      const rig = createMonsterModel(e.sprite, e.boss, e.color)
      t = { rig, deadFor: 0 }
      this.enemies.set(e.id, t)
      this.scene.add(rig.root)
    }
    return t
  }

  private ensureJianghu(id: number, sect: SectId): ActorRig {
    let rig = this.jianghu.get(id)
    if (!rig) {
      rig = createHeroModel(sect, 2.0)
      rig.kind = 'jianghu'
      this.jianghu.set(id, rig)
      this.scene.add(rig.root)
    }
    return rig
  }

  private ensurePortal(id: string): THREE.Group {
    let g = this.portals.get(id)
    if (!g) {
      g = new THREE.Group()
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(22, 3, 8, 24),
        new THREE.MeshBasicMaterial({ color: '#9be7ff' }),
      )
      ring.rotation.x = Math.PI / 2
      ring.position.y = 4
      const glow = new THREE.Mesh(
        new THREE.CircleGeometry(20, 20),
        new THREE.MeshBasicMaterial({ color: '#7fe7ff', transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
      )
      glow.rotation.x = -Math.PI / 2
      glow.position.y = 1.5
      g.add(ring, glow)
      this.portals.set(id, g)
      this.scene.add(g)
    }
    return g
  }

  sync(g: GameEngine, dt: number): void {
    if (this.disposed) return
    this.rebuildWorld(g)
    if (this.world) animateWorld(this.world, g.time)

    const mounted = !!(g.save.mounted && g.save.mountUnlocked && !g.dead)
    if (mounted && (!this.playerMounted || this.playerMountTier !== g.save.mountTier)) {
      attachMount(this.player, g.save.mountTier)
      this.playerMounted = true
      this.playerMountTier = g.save.mountTier
    } else if (!mounted && this.playerMounted) {
      detachMount(this.player)
      this.playerMounted = false
      this.playerMountTier = -1
    }
    this.player.root.position.set(g.px, g.z, g.py)
    animateRig(this.player, {
      time: g.time,
      moving: g.moving,
      mounted,
      meditating: g.meditating,
      attack: g.attackAnim,
      hit: g.hitFlash,
      dead: g.dead,
      facing: g.facing,
      leaping: g.qgTime > 0,
    })

    if (g.meditating) {
      if (!this.taiji) {
        this.taiji = makeTaijiRing(g.px, g.py)
        this.scene.add(this.taiji)
      }
      this.taiji.position.set(g.px, 1.5, g.py)
      this.taiji.rotation.y = g.time * 1.6
    } else if (this.taiji) {
      this.scene.remove(this.taiji)
      this.taiji = null
    }

    const liveNpc = new Set(g.npcs.map((n) => n.id))
    for (const [id, rig] of this.npcs) {
      if (!liveNpc.has(id)) {
        this.scene.remove(rig.root)
        this.npcs.delete(id)
      }
    }
    for (const npc of g.npcs) {
      const rig = this.ensureNpc(npc.id, npc.sect)
      rig.root.position.set(npc.x, 0, npc.y)
      animateRig(rig, {
        time: g.time + npc.x,
        moving: false,
        mounted: false,
        meditating: false,
        attack: 0,
        hit: 0,
        dead: false,
        facing: npc.faceRight ? 0 : Math.PI,
        leaping: false,
      })
    }

    const liveEnemy = new Set(g.enemies.map((e) => e.id))
    for (const e of g.enemies) {
      const t = this.ensureEnemy(e)
      t.rig.root.position.set(e.x, 0, e.y)
      if (!e.alive) t.deadFor += dt
      else t.deadFor = 0
      animateRig(t.rig, {
        time: g.time + e.id,
        moving: e.ai === 'chase' || e.ai === 'patrol' || e.ai === 'leash',
        mounted: false,
        meditating: false,
        attack: e.ai === 'attack' ? 0.18 : 0,
        hit: e.hitFlash,
        dead: !e.alive,
        facing: e.facing,
        leaping: false,
      })
      const aura = t.rig.root.getObjectByName('bossAura')
      if (aura) aura.rotation.z = g.time * 1.2
    }
    for (const [id, t] of this.enemies) {
      if (!liveEnemy.has(id) || t.deadFor > 0.7) {
        this.scene.remove(t.rig.root)
        this.enemies.delete(id)
      }
    }

    const liveJ = new Set(g.jianghu.map((p) => p.id))
    for (const [id, rig] of this.jianghu) {
      if (!liveJ.has(id)) {
        this.scene.remove(rig.root)
        this.jianghu.delete(id)
      }
    }
    for (const p of g.jianghu) {
      const rig = this.ensureJianghu(p.id, p.sect)
      if (p.mounted && !rig.mount) attachMount(rig, p.mountTier)
      rig.root.position.set(p.x, 0, p.y)
      animateRig(rig, {
        time: g.time + p.id,
        moving: true,
        mounted: p.mounted,
        meditating: false,
        attack: p.attackAnim,
        hit: 0,
        dead: false,
        facing: p.faceRight ? 0.2 : Math.PI - 0.2,
        leaping: false,
      })
    }

    const liveP = new Set(g.portals.map((p) => p.id))
    for (const [id, node] of this.portals) {
      if (!liveP.has(id)) {
        this.scene.remove(node)
        this.portals.delete(id)
      }
    }
    for (const p of g.portals) {
      const node = this.ensurePortal(p.id)
      node.position.set(p.x, 0, p.y)
      node.rotation.y = g.time * 0.8
    }

    const liveLoot = new Set(g.loot.map((d) => d.id))
    for (const [id, mesh] of this.loot) {
      if (!liveLoot.has(id)) {
        this.scene.remove(mesh)
        this.loot.delete(id)
      }
    }
    for (const d of g.loot) {
      let mesh = this.loot.get(d.id)
      if (!mesh) {
        const tall = d.rarity === 'orange' || d.rarity === 'red' ? 150 : 110
        const color = d.kind === 'skillbook' ? '#9be7c4' : d.rarity === 'purple' ? '#c084fc' : '#ffd36a'
        mesh = makeLootPillar(d.x, d.y, color, tall)
        this.loot.set(d.id, mesh)
        this.scene.add(mesh)
      }
      mesh.position.set(d.x, mesh.geometry.boundingBox ? 55 : 55, d.y)
      mesh.rotation.y = g.time
    }

    if (g.escort) {
      if (!this.cart) {
        this.cart = createCartModel()
        this.scene.add(this.cart)
      }
      this.cart.position.set(g.escort.cartX, 0, g.escort.cartY)
      this.cart.rotation.y = Math.atan2(g.px - g.escort.cartX, g.py - g.escort.cartY)
    } else if (this.cart) {
      this.scene.remove(this.cart)
      this.cart = null
    }

    if (g.attackAnim > 0.04 && g.time - this.lastSlash > 0.16) {
      this.lastSlash = g.time
      const ribbon = makeSlashRibbon('#ffe08a', g.facing, g.px, g.py, 140)
      ribbon.life = 0.42
      ribbon.max = 0.42
      this.ribbons.push(ribbon)
      this.scene.add(ribbon.mesh)
      const wave = makeShockwave(g.px + Math.cos(g.facing) * 30, g.py + Math.sin(g.facing) * 30, '#ffd36a', 58)
      this.fxNodes.push(wave)
      this.scene.add(wave)
    }

    for (const fx of g.skillFx) {
      if (fx.life > fx.max - dt * 1.2) {
        if (fx.kind === 'fire' || fx.kind === 'blade') {
          const node = fx.kind === 'fire' ? makeFireSpiral(fx.x, fx.y) : makeShockwave(fx.x, fx.y, fxColor(fx), fx.size * 0.25)
          this.fxNodes.push(node)
          this.scene.add(node)
        } else if (fx.kind === 'ice') {
          const node = makeFrostBurst(fx.x, fx.y)
          this.fxNodes.push(node)
          this.scene.add(node)
        } else if (fx.kind !== 'shield') {
          const node = makeShockwave(fx.x, fx.y, fxColor(fx), 50)
          this.fxNodes.push(node)
          this.scene.add(node)
        }
      }
    }

    for (const p of g.projectiles) {
      const key = `arrow-${Math.round(p.x)}-${Math.round(p.y)}`
      if (!this.scene.getObjectByName(key) && p.bow) {
        const arrow = makeArrow(p.x, p.y, p.color)
        arrow.name = key
        arrow.userData.life = 0.2
        this.fxNodes.push(arrow)
        this.scene.add(arrow)
      }
    }

    this.ribbons = this.ribbons.filter((r) => {
      r.life -= dt
      const mat = r.mesh.material as THREE.MeshBasicMaterial
      mat.opacity = Math.max(0, r.life / r.max)
      r.mesh.scale.setScalar(1 + (1 - r.life / r.max) * 0.35)
      if (r.life <= 0) {
        this.scene.remove(r.mesh)
        return false
      }
      return true
    })
    this.fxNodes = this.fxNodes.filter((n) => {
      n.userData.life = (n.userData.life ?? 0.4) - dt
      if (n.userData.grow) n.scale.setScalar(1 + (1 - n.userData.life / n.userData.max) * 1.8)
      if (n.name === 'fire' || n instanceof THREE.Group) n.rotation.y += dt * 6
      if (n.userData.life <= 0) {
        this.scene.remove(n)
        return false
      }
      return true
    })

    const shakeX = g.shake ? (Math.random() * 2 - 1) * g.shake * 0.4 : 0
    const shakeZ = g.shake ? (Math.random() * 2 - 1) * g.shake * 0.4 : 0
    this.look.set(g.px + shakeX, 20, g.py + shakeZ)
    const cp = Math.cos(ISO_PITCH)
    this.camera.position.set(
      this.look.x + CAM_DIST * cp * Math.sin(ISO_YAW),
      this.look.y + CAM_DIST * Math.sin(ISO_PITCH),
      this.look.z + CAM_DIST * cp * Math.cos(ISO_YAW),
    )
    this.camera.lookAt(this.look)
    this.camera.updateMatrixWorld()
    g.camX = g.px - g.viewW / 2
    g.camY = g.py - g.viewH / 2

    this.renderer.render(this.scene, this.camera)
    this.drawOverlay(g)
  }

  private drawOverlay(g: GameEngine): void {
    const ctx = this.ctx
    ctx.clearRect(0, 0, this.viewW, this.viewH)
    const plates: { x: number; y: number; name: string; color: string; hp?: number; max?: number; boss?: boolean; badge?: string }[] =
      []

    const heroTop = this.worldToScreen(g.px, g.py, g.save.mounted ? 150 : 118)
    plates.push({
      x: heroTop.x,
      y: heroTop.y,
      name: g.save.name,
      color: SECTS[g.save.sect].accent,
      badge: titleBadge(g.save),
    })

    for (const npc of g.npcs) {
      const p = this.worldToScreen(npc.x, npc.y, 120)
      plates.push({ x: p.x, y: p.y, name: npc.name, color: '#ffe7a8', badge: npc.title })
      const mark = npcMark(g.save, npc)
      if (mark) {
        ctx.font = '900 26px "Noto Serif TC", serif'
        ctx.textAlign = 'center'
        ctx.fillStyle = '#ffd24a'
        ctx.strokeStyle = 'rgba(40,16,4,0.8)'
        ctx.lineWidth = 4
        ctx.strokeText(mark, p.x, p.y - 22)
        ctx.fillText(mark, p.x, p.y - 22)
      }
    }
    for (const e of g.enemies) {
      if (!e.alive) continue
      const p = this.worldToScreen(e.x, e.y, e.boss ? 190 : 120)
      const near = Math.hypot(e.x - g.px, e.y - g.py) < 220 || e.id === g.targetId || e.boss
      plates.push({
        x: p.x,
        y: p.y,
        name: near ? e.name : '',
        color: e.boss ? '#ffd27a' : '#f0e2c4',
        hp: e.hp,
        max: e.maxHp,
        boss: e.boss,
      })
    }
    for (const actor of g.jianghu) {
      const p = this.worldToScreen(actor.x, actor.y, actor.mounted ? 150 : 118)
      plates.push({ x: p.x, y: p.y, name: actor.name, color: '#9ad0ff', badge: actor.title })
    }
    if (g.escort) {
      const p = this.worldToScreen(g.escort.cartX, g.escort.cartY, 70)
      plates.push({
        x: p.x,
        y: p.y,
        name: CART_NAMES[g.escort.quality],
        color: CART_COLORS[g.escort.quality],
        hp: g.escort.cartHp,
        max: g.escort.cartMaxHp,
        badge: '鏢車',
      })
    }
    for (const portal of g.portals) {
      const p = this.worldToScreen(portal.x, portal.y, 48)
      ctx.font = '700 12px "Noto Sans TC", sans-serif'
      ctx.textAlign = 'center'
      ctx.strokeStyle = 'rgba(0,0,0,0.7)'
      ctx.lineWidth = 3
      ctx.strokeText(portal.label, p.x, p.y)
      ctx.fillStyle = '#d8f6ff'
      ctx.fillText(portal.label, p.x, p.y)
    }
    for (const d of g.loot) {
      const p = this.worldToScreen(d.x, d.y, 28 + d.z)
      ctx.font = '700 12px "Noto Sans TC", sans-serif'
      ctx.textAlign = 'center'
      ctx.strokeStyle = 'rgba(0,0,0,0.7)'
      ctx.lineWidth = 3
      ctx.strokeText(d.label, p.x, p.y)
      ctx.fillStyle = '#fff8e8'
      ctx.fillText(d.label, p.x, p.y)
    }

    plates.sort((a, b) => a.y - b.y)
    for (let i = 1; i < plates.length; i++) {
      const prev = plates[i - 1]!
      const cur = plates[i]!
      if (Math.abs(cur.x - prev.x) < 86 && Math.abs(cur.y - prev.y) < 22) cur.y = prev.y + 20
    }
    for (const plate of plates) this.nameplate(plate)

    for (const f of g.floats) {
      const p = this.worldToScreen(f.x, f.y, 70)
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.6))
      ctx.font = `${f.crit ? 800 : 700} ${f.size}px "Noto Sans TC", sans-serif`
      ctx.textAlign = 'center'
      ctx.lineWidth = f.crit ? 5 : 3
      ctx.strokeStyle = 'rgba(0,0,0,0.75)'
      ctx.strokeText(f.text, p.x, p.y - (1.2 - f.life) * 28)
      ctx.fillStyle = f.color
      ctx.fillText(f.text, p.x, p.y - (1.2 - f.life) * 28)
    }
    ctx.globalAlpha = 1

    if (g.autoQuest || g.autoPathing) {
      const p = this.worldToScreen(g.px, g.py, 168)
      ctx.font = '700 13px "Noto Sans TC", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillStyle = '#ffe7a8'
      ctx.strokeStyle = 'rgba(0,0,0,0.7)'
      ctx.lineWidth = 4
      const label = g.autoQuest ? g.autoQuestStatus || '自動任務中' : '自動尋路中...'
      ctx.strokeText(label, p.x, p.y)
      ctx.fillText(label, p.x, p.y)
    }

    if (g.hitFlash > 0) {
      ctx.fillStyle = `rgba(180, 20, 20, ${g.hitFlash * 1.1})`
      ctx.fillRect(0, 0, this.viewW, this.viewH)
    }
    if (g.dead) {
      ctx.fillStyle = 'rgba(8, 4, 4, 0.45)'
      ctx.fillRect(0, 0, this.viewW, this.viewH)
      ctx.fillStyle = '#f3e2b8'
      ctx.font = '700 28px "Noto Serif TC", serif'
      ctx.textAlign = 'center'
      ctx.fillText('力竭倒地', this.viewW / 2, this.viewH / 2)
    }
  }

  private nameplate(p: {
    x: number
    y: number
    name: string
    color: string
    hp?: number
    max?: number
    boss?: boolean
    badge?: string
  }): void {
    const ctx = this.ctx
    ctx.save()
    ctx.font = '700 12px "Noto Sans TC", sans-serif'
    ctx.textAlign = 'center'
    if (p.badge) {
      ctx.fillStyle = '#ffe7a8'
      ctx.font = '700 11px "Noto Serif TC", serif'
      ctx.strokeStyle = 'rgba(0,0,0,0.7)'
      ctx.lineWidth = 3
      ctx.strokeText(p.badge, p.x, p.y - 16)
      ctx.fillText(p.badge, p.x, p.y - 16)
    }
    ctx.font = '700 12px "Noto Sans TC", sans-serif'
    ctx.strokeStyle = 'rgba(0,0,0,0.75)'
    ctx.lineWidth = 3
    if (p.name) {
      ctx.strokeText(p.name, p.x, p.y)
      ctx.fillStyle = p.color
      ctx.fillText(p.name, p.x, p.y)
    }
    if (p.hp != null && p.max) {
      const w = p.boss ? 64 : 40
      ctx.fillStyle = 'rgba(0,0,0,0.55)'
      ctx.fillRect(p.x - w / 2, p.y + 4, w, p.boss ? 5 : 3)
      ctx.fillStyle = p.boss ? '#ffb347' : '#e85d4c'
      ctx.fillRect(p.x - w / 2, p.y + 4, w * Math.max(0, Math.min(1, p.hp / p.max)), p.boss ? 5 : 3)
    }
    ctx.restore()
  }

  dispose(): void {
    this.disposed = true
    this.clearActors()
    if (this.world) this.scene.remove(this.world.group)
    this.renderer.dispose()
  }
}
