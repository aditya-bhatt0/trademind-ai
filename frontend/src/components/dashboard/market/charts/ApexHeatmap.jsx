import { useMemo } from 'react'

// Lightweight heatmap renderer (no external chart lib)
export default function ApexHeatmap({ grid, labelsLeft = [], labelsTop = [] }) {
  const rows = grid?.length || 0
  const cols = grid?.[0]?.length || 0

  const flat = useMemo(() => (grid || []).flat(), [grid])
  const min = Math.min(...flat, 0)
  const max = Math.max(...flat, 1)

  const colorFor = (v) => {
    const t = (v - min) / Math.max(1e-9, max - min)
    // purple -> neon -> emerald
    const r1 = [168, 85, 247]
    const r2 = [74, 222, 128]
    const r = r1.map((a, i) => Math.round(a + (r2[i] - a) * t))
    return `rgba(${r[0]},${r[1]},${r[2]},${0.15 + 0.55 * t})`
  }

  return (
    <div className="rounded-2xl border border-neon-500/10 bg-black/20 p-4 overflow-hidden">
      <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: 6 }}>
        {(grid || []).map((row, i) =>
          row.map((v, j) => (
            <div
              key={`${i}-${j}`}
              title={`cell ${i + 1},${j + 1}: ${v}`}
              className="rounded-xl"
              style={{ background: colorFor(v), height: 20 }}
            />
          ))
        )}
      </div>
    </div>
  )
}

