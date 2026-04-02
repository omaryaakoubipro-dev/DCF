import { useState, useEffect } from 'react'

/**
 * useTheme — manages dark/light mode.
 * Persists preference in localStorage and syncs the `dark` class on <html>.
 */
export function useTheme() {
  const [isDark, setIsDark] = useState(() => {
    // Check saved preference first, then system preference
    const saved = localStorage.getItem('dcf-theme')
    if (saved !== null) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('dcf-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const toggleTheme = () => setIsDark((prev) => !prev)

  return { isDark, toggleTheme }
}
