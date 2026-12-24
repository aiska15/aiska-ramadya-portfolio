import React, { useState } from 'react';
import { ExternalLink, Play, RefreshCw } from 'lucide-react';
import { PROFILE } from '../data/profile.js';
import DashboardThumbnailSvg from './DashboardThumbnailSvg.jsx';

const TABLEAU_VIEWS = [
  {
    id: 'executive_dashboard',
    label: 'Executive Profitability Dashboard (Live)',
    description:
      '4-panel Executive Dashboard: Unprofitable Whale Quadrant, Sub-Category Profitability, Monthly Dual-Axis Trend, and North America Map.',
    shareUrl: PROFILE.links.tableauPublic,
  },
  {
    id: 'whale_set',
    label: 'Unprofitable Whales Set (Baseline)',
    description: 'Combined Set intersection (Top 100 Sales & Bottom 100 Profit).',
    shareUrl:
      'https://public.tableau.com/views/UAS_BI_AISKARAMADYA_2370065160401/Nomor3?:language=en-US&:display_count=n&:origin=viz_share_link',
  },
  {
    id: 'category_yearly',
    label: 'Yearly Sales by Category (Baseline)',
    description: 'Average yearly sales breakdown across product categories.',
    shareUrl:
      'https://public.tableau.com/views/UAS_BI_AISKARAMADYA_2370065160401/Nomor10?:language=en-US&:display_count=n&:origin=viz_share_link',
  },
];

function toTableauEmbedUrl(rawUrl) {
  if (!rawUrl || !rawUrl.trim()) return '';
  const cleaned = rawUrl.trim().split('?')[0];
  return `${cleaned}?:showVizHome=no&:embed=true&:tabs=no&:toolbar=yes`;
}

export default function TableauEmbedPanel() {
  const [loaded, setLoaded] = useState(false);
  const [activeViewId, setActiveViewId] = useState(TABLEAU_VIEWS[0].id);
  const [customUrl, setCustomUrl] = useState('');
  const [draftUrl, setDraftUrl] = useState('');

  const selectedView =
    activeViewId === 'custom' && customUrl
      ? {
          id: 'custom',
          label: 'Custom Tableau Public View',
          description: 'User-loaded Tableau Public dashboard view.',
          shareUrl: customUrl,
        }
      : TABLEAU_VIEWS.find((v) => v.id === activeViewId) || TABLEAU_VIEWS[0];

  const embedUrl = toTableauEmbedUrl(selectedView.shareUrl);

  const handleLoadCustom = (e) => {
    e.preventDefault();
    if (!draftUrl.trim()) return;
    setCustomUrl(draftUrl.trim());
    setActiveViewId('custom');
    setLoaded(true);
  };

  return (
    <section className="border border-white/10 bg-[#161A20] overflow-hidden">
      <div className="p-6 border-b border-white/10 bg-[#13161C]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0DD9B8]">
              Interactive Tableau Public Viewport
            </p>
            <h3 className="font-display text-lg font-bold text-white mt-1">{selectedView.label}</h3>
            <p className="text-sm text-slate-400 mt-0.5">{selectedView.description}</p>
          </div>

          <a
            href={selectedView.shareUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#0DD9B8] border border-[#0DD9B8]/40 bg-[#0DD9B8]/10 hover:bg-[#0DD9B8]/20 px-3.5 py-2 transition-colors self-start md:self-auto"
          >
            Open on Tableau Public
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="flex flex-wrap gap-2 mt-4 font-mono">
          {TABLEAU_VIEWS.map((view) => (
            <button
              key={view.id}
              type="button"
              onClick={() => {
                setActiveViewId(view.id);
                setLoaded(true);
              }}
              className={`px-3 py-1.5 text-xs border transition-colors ${
                activeViewId === view.id
                  ? 'border-[#0DD9B8] bg-[#0DD9B8]/15 text-[#0DD9B8]'
                  : 'border-white/10 bg-[#111317] text-slate-400 hover:text-white'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleLoadCustom} className="mt-4 flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={draftUrl}
            onChange={(e) => setDraftUrl(e.target.value)}
            placeholder="Optional: paste another Tableau Public Share URL..."
            className="flex-1 px-3 py-2 text-xs font-mono bg-[#111317] text-white border border-white/15 focus:outline-none focus:border-[#0DD9B8]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 font-mono text-xs uppercase tracking-wider font-semibold text-[#111317] bg-[#F1F5F2] hover:bg-[#0DD9B8] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Load URL
          </button>
        </form>
      </div>

      <div className="p-6">
        {!loaded ? (
          <div className="border border-white/10 bg-[#111317] p-4">
            <DashboardThumbnailSvg />
            <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/10">
              <p className="text-xs font-mono text-slate-400">
                Lazy-loaded so the case study opens instantly before initializing Tableau Public.
              </p>
              <button
                type="button"
                onClick={() => setLoaded(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-[#111317] bg-[#0DD9B8] hover:bg-[#34D399] transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                Launch Live Tableau Dashboard
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full border border-white/15 bg-white">
            <iframe
              key={embedUrl}
              title={selectedView.label}
              src={embedUrl}
              className="w-full h-[660px] border-0"
              loading="lazy"
              allowFullScreen
            />
          </div>
        )}
      </div>
    </section>
  );
}
