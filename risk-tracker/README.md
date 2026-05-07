# RiskTrack — Risk Identification & Tracking System

A fully functional, browser-based Risk Identification and Tracking System built with plain HTML, CSS, and vanilla JavaScript. No build tools, no dependencies, no framework required — just open `index.html` in any modern browser.

---

## Features

- **Dashboard** — Metrics overview, risk heatmap (likelihood × impact), category & status bar charts, and a top-5 risks table
- **Risk Register** — Full sortable/filterable table with add, edit, and delete support
- **Risk Matrix** — 5×5 grid showing all risks plotted by likelihood and impact, clickable to edit
- **Sidebar filters** — Quick-filter by status, severity, or category
- **Persistent storage** — All data saved to `localStorage` automatically
- **JSON export** — Download all risks as a JSON file
- **Responsive** — Works on desktop and tablet

---

## Getting Started

1. Unzip the project folder
2. Open `index.html` in any modern web browser (Chrome, Firefox, Edge, Safari)
3. No server or build step required

```
risk-tracker/
├── index.html              ← Entry point — open this
├── README.md
└── src/
    ├── styles/
    │   ├── main.css         ← Layout, typography, utilities
    │   ├── components.css   ← Table, badges, sidebar, buttons
    │   └── modal.css        ← Modal and dialog styles
    ├── data/
    │   └── risks.js         ← Data store with localStorage persistence
    ├── utils/
    │   └── helpers.js       ← Utility functions (scoring, formatting, colors)
    ├── components/
    │   ├── Sidebar.js       ← Sidebar filter navigation component
    │   ├── Modal.js         ← Add / edit risk modal
    │   └── RiskTable.js     ← Reusable sortable risk table
    ├── pages/
    │   ├── Dashboard.js     ← Dashboard page
    │   ├── Register.js      ← Risk Register page
    │   └── Matrix.js        ← Risk Matrix page
    └── app.js               ← Main application controller
```

---

## Risk Scoring

Risks are scored by **Likelihood × Impact** (each 1–5):

| Score | Severity |
|-------|----------|
| 16–25 | 🔴 Critical |
| 9–15  | 🟠 High |
| 4–8   | 🔵 Medium |
| 1–3   | 🟢 Low |

---

## Risk Fields

| Field | Type | Description |
|-------|------|-------------|
| ID | Auto | Sequential identifier (R-001, R-002…) |
| Title | Text | Short description of the risk |
| Description | Text | Detailed explanation of the risk and consequences |
| Category | Select | Technical / Financial / Operational / Compliance / Strategic |
| Likelihood | 1–5 | Probability of the risk occurring |
| Impact | 1–5 | Severity of consequences if it occurs |
| Status | Select | Open / In Progress / Mitigated / Closed |
| Owner | Text | Person or team responsible |
| Due date | Date | Target resolution date |
| Mitigation plan | Text | Steps to reduce or eliminate the risk |

---

## Customization

- **Add categories**: Edit `Helpers.CATEGORIES` array in `src/utils/helpers.js`
- **Add statuses**: Edit `Helpers.STATUSES` array in `src/utils/helpers.js`
- **Change color theme**: Edit CSS variables in `src/styles/main.css` (`:root` block)
- **Reset data**: Call `RiskStore.reset()` from browser console to restore demo data
- **Pre-load risks**: Edit the `DEFAULT_RISKS` array in `src/data/risks.js`

---

## Browser Support

Works in all modern browsers that support ES6+ and `localStorage`:
- Chrome 70+
- Firefox 65+
- Edge 79+
- Safari 12+

---

## License

MIT — free for personal and commercial use.
