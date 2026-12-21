interface Props {
  loaded: number
  total: number
  error?: string
}

export function LoadingScreen({ loaded, total, error }: Props) {
  const pct = total ? Math.round((loaded / total) * 100) : 0
  return (
    <div className="loading-screen">
      <div className="loading-card ornate">
        <p className="eyebrow">展開畫卷 · v31</p>
        <h1>青鋒問道</h1>
        <p className="lead">{error ? error : '正在鋪陳山河、人物與劍氣……'}</p>
        <div className="load-bar">
          <i style={{ width: `${pct}%` }} />
          <span>
            {loaded}/{total} · {pct}%
          </span>
        </div>
      </div>
    </div>
  )
}
