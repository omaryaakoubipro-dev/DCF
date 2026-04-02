# DCF Valuation Tool

A fully interactive **Discounted Cash Flow (DCF)** web application built with React + Vite. Adjust assumptions with real-time sliders, visualise projected cash flows, explore a sensitivity heatmap, and auto-populate financial data from any public ticker.

## Features

| Feature | Details |
|---|---|
| **Interactive sliders** | Revenue, growth rate, FCF margin, WACC, terminal growth, shares outstanding, net debt |
| **Real-time results** | Enterprise value, equity value, and price per share update instantly |
| **FCF bar chart** | Projected FCF vs. discounted PV(FCF) over a 5-year horizon |
| **Sensitivity heatmap** | Implied price for every WACC × revenue growth combination |
| **Ticker auto-fill** | Enter any symbol (AAPL, MSFT…) to fetch live data from Yahoo Finance |
| **Dark / Light mode** | Persisted in `localStorage`, follows system preference on first visit |
| **Fully responsive** | Mobile-first layout, works on any screen size |

## DCF Model

```
FCF(n)          = Revenue × (1 + growthRate)ⁿ × fcfMargin
PV(FCF(n))      = FCF(n) / (1 + WACC)ⁿ
TerminalValue   = FCF(5) × (1 + terminalGrowth) / (WACC − terminalGrowth)
EnterpriseValue = Σ PV(FCF) + PV(TerminalValue)
EquityValue     = EnterpriseValue − NetDebt
Price/Share     = EquityValue / SharesOutstanding
```

## Tech Stack

- **React 18** + **Vite 5** — fast dev server and optimised production build
- **Tailwind CSS 3** — utility-first styling with custom dark mode
- **Recharts** — composable charts (BarChart for FCF, custom heatmap)
- **Axios** — HTTP client for the ticker API
- **Vercel Serverless Function** (`/api/stock.js`) — Yahoo Finance proxy (avoids browser CORS)

## Quick Start

```bash
# 1. Clone and install
git clone https://github.com/YOUR_USERNAME/dcf-valuation-tool.git
cd dcf-valuation-tool
npm install

# 2. Run locally (Vite dev server)
npm run dev
# → http://localhost:5173

# 3. Test the API route locally (requires Vercel CLI)
npm install -g vercel
vercel dev
# → http://localhost:3000  (API routes work at /api/stock?ticker=AAPL)
```

## Deploy to Vercel

```bash
# One-time login
vercel login

# Deploy (production)
vercel --prod
```

The `vercel.json` at the root already configures the build command, output directory, and API rewrites — no extra setup needed.

## Project Structure

```
dcf-valuation-tool/
├── api/
│   └── stock.js                  # Serverless function: Yahoo Finance proxy
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Header.jsx            # Title bar + theme toggle
│   │   ├── TickerInput.jsx       # Symbol search + API call
│   │   ├── DCFSliders.jsx        # All assumption sliders
│   │   ├── ResultsDisplay.jsx    # EV / equity value / price cards
│   │   ├── FCFChart.jsx          # Recharts bar chart
│   │   └── SensitivityHeatmap.jsx  # Custom heatmap grid
│   ├── hooks/
│   │   └── useTheme.js           # Dark/light mode hook
│   ├── utils/
│   │   └── dcf.js                # DCF maths + sensitivity matrix
│   ├── App.jsx                   # Root component, state management
│   ├── index.css                 # Tailwind directives + slider styles
│   └── main.jsx                  # React DOM entry point
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── vercel.json
└── package.json
```

## Customisation

| What to change | Where |
|---|---|
| Default assumptions | `src/App.jsx` → `DEFAULT_PARAMS` |
| Projection horizon (default 5 years) | `src/utils/dcf.js` → `calculateDCF` `years` param |
| Sensitivity grid ranges | `src/components/SensitivityHeatmap.jsx` → `waccRange` / `growthRange` |
| Colour palette | `tailwind.config.js` → `theme.extend.colors` |

## Disclaimer

This tool is for **educational purposes only** and does not constitute financial advice.
Always conduct your own research before making investment decisions.

## License

MIT
