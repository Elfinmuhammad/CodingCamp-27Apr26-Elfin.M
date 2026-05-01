# Project Structure

```
project-root/
├── index.html          # Single HTML entry point — all markup lives here
├── css/
│   └── style.css       # All styles — one file, no preprocessors
├── js/
│   └── app.js          # All application logic — one file, no modules/bundler
└── README.md
```

## Rules

- **Exactly one HTML file** at the project root (`index.html`)
- **Exactly one CSS file** at `css/style.css`
- **Exactly one JS file** at `js/app.js`
- Do not add additional source files, subdirectories, or split logic across multiple scripts
- Do not introduce a `node_modules/`, `dist/`, or `build/` directory

## JavaScript Conventions

- All state (transaction list) is managed in memory and synced to `localStorage` on every mutation
- DOM manipulation is done directly — no virtual DOM or reactive framework
- Functions should be small and single-purpose (add, delete, render, persist, validate)
- Use `const`/`let`, arrow functions, template literals, and destructuring (ES6+)
- Avoid global variable pollution — wrap logic in an IIFE or use a module pattern if needed

## CSS Conventions

- Use CSS custom properties (`--var`) for colors and spacing to keep theming consistent
- Mobile-first layout; use media queries to scale up to wider viewports
- Viewport range: 320px – 1920px must remain readable and functional

## HTML Conventions

- Each form input must have an associated `<label>` (for accessibility and screen reader support)
- Interactive elements must have visible focus indicators
- Chart.js is loaded via a `<script>` CDN tag in `index.html` — no local copy

## localStorage Schema

Transactions are stored under a single key (e.g., `"transactions"`) as a JSON-serialized array of objects:

```json
[
  { "id": "uuid-or-timestamp", "name": "Coffee", "amount": 4.50, "category": "Food" }
]
```
