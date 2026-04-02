import React from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, Cell,
} from 'recharts'
import { formatLargeNumber } from '../utils/dcf'

/**
 * Custom tooltip for the bar chart.
 */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 shadow-lg text-sm">
      <p className="font-semibold text-slate-700 dark:text-slate-200 mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: entry.fill }} />
          <span className="text-slate-600 dark:text-slate-300">{entry.name} :</span>
          <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
            ${formatLargeNumber(entry.value)}
          </span>
        </div>
      ))}
    </div>
  )
}

/**
 * FCFChart — grouped bar chart comparing projected FCF vs PV(FCF) for years 1–5.
 *
 * Props:
 *   projectedFCFs  — array of 5 raw FCF values
 *   discountedFCFs — array of 5 discounted FCF values
 *   isDark         — theme flag (for axis/grid colors)
 */
export default function FCFChart({ projectedFCFs, discountedFCFs, isDark }) {
  const data = projectedFCFs.map((fcf, i) => ({
    year:        `Année ${i + 1}`,
    'FCF projeté': Math.round(fcf),
    'PV(FCF)':     Math.round(discountedFCFs[i]),
  }))

  const gridColor = isDark ? '#334155' : '#e2e8f0'
  const axisColor = isDark ? '#94a3b8' : '#64748b'

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={4} barCategoryGap="25%">
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke={gridColor}
          />
          <XAxis
            dataKey="year"
            tick={{ fill: axisColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => `$${formatLargeNumber(v)}`}
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: isDark ? '#1e293b' : '#f1f5f9' }} />
          <Legend
            wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
            formatter={(value) => (
              <span style={{ color: axisColor }}>{value}</span>
            )}
          />

          {/* Raw projected FCF — blue */}
          <Bar dataKey="FCF projeté" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={isDark ? '#3b82f6' : '#60a5fa'} />
            ))}
          </Bar>

          {/* Discounted FCF — indigo/purple */}
          <Bar dataKey="PV(FCF)" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={isDark ? '#818cf8' : '#a5b4fc'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
