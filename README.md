# Aiska Ramadya — Data Analytics & Business Intelligence Portfolio

**Author:** Aiska Ramadya  
**Program:** Information Systems, Faculty of Communication and Information Technology (FTKI) — Universitas Nasional  
**Stack:** React 18, Vite 5, Tailwind CSS 3, Tableau Public, Python (`pandas`, `xlsxwriter`)

---

## Featured Case Study

### Superstore Profitability, Discount Threshold & Return Leakage Audit (`Data Analytics & BI`)
- Multi-source Python ETL reconciliation across 5 raw retail files (`10,194` line items, `5,111` unique orders, `2020–2023`).
- Prevented **`+334.9%`** join fan-out inflation by deduplicating `Order_Return.csv` (`800` raw rows → `296` unique returned orders).
- Fixed Tableau LOD frequency-weighting bias (`+25.7%`) using true aggregate ARPU (`$2,908.17`) and weighted Profit Ratio (`12.56%`).
- Live interactive **Tableau Public Executive Dashboard** embedded directly in the web app (`ExecutiveProfitabilityDashboard`).
- Full source scripts & verified JSON artifacts stored in [`case-studies/superstore-profitability-bi/`](case-studies/superstore-profitability-bi/).

---

## How to Add Future Completed Projects

This repository is structured as a unified portfolio hub so new completed projects can be added anytime:
- **Update Bio, GitHub, LinkedIn, Portrait Photo, or CV Link:** Edit [`src/data/profile.js`](src/data/profile.js).
- **Add a New Project Card:** Append a new project object to `PROJECTS_REGISTRY` in [`src/data/projectsRegistry.js`](src/data/projectsRegistry.js).

---

## Deployment (Zero-Config on Vercel)

1. Push this repository to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → select `aiska-ramadya-portfolio`.
3. Leave default settings (Vercel auto-detects **Vite** at the root) and click **Deploy**.
