import { useEffect, useState } from 'react'
import { assetUrl } from '../game/assets'
import { PET_ORDER, PET_RANK_NAMES, PETS, petCarryBonus, petDeployBonus, petExpNeed, petPower } from '../game/pets'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot, PetId } from '../game/types'

interface Props {
  hud: HudSnapshot
  engine: GameEngine
  onClose: () => void
}

function PetArt({ src, alt }: { src: string; alt: string }) {
  const [url, setUrl] = useState(src)
  useEffect(() => {
    let alive = true
    const image = new Image()
    image.onload = () => {
      const c = document.createElement('canvas')
      c.width = image.width
      c.height = image.height
      const ctx = c.getContext('2d')
      if (!ctx) return
      ctx.drawImage(image, 0, 0)
      const data = ctx.getImageData(0, 0, c.width, c.height)
      const px = data.data
      for (let i = 0; i < px.length; i += 4) {
        if (px[i]! < 30 && px[i + 1]! < 38 && px[i + 2]! < 42) px[i + 3] = 0
      }
      ctx.putImageData(data, 0, 0)
      if (alive) setUrl(c.toDataURL('image/png'))
    }
    image.src = src
    return () => {
      alive = false
    }
  }, [src])
  return <img className="pet-art" src={url} alt={alt} />
}

export function PetPanel({ hud, engine, onClose }: Props) {
  const owned = hud.pets.filter((p) => p.owned)
  const [pick, setPick] = useState<PetId>(hud.activePetId ?? owned[0]?.id ?? 'linghu')
  const pet = hud.pets.find((p) => p.id === pick) ?? hud.pets[0]!
  const def = PETS[pet.id]
  const carry = petCarryBonus(engine.save)
  const fight = petDeployBonus({ ...engine.save, activePetId: pet.owned ? pet.id : engine.save.activePetId })
  const deployed = hud.activePetId === pet.id

  return (
    <div className="aojian-pet">
      <header className="aojian-char-title">
        <h2>我的靈寵</h2>
        <button className="aojian-char-close" onClick={onClose}>
          ✕
        </button>
      </header>
      <div className="pet-layout">
        <section className="pet-list">
          <h3>攜帶數量 {owned.length}/5</h3>
          <div className="pet-list-body">
            {PET_ORDER.map((id) => {
              const row = hud.pets.find((p) => p.id === id)!
              return (
                <button key={id} className={`pet-row ${pick === id ? 'on' : ''} ${row.owned ? '' : 'locked'}`} onClick={() => setPick(id)}>
                  {row.owned ? `${PETS[id].name}（${PET_RANK_NAMES[row.rank]}）` : '空閒欄位'}
                  {row.owned && <em>{row.level}</em>}
                </button>
              )
            })}
            <p className="pet-expand">增加欄位</p>
          </div>
          <div className="pet-effect">
            <b>資質靈寵效用</b>
            <p>攜帶靈寵為主人帶來屬性加成，包括生命、攻擊、防禦、輕身。未出戰時戰鬥技能不會生效。</p>
            <small>
              攻擊+{carry.atk.toFixed(1)} 防禦+{carry.def.toFixed(1)} 生命+{carry.hp.toFixed(0)}
            </small>
            <b>出戰靈寵效用</b>
            <p>出戰靈寵會幫助主人一起戰鬥，坐騎技能將會全面生效。</p>
            <small>
              出戰攻擊+{fight.atk.toFixed(1)} 防禦+{fight.def.toFixed(1)} 戰力+{fight.power}
            </small>
          </div>
        </section>
        <section className="pet-main">
          <div className="pet-stage">
            <div className="pet-gear-slot">護符</div>
            <div className="pet-podium">
              <PetArt src={assetUrl(def.art)} alt={def.name} />
            </div>
            <div className="pet-gear-slot">項圈</div>
            <div className="pet-gear-slot low">靈繩</div>
            <div className="pet-gear-slot low">飾物</div>
          </div>
          <div className="pet-meta">
            <p>
              <span>名稱</span>
              <b>
                {def.name}
                {pet.owned ? `（${PET_RANK_NAMES[pet.rank]}）` : '（未馴服）'}
              </b>
              <span>等級</span>
              <b>{pet.owned ? `${pet.level}級` : '—'}</b>
            </p>
            <p>
              <span>品級</span>
              <b>{pet.owned ? PET_RANK_NAMES[pet.rank] : '—'}</b>
              <span>悟性</span>
              <b>{pet.owned ? pet.insight : '—'}</b>
              <span>身價</span>
              <b>{pet.owned ? petPower(pet) : def.unlockGold}</b>
            </p>
          </div>
          <div className="pet-actions">
            {!pet.owned ? (
              <button className="pet-btn" onClick={() => engine.unlockPet(pet.id)}>
                馴服
              </button>
            ) : (
              <>
                <button className="pet-btn" disabled={deployed} onClick={() => engine.deployPet(pet.id)}>
                  出戰
                </button>
                <button className="pet-btn" disabled={!hud.activePetId} onClick={() => engine.recallPet()}>
                  召回
                </button>
                <button className="pet-btn" onClick={() => engine.feedPet(pet.id)}>
                  馴養
                </button>
                <button className="pet-btn" onClick={() => engine.rankPet(pet.id)}>
                  進階
                </button>
              </>
            )}
          </div>
          {pet.owned && (
            <>
              <div className="pet-exp">
                <span>經驗</span>
                <i>
                  <u style={{ width: `${Math.min(100, (pet.exp / petExpNeed(pet.level)) * 100)}%` }} />
                  <em>
                    {pet.exp}/{petExpNeed(pet.level)}
                  </em>
                </i>
              </div>
              <p className="pet-hint">坐騎等級越高加成屬性越高</p>
              <p className="pet-growth">成長潛力總值：{pet.aptAtk + pet.aptDef + pet.aptSpd + pet.aptHp}</p>
              {(
                [
                  ['攻擊潛力', pet.aptAtk],
                  ['防禦潛力', pet.aptDef],
                  ['輕身潛力', pet.aptSpd],
                  ['健壯潛力', pet.aptHp],
                ] as const
              ).map(([label, val]) => (
                <div key={label} className="pet-bar">
                  <span>{label}</span>
                  <i>
                    <u style={{ width: `${Math.min(100, (val / 180) * 100)}%` }} />
                    <em>
                      {val}/180
                    </em>
                  </i>
                </div>
              ))}
            </>
          )}
          {!pet.owned && <p className="pet-lock-hint">{def.unlockHint}</p>}
        </section>
      </div>
    </div>
  )
}
