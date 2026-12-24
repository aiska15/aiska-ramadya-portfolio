"""Superstore ETL Reconciliation & Data Quality Audit Pipeline.

Audits all five raw source files in data/raw/, fixes join-granularity and
schema-drift traps, and writes a Tableau-ready Excel data mart:
    data/processed/Superstore_Clean_Mart.xlsx
along with a machine-readable audit report:
    data/processed/etl_audit_report.json
"""

from __future__ import annotations

import csv
import json
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Dict, List

import xlsxwriter

from xlsx_reader import excel_serial_to_date, read_xlsx_sheets

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = PROJECT_ROOT / "data" / "raw"
PROCESSED_DIR = PROJECT_ROOT / "data" / "processed"


def classify_discount_bracket(discount: float) -> str:
    if discount <= 0.0:
        return "0% (No Discount)"
    if discount <= 0.10:
        return "1-10%"
    if discount <= 0.20:
        return "11-20%"
    if discount <= 0.30:
        return "21-30%"
    return ">30% (Heavy)"


def load_csv(path: Path) -> List[Dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def run_etl() -> Dict[str, Any]:
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Load raw sources
    superstore_sheets = read_xlsx_sheets(RAW_DIR / "Superstore.xlsx")
    region_sheets = read_xlsx_sheets(RAW_DIR / "Superstore_by_Region.xlsx")
    order_return_csv = load_csv(RAW_DIR / "Order_Return.csv")
    order_people_csv = load_csv(RAW_DIR / "Order_People.csv")
    master_subcat_csv = load_csv(RAW_DIR / "Master-Sub-Category.csv")

    raw_orders = superstore_sheets["Orders"]
    raw_people = superstore_sheets["People"]
    raw_returns_xlsx = superstore_sheets["Returns"]

    # 2. Audit 1: Order_Return deduplication & join fan-out risk
    return_counts = Counter(r["Order ID"].strip() for r in order_return_csv if r.get("Order ID"))
    unique_return_ids = set(return_counts.keys())

    # 3. Audit 2: Regional Manager normalization (People sheet vs Order_People.csv)
    canonical_managers = {
        r["Region"].strip(): r["Regional Manager"].strip()
        for r in raw_people
        if r.get("Region") and r.get("Regional Manager")
    }
    csv_managers = {
        r["Region"].strip(): r["Regional Manager"].strip()
        for r in order_people_csv
        if r.get("Region") and r.get("Regional Manager")
    }
    manager_discrepancies = {
        reg: {"canonical_xlsx": canonical_managers.get(reg), "order_people_csv": csv_managers.get(reg)}
        for reg in sorted(set(canonical_managers) | set(csv_managers))
        if canonical_managers.get(reg) != csv_managers.get(reg)
    }

    # 4. Parse Orders cleanly
    orders: List[Dict[str, Any]] = []
    cust_sales: Dict[str, float] = defaultdict(float)
    cust_profit: Dict[str, float] = defaultdict(float)
    cust_orders: Dict[str, set] = defaultdict(set)
    cust_rows: Dict[str, int] = defaultdict(int)
    cust_discounts: Dict[str, List[float]] = defaultdict(list)
    cust_ids_by_name: Dict[str, set] = defaultdict(set)
    cust_subcat_profit: Dict[str, Dict[str, float]] = defaultdict(lambda: defaultdict(float))

    for r in raw_orders:
        order_date = excel_serial_to_date(r["Order Date"])
        ship_date = excel_serial_to_date(r["Ship Date"])
        sales = float(r["Sales"] or 0.0)
        profit = float(r["Profit"] or 0.0)
        discount = float(r["Discount"] or 0.0)
        qty = int(round(float(r["Quantity"] or 0)))
        row_id = int(round(float(r["Row ID"])))
        order_id = (r["Order ID"] or "").strip()
        region = (r["Region"] or "").strip()
        customer_name = (r["Customer Name"] or "").strip()
        customer_id = (r["Customer ID"] or "").strip()
        sub_cat = (r["Sub-Category"] or "").strip()

        is_returned = order_id in unique_return_ids
        rec = {
            "Row ID": row_id,
            "Order ID": order_id,
            "Order Date": order_date,
            "Ship Date": ship_date,
            "Order Year": order_date.year if order_date else None,
            "Ship Mode": (r["Ship Mode"] or "").strip(),
            "Customer ID": customer_id,
            "Customer Name": customer_name,
            "Segment": (r["Segment"] or "").strip(),
            "Country/Region": (r["Country/Region"] or "").strip(),
            "City": (r["City"] or "").strip(),
            "State/Province": (r["State/Province"] or "").strip(),
            "Postal Code": (r["Postal Code"] or "").strip() if r["Postal Code"] is not None else "",
            "Region": region,
            "Regional Manager": canonical_managers.get(region, "Unknown"),
            "Product ID": (r["Product ID"] or "").strip(),
            "Category": (r["Category"] or "").strip(),
            "Sub-Category": sub_cat,
            "Product Name": (r["Product Name"] or "").strip(),
            "Sales": sales,
            "Quantity": qty,
            "Discount": discount,
            "Profit": profit,
            "Is Returned": "Yes" if is_returned else "No",
            "Returned Flag": 1 if is_returned else 0,
            "Net Realized Sales": 0.0 if is_returned else sales,
            "Net Realized Profit": 0.0 if is_returned else profit,
            "Discount Bracket": classify_discount_bracket(discount),
        }
        orders.append(rec)

        cust_sales[customer_name] += sales
        cust_profit[customer_name] += profit
        cust_orders[customer_name].add(order_id)
        cust_rows[customer_name] += 1
        cust_discounts[customer_name].append(discount)
        cust_ids_by_name[customer_name].add(customer_id)
        cust_subcat_profit[customer_name][sub_cat] += profit

    # 5. Customer Cohort (Combined Set: Top 100 Sales INTERSECT Bottom 100 Profit)
    top_100_sales = {
        name for name, _ in sorted(cust_sales.items(), key=lambda x: x[1], reverse=True)[:100]
    }
    bottom_100_profit = {
        name for name, _ in sorted(cust_profit.items(), key=lambda x: x[1])[:100]
    }
    whales = top_100_sales & bottom_100_profit

    for rec in orders:
        cname = rec["Customer Name"]
        if cname in whales:
            cohort = "Unprofitable Whale (Top 100 Sales & Bottom 100 Profit)"
        elif cname in top_100_sales:
            cohort = "Top 100 Sales (Profitable)"
        elif cname in bottom_100_profit:
            cohort = "Bottom 100 Profit (Non-Whale)"
        else:
            cohort = "Standard Account"
        rec["Customer Cohort"] = cohort

    # 6. Quantify Audit 1 (Return Fan-Out Inflation)
    dedup_ret_sales = sum(r["Sales"] for r in orders if r["Returned Flag"] == 1)
    dedup_ret_profit = sum(r["Profit"] for r in orders if r["Returned Flag"] == 1)
    naive_ret_sales = sum(
        r["Sales"] * return_counts[r["Order ID"]] for r in orders if r["Returned Flag"] == 1
    )
    naive_ret_profit = sum(
        r["Profit"] * return_counts[r["Order ID"]] for r in orders if r["Returned Flag"] == 1
    )
    inflation_pct = ((naive_ret_sales / dedup_ret_sales) - 1.0) * 100.0 if dedup_ret_sales else 0.0

    # 7. Audit 2: Master-Sub-Category completeness
    master_subcats = {r["Sub-Category"].strip() for r in master_subcat_csv if r.get("Sub-Category")}
    actual_subcats = {r["Sub-Category"] for r in orders}
    missing_subcats = sorted(actual_subcats - master_subcats)
    missing_subcat_rows = [r for r in orders if r["Sub-Category"] in missing_subcats]
    missing_subcat_sales = sum(r["Sales"] for r in missing_subcat_rows)
    missing_subcat_profit = sum(r["Profit"] for r in missing_subcat_rows)

    # 8. Audit 3: Superstore_by_Region schema drift & row gap
    regional_schema: Dict[str, List[str]] = {}
    regional_row_counts: Dict[str, int] = {}
    regional_row_ids = set()
    for sname, srows in region_sheets.items():
        regional_row_counts[sname] = len(srows)
        regional_schema[sname] = list(srows[0].keys()) if srows else []
        for sr in srows:
            if sr.get("Row ID") is not None:
                regional_row_ids.add(int(round(float(sr["Row ID"]))))

    orders_row_ids = {r["Row ID"] for r in orders}
    missing_from_regional = [r for r in orders if r["Row ID"] not in regional_row_ids]
    missing_by_country = Counter(r["Country/Region"] for r in missing_from_regional)
    missing_by_region = Counter(r["Region"] for r in missing_from_regional)

    shared_customer_names = {
        name: sorted(ids) for name, ids in cust_ids_by_name.items() if len(ids) > 1
    }

    # 9. Write Tableau-ready Excel Data Mart using xlsxwriter
    mart_path = PROCESSED_DIR / "Superstore_Clean_Mart.xlsx"
    wb = xlsxwriter.Workbook(str(mart_path))
    header_fmt = wb.add_format({"bold": True, "bg_color": "#0F172A", "font_color": "#FFFFFF", "border": 1})
    date_fmt = wb.add_format({"num_format": "yyyy-mm-dd"})
    curr_fmt = wb.add_format({"num_format": "$#,##0.00"})
    pct_fmt = wb.add_format({"num_format": "0.0%"})
    int_fmt = wb.add_format({"num_format": "#,##0"})

    # Sheet 1: Orders_Enriched
    ws_orders = wb.add_worksheet("Orders_Enriched")
    order_headers = [
        "Row ID", "Order ID", "Order Date", "Ship Date", "Order Year", "Ship Mode",
        "Customer ID", "Customer Name", "Segment", "Country/Region", "City",
        "State/Province", "Postal Code", "Region", "Regional Manager", "Product ID",
        "Category", "Sub-Category", "Product Name", "Sales", "Quantity", "Discount",
        "Profit", "Is Returned", "Returned Flag", "Net Realized Sales",
        "Net Realized Profit", "Discount Bracket", "Customer Cohort",
    ]
    ws_orders.freeze_panes(1, 0)
    for c_idx, h in enumerate(order_headers):
        ws_orders.write(0, c_idx, h, header_fmt)

    for r_idx, rec in enumerate(orders, start=1):
        for c_idx, h in enumerate(order_headers):
            val = rec[h]
            if h in ("Order Date", "Ship Date") and val is not None:
                ws_orders.write_datetime(r_idx, c_idx, val, date_fmt)
            elif h in ("Sales", "Profit", "Net Realized Sales", "Net Realized Profit"):
                ws_orders.write_number(r_idx, c_idx, float(val), curr_fmt)
            elif h == "Discount":
                ws_orders.write_number(r_idx, c_idx, float(val), pct_fmt)
            elif h in ("Row ID", "Order Year", "Quantity", "Returned Flag"):
                ws_orders.write_number(r_idx, c_idx, int(val), int_fmt)
            else:
                ws_orders.write(r_idx, c_idx, val)
    ws_orders.autofilter(0, 0, len(orders), len(order_headers) - 1)

    # Sheet 2: Customer_Summary (800 unique Customer Names)
    ws_cust = wb.add_worksheet("Customer_Summary")
    cust_headers = [
        "Customer Name", "Customer ID Count", "Unique Orders", "Line Items",
        "Total Sales", "Total Profit", "Weighted Profit Ratio", "Avg Line Discount",
        "Customer Cohort", "Top Loss Sub-Category",
    ]
    ws_cust.freeze_panes(1, 0)
    for c_idx, h in enumerate(cust_headers):
        ws_cust.write(0, c_idx, h, header_fmt)

    sorted_customers = sorted(cust_sales.keys(), key=lambda k: cust_sales[k], reverse=True)
    for r_idx, cname in enumerate(sorted_customers, start=1):
        s_val = cust_sales[cname]
        p_val = cust_profit[cname]
        pr_val = (p_val / s_val) if s_val else 0.0
        avg_disc = sum(cust_discounts[cname]) / len(cust_discounts[cname])
        if cname in whales:
            cohort = "Unprofitable Whale (Top 100 Sales & Bottom 100 Profit)"
        elif cname in top_100_sales:
            cohort = "Top 100 Sales (Profitable)"
        elif cname in bottom_100_profit:
            cohort = "Bottom 100 Profit (Non-Whale)"
        else:
            cohort = "Standard Account"
        worst_sc = min(cust_subcat_profit[cname].items(), key=lambda x: x[1])[0]

        ws_cust.write(r_idx, 0, cname)
        ws_cust.write_number(r_idx, 1, len(cust_ids_by_name[cname]), int_fmt)
        ws_cust.write_number(r_idx, 2, len(cust_orders[cname]), int_fmt)
        ws_cust.write_number(r_idx, 3, cust_rows[cname], int_fmt)
        ws_cust.write_number(r_idx, 4, s_val, curr_fmt)
        ws_cust.write_number(r_idx, 5, p_val, curr_fmt)
        ws_cust.write_number(r_idx, 6, pr_val, pct_fmt)
        ws_cust.write_number(r_idx, 7, avg_disc, pct_fmt)
        ws_cust.write(r_idx, 8, cohort)
        ws_cust.write(r_idx, 9, worst_sc)
    ws_cust.autofilter(0, 0, len(sorted_customers), len(cust_headers) - 1)

    # Sheet 3: Returns_Deduplicated (296 unique Order IDs)
    ws_ret = wb.add_worksheet("Returns_Deduplicated")
    ret_headers = ["Order ID", "Returned", "Raw Duplicate Row Count"]
    ws_ret.freeze_panes(1, 0)
    for c_idx, h in enumerate(ret_headers):
        ws_ret.write(0, c_idx, h, header_fmt)

    for r_idx, oid in enumerate(sorted(unique_return_ids), start=1):
        ws_ret.write(r_idx, 0, oid)
        ws_ret.write(r_idx, 1, "Yes")
        ws_ret.write_number(r_idx, 2, return_counts[oid], int_fmt)
    ws_ret.autofilter(0, 0, len(unique_return_ids), len(ret_headers) - 1)

    wb.close()

    # 10. Save Audit Report JSON
    audit_report = {
        "source_row_counts": {
            "Superstore_xlsx_Orders": len(raw_orders),
            "Superstore_xlsx_Returns": len(raw_returns_xlsx),
            "Order_Return_csv": len(order_return_csv),
            "Superstore_by_Region_total": sum(regional_row_counts.values()),
            "Superstore_by_Region_by_sheet": regional_row_counts,
            "Master_Sub_Category_csv": len(master_subcat_csv),
            "Order_People_csv": len(order_people_csv),
        },
        "audit_1_return_deduplication": {
            "raw_return_rows": len(order_return_csv),
            "unique_returned_order_ids": len(unique_return_ids),
            "duplicate_rows_removed": len(order_return_csv) - len(unique_return_ids),
            "deduplicated_returned_sales": round(dedup_ret_sales, 2),
            "deduplicated_returned_profit": round(dedup_ret_profit, 2),
            "naive_join_returned_sales": round(naive_ret_sales, 2),
            "naive_join_returned_profit": round(naive_ret_profit, 2),
            "fanout_sales_inflation_pct": round(inflation_pct, 2),
        },
        "audit_2_master_subcategory_gap": {
            "master_subcategories_count": len(master_subcats),
            "actual_orders_subcategories_count": len(actual_subcats),
            "missing_subcategories": missing_subcats,
            "rows_dropped_if_inner_joined": len(missing_subcat_rows),
            "sales_dropped_if_inner_joined": round(missing_subcat_sales, 2),
            "profit_dropped_if_inner_joined": round(missing_subcat_profit, 2),
        },
        "audit_3_regional_schema_drift": {
            "row_gap_vs_orders": len(orders) - sum(regional_row_counts.values()),
            "missing_rows_by_country": dict(missing_by_country),
            "missing_rows_by_region": dict(missing_by_region),
            "schema_drift_notes": [
                "East sheet names sales column 'Revenue' while Central/West/South use 'Sales'.",
                "Central sheet names region column 'Region ID' while East/West/South use 'Region Code'.",
            ],
            "regional_manager_typo": manager_discrepancies,
            "shared_customer_names_multiple_ids": shared_customer_names,
        },
        "output_mart_path": str(mart_path),
    }

    audit_path = PROCESSED_DIR / "etl_audit_report.json"
    audit_path.write_text(json.dumps(audit_report, indent=2), encoding="utf-8")

    print("=== ETL RECONCILIATION COMPLETE ===")
    print(f"Orders_Enriched rows      : {len(orders):,}")
    print(f"Customer_Summary rows     : {len(sorted_customers):,}")
    print(f"Returns_Deduplicated rows : {len(unique_return_ids):,} (removed {len(order_return_csv) - len(unique_return_ids)} duplicates)")
    print(f"Fan-out inflation avoided : +{inflation_pct:.1f}% (${naive_ret_sales:,.2f} naive vs ${dedup_ret_sales:,.2f} true)")
    print(f"Missing Master Sub-Cats   : {len(missing_subcats)} -> {missing_subcats} (${missing_subcat_sales:,.2f} sales)")
    print(f"Regional file row gap     : {len(missing_from_regional)} rows -> by country: {dict(missing_by_country)}")
    print(f"Saved clean mart to       : {mart_path}")
    return audit_report


if __name__ == "__main__":
    run_etl()
