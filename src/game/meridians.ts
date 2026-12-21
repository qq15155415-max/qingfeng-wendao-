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
  yangwei: '陽維脈主一身之表，維絡諸陽。貫通後攻擊更烈。',
  yinwei: '陰維脈主一身之裡，維絡諸陰。貫通後內力沉厚。',
  yangqiao: '陽蹺脈主肢體矯健，司一身左右之陽。貫通後攻擊更銳。',
  yinqiao: '陰蹺脈主目與陰蹻，司寧神定息。貫通後閃避自如。',
  dai: '帶脈如束帶環腰，總束諸脈。貫通後氣血充盈。',
  chong: '沖脈為十二經之海，滲灌谿谷。貫通後會心更銳。',
  ren: '任脈為陰脈之海，行於胸腹正中。貫通後防禦大增。',
  du: '督脈為陽脈之海，行於脊背正中。貫通後生命綿長。',
}

function pts(names: string[], bonus: string): { name: string; bonus: string }[] {
  return names.map((name) => ({ name, bonus }))
}

export const ACUPOINTS: Record<MeridianId, { name: string; bonus: string }[]> = {
  yangwei: pts(
    ['金門', '陽交', '臑俞', '天髎', '肩井', '頭維', '本神', '陽白', '頭臨泣', '目窗', '正營', '承靈', '腦空', '風池', '風府', '啞門', '居髎', '臂臑', '肩髃', '巨骨', '地倉', '承泣', '睛明', '廉泉'],
    '攻擊+1',
  ),
  yinwei: pts(
    ['築賓', '衝門', '府舍', '大橫', '腹哀', '期門', '天突', '廉泉', '歸來', '氣沖', '橫骨', '陰交', '關元', '中脘', '膻中', '璇璣'],
    '內力+2',
  ),
  yangqiao: pts(
    ['申脈', '僕參', '跗陽', '居髎', '臑俞', '肩髃', '巨骨', '地倉', '巨髎', '承泣', '睛明', '風池', '風府', '腦戶', '承光', '通天', '絡卻', '玉枕', '天柱', '完骨', '頭竅陰', '浮白', '本神'],
    '攻擊+1',
  ),
  yinqiao: pts(
    ['照海', '交信', '陰谷', '橫骨', '睛明', '不容', '然谷', '水泉', '大鍾', '復溜', '築賓', '陰陵泉', '府舍', '期門', '天突', '廉泉', '承泣', '巨髎'],
    '閃避+0.1%',
  ),
  dai: pts(
    ['帶脈', '五樞', '維道', '章門', '京門', '天樞', '大橫', '腹哀', '期門', '日月', '輒筋', '淵腋', '大包', '府舍', '歸來', '氣沖', '水道', '外陵', '梁門'],
    '生命+6',
  ),
  chong: pts(
    ['會陰', '陰交', '氣沖', '橫骨', '大赫', '氣穴', '四滿', '中注', '肓俞', '商曲', '石關', '陰都', '通谷', '幽門', '關元', '氣海', '神闕', '水分', '下脘', '中脘', '上脘', '巨闕', '鳩尾', '膻中'],
    '暴擊+0.2%',
  ),
  ren: pts(
    ['會陰', '曲骨', '中極', '關元', '石門', '氣海', '陰交', '神闕', '水分', '下脘', '建里', '中脘', '上脘', '巨闕', '鳩尾', '中庭', '膻中', '玉堂', '紫宮', '華蓋', '璇璣', '天突', '廉泉', '承漿'],
    '防禦+1',
  ),
  du: pts(
    ['長強', '腰俞', '腰陽關', '命門', '懸樞', '脊中', '中樞', '筋縮', '至陽', '靈台', '神道', '身柱', '陶道', '大椎', '啞門', '風府', '腦戶', '強間', '後頂', '百會', '前頂', '囟會', '上星', '神庭'],
    '生命+6',
  ),
}

