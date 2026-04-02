/**
 * DCF (Discounted Cash Flow) calculation engine
 *
 * Formula recap:
 *   FCF_n        = Revenue × (1 + growthRate)^n × fcfMargin
 *   PV(FCF_n)    = FCF_n / (1 + wacc)^n
 *   TerminalVal  = FCF_5 × (1 + terminalGrowth) / (wacc − terminalGrowth)
 *   PV(TV)       = TerminalVal / (1 + wacc)^5
 *   EV           = Σ PV(FCF_n) + PV(TV)
 *   Equity Value = EV − Net Debt
 *   Price/Share  = Equity Value / sharesOutstanding
 */

/**
 * Run a full DCF model and return all intermediate values.
 *
 * @param {Object} params
 * @param {number} params.revenue          - Current annual revenue (USD)
 * @param {number} params.growthRate       - Annual revenue growth rate (0–1)
 * @param {number} params.fcfMargin        - Free Cash Flow margin (0–1)
 * @param {number} params.wacc             - Weighted Average Cost of Capital (0–1)
 * @param {number} params.terminalGrowth   - Perpetual terminal growth rate (0–1)
 * @param {number} params.sharesOutstanding - Shares outstanding (units)
 * @param {number} params.netDebt          - Net Debt = Total Debt − Cash (USD, can be negative)
 * @param {number} [params.years=5]        - Projection horizon in years
 *
 * @returns {{
 *   projectedFCFs: number[],    // Raw FCF for each year
 *   discountedFCFs: number[],   // PV of FCF for each year
 *   terminalValue: number,      // Undiscounted terminal value
 *   pvTerminalValue: number,    // PV of terminal value
 *   enterpriseValue: number,    // Sum of all PV(FCF) + PV(TV)
 *   equityValue: number,        // EV − Net Debt
 *   pricePerShare: number,      // Equity Value / Shares
 * }}
 */
export function calculateDCF({
  revenue,
  growthRate,
  fcfMargin,
  wacc,
  terminalGrowth,
  sharesOutstanding,
  netDebt = 0,
  years = 5,
}) {
  // Guard: WACC must be strictly greater than terminal growth to avoid division by zero
  if (wacc <= terminalGrowth) {
    return {
      projectedFCFs: Array(years).fill(0),
      discountedFCFs: Array(years).fill(0),
      terminalValue: 0,
      pvTerminalValue: 0,
      enterpriseValue: 0,
      equityValue: 0,
      pricePerShare: 0,
    }
  }

  const projectedFCFs  = []
  const discountedFCFs = []
  let sumPvFCFs = 0

  for (let n = 1; n <= years; n++) {
    // Project revenue then apply FCF margin
    const projectedRevenue = revenue * Math.pow(1 + growthRate, n)
    const fcf = projectedRevenue * fcfMargin

    // Discount back to present
    const discountFactor = Math.pow(1 + wacc, n)
    const pvFcf = fcf / discountFactor

    projectedFCFs.push(fcf)
    discountedFCFs.push(pvFcf)
    sumPvFCFs += pvFcf
  }

  // Gordon Growth Model terminal value based on year-5 FCF
  const lastFCF      = projectedFCFs[years - 1]
  const terminalValue   = (lastFCF * (1 + terminalGrowth)) / (wacc - terminalGrowth)
  const pvTerminalValue = terminalValue / Math.pow(1 + wacc, years)

  const enterpriseValue = sumPvFCFs + pvTerminalValue
  const equityValue     = enterpriseValue - netDebt
  const pricePerShare   = sharesOutstanding > 0 ? equityValue / sharesOutstanding : 0

  return {
    projectedFCFs,
    discountedFCFs,
    terminalValue,
    pvTerminalValue,
    enterpriseValue,
    equityValue,
    pricePerShare,
  }
}

/**
 * Build a 2D sensitivity matrix: rows = WACC values, cols = growth rate values.
 * Returns pricePerShare for each (wacc, growthRate) combination.
 *
 * @param {Object} baseParams  - Same as calculateDCF params (used as base)
 * @param {number[]} waccRange       - Array of WACC values to test
 * @param {number[]} growthRange     - Array of growth rate values to test
 * @returns {number[][]}             - matrix[i][j] = price at waccRange[i], growthRange[j]
 */
export function buildSensitivityMatrix(baseParams, waccRange, growthRange) {
  return waccRange.map((w) =>
    growthRange.map((g) =>
      calculateDCF({ ...baseParams, wacc: w, growthRate: g }).pricePerShare
    )
  )
}

/**
 * Format large numbers with B/M/K suffixes for display.
 * @param {number} value
 * @returns {string}
 */
export function formatLargeNumber(value) {
  const abs = Math.abs(value)
  if (abs >= 1e12) return `${(value / 1e12).toFixed(2)}T`
  if (abs >= 1e9)  return `${(value / 1e9).toFixed(2)}B`
  if (abs >= 1e6)  return `${(value / 1e6).toFixed(2)}M`
  if (abs >= 1e3)  return `${(value / 1e3).toFixed(1)}K`
  return value.toFixed(2)
}

/**
 * Format a number as a percentage string.
 * @param {number} value  - Decimal (e.g. 0.1 → "10.0%")
 * @returns {string}
 */
export function formatPct(value) {
  return `${(value * 100).toFixed(1)}%`
}
