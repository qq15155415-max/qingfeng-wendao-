import type { DerivedStats, PersistState, PetId, PetState } from './types'

export const PET_ORDER: PetId[] = ['linghu', 'baiyuan', 'jindiao', 'linggui', 'huofeng']

export const PETS: Record<
  PetId,
  {
    id: PetId
    name: string
    title: string
    element: string
    role: string
    art: string
    color: string
    lore: string
    unlockGold: number
    unlockLevel: number
    unlockHint: string
    apt: { atk: number; def: number; spd: number; hp: number }
  }
> = {
  linghu: {
    id: 'linghu',
    name: '靈狐',
    title: '靈慧迅捷',
    element: '風靈',
    role: '敏捷型',
    art: 'sects_pets/pet_0.webp',
    color: '#d8d0c4',
    lore: '山間靈狐通人性，身形輕捷，隨主遊走江湖。',
    unlockGold: 0,
    unlockLevel: 1,
    unlockHint: '初入江湖即可攜帶',
    apt: { atk: 4, def: 2, spd: 5, hp: 2 },
  },
  baiyuan: {
    id: 'baiyuan',
    name: '白猿',
    title: '通臂神猿',
    element: '木靈',
    role: '均衡型',
    art: 'sects_pets/pet_1.webp',
    color: '#efe6d2',
    lore: '白猿力大通臂，善使短棍，忠勇護主。',
    unlockGold: 80,
    unlockLevel: 3,
    unlockHint: '等級 3 或花費 80 銀兩馴服',
    apt: { atk: 4, def: 3, spd: 4, hp: 3 },
  },
  jindiao: {
    id: 'jindiao',
    name: '金雕',
    title: '凌空金羽',
    element: '金煞',
    role: '攻擊型',
    art: 'sects_pets/pet_2.webp',
    color: '#d8b46a',
    lore: '金雕翱翔九霄，俯衝如箭，爪裂金石。',
    unlockGold: 160,
    unlockLevel: 6,
    unlockHint: '等級 6 或花費 160 銀兩馴服',
    apt: { atk: 5, def: 2, spd: 5, hp: 2 },
  },
  linggui: {
    id: 'linggui',
    name: '玄武靈龜',
    title: '玄甲鎮嶽',
    element: '玄水',
    role: '防禦型',
    art: 'sects_pets/pet_3.webp',
    color: '#6a8a78',
    lore: '玄武靈龜背負玄甲，龜蛇相纏，替主人承受傷害。',
    unlockGold: 240,
    unlockLevel: 8,
    unlockHint: '等級 8 或花費 240 銀兩馴服',
    apt: { atk: 2, def: 5, spd: 1, hp: 5 },
  },
  huofeng: {
    id: 'huofeng',
    name: '赤焰火鳳',
    title: '涅槃離火',
    element: '離火',
    role: '法術型',
    art: 'sects_pets/pet_4.webp',
    color: '#c45a32',
    lore: '赤焰火鳳浴火而生，尾羽燃焰，焚盡邪祟。',
    unlockGold: 400,
    unlockLevel: 12,
    unlockHint: '等級 12 或花費 400 銀兩馴服',
    apt: { atk: 5, def: 3, spd: 4, hp: 3 },
  },
}

export const PET_RANK_NAMES = ['凡品', '良品', '上品', '極品', '神品']

function blankPet(id: PetId, owned: boolean): PetState {
  const apt = PETS[id].apt
  return {
    id,
    owned,
    level: 1,
    exp: 0,
    rank: 0,
    insight: 40 + apt.atk * 8,
    aptAtk: 80 + apt.atk * 18,
    aptDef: 80 + apt.def * 18,
    aptSpd: 80 + apt.spd * 18,
    aptHp: 80 + apt.hp * 18,
  }
}

export function emptyPets(): PetState[] {
  return PET_ORDER.map((id) => blankPet(id, id === 'linghu'))
}

export function ensurePets(save: PersistState): void {
  if (!save.pets?.length) save.pets = emptyPets()
  const byId = new Map(save.pets.map((p) => [p.id, p]))
  save.pets = PET_ORDER.map((id) => {
    const cur = byId.get(id)
    if (!cur) return blankPet(id, id === 'linghu')
    return {
      ...blankPet(id, !!cur.owned || id === 'linghu'),
      ...cur,
      id,
      owned: !!cur.owned || id === 'linghu',
    }
  })
  if (save.activePetId && !save.pets.find((p) => p.id === save.activePetId && p.owned)) {
    save.activePetId = null
  }
}

export function petById(save: PersistState, id: PetId | null | undefined): PetState | null {
  if (!id) return null
  ensurePets(save)
  return save.pets!.find((p) => p.id === id) ?? null
}

export function petPower(pet: PetState): number {
  return Math.floor(
    pet.level * 18 +
      pet.rank * 40 +
      pet.insight * 1.2 +
      pet.aptAtk * 0.8 +
      pet.aptDef * 0.6 +
      pet.aptSpd * 0.5 +
      pet.aptHp * 0.4,
  )
}

export function petCarryBonus(save: PersistState): { atk: number; def: number; hp: number; spd: number; crit: number; power: number } {
  ensurePets(save)
  const out = { atk: 0, def: 0, hp: 0, spd: 0, crit: 0, power: 0 }
  for (const pet of save.pets!) {
    if (!pet.owned) continue
    out.atk += pet.aptAtk * 0.012 * pet.level
    out.def += pet.aptDef * 0.01 * pet.level
    out.hp += pet.aptHp * 0.08 * pet.level
    out.spd += pet.aptSpd * 0.01 * pet.level
    out.power += Math.floor(petPower(pet) * 0.18)
  }
  return out
}

export function petDeployBonus(save: PersistState): { atk: number; def: number; hp: number; spd: number; crit: number; power: number } {
  const pet = petById(save, save.activePetId)
  if (!pet?.owned) return { atk: 0, def: 0, hp: 0, spd: 0, crit: 0, power: 0 }
  const rank = 1 + pet.rank * 0.18
  return {
    atk: (6 + pet.level * 1.6 + pet.aptAtk * 0.04) * rank,
    def: (3 + pet.level * 0.8 + pet.aptDef * 0.03) * rank,
    hp: (18 + pet.level * 8 + pet.aptHp * 0.2) * rank,
    spd: (2 + pet.aptSpd * 0.02) * rank,
    crit: 0.01 + pet.rank * 0.006,
    power: petPower(pet),
  }
}

export function applyPetStats(save: PersistState, stats: DerivedStats): DerivedStats {
  const carry = petCarryBonus(save)
  const fight = petDeployBonus(save)
  return {
    ...stats,
    atk: Math.floor(stats.atk + carry.atk + fight.atk),
    def: Math.floor(stats.def + carry.def + fight.def),
    maxHp: Math.floor(stats.maxHp + carry.hp + fight.hp),
    spd: stats.spd + carry.spd + fight.spd,
    crit: Math.min(0.75, stats.crit + fight.crit),
    power: stats.power + carry.power + fight.power,
  }
}

export function petExpNeed(level: number): number {
  return Math.floor(28 + level * 22)
}

export function feedCost(pet: PetState): { gold: number; pills: number } {
  return { gold: 16 + pet.level * 8, pills: pet.level >= 8 ? 1 : 0 }
}

export function rankCost(pet: PetState): { gold: number; pills: number } {
  return { gold: 60 + pet.rank * 80, pills: 1 + pet.rank }
}
