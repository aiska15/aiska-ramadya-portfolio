"""Statistical & Business Metric Validator for Superstore BI Portfolio.

Reads the cleaned data mart (data/processed/Superstore_Clean_Mart.xlsx) and
ETL audit report, computes every business and statistical metric from actual
records (zero hardcoded assumptions), prints a structured verification table,
and saves data/processed/verified_metrics.json for downstream portfolio use.
"""

from __future__ import annotations

import json
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List

from xlsx_reader import excel_serial_to_date, read_xlsx_sheets

PROJECT_ROOT = Path(__file__).resolve().parent.parent
PROCESSED_DIR = PROJECT_ROOT / "data" / "processed"
MART_PATH = PROCESSED_DIR / "Superstore_Clean_Mart.xlsx"
AUDIT_PATH = PROCESSED_DIR / "etl_audit_report.json"
METRICS_OUT_PATH = PROCESSED_DIR / "verified_metrics.json"


def validate_metrics() -> Dict[str, Any]:
    sheets = read_xlsx_sheets(MART_PATH)
    orders_raw = sheets["Orders_Enriched"]
    audit_report = json.loads(AUDIT_PATH.read_text(encoding="utf-8"))

    orders: List[Dict[str, Any]] = []
    for r in orders_raw:
        od = excel_serial_to_date(r["Order Date"])
        orders.append(
            {
                "order_id": r["Order ID"],
                "order_date": od.isoformat() if od else "",
                "year": int(round(float(r["Order Year"]))),
                "customer_id": r["Customer ID"],
                "customer_name": r["Customer Name"],
                "segment": r["Segment"],
                "country": r["Country/Region"],
                "region": r["Region"],
                "manager": r["Regional Manager"],
                "category": r["Category"],
                "sub_category": r["Sub-Category"],
                "sales": float(r["Sales"]),
                "profit": float(r["Profit"]),
                "discount": float(r["Discount"]),
                "quantity": int(round(float(r["Quantity"]))),
                "returned": int(round(float(r["Returned Flag"]))),
                "net_sales": float(r["Net Realized Sales"]),
                "net_profit": float(r["Net Realized Profit"]),
                "discount_bracket": r["Discount Bracket"],
                "cohort": r["Customer Cohort"],
            }
        )

    total_rows = len(orders)
    unique_orders = len({r["order_id"] for r in orders})
    unique_cust_names = len({r["customer_name"] for r in orders})
    unique_cust_ids = len({r["customer_id"] for r in orders})
    years = sorted({r["year"] for r in orders})
    num_years = len(years)
    date_min = min(r["order_date"] for r in orders)
    date_max = max(r["order_date"] for r in orders)
    countries = sorted({r["country"] for r in orders})

    total_sales = sum(r["sales"] for r in orders)
    total_profit = sum(r["profit"] for r in orders)
    weighted_profit_ratio = (total_profit / total_sales) * 100.0
    naive_row_avg_margin = (
        sum((r["profit"] / r["sales"]) * 100.0 for r in orders if r["sales"] != 0) / total_rows
    )

    net_realized_sales = sum(r["net_sales"] for r in orders)
    net_realized_profit = sum(r["net_profit"] for r in orders)
    net_realized_margin = (net_realized_profit / net_realized_sales) * 100.0

    # LOD Methodology Proof (Fixing Nomor 2 Bug)
    cust_sales = defaultdict(float)
    cust_profit = defaultdict(float)
    cust_orders = defaultdict(set)
    cust_discounts = defaultdict(list)
    cust_sc_profit = defaultdict(lambda: defaultdict(float))
    for r in orders:
        cn = r["customer_name"]
        cust_sales[cn] += r["sales"]
        cust_profit[cn] += r["profit"]
        cust_orders[cn].add(r["order_id"])
        cust_discounts[cn].append(r["discount"])
        cust_sc_profit[cn][r["sub_category"]] += r["profit"]

    true_arpu_by_name = total_sales / unique_cust_names
    true_arpu_by_id = total_sales / unique_cust_ids
    row_weighted_fixed_avg = sum(cust_sales[r["customer_name"]] for r in orders) / total_rows
    lod_bias_pct = ((row_weighted_fixed_avg / true_arpu_by_name) - 1.0) * 100.0

    # Unprofitable Whales (Upgrading Nomor 3 Combined Set)
    whale_names = sorted(
        {r["customer_name"] for r in orders if r["cohort"].startswith("Unprofitable Whale")},
        key=lambda cn: cust_profit[cn],
    )
    whales_detail = []
    for cn in whale_names:
        worst_sc, worst_sc_loss = min(cust_sc_profit[cn].items(), key=lambda x: x[1])
        whales_detail.append(
            {
                "customer_name": cn,
                "sales": round(cust_sales[cn], 2),
                "profit": round(cust_profit[cn], 2),
                "profit_ratio_pct": round((cust_profit[cn] / cust_sales[cn]) * 100.0, 2),
                "orders": len(cust_orders[cn]),
                "avg_discount_pct": round((sum(cust_discounts[cn]) / len(cust_discounts[cn])) * 100.0, 1),
                "primary_loss_subcategory": worst_sc,
                "primary_loss_subcategory_profit": round(worst_sc_loss, 2),
            }
        )
    whales_total_sales = sum(w["sales"] for w in whales_detail)
    whales_total_profit = sum(w["profit"] for w in whales_detail)

    # Category & Sub-Category Margin Matrix (Upgrading Nomor 10)
    def aggregate_group(key: str) -> List[Dict[str, Any]]:
        buckets = defaultdict(list)
        for r in orders:
            buckets[r[key]].append(r)
        out = []
        for name, grp in buckets.items():
            s = sum(x["sales"] for x in grp)
            p = sum(x["profit"] for x in grp)
            grp_orders = {x["order_id"] for x in grp}
            grp_ret_orders = {x["order_id"] for x in grp if x["returned"] == 1}
            out.append(
                {
                    "name": name,
                    "category": grp[0]["category"] if key == "sub_category" else name,
                    "line_items": len(grp),
                    "unique_orders": len(grp_orders),
                    "total_sales": round(s, 2),
                    "avg_yearly_sales": round(s / num_years, 2),
                    "total_profit": round(p, 2),
                    "weighted_profit_ratio_pct": round((p / s) * 100.0, 2) if s else 0.0,
                    "avg_discount_pct": round((sum(x["discount"] for x in grp) / len(grp)) * 100.0, 2),
                    "order_return_rate_pct": round((len(grp_ret_orders) / len(grp_orders)) * 100.0, 2),
                }
            )
        return sorted(out, key=lambda x: x["total_profit"])

    category_metrics = aggregate_group("category")
    subcategory_metrics = aggregate_group("sub_category")

    # Discount Cliff
    bracket_order = ["0% (No Discount)", "1-10%", "11-20%", "21-30%", ">30% (Heavy)"]
    discount_cliff = []
    for label in bracket_order:
        grp = [r for r in orders if r["discount_bracket"] == label]
        s = sum(x["sales"] for x in grp)
        p = sum(x["profit"] for x in grp)
        discount_cliff.append(
            {
                "bracket": label,
                "line_items": len(grp),
                "sales": round(s, 2),
                "profit": round(p, 2),
                "weighted_profit_ratio_pct": round((p / s) * 100.0, 2) if s else 0.0,
            }
        )
    over_20_rows = [r for r in orders if r["discount"] > 0.20]
    over_20_sales = sum(r["sales"] for r in over_20_rows)
    over_20_profit = sum(r["profit"] for r in over_20_rows)

    # Regional Return Breakdown
    regional_returns = []
    for reg in sorted({r["region"] for r in orders}):
        grp = [r for r in orders if r["region"] == reg]
        reg_orders = {r["order_id"] for r in grp}
        reg_ret_orders = {r["order_id"] for r in grp if r["returned"] == 1}
        s = sum(r["sales"] for r in grp)
        p = sum(r["profit"] for r in grp)
        rs = sum(r["sales"] for r in grp if r["returned"] == 1)
        rp = sum(r["profit"] for r in grp if r["returned"] == 1)
        regional_returns.append(
            {
                "region": reg,
                "regional_manager": grp[0]["manager"],
                "unique_orders": len(reg_orders),
                "returned_orders": len(reg_ret_orders),
                "order_return_rate_pct": round((len(reg_ret_orders) / len(reg_orders)) * 100.0, 2),
                "total_sales": round(s, 2),
                "returned_sales": round(rs, 2),
                "total_profit": round(p, 2),
                "returned_profit_reversed": round(rp, 2),
                "weighted_profit_ratio_pct": round((p / s) * 100.0, 2),
            }
        )
    regional_returns.sort(key=lambda x: x["order_return_rate_pct"], reverse=True)

    # Yearly Trend
    yearly_trend = []
    for yr in years:
        grp = [r for r in orders if r["year"] == yr]
        s = sum(r["sales"] for r in grp)
        p = sum(r["profit"] for r in grp)
        yearly_trend.append(
            {
                "year": yr,
                "sales": round(s, 2),
                "profit": round(p, 2),
                "weighted_profit_ratio_pct": round((p / s) * 100.0, 2),
                "unique_orders": len({r["order_id"] for r in grp}),
            }
        )

    matched_ret_orders = len({r["order_id"] for r in orders if r["returned"] == 1})

    verified = {
        "portfolio_owner": {
            "name": "Aiska Ramadya",
            "student_id": "237006516040",
            "institution": "Universitas Nasional — Information Systems",
            "tableau_public_existing_workbook_base": "https://public.tableau.com/views/UAS_BI_AISKARAMADYA_2370065160401",
            "tableau_public_superstore_views_existing": {
                "nomor_2_arpu": "https://public.tableau.com/views/UAS_BI_AISKARAMADYA_2370065160401/Nomor2",
                "nomor_3_whale_set": "https://public.tableau.com/views/UAS_BI_AISKARAMADYA_2370065160401/Nomor3",
                "nomor_10_category_yearly": "https://public.tableau.com/views/UAS_BI_AISKARAMADYA_2370065160401/Nomor10",
            },
            "tableau_public_warning": "The shared /Nomor1 URL opens UK Jobs 2011 (non-Superstore). Publish Superstore_Profitability_Audit_Aiska_Ramadya.twb for a dedicated Superstore executive dashboard URL.",
        },
        "headline_kpis": {
            "line_items": total_rows,
            "unique_orders": unique_orders,
            "unique_customer_names": unique_cust_names,
            "unique_customer_ids": unique_cust_ids,
            "date_range": {"start": date_min, "end": date_max, "years": years},
            "countries": countries,
            "total_sales": round(total_sales, 2),
            "total_profit": round(total_profit, 2),
            "weighted_profit_ratio_pct": round(weighted_profit_ratio, 2),
            "naive_row_avg_margin_pct": round(naive_row_avg_margin, 2),
            "returned_unique_orders": matched_ret_orders,
            "order_return_rate_pct": round((matched_ret_orders / unique_orders) * 100.0, 2),
            "returned_sales": round(total_sales - net_realized_sales, 2),
            "returned_profit_reversed": round(total_profit - net_realized_profit, 2),
            "net_realized_sales": round(net_realized_sales, 2),
            "net_realized_profit": round(net_realized_profit, 2),
            "net_realized_margin_pct": round(net_realized_margin, 2),
        },
        "methodology_proof_lod_nomor_2": {
            "true_arpu_by_customer_name": round(true_arpu_by_name, 2),
            "true_arpu_by_customer_id": round(true_arpu_by_id, 2),
            "row_weighted_fixed_avg_sales": round(row_weighted_fixed_avg, 2),
            "upward_bias_pct": round(lod_bias_pct, 1),
        },
        "unprofitable_whales_nomor_3_upgrade": {
            "whale_count": len(whales_detail),
            "combined_sales": round(whales_total_sales, 2),
            "combined_profit_loss": round(whales_total_profit, 2),
            "accounts": whales_detail,
        },
        "category_margin_matrix_nomor_10_upgrade": category_metrics,
        "subcategory_margin_matrix": subcategory_metrics,
        "discount_cliff": {
            "brackets": discount_cliff,
            "over_20_pct_line_items": len(over_20_rows),
            "over_20_pct_sales": round(over_20_sales, 2),
            "over_20_pct_net_loss": round(over_20_profit, 2),
        },
        "regional_returns": regional_returns,
        "yearly_trend": yearly_trend,
        "etl_audit_summary": audit_report,
    }

    METRICS_OUT_PATH.write_text(json.dumps(verified, indent=2), encoding="utf-8")

    # Print crisp terminal verification report
    print("=== VERIFIED SUPERSTORE METRICS REPORT ===")
    print(f"Date Range           : {date_min} to {date_max} ({num_years} years) | Countries: {countries}")
    print(f"Line Items / Orders  : {total_rows:,} rows | {unique_orders:,} unique orders")
    print(f"Customers            : {unique_cust_names:,} unique names ({unique_cust_ids:,} unique IDs)")
    print(f"Total Sales          : ${total_sales:,.2f}")
    print(f"Total Profit         : ${total_profit:,.2f}")
    print(f"Weighted Profit Ratio: {weighted_profit_ratio:.2f}% (vs Naive Row Avg Margin: {naive_row_avg_margin:.2f}%)")
    print(f"Net Realized Sales   : ${net_realized_sales:,.2f} | Net Realized Profit: ${net_realized_profit:,.2f} ({net_realized_margin:.2f}%)")
    print(f"Order Return Rate    : {matched_ret_orders}/{unique_orders} ({matched_ret_orders/unique_orders*100:.2f}%)")
    print(f"LOD Proof (Nomor 2)  : True ARPU=${true_arpu_by_name:,.2f} vs Row-Weighted AVG(FIXED)=${row_weighted_fixed_avg:,.2f} (Bias: +{lod_bias_pct:.1f}%)")
    print(f"Whales (Nomor 3)     : {len(whales_detail)} accounts | Sales=${whales_total_sales:,.2f} | Profit=${whales_total_profit:,.2f}")
    print(f"Discount >20% Impact : {len(over_20_rows):,} rows | Sales=${over_20_sales:,.2f} | Net Loss=${over_20_profit:,.2f}")
    print("Negative Sub-Categories:")
    for sc in subcategory_metrics:
        if sc["total_profit"] < 0:
            print(f"  - {sc['name']}: Sales=${sc['total_sales']:,.2f} | Profit=${sc['total_profit']:,.2f} | Margin={sc['weighted_profit_ratio_pct']:.2f}%")
    print("Regional Return Rates:")
    for rr in regional_returns:
        print(f"  - {rr['region']} ({rr['regional_manager']}): {rr['returned_orders']}/{rr['unique_orders']} ({rr['order_return_rate_pct']:.2f}%) | Returned Sales=${rr['returned_sales']:,.2f}")
    print(f"Saved JSON metrics to: {METRICS_OUT_PATH}")
    return verified


if __name__ == "__main__":
    validate_metrics()