export const MERIDIAN_COMPLETE_BONUS: Record<MeridianId, string> = {
  yangwei: '陽維貫通：攻擊 +48',
  yinwei: '陰維貫通：內力 +64',
  yangqiao: '陽蹺貫通：攻擊 +48',
  yinqiao: '陰蹺貫通：閃避 +48',
  dai: '帶脈貫通：生命 +160',
  chong: '沖脈貫通：暴擊 +16',
  ren: '任脈貫通：防禦 +48',
  du: '督脈貫通：生命 +192',
}

/** Verified anatomical landmarks on meridian_body.webp, in 0–100 image space. */
export const BODY_LANDMARKS = {
  crown: { x: 50, y: 9 },
  neck: { x: 50, y: 16 },
  rightElbow: { x: 26, y: 22 },
  rightHand: { x: 33, y: 20 },
  leftShoulder: { x: 58, y: 19 },
  leftElbow: { x: 66, y: 20 },
  leftHand: { x: 78, y: 17 },
  chest: { x: 49, y: 24 },
  midTorso: { x: 48, y: 31 },
  dantian: { x: 47, y: 39 },
  waistLeft: { x: 44, y: 43 },
  waistRight: { x: 53, y: 43 },
  thigh: { x: 43, y: 52 },
  knee: { x: 43, y: 60 },
  calf: { x: 43, y: 68 },
  ankle: { x: 43, y: 76 },
  raisedThigh: { x: 61, y: 38 },
  raisedKnee: { x: 70, y: 40 },
  raisedShin: { x: 66, y: 49 },
  raisedFoot: { x: 60, y: 58 },
} as const

export type BodyPoint = { x: number; y: number }

function along(path: BodyPoint[], n: number): BodyPoint[] {
  if (n <= 0) return []
  if (path.length === 0) return Array.from({ length: n }, () => ({ x: 50, y: 40 }))
  if (path.length === 1) return Array.from({ length: n }, () => ({ ...path[0]! }))
  const seg: number[] = []
  let total = 0
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i]!
    const b = path[i + 1]!
    const d = Math.hypot(b.x - a.x, b.y - a.y)
    seg.push(d)
    total += d
  }
  const out: BodyPoint[] = []
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : (i / (n - 1)) * total
    let walk = 0
    let placed = false
    for (let s = 0; s < seg.length; s++) {
      const len = seg[s]!
      if (walk + len >= t || s === seg.length - 1) {
        const u = len <= 0 ? 0 : Math.max(0, Math.min(1, (t - walk) / len))
        const a = path[s]!
        const b = path[s + 1]!
        out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u })
        placed = true
        break
      }
      walk += len
    }
    if (!placed) out.push({ ...path[path.length - 1]! })
  }
  return out
}

const L = BODY_LANDMARKS

/** Each meridian's original acupoints plotted on the martial artist silhouette. */
export const ACUPOINT_POS: Record<MeridianId, BodyPoint[]> = {
  yangwei: along(
    [L.ankle, L.calf, L.knee, L.thigh, L.waistRight, L.leftElbow, L.leftShoulder, L.neck, L.crown],
    24,
  ),
  yinwei: along([L.calf, L.thigh, L.dantian, L.midTorso, L.chest, L.neck], 16),
  yangqiao: along(
    [L.ankle, L.calf, L.knee, L.waistRight, L.leftShoulder, L.leftElbow, L.neck, L.crown],
    23,
  ),
  yinqiao: along([L.ankle, L.calf, L.knee, L.dantian, L.midTorso, L.crown], 18),
  dai: along([L.waistLeft, L.dantian, L.waistRight, L.raisedThigh, L.midTorso, L.raisedShin], 19),
  chong: along([L.dantian, L.waistLeft, L.waistRight, L.midTorso, L.chest, L.neck], 24),
  ren: along([L.dantian, L.midTorso, L.chest, L.neck, L.crown], 24),
  du: along([L.waistLeft, L.dantian, L.midTorso, L.neck, L.crown], 24),
}

/** Unique silhouette points for the overview glow. */
export const BODY_ACUPOINTS: { x: number; y: number }[] = Object.values(BODY_LANDMARKS).map((pt) => ({
  x: pt.x / 100,
  y: pt.y / 100,
}))
