# Case Study Manuscript — Superstore Profitability, Discount Threshold & Return Leakage Audit

**Analyst:** Aiska Ramadya  
**Role Target:** Business Intelligence / Data Analyst Intern  
**Tools:** Tableau Public, Python (ETL & Statistical Verification)  
**Dataset Scope:** North America Superstore (`2020-01-03` to `2023-12-30` | `10,194` line items | `5,111` unique orders | United States & Canada)

---

## 1. Executive Summary (30-Second Scan)

Between 2020 and 2023, Superstore expanded annual sales by `50.9%`—from `$494,040.21` to `$745,567.53`—totalling **`$2,326,534.35`** in gross revenue. Yet company-wide profitability stalled at a **`12.56%`** weighted profit ratio (`$292,296.81` total profit).

Rather than building another descriptive "Sales by Region" dashboard, this Business Intelligence audit diagnosed **three structural profit leaks** hidden behind top-line growth—and resolved critical data-engineering traps before a single chart was published in Tableau:

1. **Data Integrity First (`+334.9%` Fan-Out Prevented):** Deduplicated `Order_Return.csv` from `800` raw rows down to `296` unique returned `Order ID`s, preventing a join fan-out that would have falsely inflated returned sales from `$180,504.28` to `$784,980.19`.
2. **The 20% Discount Cliff (`-$136,020.69` Net Loss):** Margin stays healthy up to `20%` discount (`11.54%` to `29.56%`), then collapses to `-10.06%` at `21–30%` and `-48.22%` above `30%`.
3. **14 Unprofitable Whale Accounts (`-$24,814.60` Net Loss) & West Return Spike (`11.56%`):** A Tableau Combined Set (`Top 100 Sales ∩ Bottom 100 Profit`) exposed `14` top-revenue customers actively eroding profit, while regional reconciliation flagged West's return rate (`11.56%`) at nearly **4x** the rest of the business (`2.92%`–`3.31%`).

---

## 2. Why Data Engineering Matters Before Tableau

Most public Superstore analyses connect directly to a single clean table. In this real-world multi-file package (`5` source files), naive blending produces severely distorted executive KPIs:

- **Return Table Duplication:** `Order_Return.csv` contains `800` rows for only `296` unique orders (`504` duplicate rows). Joining directly to the `10,194`-row `Orders` table multiplies line-item sales and profit on every returned order, overstating returned sales by **`+334.88%`**.
- **Incomplete Dimension Table:** `Master-Sub-Category.csv` contains only `12` of the `17` sub-categories present in `Orders`. An inner join silently drops `3,850` line items (`$625,968.60` in sales, including loss-making `Bookcases` and heavily discounted `Binders`).
- **Regional Schema Drift & Entity Typos:** `Superstore_by_Region.xlsx` contains `10,148` rows (`46` rows missing vs `Orders`: `42` US, `4` Canada), renames `Sales` to `Revenue` in `East`, renames `Region Code` to `Region ID` in `Central`, and `Order_People.csv` misspells West manager `Sadie Pawthorne` as `Sadie Pawthornee`.
- **Grain & Metric Rigor in Tableau:** Replaced row-weighted `AVG({FIXED [Customer Name] : SUM([Sales])})`—which overstates average revenue per customer by **`+25.7%`** (`$3,654.50` vs true **`$2,908.17`**) because repeat buyers appear on more rows—with the statistically exact aggregate ratio `SUM([Sales]) / COUNTD([Customer Name])` (and noted `804` unique `Customer ID`s vs `800` unique `Customer Name`s due to `5` IDs sharing the name *Harry Olson*).

---

## 3. Core Analytical Findings

### Finding A — The 20% Discount Cliff
| Discount Bracket | Line Items | Total Sales | Total Profit | Weighted Profit Ratio |
| :--- | ---: | ---: | ---: | ---: |
| `0%` (No Discount) | 4,925 | `$1,105,323.79` | `$326,718.59` | `29.56%` |
| `1–10%` | 96 | `$54,952.50` | `$9,099.97` | `16.56%` |
| `11–20%` | 3,758 | `$801,497.92` | `$92,498.94` | `11.54%` |
| `21–30%` | 230 | `$104,474.07` | `-$10,513.45` | `-10.06%` |
| `>30%` (Heavy) | 1,185 | `$260,286.08` | `-$125,507.24` | `-48.22%` |

Every bracket at or below `20%` generates positive net profit (`$428,317.50` combined). The `1,415` transactions discounted above `20%` wipe out **`$136,020.69`**—nearly a third of all healthy profit earned elsewhere.

### Finding B — 14 "Unprofitable Whale" Accounts (Tableau Combined Set)
Intersecting `Top 100 Customers by Sales` with `Bottom 100 Customers by Profit` surfaces **`14` accounts** generating **`$123,008.46`** in revenue at a combined net loss of **`-$24,814.60`**. Top offenders include:
- **Cindy Stewart:** `$5,690.06` Sales | `-$6,626.39` Profit (`-116.46%` margin; primary loss: `Machines`)
- **Grant Thornton:** `$9,351.21` Sales | `-$4,108.66` Profit (`-43.94%` margin; primary loss: `Machines`)
- **Sean Braxton:** `$8,057.89` Sales | `-$2,082.75` Profit (`-25.85%` margin; primary loss: `Machines`)
- **Sean Miller (#1 Revenue Account):** `$25,043.05` Sales | `-$1,980.74` Profit (`-7.91%` margin; primary loss: `Machines`)

### Finding C — Category Run-Rate vs. Sub-Category Margin Erosion
`Furniture` averages `$188,686.94`/year in sales (virtually tied with `Office Supplies` at `$182,973.33`/year), yet delivers only **`2.61%`** profit ratio compared to `17.22%` (`Office Supplies`) and `17.45%` (`Technology`). Three sub-categories operate at a structural net loss:
- **`Tables`:** `$208,020.18` Sales (`$52,005.05`/yr) | **`-$17,753.21`** Profit (`-8.53%` margin, `25.81%` avg discount)
- **`Bookcases`:** `$115,361.20` Sales (`$28,840.30`/yr) | **`-$3,632.07`** Profit (`-3.15%` margin, `21.53%` avg discount)
- **`Supplies`:** `$46,725.50` Sales (`$11,681.37`/yr) | **`-$1,171.39`** Profit (`-2.51%` margin)

### Finding D — West Region Return Rate Anomaly
After deduplicating `Order_Return.csv` (`296` unique returned orders out of `5,111` = **`5.79%`**), **`$180,504.28`** in booked sales and **`$23,232.36`** in profit are reversed (reducing realized profit to `$269,064.45`). Crucially, **West (Sadie Pawthorne)** accounts for **`189` of `296` returned orders (`11.56%` return rate; `$107,483.06` returned sales)**—nearly **4x** the return rate of Central (`3.31%`), East (`2.98%`), and South (`2.92%`).

---

## 4. Actionable Business Recommendations ("So What?")

1. **Cap Standard Sales Discounts at 20%:** Implement automated approval guardrails for any order line exceeding `20%` discount, prioritizing `Tables`, `Bookcases`, and `Machines`.
2. **Account-Level Margin Governance for Top Revenue Buyers:** Transition the `14` Unprofitable Whale accounts from ad-hoc deep discounts on low-margin hardware (`Machines`, `Tables`) to annual volume rebates conditional on blended account margin `>= 10%`.
3. **Operational Root-Cause Audit in West Region:** Audit fulfillment centers, carrier damage claims, and return reasons in West (`11.56%` return rate) to bring it in line with the `~3.0%` benchmark achieved in East, South, and Central.
