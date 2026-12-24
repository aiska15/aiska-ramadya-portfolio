import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { VERIFIED_METRICS } from '../data/superstoreVerifiedMetrics.js';
import DiagnosticCharts from './DiagnosticCharts.jsx';
import TableauEmbedPanel from './TableauEmbedPanel.jsx';

function fmtCurrency(val) {
  const sign = val < 0 ? '-' : '';
  return `${sign}$${Math.abs(val).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function SuperstoreCaseStudy({ onBack }) {
  const { headline_kpis, methodology_proof_lod_nomor_2, etl_audit_summary, discount_cliff, regional_returns } =
    VERIFIED_METRICS;
  const retAudit = etl_audit_summary.audit_1_return_deduplication;
  const mscAudit = etl_audit_summary.audit_2_master_subcategory_gap;
  const regAudit = etl_audit_summary.audit_3_regional_schema_drift;

  return (
    <article className="max-w-6xl mx-auto px-5 sm:px-8 py-12 space-y-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-slate-400 hover:text-[#0DD9B8] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Portfolio Index
      </button>

      <header className="space-y-5 border-b border-white/10 pb-8">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider">
          <span className="text-[#0DD9B8]">01 / Data Analytics &amp; BI</span>
          <span className="text-white/20">•</span>
          <span className="text-[#84CC16]">100% Python-Verified Metrics</span>
          <span className="text-white/20">•</span>
          <span className="text-slate-400">
            {headline_kpis.date_range.start} → {headline_kpis.date_range.end}
          </span>
        </div>

        <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-white leading-[1.1]">
          Superstore Profitability, Discount Threshold &amp; Return Leakage Audit
        </h1>

        <p className="text-base sm:text-lg text-slate-300 max-w-4xl leading-relaxed">
          Superstore grew annual sales by 50.9% between 2020 and 2023 to{' '}
          <strong className="text-white font-mono">{fmtCurrency(headline_kpis.total_sales)}</strong>, yet overall
          profitability stalled at{' '}
          <strong className="text-[#0DD9B8] font-mono">{headline_kpis.weighted_profit_ratio_pct.toFixed(2)}%</strong>.
          This audit reconciles five raw files, fixes join fan-out and LOD aggregation bias, and surfaces three
          actionable profit leaks in Tableau Public.
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
          {[
            {
              label: 'Total Gross Sales',
              value: fmtCurrency(headline_kpis.total_sales),
              detail: `${headline_kpis.unique_orders.toLocaleString()} orders (${headline_kpis.line_items.toLocaleString()} rows)`,
            },
            {
              label: 'Weighted Profit Ratio',
              value: `${headline_kpis.weighted_profit_ratio_pct.toFixed(2)}%`,
              detail: `${fmtCurrency(headline_kpis.total_profit)} total (vs ${headline_kpis.naive_row_avg_margin_pct.toFixed(2)}% naive)`,
            },
            {
              label: 'True Sales / Customer',
              value: fmtCurrency(methodology_proof_lod_nomor_2.true_arpu_by_customer_name),
              detail: `Fixed +${methodology_proof_lod_nomor_2.upward_bias_pct}% AVG(FIXED) bias`,
            },
            {
              label: 'Net Realized Profit',
              value: fmtCurrency(headline_kpis.net_realized_profit),
              detail: `${headline_kpis.returned_unique_orders} returned orders (${headline_kpis.order_return_rate_pct.toFixed(2)}%) excluded`,
            },
          ].map((k) => (
            <div key={k.label} className="border border-white/10 bg-[#161A20] p-4">
              <p className="font-mono text-[11px] uppercase text-slate-400">{k.label}</p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-white mt-1 tabular-nums">{k.value}</p>
              <p className="text-xs text-slate-400 mt-1">{k.detail}</p>
            </div>
          ))}
        </div>
      </header>

      {/* Data Engineering Audit Ledger */}
      <section className="border border-white/10 bg-[#161A20] p-6 space-y-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#84CC16]">Data Quality Reconciliation</p>
        <h2 className="font-display text-xl font-bold text-white">Dirty-Data Traps Resolved Prior to Tableau</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/15 text-xs font-mono uppercase text-slate-400">
                <th className="py-2.5 pr-4">Audit Check</th>
                <th className="py-2.5 px-3">Observed Anomaly</th>
                <th className="py-2.5 px-3">Distortion If Unchecked</th>
                <th className="py-2.5 pl-3">Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-slate-300">
              <tr>
                <td className="py-3 pr-4 font-semibold text-white">Return Join Fan-Out</td>
                <td className="py-3 px-3 font-mono text-xs">
                  {retAudit.raw_return_rows} raw rows → {retAudit.unique_returned_order_ids} unique Order IDs
                </td>
                <td className="py-3 px-3 text-[#F87171]">
                  +{retAudit.fanout_sales_inflation_pct.toFixed(1)}% inflation ({fmtCurrency(retAudit.naive_join_returned_sales)} vs {fmtCurrency(retAudit.deduplicated_returned_sales)})
                </td>
                <td className="py-3 pl-3">Deduplicated returns to 1:1 Order ID grain before joining.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-white">Incomplete Master CSV</td>
                <td className="py-3 px-3 font-mono text-xs">
                  {mscAudit.master_subcategories_count} codes vs {mscAudit.actual_orders_subcategories_count} actual sub-categories
                </td>
                <td className="py-3 px-3 text-[#F87171]">
                  Drops {mscAudit.rows_dropped_if_inner_joined.toLocaleString()} rows ({fmtCurrency(mscAudit.sales_dropped_if_inner_joined)} sales)
                </td>
                <td className="py-3 pl-3">Bypassed incomplete lookup; preserved all 17 canonical sub-categories.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-white">Regional Schema Drift</td>
                <td className="py-3 px-3 font-mono text-xs">
                  {regAudit.row_gap_vs_orders}-row gap; Revenue vs Sales; Region ID vs Code
                </td>
                <td className="py-3 px-3 text-[#F87171]">Null union columns &amp; typo Sadie Pawthornee</td>
                <td className="py-3 pl-3">Normalized to canonical Orders &amp; People tables.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-white">Tableau LOD Bias</td>
                <td className="py-3 px-3 font-mono text-xs">AVG(&#123;FIXED [Customer Name]: SUM([Sales])&#125;)</td>
                <td className="py-3 px-3 text-[#F87171]">
                  +{methodology_proof_lod_nomor_2.upward_bias_pct}% bias ({fmtCurrency(methodology_proof_lod_nomor_2.row_weighted_fixed_avg_sales)} vs {fmtCurrency(methodology_proof_lod_nomor_2.true_arpu_by_customer_name)})
                </td>
                <td className="py-3 pl-3">Replaced with SUM([Sales]) / COUNTD([Customer Name]).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <DiagnosticCharts />
      <TableauEmbedPanel />

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 border border-white/10 bg-[#161A20] p-6 space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0DD9B8]">Actionable Decisions</p>
          <h2 className="font-display text-xl font-bold text-white">Strategic Recommendations (&ldquo;So What?&rdquo;)</h2>
          <ol className="space-y-3 text-sm text-slate-300 list-decimal pl-5">
            <li>
              <strong className="text-white">Enforce a 20% Discount Approval Gate:</strong> Require finance sign-off
              above 20% in Tables, Bookcases, and Machines to stem{' '}
              <span className="font-mono text-[#F87171]">{fmtCurrency(discount_cliff.over_20_pct_net_loss)}</span> in
              losses.
            </li>
            <li>
              <strong className="text-white">Restructure the 14 Unprofitable Whale Contracts:</strong> Shift enterprise
              buyers from flat item discounts to volume rebates tied to blended margin &ge; 10%.
            </li>
            <li>
              <strong className="text-white">Audit Fulfillment in West Region:</strong> Investigate why West (
              {regional_returns[0].regional_manager}) logs{' '}
              <span className="font-mono text-[#F87171]">{regional_returns[0].order_return_rate_pct.toFixed(2)}%</span>{' '}
              returns versus ~3.0% elsewhere.
            </li>
          </ol>
        </div>

        <div className="border border-amber-500/30 bg-amber-950/20 p-6 space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-400">Limitations</p>
          <ul className="space-y-2 text-sm text-slate-300 list-disc pl-4">
            <li>Observational pricing data requires a controlled A/B pilot to confirm demand elasticity.</li>
            <li>Return file lacks defect/carrier reason codes and salvage recovery rates.</li>
            <li>Production CRM joins should key strictly on Customer ID (5 IDs share the name Harry Olson).</li>
          </ul>
        </div>
      </section>
    </article>
  );
}
