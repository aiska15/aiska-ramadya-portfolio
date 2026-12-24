# Superstore Profitability, Discount Threshold & Return Leakage Audit (Tableau BI)

**Author:** Aiska Ramadya — Information Systems, Universitas Nasional  
**Primary Stack:** Tableau Public (`2025.3.1`), Python (`pandas`, `xlsxwriter`, stdlib XML ETL)

---

## 1. Problem Statement

Retail leadership at Superstore observed steady top-line revenue growth from 2020 (`$494,040.21`) to 2023 (`$745,567.53`), reaching **`$2,326,534.35`** in cumulative sales across **`5,111`** unique orders (`10,194` line items across the United States and Canada). Despite growing revenue, overall profitability remained compressed at a **`12.56%`** weighted profit ratio (`$292,296.81` total profit).

Standard sales dashboards fail to answer the core executive question: **where is gross revenue masking structural margin erosion, and how much reported profit is reversed by order returns and aggressive discounting?**

---

## 2. Data Pipeline & Dirty-Data Reconciliation Audit

Before building any Tableau visualizations, all five raw source files (`Superstore.xlsx`, `Superstore_by_Region.xlsx`, `Order_Return.csv`, `Order_People.csv`, and `Master-Sub-Category.csv`) were programmatically audited via [`src/etl_reconciliation.py`](src/etl_reconciliation.py):

| Data Quality Trap Detected | Quantitative Evidence | Risk If Unchecked | Resolution Applied |
| :--- | :--- | :--- | :--- |
| **Join Fan-Out in `Order_Return.csv`** | `800` raw rows containing only **`296` unique `Order ID`s** (`504` duplicate rows) | Naive `LEFT JOIN` inflates returned sales from **`$180,504.28`** to **`$784,980.19`** (**`+334.88%`** inflation) | Deduplicated returns to 1 row per `Order ID` (`Returns_Deduplicated`, `296` rows) prior to joining |
| **Incomplete Lookup in `Master-Sub-Category.csv`** | Only `12` sub-categories listed vs `17` actual sub-categories in `Orders` | `INNER JOIN` silently drops **`3,850` rows** (`$625,968.60` sales, `$94,713.34` profit) across `Accessories`, `Appliances`, `Art`, `Binders`, and `Bookcases` | Bypassed incomplete lookup; enforced canonical `Orders` dimension |
| **Multi-Sheet Schema Drift (`Superstore_by_Region.xlsx`)** | `10,148` rows vs `10,194` in `Orders` (`46`-row gap: `42` US, `4` Canada); `East` uses `Revenue` instead of `Sales`; `Central` uses `Region ID` instead of `Region Code` | Silent column drops during union and `46` missing transactions | Reconciled against canonical `Superstore.xlsx [Orders]` and logged exact drift |
| **Entity & Key Inconsistencies** | `Order_People.csv` spells West manager `Sadie Pawthornee` vs `Sadie Pawthorne` in `People`; `Customer Name` `"Harry Olson"` maps to `5` distinct `Customer ID`s (`HO-15230`..`HO-15234`) | Broken manager joins and ambiguity between customer name vs ID grain | Normalized manager names; documented `800` unique names vs `804` unique IDs |

The pipeline outputs a clean, Tableau-ready data mart at `data/processed/Superstore_Clean_Mart.xlsx` (`Orders_Enriched`, `Customer_Summary`, `Returns_Deduplicated`) and machine-readable verification files (`etl_audit_report.json`, `verified_metrics.json`).

---

## 3. Analytical & Tableau Modeling Decisions

1. **Fixing LOD Frequency-Weighting Bias (True ARPU):**  
   A common Tableau mistake is computing `AVG({FIXED [Customer Name] : SUM([Sales])})` without `[Customer Name]` in the view. Because a `FIXED` expression attaches the customer total back to every transaction row, averaging it across `10,194` line items weights frequent buyers disproportionately—inflating average revenue per customer to **`$3,654.50`** vs the true **`$2,908.17`** (`SUM([Sales]) / COUNTD([Customer Name])`, a **`+25.7%` upward bias**). All KPIs use true aggregate ratios (`SUM([Profit]) / SUM([Sales])` = **`12.56%`**, not naive row-average margin `12.22%`).
2. **Combined Set Intersection ("Unprofitable Whale Accounts"):**  
   Constructed an intersection set (`Top 100 Customers by Sales ∩ Bottom 100 Customers by Profit`) to isolate high-revenue accounts that actively destroy net profit.
