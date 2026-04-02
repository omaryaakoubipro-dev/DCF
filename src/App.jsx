import React, { useState, useMemo } from 'react'
import { calculateDCF } from './utils/dcf'
import { useTheme } from './hooks/useTheme'
import Header from './components/Header'
import TickerInput from './components/TickerInput'
import DCFSliders from './components/DCFSliders'
import ResultsDisplay from './components/ResultsDisplay'
import FCFChart from './components/FCFChart'
import SensitivityHeatmap from './components/SensitivityHeatmap'

// ─── Default DCF assumptions (Apple-like, for illustration) ──────────────────
const DEFAULT_PARAMS = {
  revenue:           383e9,   // $383B revenue
  growthRate:        0.08,    // 8% annual growth
  fcfMargin:         0.25,    // 25% FCF margin
  wacc:              0.09,    // 9% WACC
  terminalGrowth:    0.025,   // 2.5% terminal growth
  sharesOutstanding: 15.4e9,  // 15.4B shares
  netDebt:           -48e9,   // Net cash position ($48B)
}

// ─── Section wrapper ──────────────────────────────────────────────────────────
function Section({ title, description, children }) {
  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col gap-4">
      <div>
        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">{title}</h2>
        {description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
        )}
      </div>
      {children}
    </section>
  )
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const { isDark, toggleTheme } = useTheme()

  // All DCF model inputs live here
  const [params, setParams] = useState(DEFAULT_PARAMS)
  const [companyName, setCompanyName] = useState('AAPL (exemple)')

  // Update a single param field
  const handleChange = (field, value) => {
    setParams((prev) => ({ ...prev, [field]: value }))
  }

  // Called when Yahoo Finance data is loaded from the ticker input
  const handleTickerData = (data) => {
    setCompanyName(data.companyName)
    setParams((prev) => ({
      ...prev,
      revenue:           data.revenue           ?? prev.revenue,
      growthRate:        data.growthRate         ?? prev.growthRate,
      fcfMargin:         data.fcfMargin          ?? prev.fcfMargin,
      sharesOutstanding: data.sharesOutstanding  ?? prev.sharesOutstanding,
      netDebt:           data.netDebt            ?? prev.netDebt,
      // Keep WACC and terminal growth as-is (analyst assumptions)
    }))
  }

  // Run the DCF model — recomputed on every param change
  const dcfResult = useMemo(() => calculateDCF(params), [params])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      <Header isDark={isDark} toggleTheme={toggleTheme} />

      <main className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-5">

        {/* ── LEFT COLUMN ────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-5">

          {/* Ticker auto-fill */}
          <Section
            title="Recherche par ticker"
            description="Entrez un symbole boursier pour pré-remplir les données financières automatiquement."
          >
            <TickerInput onDataLoaded={handleTickerData} />
          </Section>

          {/* Sliders / assumptions */}
          <Section
            title="Hypothèses du modèle"
            description="Ajustez les paramètres — les résultats se mettent à jour en temps réel."
          >
            <DCFSliders params={params} onChange={handleChange} />
          </Section>
        </div>

        {/* ── RIGHT COLUMN ───────────────────────────────────────────────── */}
        <div className="flex flex-col gap-5">

          {/* Key metrics */}
          <Section
            title="Résultats de la valorisation"
            description="Basé sur un modèle DCF à 5 ans avec valeur terminale (Gordon Growth)."
          >
            <ResultsDisplay result={dcfResult} companyName={companyName} />
          </Section>

          {/* FCF bar chart */}
          <Section
            title="FCF projetés vs actualisés"
            description="Comparaison des flux de trésorerie bruts et de leur valeur actualisée sur 5 ans."
          >
            <FCFChart
              projectedFCFs={dcfResult.projectedFCFs}
              discountedFCFs={dcfResult.discountedFCFs}
              isDark={isDark}
            />
          </Section>

          {/* Sensitivity heatmap */}
          <Section
            title="Analyse de sensibilité"
            description="Prix par action implicite selon le WACC (lignes) et le taux de croissance du CA (colonnes). La case encadrée correspond à vos paramètres actuels."
          >
            <SensitivityHeatmap baseParams={params} isDark={isDark} />
          </Section>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-slate-400 dark:text-slate-600">
        DCF Valuation Tool — à titre éducatif uniquement, pas un conseil en investissement.
      </footer>
    </div>
  )
}
