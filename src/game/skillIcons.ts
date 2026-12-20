import { SECT_STARTER_ID } from './skills'
import type { SectId } from './types'

const SECT_STARTER_ICON: Record<SectId, string> = {
  qinglian: 'skills/skill_lianxin.webp',
  cangming: 'skills/skill_yeying.webp',
  xuanyang: 'skills/skill_lieyang.webp',
  hanshuang: 'skills/skill_shuangzhen.webp',
}

export function skillIconPath(skillId: string, sect: SectId): string {
  if (skillId === SECT_STARTER_ID) return SECT_STARTER_ICON[sect]
  return `skills/skill_${skillId}.webp`
}

export const SKILL_ICON_PATHS = [
  'skills/skill_basic-strike.webp',
  'skills/skill_sect-starter.webp',
  'skills/skill_lianxin.webp',
  'skills/skill_yeying.webp',
  'skills/skill_lieyang.webp',
  'skills/skill_shuangzhen.webp',
  'skills/skill_flame-palm.webp',
  'skills/skill_ice-art.webp',
  'skills/skill_vajra-shield.webp',
  'skills/skill_earth-slash.webp',
  'skills/skill_sword-rain.webp',
  'skills/skill_thunder-array.webp',
  'skills/skill_taiji-breath.webp',
  'skills/skill_dugu-intent.webp',
  'skills/skill_iron-shirt.webp',
  'skills/skill_gale-qi.webp',
  'skills/skill_qingfeng.webp',
  'skills/skill_lianhua.webp',
  'skills/skill_mingwu.webp',
  'skills/skill_qianying.webp',
  'skills/skill_xuanfeng.webp',
  'skills/skill_fenye.webp',
  'skills/skill_hantan.webp',
  'skills/skill_xuanbing.webp',
] as const
