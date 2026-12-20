import type { GameEngine } from '../game/engine'
import { LiveHeroPreviewCanvas } from './LiveHeroPreviewCanvas'

export function GearPreview({ engine, ornate = false }: { engine: GameEngine; ornate?: boolean }) {
  return (
    <div className={`gear-preview ${ornate ? 'ornate-preview' : ''}`} aria-label="裝備外觀">
      <LiveHeroPreviewCanvas engine={engine} compact />
    </div>
  )
}
