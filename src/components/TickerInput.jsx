import React, { useState } from 'react'
import axios from 'axios'

/**
 * TickerInput — lets the user enter a stock ticker (e.g. AAPL) and auto-fills
 * the DCF assumptions by calling our serverless API proxy to Yahoo Finance.
 *
 * On success it calls onDataLoaded({ revenue, growthRate, fcfMargin, sharesOutstanding, netDebt, companyName })
 */
export default function TickerInput({ onDataLoaded }) {
  const [ticker,  setTicker]  = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)
  const [lastTicker, setLastTicker] = useState(null)

  const handleFetch = async () => {
    const symbol = ticker.trim().toUpperCase()
    if (!symbol) return

    setLoading(true)
    setError(null)

    try {
      const { data } = await axios.get(`/api/stock?ticker=${symbol}`)

      // The API returns normalised fields — see /api/stock.js
      onDataLoaded({ ...data, companyName: data.companyName || symbol })
      setLastTicker(symbol)
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.message ||
        'Impossible de récupérer les données. Vérifiez le ticker.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleFetch()
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
        Pré-remplir via ticker
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={ticker}
          onChange={(e) => setTicker(e.target.value.toUpperCase())}
          onKeyDown={handleKeyDown}
          placeholder="Ex : AAPL, MSFT, TSLA…"
          maxLength={10}
          className="
            flex-1 px-3 py-2 rounded-lg text-sm font-mono uppercase
            border border-slate-200 dark:border-slate-700
            bg-white dark:bg-slate-800
            text-slate-900 dark:text-slate-100
            placeholder:text-slate-400 dark:placeholder:text-slate-500
            focus:outline-none focus:ring-2 focus:ring-brand-500
            transition
          "
        />
        <button
          onClick={handleFetch}
          disabled={loading || !ticker.trim()}
          className="
            px-4 py-2 rounded-lg text-sm font-semibold
            bg-brand-500 hover:bg-brand-600 disabled:opacity-50
            text-white transition-colors duration-150
            flex items-center gap-2 min-w-[80px] justify-center
          "
        >
          {loading ? (
            /* Spinner */
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : 'Charger'}
        </button>
      </div>

      {/* Success badge */}
      {lastTicker && !error && !loading && (
        <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd" />
          </svg>
          Données chargées pour <strong className="ml-1">{lastTicker}</strong>
        </p>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
          <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}

      <p className="text-xs text-slate-400 dark:text-slate-500">
        Source : Yahoo Finance. Certains tickers (marchés hors US) peuvent ne pas être disponibles.
      </p>
    </div>
  )
}
