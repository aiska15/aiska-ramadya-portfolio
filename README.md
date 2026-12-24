# Aiska Ramadya — Data Analytics, BI & Machine Learning Portfolio

**Author:** Aiska Ramadya  
**Program:** Information Systems, Faculty of Communication and Information Technology (FTKI) — Universitas Nasional  
**Stack:** React 18, Vite 5, Tailwind CSS 3, Tableau Public, Python (`pandas`, `scikit-learn`, `streamlit`)

---

## Featured Case Studies Included

1. **Superstore Profitability, Discount Threshold & Return Leakage Audit (`Data Analytics & BI`)**
   - Multi-source Python ETL reconciliation across 5 raw retail files (`10,194` line items, `5,111` unique orders, `2020–2023`).
   - Prevented **`+334.9%`** join fan-out inflation by deduplicating `Order_Return.csv` (`800` raw rows → `296` unique returned orders).
   - Fixed Tableau LOD frequency-weighting bias (`+25.7%`) using true aggregate ARPU (`$2,908.17`) and weighted Profit Ratio (`12.56%`).
   - Live interactive **Tableau Public Executive Dashboard** embedded directly in the web app (`ExecutiveProfitabilityDashboard`).
   - Full source scripts & verified JSON artifacts stored in [`case-studies/superstore-profitability-bi/`](case-studies/superstore-profitability-bi/).

2. **Jakarta Arterial Traffic Congestion Prediction Engine (`Data Science & ML`)**
   - Undergraduate thesis system predicting next-interval congestion status (*Lancar*, *Padat*, *Macet*) across **`30` monitoring points** on **`4` major Jakarta corridors** (*Sudirman, Thamrin, Rasuna Said, Gatot Subroto*) using **TomTom Traffic API** and **Random Forest Classifier**.
   - Engineered **`20` domain features** (current flow, location, temporal cycle, and 7 historical lag/delta kinetics) across **`1,898`** valid sequential pairs (~`20.59`-min horizon).
   - Target thresholds grounded in **HCM 2010**, **Permenhub PM 96/2015**, and **Perda DKI Jakarta No. 5/2014**, validated via leakage-free **3-Fold Expanding-Window Temporal Cross-Validation** (`120` fits) with a `398`-observation chronological holdout set and a **3-tier Streamlit roadmap architecture**.
   - Full documentation stored in [`case-studies/jakarta-traffic-random-forest/`](case-studies/jakarta-traffic-random-forest/).

---

## How to Add New Projects or Update Links

- **Update Bio, GitHub, LinkedIn, Email, or CV Link:** Edit [`src/data/profile.js`](src/data/profile.js).
- **Add a New Project Card:** Append a new object to `PROJECTS_REGISTRY` in [`src/data/projectsRegistry.js`](src/data/projectsRegistry.js).

---

## Deployment (Zero-Config on Vercel)

1. Push this repository to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → select `aiska-ramadya-portfolio`.
3. Leave default settings (Vercel auto-detects **Vite** at the root) and click **Deploy**.
