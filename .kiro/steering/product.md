# Product

**Expense & Budget Visualizer** — a client-side personal finance tracker that lets users log expenses by category, monitor a running total balance, and visualize spending distribution via a pie chart.

## Key Characteristics

- Runs entirely in the browser with no backend or server component
- Data persists across sessions using the browser's `localStorage` API
- Can be used as a standalone web page or packaged as a browser extension
- No installation, build step, or internet connection required to run (Chart.js loaded from CDN)

## Core Features

- **Transaction Input Form** — add expenses with item name, amount, and category (Food, Transport, Fun)
- **Transaction List** — scrollable history of all recorded expenses with per-row delete
- **Balance Display** — live-updating total of all transaction amounts
- **Pie Chart** — real-time spending breakdown by category using Chart.js
- **Data Persistence** — automatic save/restore via localStorage on every add/delete
