import type { MeridianId } from './types'

export type MeridianTab = 'overview' | MeridianId

export const MERIDIAN_TABS: { id: MeridianTab; label: string }[] = [
  { id: 'overview', label: '總覽' },
  { id: 'yangwei', label: '陽維脈' },
  { id: 'yinwei', label: '陰維脈' },
  { id: 'yangqiao', label: '陽蹺脈' },
  { id: 'yinqiao', label: '陰蹺脈' },
  { id: 'dai', label: '帶脈' },
  { id: 'chong', label: '沖脈' },
  { id: 'ren', label: '任脈' },
  { id: 'du', label: '督脈' },
]

export const MERIDIAN_LORE: Record<MeridianId, string> = {
  yangwei: '陽維脈主一身之表，維絡諸陽。貫通後劍勢更烈，會心隨之而生。',
  yinwei: '陰維脈主一身之裡，維絡諸陰。貫通後氣血沉厚，護體更堅。',
  yangqiao: '陽蹺脈主肢體矯健，司一身左右之陽。貫通後身法輕靈，閃避自如。',
  yinqiao: '陰蹺脈主目與陰蹻，司寧神定息。貫通後真氣回復加快，步履更穩。',
  dai: '帶脈如束帶環腰，總束諸脈。貫通後下盤穩固，防禦大增。',
  chong: '沖脈為十二經之海，滲灌谿谷。貫通後內力綿長，會心更銳。',
  ren: '任脈為陰脈之海，行於胸腹正中。貫通後氣血充盈，生生不息。',
  du: '督脈為陽脈之海，行於脊背正中。貫通後攻擊凌厲，如龍出海。',
}

export const ACUPOINTS: Record<MeridianId, { name: string; bonus: string }[]> = {
  yangwei: [
    { name: '金門', bonus: '攻擊+2' },
    { name: '陽交', bonus: '會心+0.4%' },
    { name: '臑俞', bonus: '攻擊+2' },
    { name: '天髎', bonus: '會心+0.4%' },
    { name: '肩井', bonus: '攻擊+3' },
    { name: '風池', bonus: '會心+0.6%' },
  ],
  yinwei: [
    { name: '築賓', bonus: '氣血+14' },
    { name: '府舍', bonus: '防禦+1' },
    { name: '大橫', bonus: '氣血+14' },
    { name: '腹哀', bonus: '防禦+1' },
    { name: '期門', bonus: '氣血+16' },
    { name: '廉泉', bonus: '防禦+2' },
  ],
  yangqiao: [
    { name: '申脈', bonus: '閃避+1.2%' },
    { name: '僕參', bonus: '身法+2' },
    { name: '跗陽', bonus: '閃避+1.2%' },
    { name: '居髎', bonus: '身法+2' },
    { name: '臑俞', bonus: '閃避+1.4%' },
    { name: '風池', bonus: '身法+3' },
  ],
  yinqiao: [
    { name: '照海', bonus: '真氣回復' },
    { name: '交信', bonus: '閃避+0.8%' },
    { name: '陰谷', bonus: '真氣回復' },
    { name: '橫骨', bonus: '閃避+0.8%' },
    { name: '睛明', bonus: '真氣回復' },
    { name: '不容', bonus: '閃避+1%' },
  ],
  dai: [
    { name: '帶脈', bonus: '防禦+2' },
    { name: '五樞', bonus: '防禦+2' },
    { name: '維道', bonus: '防禦+2' },
    { name: '章門', bonus: '防禦+2' },
    { name: '京門', bonus: '防禦+2' },
    { name: '天樞', bonus: '防禦+3' },
  ],
  chong: [
    { name: '氣沖', bonus: '會心+0.8%' },
    { name: '橫骨', bonus: '內力+4' },
    { name: '大赫', bonus: '會心+0.8%' },
    { name: '氣穴', bonus: '內力+4' },
    { name: '四滿', bonus: '會心+0.8%' },
    { name: '幽門', bonus: '內力+6' },
  ],
  ren: [
    { name: '關元', bonus: '氣血+18' },
    { name: '氣海', bonus: '氣血+18' },
    { name: '中脘', bonus: '氣血+18' },
    { name: '膻中', bonus: '氣血+20' },
    { name: '天突', bonus: '氣血+20' },
    { name: '承漿', bonus: '氣血+24' },
  ],
  du: [
    { name: '長強', bonus: '攻擊+2' },
    { name: '命門', bonus: '攻擊+2' },
    { name: '至陽', bonus: '攻擊+3' },
    { name: '大椎', bonus: '攻擊+3' },
    { name: '百會', bonus: '攻擊+4' },
    { name: '神庭', bonus: '攻擊+4' },
  ],
}

export const MERIDIAN_COMPLETE_BONUS: Record<MeridianId, string> = {
  yangwei: '陽維貫通：攻擊再+8，會心+1.2%',
  yinwei: '陰維貫通：氣血再+40，防禦+6',
  yangqiao: '陽蹺貫通：閃避再+2%，身法+8',
  yinqiao: '陰蹺貫通：真氣回復加快，閃避+1.5%',
  dai: '帶脈貫通：防禦再+8',
  chong: '沖脈貫通：會心再+1.5%，內力+16',
  ren: '任脈貫通：氣血再+60',
  du: '督脈貫通：攻擊再+10',
}

/** Overlay points on meridian_body.webp, in 0-1 image space. */
export const BODY_ACUPOINTS: { x: number; y: number }[] = [
  { x: 0.5, y: 0.12 },
  { x: 0.5, y: 0.2 },
  { x: 0.48, y: 0.28 },
  { x: 0.5, y: 0.36 },
  { x: 0.52, y: 0.44 },
  { x: 0.5, y: 0.52 },
  { x: 0.47, y: 0.6 },
  { x: 0.5, y: 0.68 },
  { x: 0.62, y: 0.34 },
  { x: 0.7, y: 0.3 },
  { x: 0.34, y: 0.32 },
  { x: 0.28, y: 0.28 },
  { x: 0.46, y: 0.76 },
  { x: 0.58, y: 0.58 },
  { x: 0.66, y: 0.5 },
  { x: 0.5, y: 0.84 },
]
