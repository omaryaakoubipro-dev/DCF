import React from 'react'
import { formatLargeNumber, formatPct } from '../utils/dcf'

/**
 * A single labelled slider row.
 */
function SliderRow({ label, tooltip, value, displayValue, min, max, step, onChange }) {
  return (
    <div className="flex flex-col gap-1.5">
      {/* Label + current value */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          {label}
          {tooltip && (
            <span
              title={tooltip}
              className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700
                         text-slate-500 dark:text-slate-400 text-[10px] cursor-help select-none"
            >
              ?
            </span>
          )}
        </label>
        <span className="text-sm font-semibold font-mono text-brand-500 dark:text-brand-400 tabular-nums">
          {displayValue}
        </span>
      </div>

      {/* Range slider */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="slider"
      />

      {/* Min / max labels */}
      <div className="flex justify-between text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
        <span>{typeof min === 'number' && min < 0.1 ? formatPct(min) : formatLargeNumber(min)}</span>
        <span>{typeof max === 'number' && max <= 1   ? formatPct(max) : formatLargeNumber(max)}</span>
      </div>
    </div>
  )
}

/**
 * DCFSliders — all hypothesis controls for the DCF model.
 *
 * Props:
 *   params  { revenue, growthRate, fcfMargin, wacc, terminalGrowth, sharesOutstanding, netDebt }
 *   onChange(field, value) — called when any slider changes
 */
export default function DCFSliders({ params, onChange }) {
  const {
    revenue,
    growthRate,
    fcfMargin,
    wacc,
    terminalGrowth,
    sharesOutstanding,
    netDebt,
  } = params

  return (
    <div className="flex flex-col gap-5">
      {/* ── Revenue ── */}
      <SliderRow
        label="Chiffre d'affaires actuel"
        tooltip="Revenu annuel de l'entreprise (LTM ou dernière année fiscale)"
        value={revenue}
        displayValue={`$${formatLargeNumber(revenue)}`}
        min={1e8}
        max={5e11}
        step={1e8}
        onChange={(v) => onChange('revenue', v)}
      />

      {/* ── Revenue Growth ── */}
      <SliderRow
        label="Taux de croissance du CA"
        tooltip="Taux de croissance annuel moyen du chiffre d'affaires sur l'horizon de projection"
        value={growthRate}
        displayValue={formatPct(growthRate)}
        min={-0.05}
        max={0.50}
        step={0.005}
        onChange={(v) => onChange('growthRate', v)}
      />

      {/* ── FCF Margin ── */}
      <SliderRow
        label="Marge de Free Cash Flow"
        tooltip="FCF / Revenu. Mesure la part du CA convertie en trésorerie disponible."
        value={fcfMargin}
        displayValue={formatPct(fcfMargin)}
        min={0.01}
        max={0.60}
        step={0.005}
        onChange={(v) => onChange('fcfMargin', v)}
      />

      {/* ── WACC ── */}
      <SliderRow
        label="WACC"
        tooltip="Coût Moyen Pondéré du Capital — taux d'actualisation reflétant le risque de l'entreprise"
        value={wacc}
        displayValue={formatPct(wacc)}
        min={0.04}
        max={0.25}
        step={0.005}
        onChange={(v) => onChange('wacc', v)}
      />

      {/* ── Terminal Growth ── */}
      <SliderRow
        label="Taux de croissance terminale"
        tooltip="Taux de croissance à l'infini après l'horizon de projection (≈ inflation long terme)"
        value={terminalGrowth}
        displayValue={formatPct(terminalGrowth)}
        min={0.00}
        max={0.05}
        step={0.0025}
        onChange={(v) => onChange('terminalGrowth', v)}
      />

      {/* ── Shares Outstanding ── */}
      <SliderRow
        label="Actions en circulation"
        tooltip="Nombre total d'actions ordinaires dilutées"
        value={sharesOutstanding}
        displayValue={formatLargeNumber(sharesOutstanding)}
        min={1e6}
        max={5e10}
        step={1e6}
        onChange={(v) => onChange('sharesOutstanding', v)}
      />

      {/* ── Net Debt ── */}
      <SliderRow
        label="Dette nette"
        tooltip="Dette financière totale moins trésorerie et équivalents. Négatif = position de trésorerie nette."
        value={netDebt}
        displayValue={netDebt < 0 ? `-$${formatLargeNumber(Math.abs(netDebt))}` : `$${formatLargeNumber(netDebt)}`}
        min={-2e11}
        max={5e11}
        step={1e8}
        onChange={(v) => onChange('netDebt', v)}
      />
    </div>
  )
}
