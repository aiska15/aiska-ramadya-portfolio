import React from 'react';
import { ArrowLeft } from 'lucide-react';

const FEATURE_GROUPS = [
  {
    group: 'Current Traffic State (5)',
    features: ['Current_Speed_kmh', 'Free_Flow_Speed_kmh', 'Travel_Time_sec', 'Rasio_Kecepatan', 'Kelas_Kemacetan'],
    rationale: 'Captures ~20-minute traffic inertia and normalizes speed across corridors with varying free-flow speeds (38–50 km/h).',
  },
  {
    group: 'Monitoring Point Location (4)',
    features: ['Latitude', 'Longitude', 'Nama_Ruas', 'Koridor'],
    rationale: 'Encodes physical bottleneck characteristics across 30 monitoring nodes and anchors Streamlit map pins.',
  },
  {
    group: 'Temporal Cycle (4)',
    features: ['Jam', 'Menit', 'Hari_dalam_Minggu', 'Akhir_Pekan'],
    rationale: 'Captures recurring commuter rush hours and weekday vs. weekend arterial demand.',
  },
  {
    group: 'Historical Lag & Delta Kinetics (7)',
    features: [
      'Prev_Current_Speed',
      'Prev_Rasio',
      'Prev_Travel_Time',
      'Prev_Kelas',
      'Delta_Speed',
      'Delta_Rasio',
      'Delta_Travel_Time',
    ],
    rationale: 'Distinguishes worsening queues (negative Delta_Speed) from clearing traffic (positive Delta_Speed).',
  },
];

const TEMPORAL_SPLITS = [
  { split: 'Internal Training (CV Pool)', rows: '1,140', role: '3-Fold Expanding Temporal CV (330/270, 600/270, 870/270)' },
  { split: 'Validation Pool', rows: '360', role: '40 hyperparameter combinations × 3 chronological folds (120 fits)' },
  { split: 'Total Development Set', rows: '1,500', role: 'Final Random Forest training after tuning (9–27 Oct 2026)' },
  { split: 'Chronological Holdout Test', rows: '398', role: 'Strictly unseen future timestamps (27–28 Oct 2026)' },
];

export default function TrafficMlCaseStudy({ onBack }) {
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
          <span className="text-[#0DD9B8]">02 / Data Science &amp; ML</span>
          <span className="text-white/20">•</span>
          <span className="text-amber-400">Undergraduate Thesis • Holdout Benchmark In Progress</span>
        </div>

        <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-white leading-[1.1]">
          Jakarta Corridor Traffic Congestion Prediction Engine
        </h1>

        <p className="text-base sm:text-lg text-slate-300 max-w-4xl leading-relaxed">
          An applied machine learning pipeline polling <strong className="text-white">TomTom Traffic API</strong> across{' '}
          <strong className="text-[#0DD9B8] font-mono">30</strong> monitoring points on four Jakarta arterial corridors
          (Sudirman, Thamrin, Rasuna Said, Gatot Subroto) to classify next-interval congestion (~20.59-minute horizon)
          via Random Forest Classifier and a 3-tier Streamlit roadmap dashboard.
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
          {[
            { label: 'Monitoring Coverage', value: '30 Points', detail: '4 major Jakarta corridors' },
            { label: 'Modeling Dataset', value: '1,898 Pairs', detail: 'Valid 15–25m lag pairs' },
            { label: 'Input Features', value: '20 Features', detail: 'Flow, Location, Temporal & Delta' },
            { label: 'Temporal CV Fits', value: '120 Fits', detail: '40 configs × 3 expanding folds' },
          ].map((k) => (
            <div key={k.label} className="border border-white/10 bg-[#161A20] p-4">
              <p className="font-mono text-[11px] uppercase text-slate-400">{k.label}</p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-white mt-1 tabular-nums">{k.value}</p>
              <p className="text-xs text-slate-400 mt-1">{k.detail}</p>
            </div>
          ))}
        </div>
      </header>

      {/* Target Thresholds */}
      <section className="border border-white/10 bg-[#161A20] p-6 space-y-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0DD9B8]">HCM 2010 &amp; Permenhub PM 96/2015</p>
        <h2 className="font-display text-xl font-bold text-white">Speed-Ratio Target Classes</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { cls: 'Lancar', rule: 'R ≥ 0.75', desc: 'HCM LOS A & upper LOS B (≥75% free-flow speed).', accent: 'border-[#34D399]/40 text-[#34D399]' },
            { cls: 'Padat', rule: '0.50 ≤ R < 0.75', desc: 'Lower LOS B & LOS C — dense restricted flow.', accent: 'border-amber-400/40 text-amber-300' },
            { cls: 'Macet', rule: 'R < 0.50', desc: 'HCM LOS D–F & Permenhub LOS E–F — saturated queue.', accent: 'border-[#EF4444]/40 text-[#F87171]' },
          ].map((c) => (
            <div key={c.cls} className={`border bg-[#111317] p-4 space-y-1.5 ${c.accent}`}>
              <div className="flex items-center justify-between font-mono text-sm font-bold">
                <span>{c.cls}</span>
                <span>{c.rule}</span>
              </div>
              <p className="text-xs text-slate-300">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 20 Engineered Features */}
      <section className="border border-white/10 bg-[#161A20] p-6 space-y-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#84CC16]">Feature Engineering Matrix</p>
        <h2 className="font-display text-xl font-bold text-white">20 Input Features Across 4 Domain Groups</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FEATURE_GROUPS.map((fg) => (
            <div key={fg.group} className="border border-white/10 bg-[#111317] p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-white">{fg.group}</h3>
              <div className="flex flex-wrap gap-1.5">
                {fg.features.map((f) => (
                  <span key={f} className="px-2 py-0.5 border border-white/10 bg-[#161A20] font-mono text-[11px] text-[#0DD9B8]">
                    {f}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{fg.rationale}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Chronological Split */}
      <section className="border border-white/10 bg-[#161A20] p-6 space-y-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0DD9B8]">Leakage Prevention Protocol</p>
        <h2 className="font-display text-xl font-bold text-white">Chronological Split &amp; Expanding Temporal CV</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/15 text-xs font-mono uppercase text-slate-400">
                <th className="py-2 pr-3">Partition</th>
                <th className="py-2 px-3 text-right">Rows</th>
                <th className="py-2 pl-3">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-xs text-slate-300">
              {TEMPORAL_SPLITS.map((s) => (
                <tr key={s.split}>
                  <td className="py-2.5 pr-3 font-semibold text-white">{s.split}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#0DD9B8]">{s.rows}</td>
                  <td className="py-2.5 pl-3">{s.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs font-mono text-amber-300/90 pt-2">
          Evaluation transparency: Final 398-row chronological holdout Confusion Matrix, Balanced Accuracy, and Macet-class Recall will be published here once final thesis execution concludes (no fabricated placeholder metrics).
        </p>
      </section>
    </article>
  );
}
