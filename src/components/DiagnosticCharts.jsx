import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Search } from 'lucide-react';
import { VERIFIED_METRICS } from '../data/superstoreVerifiedMetrics.js';

function fmtCurrency(val) {
  const sign = val < 0 ? '-' : '';
  return `${sign}$${Math.abs(val).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function DiagnosticCharts() {
  const [whaleQuery, setWhaleQuery] = useState('');
  const [whaleSort, setWhaleSort] = useState('profit');

  const { discount_cliff, subcategory_margin_matrix, unprofitable_whales_nomor_3_upgrade, regional_returns } =
    VERIFIED_METRICS;

  const filteredWhales = useMemo(() => {
    const q = whaleQuery.trim().toLowerCase();
    const list = unprofitable_whales_nomor_3_upgrade.accounts.filter(
      (a) =>
        !q ||
        a.customer_name.toLowerCase().includes(q) ||
        a.primary_loss_subcategory.toLowerCase().includes(q)
    );
    return [...list].sort((a, b) => {
      if (whaleSort === 'sales') return b.sales - a.sales;
      if (whaleSort === 'discount') return b.avg_discount_pct - a.avg_discount_pct;
      return a.profit - b.profit;
    });
  }, [whaleQuery, whaleSort, unprofitable_whales_nomor_3_upgrade.accounts]);

  const highlightedSubcats = useMemo(() => {
    const negs = subcategory_margin_matrix.filter((s) => s.total_profit < 0);
    const tops = [...subcategory_margin_matrix]
      .filter((s) => s.total_profit >= 0)
      .sort((a, b) => b.total_profit - a.total_profit)
      .slice(0, 5);
    return [...negs, ...tops];
  }, [subcategory_margin_matrix]);

  const maxSubcatAbsProfit = Math.max(...highlightedSubcats.map((s) => Math.abs(s.total_profit)), 1);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="border border-white/10 bg-[#161A20] p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-[#0DD9B8]">Finding 01 • Margin Elasticity</p>
          <h3 className="font-display text-lg font-bold text-white mt-1">The 20% Discount Cliff</h3>
          <p className="text-sm text-slate-300 mt-1 mb-5">
            Weighted margin turns negative past 20%, wiping out{' '}
            <span className="font-mono font-semibold text-[#F87171]">
              {fmtCurrency(discount_cliff.over_20_pct_net_loss)}
            </span>{' '}
            across {discount_cliff.over_20_pct_line_items.toLocaleString()} line items.
          </p>

          <div className="space-y-3.5">
            {discount_cliff.brackets.map((b) => {
              const isNeg = b.weighted_profit_ratio_pct < 0;
              const widthPct = Math.min(100, (Math.abs(b.weighted_profit_ratio_pct) / 50) * 100);
              return (
                <div key={b.bracket} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-medium text-slate-200">{b.bracket}</span>
                    <span className="font-mono tabular-nums text-slate-400">
                      <strong className={isNeg ? 'text-[#F87171]' : 'text-[#34D399]'}>
                        {b.weighted_profit_ratio_pct > 0 ? '+' : ''}
                        {b.weighted_profit_ratio_pct.toFixed(2)}%
                      </strong>{' '}
                      ({fmtCurrency(b.profit)})
                    </span>
                  </div>
                  <div className="h-2 w-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full ${isNeg ? 'bg-[#EF4444]' : 'bg-[#0DD9B8]'}`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="border border-white/10 bg-[#161A20] p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-[#F87171]">Finding 02 • Operational Leakage</p>
          <h3 className="font-display text-lg font-bold text-white mt-1">Regional Order Return Anomaly</h3>
          <p className="text-sm text-slate-300 mt-1 mb-5">
            After deduplicating <span className="font-mono">Order_Return.csv</span> (800 → 296 unique orders), West
            hits <span className="font-mono font-semibold text-[#F87171]">11.56%</span> — nearly 4x the ~3.0% baseline
            in Central, East, and South.
          </p>

          <div className="space-y-4">
            {regional_returns.map((rr) => {
              const isAlert = rr.order_return_rate_pct > 8;
              const widthPct = Math.min(100, (rr.order_return_rate_pct / 13) * 100);
              return (
                <div key={rr.region} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <div>
                      <span className="font-semibold text-white">{rr.region}</span>
                      <span className="text-slate-400 ml-2">({rr.regional_manager})</span>
                    </div>
                    <div className="font-mono tabular-nums text-slate-300">
                      <strong className={isAlert ? 'text-[#F87171]' : 'text-white'}>
                        {rr.order_return_rate_pct.toFixed(2)}%
                      </strong>{' '}
                      <span className="text-slate-400">
                        ({rr.returned_orders}/{rr.unique_orders} • {fmtCurrency(rr.returned_sales)})
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full ${isAlert ? 'bg-[#EF4444]' : 'bg-slate-500'}`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Sub-Category Margin Matrix */}
      <section className="border border-white/10 bg-[#161A20] p-6">
        <p className="font-mono text-xs uppercase tracking-wider text-[#0DD9B8]">Finding 03 • Product Mix Diagnostics</p>
        <h3 className="font-display text-lg font-bold text-white mt-1 mb-5">
          Sub-Category Profitability: Chronic Loss-Makers vs. Core Drivers
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {highlightedSubcats.map((sc) => {
            const isNeg = sc.total_profit < 0;
            const widthPct = Math.max(8, (Math.abs(sc.total_profit) / maxSubcatAbsProfit) * 100);
            return (
              <div
                key={sc.name}
                className={`border p-4 ${
                  isNeg ? 'border-[#EF4444]/40 bg-[#7F1D1D]/15' : 'border-white/10 bg-[#111317]'
                }`}
              >
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-semibold text-white">{sc.name}</span>
                    <span className="ml-2 text-xs text-slate-400">{sc.category}</span>
                  </div>
                  <span
                    className={`font-mono text-xs font-semibold px-2 py-0.5 ${
                      isNeg ? 'bg-[#EF4444]/20 text-[#FCA5A5]' : 'bg-[#0DD9B8]/15 text-[#34D399]'
                    }`}
                  >
                    {sc.weighted_profit_ratio_pct > 0 ? '+' : ''}
                    {sc.weighted_profit_ratio_pct.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full ${isNeg ? 'bg-[#EF4444]' : 'bg-[#0DD9B8]'}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                  <span>Avg/Yr: {fmtCurrency(sc.avg_yearly_sales)}</span>
                  <span className={isNeg ? 'text-[#F87171] font-semibold' : 'text-white font-semibold'}>
                    Profit: {fmtCurrency(sc.total_profit)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 14 Unprofitable Whales Ledger */}
      <section className="border border-white/10 bg-[#161A20] p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#F87171]">
              Finding 04 • Tableau Combined Set (Top 100 Sales ∩ Bottom 100 Profit)
            </p>
            <h3 className="font-display text-lg font-bold text-white mt-1">
              14 Unprofitable Whale Accounts ({fmtCurrency(unprofitable_whales_nomor_3_upgrade.combined_profit_loss)} Net Loss)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={whaleQuery}
                onChange={(e) => setWhaleQuery(e.target.value)}
                placeholder="Filter account or product..."
                className="pl-9 pr-3 py-1.5 text-xs font-mono border border-white/15 bg-[#111317] text-white focus:outline-none focus:border-[#0DD9B8]"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setWhaleSort((prev) => (prev === 'profit' ? 'sales' : prev === 'sales' ? 'discount' : 'profit'))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-200 border border-white/15 bg-[#111317] hover:border-[#0DD9B8]"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              Sort: {whaleSort === 'profit' ? 'Worst Loss' : whaleSort === 'sales' ? 'Highest Sales' : 'Avg Discount'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/15 text-xs font-mono uppercase text-slate-400">
                <th className="py-2.5 pr-4">Customer Account</th>
                <th className="py-2.5 px-3 text-right">Total Sales</th>
                <th className="py-2.5 px-3 text-right">Net Profit</th>
                <th className="py-2.5 px-3 text-right">Margin</th>
                <th className="py-2.5 px-3 text-right">Avg Disc.</th>
                <th className="py-2.5 pl-3">Primary Loss Driver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredWhales.map((w) => (
                <tr key={w.customer_name} className="hover:bg-white/[0.03]">
                  <td className="py-2.5 pr-4 font-semibold text-white">
                    {w.customer_name}
                    <span className="ml-2 text-xs font-normal text-slate-400">({w.orders} orders)</span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">
                    {fmtCurrency(w.sales)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-[#F87171]">
                    {fmtCurrency(w.profit)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F87171]">
                    {w.profit_ratio_pct.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                    {w.avg_discount_pct.toFixed(1)}%
                  </td>
                  <td className="py-2.5 pl-3">
                    <span className="inline-flex items-center px-2 py-0.5 font-mono text-xs bg-[#7F1D1D]/40 text-[#FCA5A5] border border-[#EF4444]/30">
                      {w.primary_loss_subcategory} ({fmtCurrency(w.primary_loss_subcategory_profit)})
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
