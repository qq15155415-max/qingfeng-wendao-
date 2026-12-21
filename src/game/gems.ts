import { GEM_MAX_LV, GEM_ORDER, SLOT_ORDER, SOCKET_CAP } from './data'
import type { GemBag, GemId, PersistState, SlotId, SocketMap } from './types'

export function emptyGemBag(): GemBag {
  return {
    ruby: [0, 0, 0, 0, 0],
    jade: [0, 0, 0, 0, 0],
    sapphire: [0, 0, 0, 0, 0],
    topaz: [0, 0, 0, 0, 0],
  }
}

export function emptySockets(): SocketMap {
  return {
    weapon: [null, null, null],
    armor: [null, null, null],
    helm: [null, null],
    bracer: [null, null],
    boots: [null, null],
    jade: [null, null, null],
  }
}

export function ensureGems(save: PersistState): void {
  if (!save.gems) save.gems = emptyGemBag()
  for (const gem of GEM_ORDER) {
    const row = save.gems[gem]
    if (!row || row.length !== 5) save.gems[gem] = [0, 0, 0, 0, 0]
  }
  if (!save.sockets) save.sockets = emptySockets()
  for (const slot of SLOT_ORDER) {
    const cap = SOCKET_CAP[slot]
    const cur = save.sockets[slot] ?? []
    const next = Array.from({ length: cap }, (_, i) => cur[i] ?? null)
    save.sockets[slot] = next
  }
}

export function gemCount(save: PersistState, gem: GemId, lv: number): number {
  ensureGems(save)
  return save.gems![gem]![lv - 1] ?? 0
}

export function addGem(save: PersistState, gem: GemId, lv: number, n = 1): void {
  ensureGems(save)
  const idx = Math.max(0, Math.min(GEM_MAX_LV - 1, lv - 1))
  save.gems![gem]![idx] = (save.gems![gem]![idx] ?? 0) + n
}

export function takeGem(save: PersistState, gem: GemId, lv: number, n = 1): boolean {
  ensureGems(save)
  const idx = lv - 1
  if ((save.gems![gem]![idx] ?? 0) < n) return false
  save.gems![gem]![idx] -= n
  return true
}

export function gemBonus(gem: GemId, lv: number): { atk: number; hp: number; def: number; crit: number } {
  const t = Math.max(1, lv)
  if (gem === 'ruby') return { atk: 3 * t, hp: 0, def: 0, crit: 0 }
  if (gem === 'jade') return { atk: 0, hp: 16 * t, def: 0, crit: 0 }
  if (gem === 'sapphire') return { atk: 0, hp: 0, def: 2.2 * t, crit: 0 }
  return { atk: 0, hp: 0, def: 0, crit: 0.006 * t }
}

export function socketBonuses(save: PersistState): { atk: number; hp: number; def: number; crit: number; power: number } {
  ensureGems(save)
  const out = { atk: 0, hp: 0, def: 0, crit: 0, power: 0 }
  for (const slot of SLOT_ORDER) {
    for (const sock of save.sockets![slot] ?? []) {
      if (!sock) continue
      const b = gemBonus(sock.gem, sock.lv)
      out.atk += b.atk
      out.hp += b.hp
      out.def += b.def
      out.crit += b.crit
      out.power += Math.floor(b.atk * 8 + b.def * 6 + b.hp * 0.35 + b.crit * 220)
    }
  }
  return out
}

export function synthesizeGems(save: PersistState): number {
  ensureGems(save)
  let made = 0
  for (const gem of GEM_ORDER) {
    for (let lv = 1; lv < GEM_MAX_LV; lv++) {
      while ((save.gems![gem]![lv - 1] ?? 0) >= 3) {
        save.gems![gem]![lv - 1] -= 3
        save.gems![gem]![lv] = (save.gems![gem]![lv] ?? 0) + 1
        made += 1
      }
    }
  }
  return made
}

export function synthesizeGemOnce(
  save: PersistState,
  gem: GemId,
  lv: number,
  chance: number,
): { ok: boolean; refund: number; remain: number } {
  ensureGems(save)
  if (lv < 1 || lv >= GEM_MAX_LV) return { ok: false, refund: 0, remain: gemCount(save, gem, lv) }
  if (!takeGem(save, gem, lv, 3)) return { ok: false, refund: 0, remain: gemCount(save, gem, lv) }
  if (Math.random() <= chance) {
    addGem(save, gem, lv + 1, 1)
    return { ok: true, refund: 0, remain: gemCount(save, gem, lv) }
  }
  addGem(save, gem, lv, 1)
  return { ok: false, refund: 1, remain: gemCount(save, gem, lv) }
}

export function firstOpenSocket(save: PersistState, slot: SlotId): number {
  ensureGems(save)
  return (save.sockets![slot] ?? []).findIndex((s) => !s)
}

export function totalGems(save: PersistState): number {
  ensureGems(save)
  let n = 0
  for (const gem of GEM_ORDER) for (const c of save.gems![gem]!) n += c
  return n
}
