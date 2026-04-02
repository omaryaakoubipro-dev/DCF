import React from 'react'
import { formatLargeNumber } from '../utils/dcf'

/**
 * A single metric card.
 */
function MetricCard({ label, value, sub, highlight, positive }) {
  return (
    <div className={`
      rounded-xl p-4 flex flex-col gap-1 transition-all duration-200 animate-fade-in
      ${highlight
        ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
        : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
      }
    `}>
      <p className={`text-xs font-medium uppercase tracking-wide ${
        highlight ? 'text-brand-100' : 'text-slate-500 dark:text-slate-400'
      }`}>
        {label}
      </p>
      <p className={`text-2xl font-bold tabular-nums leading-tight ${
        highlight ? 'text-white' : 'text-slate-900 dark:text-white'
      }`}>
        {value}
      </p>
      {sub && (
        <p className={`text-xs ${highlight ? 'text-brand-100' : 'text-slate-400 dark:text-slate-500'}`}>
          {sub}
        </p>
      )}
    </div>
  )
}

/**
 * ResultsDisplay — shows the key DCF output metrics.
 *
 * Props:
 *   result  — output of calculateDCF()
 *   companyName — optional company name for display
 */
export default function ResultsDisplay({ result, companyName }) {
  const { enterpriseValue, equityValue, pricePerShare, pvTerminalValue } = result

  // TV as % of EV (useful sanity check)
  const tvPct = enterpriseValue > 0
    ? `${((pvTerminalValue / enterpriseValue) * 100).toFixed(1)}% de l'EV`
    : '—'

  return (
    <div className="flex flex-col gap-3">
      {companyName && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Résultats pour <span className="font-semibold text-slate-700 dark:text-slate-300">{companyName}</span>
        </p>
      )}

      {/* Primary: Price per share */}
      <MetricCard
        highlight
        label="Prix par action implicite"
        value={pricePerShare > 0 ? `$${pricePerShare.toFixed(2)}` : 'N/A'}
        sub="Valeur intrinsèque estimée"
      />

      {/* Secondary metrics grid */}
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          label="Valeur d'entreprise"
          value={enterpriseValue > 0 ? `$${formatLargeNumber(enterpriseValue)}` : 'N/A'}
          sub="EV = Σ PV(FCF) + PV(TV)"
        />
        <MetricCard
          label="Valeur des fonds propres"
          value={equityValue > 0 ? `$${formatLargeNumber(equityValue)}` : 'N/A'}
          sub="EV − Dette nette"
        />
        <MetricCard
          label="PV Valeur terminale"
          value={pvTerminalValue > 0 ? `$${formatLargeNumber(pvTerminalValue)}` : 'N/A'}
          sub={tvPct}
        />
        <MetricCard
          label="VAN des FCF"
          value={
            enterpriseValue > 0
              ? `$${formatLargeNumber(enterpriseValue - pvTerminalValue)}`
              : 'N/A'
          }
          sub="Horizon 5 ans"
        />
      </div>

      {/* Warning when TV dominates */}
      {enterpriseValue > 0 && pvTerminalValue / enterpriseValue > 0.8 && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <svg className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd" />
          </svg>
          <p className="text-xs text-amber-700 dark:text-amber-300">
            La valeur terminale représente <strong>{tvPct}</strong> — la valorisation est très sensible
            au taux de croissance terminal et au WACC.
          </p>
        </div>
      )}
    </div>
  )
}
