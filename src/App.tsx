import { useEffect, useMemo, useState } from 'react'
import { assetLoadTotal, loadAssets } from './game/assets'
import { unlockBrowserAudio } from './game/audio'
import { clearSave, createNewSave, hasSave, loadSave, writeSave } from './game/save'
import type { PersistState, SectId } from './game/types'
import { CreateScreen } from './ui/CreateScreen'
import { GameScreen } from './ui/GameScreen'
import { LoadingScreen } from './ui/LoadingScreen'

export default function App() {
  const existing = useMemo(() => loadSave(), [])
  const [save, setSave] = useState<PersistState | null>(null)
  const [seenSave, setSeenSave] = useState(hasSave())
  const [loaded, setLoaded] = useState(0)
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const unlock = () => unlockBrowserAudio()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  useEffect(() => {
    let alive = true
    loadAssets((n) => {
      if (alive) setLoaded(n)
    })
      .then(() => {
        if (alive) setReady(true)
      })
      .catch((err: unknown) => {
        if (alive) setLoadError(err instanceof Error ? err.message : '畫卷載入失敗')
      })
    return () => {
      alive = false
    }
  }, [])

  const start = (name: string, sect: SectId, portraitId = 0) => {
    const next = createNewSave(name, sect, portraitId)
    writeSave(next)
    setSeenSave(true)
    setSave(next)
  }

  const reset = () => {
    if (!window.confirm('確定重置所有進度？此舉無法復原。')) return
    clearSave()
    setSave(null)
    setSeenSave(false)
  }

  if (!ready) {
    return <LoadingScreen loaded={loaded} total={assetLoadTotal()} error={loadError} />
  }

  if (!save) {
    return (
      <CreateScreen
        hasSave={seenSave && !!existing}
        onContinue={() => {
          const loadedSave = loadSave()
          if (loadedSave) setSave(loadedSave)
          else setSeenSave(false)
        }}
        onStart={start}
      />
    )
  }

  return <GameScreen save={save} onReset={reset} />
}
