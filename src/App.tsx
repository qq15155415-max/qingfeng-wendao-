import { useMemo, useState } from 'react'
import { clearSave, createNewSave, hasSave, loadSave, writeSave } from './game/save'
import type { PersistState, SectId } from './game/types'
import { CreateScreen } from './ui/CreateScreen'
import { GameScreen } from './ui/GameScreen'

export default function App() {
  const existing = useMemo(() => loadSave(), [])
  const [save, setSave] = useState<PersistState | null>(null)
  const [seenSave, setSeenSave] = useState(hasSave())

  const start = (name: string, sect: SectId) => {
    const next = createNewSave(name, sect)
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

  if (!save) {
    return (
      <CreateScreen
        hasSave={seenSave && !!existing}
        onContinue={() => {
          const loaded = loadSave()
          if (loaded) setSave(loaded)
        }}
        onStart={start}
      />
    )
  }

  return <GameScreen save={save} onReset={reset} />
}
