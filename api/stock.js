/**
 * Vercel Serverless Function — /api/stock?ticker=AAPL
 *
 * Acts as a server-side proxy to Yahoo Finance to avoid browser CORS restrictions.
 * Returns normalised financial data suitable for the DCF model.
 *
 * Fields returned:
 *   companyName       {string}
 *   revenue           {number}  — trailing 12-month total revenue (USD)
 *   growthRate        {number}  — YoY revenue growth (decimal, e.g. 0.08)
 *   fcfMargin         {number}  — FCF / Revenue (decimal)
 *   sharesOutstanding {number}  — diluted shares outstanding
 *   netDebt           {number}  — total debt − cash & equivalents (USD)
 */
export default async function handler(req, res) {
  // CORS headers (useful when testing locally outside Vercel)
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  const { ticker } = req.query
  if (!ticker) {
    return res.status(400).json({ error: 'Paramètre "ticker" manquant.' })
  }

  const symbol = ticker.trim().toUpperCase()

  try {
    // ── Fetch Yahoo Finance quoteSummary ────────────────────────────────
    // Modules needed:
    //   financialData         → revenue, FCF, revenue growth
    //   defaultKeyStatistics  → sharesOutstanding
    //   balanceSheetHistory   → total debt & cash (for net debt)
    const modules = [
      'financialData',
      'defaultKeyStatistics',
      'balanceSheetHistory',
      'incomeStatementHistory',
      'cashflowStatementHistory',
    ].join(',')

    const url = `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(symbol)}?modules=${modules}`

    const response = await fetch(url, {
      headers: {
        // Mimic a browser request to avoid 429 / bot detection
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    })

    if (!response.ok) {
      throw new Error(`Yahoo Finance a renvoyé HTTP ${response.status}`)
    }

    const json = await response.json()
    const result = json?.quoteSummary?.result?.[0]

    if (!result) {
      const errMsg = json?.quoteSummary?.error?.description || 'Ticker introuvable ou données indisponibles.'
      throw new Error(errMsg)
    }

    // ── Extract raw values ──────────────────────────────────────────────
    const fd  = result.financialData        || {}
    const ks  = result.defaultKeyStatistics || {}
    const bs  = result.balanceSheetHistory?.balanceSheetStatements?.[0] || {}
    const inc = result.incomeStatementHistory?.incomeStatementHistory   || []
    const cf  = result.cashflowStatementHistory?.cashflowStatements     || []

    // Revenue
    const revenue = fd.totalRevenue?.raw ?? null

    // Revenue growth (YoY from last two income statements if available, else Yahoo's figure)
    let growthRate = fd.revenueGrowth?.raw ?? null
    if (growthRate === null && inc.length >= 2) {
      const r0 = inc[0]?.totalRevenue?.raw
      const r1 = inc[1]?.totalRevenue?.raw
      if (r0 && r1 && r1 !== 0) growthRate = (r0 - r1) / Math.abs(r1)
    }
    // Clamp to reasonable range
    if (growthRate !== null) growthRate = Math.max(-0.30, Math.min(0.80, growthRate))

    // FCF margin
    const fcfRaw = fd.freeCashflow?.raw ?? cf[0]?.freeCashflow?.raw ?? null
    let fcfMargin = null
    if (fcfRaw !== null && revenue && revenue !== 0) {
      fcfMargin = fcfRaw / revenue
      fcfMargin = Math.max(0.01, Math.min(0.60, fcfMargin))
    }

    // Shares outstanding
    const sharesOutstanding =
      ks.sharesOutstanding?.raw ??
      ks.impliedSharesOutstanding?.raw ??
      null

    // Net debt = total debt − (cash + short-term investments)
    const totalDebt = bs.totalLiab?.raw ?? bs.longTermDebt?.raw ?? 0
    const cash      = bs.cash?.raw ?? 0
    const shortTerm = bs.shortTermInvestments?.raw ?? 0
    let netDebt = totalDebt - cash - shortTerm

    // More accurate: Yahoo sometimes provides this directly
    if (fd.totalDebt?.raw !== undefined && fd.totalCash?.raw !== undefined) {
      netDebt = fd.totalDebt.raw - fd.totalCash.raw
    }

    // Company name
    const companyName = ks.enterpriseValue?.fmt
      ? symbol
      : result.price?.longName ?? result.price?.shortName ?? symbol

    // ── Build response ──────────────────────────────────────────────────
    const payload = {
      companyName,
      revenue:           revenue,
      growthRate:        growthRate,
      fcfMargin:         fcfMargin,
      sharesOutstanding: sharesOutstanding,
      netDebt:           netDebt,
    }

    // Filter out null fields so the frontend keeps its defaults for missing data
    const filtered = Object.fromEntries(
      Object.entries(payload).filter(([, v]) => v !== null && v !== undefined)
    )

    return res.status(200).json(filtered)

  } catch (err) {
    console.error(`[/api/stock] Error for ${symbol}:`, err.message)
    return res.status(500).json({
      error: err.message || 'Erreur serveur inattendue.',
    })
  }
}
