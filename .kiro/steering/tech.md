# Tech Stack

## Languages & Runtime

- **HTML5** — single `index.html` at project root
- **CSS3** — single stylesheet at `css/style.css`
- **Vanilla JavaScript (ES6+)** — single script at `js/app.js`
- No TypeScript, no transpilation, no polyfills

## External Libraries

- **Chart.js** — loaded via CDN (no local install); used exclusively for the pie chart

## Tooling

- **No build tools** — no Webpack, Vite, Rollup, or similar
- **No package manager** — no npm, yarn, or package.json
- **No test framework** — no Jest, Vitest, or similar
- **No backend** — no Node.js, no server, no API

## Browser Support

Target the current stable versions of Chrome, Firefox, Edge, and Safari. No polyfills required.

## Running the App

Open `index.html` directly in a browser — no server needed.

For local development with live reload, any static file server works:

```bash
# Python (built-in)
python -m http.server 8080

# Node (if available)
npx serve .
```

## Performance Target

Full page load and render within 2 seconds on standard broadband (excluding CDN load time).