3. **Net Realized Revenue & Profit Accounting:**  
   Added `Net Realized Sales` (`$2,146,030.08`) and `Net Realized Profit` (`$269,064.45`) excluding returned orders to separate gross booked figures from realized performance.

---

## 4. Verified Evaluation Results

All figures below were validated directly by [`src/validate_metrics.py`](src/validate_metrics.py):

- **The 20% Discount Cliff:** Orders with `0%` discount achieve a **`29.56%`** profit ratio (`$326,718.59` profit), and `11–20%` discounts remain profitable at **`11.54%`** (`$92,498.94`). Once discounts exceed `20%`, margins collapse: **`-10.06%`** in the `21–30%` bracket (`-$10,513.45`) and **`-48.22%`** above `30%` (`-$125,507.24`). Combined, the `1,415` line items discounted above `20%` generate **`-$136,020.69`** in net losses.
- **14 Unprofitable Whale Accounts:** Exactly **`14`** accounts sit in both the Top 100 by Sales and Bottom 100 by Profit, generating **`$123,008.46`** in revenue while destroying **`-$24,814.60`** in net profit (led by *Cindy Stewart* at `-$6,626.39`, *Grant Thornton* at `-$4,108.66`, *Sean Braxton* at `-$2,082.75`, and #1 revenue account *Sean Miller* with `$25,043.05` sales but `-$1,980.74` loss—predominantly driven by heavily discounted `Machines` and `Tables`).
- **Category & Sub-Category Margin Imbalance:** While `Technology` (`17.45%` margin, `$209,973.32`/yr) and `Office Supplies` (`17.22%` margin, `$182,973.33`/yr) drive profit, `Furniture` yields only **`2.61%`** margin on `$188,686.94`/yr due to chronic loss-makers **`Tables` (`-$17,753.21`, `-8.53%`)** and **`Bookcases` (`-$3,632.07`, `-3.15%`)**, alongside **`Supplies` (`-$1,171.39`, `-2.51%`)**.
- **West Region Return Anomaly:** Company-wide order return rate is **`5.79%`** (`296 / 5,111` orders; `$180,504.28` returned sales; `$23,232.36` profit reversed). However, the **West region (Sadie Pawthorne)** suffers an **`11.56%`** return rate (`189 / 1,635` orders; `$107,483.06` returned sales)—nearly **4x higher** than Central (`3.31%`), East (`2.98%`), and South (`2.92%`).

---

## 5. Business Impact & Recommendations

1. **Enforce a 20% Discount Approval Gate:** Require finance/regional sign-off on any discount above `20%`, especially in `Tables`, `Bookcases`, `Machines`, and `Binders`. Eliminating unapproved `>20%` discounting addresses a **`$136,020.69`** profit leak.
2. **Restructure Pricing on the 14 Unprofitable Whale Accounts:** Shift enterprise accounts (e.g., *Sean Miller*, *Cindy Stewart*, *Grant Thornton*) from flat line-item discounting to volume rebates tied to positive net-margin product bundles.
3. **Targeted Fulfillment Audit in West Region:** Investigate packaging, carrier damage, and order accuracy in West (`11.56%` return rate vs `~3.0%` baseline across other regions) to protect **`$19,663.38`** in reversed regional profit.

---

## 6. Repository Structure & Reproducibility

```text
superstore-bi-portfolio/
├── data/
│   ├── raw/                          # Original 5 Superstore source files
│   └── processed/
│       ├── Superstore_Clean_Mart.xlsx # Tableau-ready 3-sheet Excel mart
│       ├── etl_audit_report.json      # Data quality reconciliation log
│       └── verified_metrics.json      # Ground-truth KPIs for web portfolio
├── src/
│   ├── xlsx_reader.py                # Sparse-safe stdlib XLSX XML parser
│   ├── etl_reconciliation.py         # Data audit, deduplication & mart builder
│   └── validate_metrics.py           # Terminal metric validator & JSON exporter
├── tableau/
│   ├── Superstore_Profitability_Audit_Aiska_Ramadya.twb
│   └── TABLEAU_PUBLIC_PUBLISH_GUIDE.md
├── CASE_STUDY.md                     # Portfolio case study manuscript
├── README.md
└── requirements.txt
```

### Run Verification Locally
```bash
pip install -r requirements.txt
python src/etl_reconciliation.py
python src/validate_metrics.py
```
