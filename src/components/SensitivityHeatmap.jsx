import React, { useMemo } from 'react'
import { buildSensitivityMatrix, formatPct } from '../utils/dcf'

/**
 * Maps a normalised value (0–1) to a CSS color.
 * Low  → red (#ef4444)
 * Mid  → amber (#f59e0b)
 * High → emerald (#10b981)
 */
function valueToColor(norm, isDark) {
  // Clamp
  const t = Math.max(0, Math.min(1, norm))

  if (t < 0.5) {
    // Red → Amber
    const u = t * 2
    const r = Math.round(239 + (245 - 239) * u)
    const g = Math.round(68  + (158 - 68)  * u)
    const b = Math.round(68  + (11  - 68)  * u)
    return `rgb(${r},${g},${b})`
  } else {
    // Amber → Green
    const u = (t - 0.5) * 2
    const r = Math.round(245 + (16  - 245) * u)
    const g = Math.round(158 + (185 - 158) * u)
    const b = Math.round(11  + (129 - 11)  * u)
    return `rgb(${r},${g},${b})`
  }
}

/**
 * SensitivityHeatmap — 2D table showing implied price per share
 * for a grid of WACC (rows) × Revenue Growth Rate (columns).
 *
 * Props:
 *   baseParams     — current DCF params (will override wacc/growthRate per cell)
 *   currentPrice   — the current model price, used for highlighting the active cell
 *   isDark         — theme flag
 */
export default function SensitivityHeatmap({ baseParams, isDark }) {
  // Define ranges
  const waccRange   = [0.06, 0.07, 0.08, 0.09, 0.10, 0.11, 0.12, 0.13, 0.15]
  const growthRange = [-0.02, 0.00, 0.05, 0.10, 0.15, 0.20, 0.25, 0.30]

  // Compute the full matrix (memoised for performance)
  const matrix = useMemo(
    () => buildSensitivityMatrix(baseParams, waccRange, growthRange),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      baseParams.revenue,
      baseParams.fcfMargin,
      baseParams.terminalGrowth,
      baseParams.sharesOutstanding,
      baseParams.netDebt,
    ]
  )

  // Determine min/max for colour normalisation
  const allValues = matrix.flat().filter((v) => v > 0)
  const minVal = Math.min(...allValues)
  const maxVal = Math.max(...allValues)
  const range  = maxVal - minVal || 1

  // Find the cell closest to the current WACC/growth
  const activeWaccIdx  = waccRange.reduce((best, w, i) =>
    Math.abs(w - baseParams.wacc) < Math.abs(waccRange[best] - baseParams.wacc) ? i : best, 0)
  const activeGrowthIdx = growthRange.reduce((best, g, i) =>
    Math.abs(g - baseParams.growthRate) < Math.abs(growthRange[best] - baseParams.growthRate) ? i : best, 0)

  return (
    <div className="overflow-x-auto -mx-1">
      <table className="min-w-full border-collapse text-xs">
        <thead>
          <tr>
            {/* Corner cell */}
            <th className="p-1.5 text-left font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
              WACC \ Croissance
            </th>
            {growthRange.map((g) => (
              <th
                key={g}
                className={`p-1.5 text-center font-semibold tabular-nums whitespace-nowrap
                  ${g === growthRange[activeGrowthIdx]
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-slate-500 dark:text-slate-400'
                  }`}
              >
                {formatPct(g)}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {waccRange.map((w, rowIdx) => (
            <tr key={w}>
              {/* Row header: WACC */}
              <td className={`p-1.5 font-semibold tabular-nums whitespace-nowrap
                ${w === waccRange[activeWaccIdx]
                  ? 'text-brand-600 dark:text-brand-400'
                  : 'text-slate-500 dark:text-slate-400'
                }`}>
                {formatPct(w)}
              </td>

              {/* Data cells */}
              {growthRange.map((g, colIdx) => {
                const price = matrix[rowIdx][colIdx]
                const norm  = (price - minVal) / range
                const bg    = valueToColor(norm, isDark)
                const isActive = rowIdx === activeWaccIdx && colIdx === activeGrowthIdx

                return (
                  <td
                    key={g}
                    title={`WACC ${formatPct(w)} | Croissance ${formatPct(g)} → $${price.toFixed(2)}`}
                    style={{ backgroundColor: bg }}
                    className={`
                      p-1.5 text-center font-mono font-semibold tabular-nums
                      text-white transition-all duration-150
                      ${isActive ? 'ring-2 ring-white ring-inset rounded' : ''}
                    `}
                  >
                    {price > 0 ? `$${price.toFixed(0)}` : '—'}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-3 justify-end">
        <span className="text-xs text-slate-500 dark:text-slate-400">Valeur basse</span>
        <div className="flex h-3 w-32 rounded overflow-hidden">
          {Array.from({ length: 20 }, (_, i) => (
            <div key={i} className="flex-1" style={{ backgroundColor: valueToColor(i / 19, isDark) }} />
          ))}
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">Valeur haute</span>
        <span className="text-xs ml-2 text-slate-400 dark:text-slate-500">
          ■ = paramètres actuels
        </span>
      </div>
    </div>
  )
}
