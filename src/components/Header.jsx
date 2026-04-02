import React from 'react'

/**
 * Header — app title, subtitle, and dark/light toggle.
 */
export default function Header({ isDark, toggleTheme }) {
  return (
    <header className="flex items-center justify-between py-5 px-6 border-b border-slate-200 dark:border-slate-800">
      {/* Logo + title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-brand-500 text-white font-bold text-sm select-none">
          DCF
        </div>
        <div>
          <h1 className="text-lg font-bold leading-tight text-slate-900 dark:text-white">
            DCF Valuation Tool
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Discounted Cash Flow — Interactive Model
          </p>
        </div>
      </div>

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        className="
          flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium
          bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700
          text-slate-600 dark:text-slate-300
          transition-colors duration-150
        "
      >
        {isDark ? (
          /* Sun icon */
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z"
              />
            </svg>
            <span className="hidden sm:inline">Light</span>
          </>
        ) : (
          /* Moon icon */
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
              />
            </svg>
            <span className="hidden sm:inline">Dark</span>
          </>
        )}
      </button>
    </header>
  )
}
