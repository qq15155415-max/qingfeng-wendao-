import { clamp } from './formulas'

export const CAM_ZOOM_KEY = 'qf-cam-zoom'
export const CAM_ZOOM_MIN = 0.45
export const CAM_ZOOM_MAX = 1.15
export const CAM_ZOOM_STEP = 0.06
export const MOBILE_CAM_ZOOM = 0.59
export const DESKTOP_CAM_ZOOM = 0.9

export function defaultCamZoom(viewW: number): number {
  return viewW < 600 ? MOBILE_CAM_ZOOM : DESKTOP_CAM_ZOOM
}

export function fillCamZoom(viewW: number, viewH: number, worldW: number, worldH: number): number {
  return Math.max(viewW / Math.max(1, worldW), viewH / Math.max(1, worldH))
}

export function clampCamZoom(
  zoom: number,
  viewW: number,
  viewH: number,
  worldW: number,
  worldH: number,
): number {
  const fill = fillCamZoom(viewW, viewH, worldW, worldH)
  const min = Math.max(CAM_ZOOM_MIN, fill)
  const max = Math.max(min, CAM_ZOOM_MAX)
  return clamp(zoom, min, max)
}

export function readStoredCamZoom(): number | null {
  try {
    const raw = localStorage.getItem(CAM_ZOOM_KEY)
    if (raw == null || raw === '') return null
    const n = Number(raw)
    return Number.isFinite(n) ? n : null
  } catch {
    return null
  }
}

export function writeStoredCamZoom(zoom: number): void {
  try {
    localStorage.setItem(CAM_ZOOM_KEY, zoom.toFixed(3))
  } catch {
    /* ignore quota / private mode */
  }
}
