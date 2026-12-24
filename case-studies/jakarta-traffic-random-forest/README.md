# Jakarta Corridor Traffic Congestion Prediction Engine (Random Forest Classifier)

**Author:** Aiska Ramadya (`237006516040`) — Information Systems, FTKI Universitas Nasional  
**Stack:** Python, `scikit-learn` (Random Forest Classifier), TomTom Traffic API, Streamlit

## Problem Statement
Conventional urban traffic management in Jakarta reacts only after congestion builds up. Installing physical road-embedded sensors across arterial corridors is expensive. This thesis designs a proactive, API-driven machine learning pipeline that predicts next-interval congestion status (**Lancar**, **Padat**, **Macet**) across **`30` monitoring points** spanning **`4` major Jakarta corridors** (*Jl. Jenderal Sudirman, Jl. M.H. Thamrin, Jl. H.R. Rasuna Said, and Jl. Gatot Subroto*).

## Data Pipeline & Feature Engineering
- **Collection:** Automated Python polling of **TomTom Traffic API** (~`20.59`-minute average interval) across `7` consolidated CSV collection batches, resolving delimiter and decimal coordinate inconsistencies on batch #5 and auditing invalid (`<= 0`) speed/travel-time measurements.
- **Sequential Target Pairing:** Filtered to `15–25` minute valid lag windows, yielding **`1,898`** lag-engineered observation pairs (from `2,108` shift pairs).
- **20 Input Features (4 Groups):**
  1. *Current Flow (5):* `Current_Speed_kmh`, `Free_Flow_Speed_kmh`, `Travel_Time_sec`, `Rasio_Kecepatan`, `Kelas_Kemacetan`
  2. *Location (4):* `Latitude`, `Longitude`, `Nama_Ruas`, `Koridor`
  3. *Temporal (4):* `Jam`, `Menit`, `Hari_dalam_Minggu`, `Akhir_Pekan`
  4. *Historical Lag & Delta Kinetics (7):* `Prev_Current_Speed`, `Prev_Rasio`, `Prev_Travel_Time`, `Prev_Kelas`, `Delta_Speed`, `Delta_Rasio`, `Delta_Travel_Time`

## Modeling & Leakage-Free Validation
- **Target Thresholds:** Speed Ratio `R = Current_Speed / Free_Flow_Speed` (`Macet < 0.50`, `0.50 <= Padat < 0.75`, `Lancar >= 0.75`), grounded in **Highway Capacity Manual (HCM 2010)** LOS A–F, **Permenhub RI PM 96/2015**, and **Perda DKI Jakarta No. 5/2014**.
- **Chronological Split:** `1,140` internal training + `360` validation (`1,500` development pool tuned via **3-Fold Expanding Temporal Cross-Validation** across `40` hyperparameter combinations = `120` fits) and **`398` strictly unseen chronological holdout observations**.
- **Deployment Architecture:** 3-tier **Streamlit** web application displaying predicted congestion status markers on a Jakarta corridor roadmap.
