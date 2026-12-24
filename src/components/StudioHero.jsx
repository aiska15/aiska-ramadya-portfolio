import React from 'react';
import { PROFILE } from '../data/profile.js';

function IsometricCubeBackdrop() {
  // Subtle extruded 3D isometric data blocks echoing creative poster depth
  const cubes = [
    { x: 110, y: 120, h: 72, tone: 'crimson' },
    { x: 168, y: 162, h: 48, tone: 'charcoal' },
    { x: 220, y: 98, h: 96, tone: 'crimson' },
    { x: 282, y: 146, h: 58, tone: 'slate' },
    { x: 960, y: 110, h: 86, tone: 'charcoal' },
    { x: 1020, y: 158, h: 64, tone: 'crimson' },
    { x: 1090, y: 205, h: 110, tone: 'crimson' },
    { x: 180, y: 470, h: 88, tone: 'crimson' },
    { x: 248, y: 510, h: 52, tone: 'charcoal' },
    { x: 890, y: 460, h: 66, tone: 'slate' },
    { x: 960, y: 500, h: 108, tone: 'crimson' },
    { x: 1045, y: 455, h: 74, tone: 'charcoal' },
  ];

  const palettes = {
    crimson: { top: '#B91C1C', left: '#7F1D1D', right: '#581214' },
    charcoal: { top: '#2E333B', left: '#20242A', right: '#16191E' },
    slate: { top: '#8A939E', left: '#58606B', right: '#3A4049' },
  };

  return (
    <svg
      viewBox="0 0 1200 680"
      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {cubes.map((c, idx) => {
        const p = palettes[c.tone];
        const w = 38;
        const d = 22;
        return (
          <g key={idx} transform={`translate(${c.x}, ${c.y})`}>
            {/* Top face */}
            <polygon points={`0,-${d} ${w},0 0,${d} -${w},0`} fill={p.top} />
            {/* Left extruded face */}
            <polygon points={`-${w},0 0,${d} 0,${d + c.h} -${w},${c.h}`} fill={p.left} />
            {/* Right extruded face */}
            <polygon points={`0,${d} ${w},0 ${w},${c.h} 0,${d + c.h}`} fill={p.right} />
          </g>
        );
      })}
    </svg>
  );
}

export default function StudioHero({ onOpenSuperstore }) {
  const ribbonTopText =
    '</> AISKA RAMADYA </> BUSINESS INTELLIGENCE </> TABLEAU PUBLIC </> PYTHON ETL </> MARGIN DIAGNOSTICS ';
  const ribbonBottomText =
    '</> DATA ANALYTICS </> COMBINED SETS & LOD </> RETURN DEDUPLICATION </> JAKARTA, ID </> ZERO AI SLOP ';

  return (
    <section className="relative min-h-[92vh] w-full overflow-hidden bg-[#121519] studio-grain flex flex-col justify-between border-b border-white/10">
      {/* Dual asymmetric studio ambient washes (Teal left + Cobalt top-right) */}
      <div
        className="pointer-events-none absolute -left-28 top-1/4 h-[460px] w-[460px] rounded-full blur-[130px] opacity-40"
        style={{ background: 'radial-gradient(circle, #0FA38A 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -right-24 -top-20 h-[480px] w-[480px] rounded-full blur-[135px] opacity-45"
        style={{ background: 'radial-gradient(circle, #0B46F6 0%, transparent 70%)' }}
      />

      {/* 3D Isometric Data-Block Depth Backdrop */}
      <IsometricCubeBackdrop />

      {/* Asymmetric 3-Part Editorial Navigation */}
      <header className="relative z-30 max-w-6xl w-full mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between">
        {/* Far Left: Bespoke AR Geometric Crest Monogram */}
        <a
          href="#top"
          className="group inline-flex items-center gap-2.5 focus:outline-none"
          aria-label="Aiska Ramadya Home"
        >
          <svg viewBox="0 0 44 44" className="w-10 h-10 text-white transition-transform group-hover:scale-105">
            <rect x="2" y="2" width="40" height="40" rx="10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.45" />
            <path d="M12 31 L19.5 13 L27 31 M15 24.5 H24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M27 13 H31.5 C34 13 35.5 14.5 35.5 17 C35.5 19.5 34 21 31.5 21 H27 M31.5 21 L35.5 31" fill="none" stroke="#0DD9B8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>

        {/* Center: Expressive Editorial Serif Links */}
        <nav className="hidden md:flex items-center gap-9 font-serif text-xl tracking-wide text-white/90">
          <a href="#about" className="hover:text-[#0DD9B8] transition-colors">
            About
          </a>
          <a href="#capabilities" className="hover:text-[#0DD9B8] transition-colors">
            Skills
          </a>
          <a href="#projects" className="hover:text-[#0DD9B8] transition-colors">
            Projects
          </a>
          <button
            type="button"
            onClick={onOpenSuperstore}
            className="hover:text-[#0DD9B8] transition-colors cursor-pointer"
          >
            Live Tableau
          </button>
        </nav>

        {/* Far Right: Isolated Plain-Text Editorial Link */}
        <a
          href={PROFILE.links.tableauPublic}
          target="_blank"
          rel="noreferrer"
          className="font-serif text-xl tracking-wide text-white hover:text-[#0DD9B8] transition-colors"
        >
          Contact ↗
        </a>
      </header>

      {/* Center Layered Z-Depth Poster Stage */}
      <div id="top" className="relative z-20 flex-1 flex flex-col items-center justify-center py-10 sm:py-14">
        {/* Diagonal Crossed Kinetic Ribbons (Behind Shield, Above 3D Cubes) */}
        <div className="pointer-events-none absolute inset-x-[-10%] top-[44%] -translate-y-1/2 z-10 select-none">
          {/* Ribbon 1: Cyan-Mint -> Electric Cobalt (-6deg) */}
          <div
            className="w-full py-2.5 shadow-[0_14px_35px_rgba(0,0,0,0.55)] border-y border-white/25"
            style={{
              transform: 'rotate(-5.5deg)',
              background: 'linear-gradient(90deg, #0DD9B8 0%, #10B981 30%, #157AFB 100%)',
            }}
          >
            <div className="animate-marquee-left font-sans font-bold text-xs sm:text-sm tracking-[0.14em] text-[#08131A] uppercase">
              <span>{ribbonTopText.repeat(4)}</span>
              <span>{ribbonTopText.repeat(4)}</span>
            </div>
          </div>

          {/* Ribbon 2: Matte Obsidian Charcoal (+8deg crossing X) */}
          <div
            className="w-full py-2.5 -mt-6 shadow-[0_16px_38px_rgba(0,0,0,0.7)] border-y border-white/15 bg-[#15181E]/95"
            style={{ transform: 'rotate(7.5deg)' }}
          >
            <div className="animate-marquee-right font-sans font-semibold text-xs sm:text-sm tracking-[0.16em] text-white/90 uppercase">
              <span>{ribbonBottomText.repeat(4)}</span>
              <span>{ribbonBottomText.repeat(4)}</span>
            </div>
          </div>
        </div>

        {/* Center Shield / Arch Editorial Stage */}
        <div className="relative z-20 flex flex-col items-center">
          {/* Subtle floating iridescent orb at upper-left of shield */}
          <div
            className="absolute -left-5 -top-3 z-30 h-7 w-7 rounded-full shadow-lg border border-white/30"
            style={{ background: 'radial-gradient(circle at 30% 30%, #A7F3D0, #0DD9B8 45%, #3B82F6 100%)' }}
          />

          {/* Arch / Shield Card */}
          <div
            className="relative w-[250px] sm:w-[290px] h-[270px] sm:h-[305px] rounded-b-[145px] rounded-t-[20px] overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.65)] border border-white/20 flex flex-col items-center justify-end"
            style={{ background: 'linear-gradient(155deg, #1FB5A3 0%, #12B76A 55%, #15C947 100%)' }}
          >
            {/* Faint editorial poster copy layered inside the shield */}
            <div className="pointer-events-none absolute inset-0 p-4 flex flex-col justify-between text-[#042F2E]/25 font-display font-extrabold uppercase select-none">
              <div className="flex justify-between text-[10px] font-mono tracking-widest">
                <span>{PROFILE.coordinates}</span>
                <span>2026</span>
              </div>
              <div className="text-3xl leading-[0.95] tracking-tight text-right opacity-60">
                AUDIT
                <br />
                MODEL
                <br />
                DELIVER
              </div>
              <div className="font-mono text-[9px] tracking-widest">
                PROFIT RATIO 12.56% • 296 RETURNS
              </div>
            </div>

            {/* Portrait Slot: Uses real cutout photo if provided in profile.js, otherwise bespoke studio analyst emblem */}
            {PROFILE.portraitUrl ? (
              <img
                src={PROFILE.portraitUrl}
                alt={PROFILE.name}
                className="relative z-10 w-full h-full object-cover object-top"
              />
            ) : (
              <div className="relative z-10 flex flex-col items-center justify-end pb-7 px-5 text-center">
                <div className="w-24 h-24 rounded-full bg-[#111317]/90 border-2 border-white/80 shadow-xl flex items-center justify-center mb-3">
                  <span className="font-display font-extrabold text-3xl tracking-tight text-white">AR</span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-full bg-[#111317]/80 text-[#A7F3D0] border border-white/15">
                  BI &amp; Data Analyst
                </span>
                <p className="mt-2 font-serif italic text-lg text-[#052E16] font-semibold">
                  Aiska Ramadya
                </p>
              </div>
            )}
          </div>

          {/* Overlapping Rotating Circular Vinyl Stamp CTA (Bottom-Left of Shield) */}
          <a
            href="#projects"
            className="group absolute -left-8 sm:-left-11 bottom-3 z-30 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white text-[#111317] shadow-[0_14px_34px_rgba(0,0,0,0.55)] flex items-center justify-center transition-transform hover:scale-105 focus:outline-none"
            aria-label="Explore Case Studies"
          >
            <svg viewBox="0 0 120 120" className="w-full h-full animate-spin-slow">
              <defs>
                <path
                  id="stampCircle"
                  d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
                />
              </defs>
              <text
                fill="#111317"
                fontSize="10.2"
                fontWeight="700"
                letterSpacing="2.2"
                fontFamily="Space Grotesk, sans-serif"
              >
                <textPath href="#stampCircle">
                  EXPLORE CASE STUDIES • LIVE TABLEAU •
                </textPath>
              </text>
            </svg>
            {/* Coral-Orange accent wedge + vinyl center dot */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-3.5 h-3.5 rounded-full bg-[#111317] ring-4 ring-[#F26522]/30 group-hover:bg-[#F26522] transition-colors" />
            </div>
          </a>
        </div>

        {/* Bottom Oversized Monumental Display Wordmark */}
        <div className="relative z-20 mt-8 sm:mt-10 text-center px-4">
          <h1 className="font-display font-extrabold text-[56px] sm:text-[96px] md:text-[124px] leading-[0.88] tracking-[0.06em] wordmark-gradient drop-shadow-[0_12px_30px_rgba(0,0,0,0.6)] select-none">
            {PROFILE.shortWordmark}
          </h1>
          <p className="mt-3 font-mono text-[11px] sm:text-xs uppercase tracking-[0.26em] text-slate-300/85">
            {PROFILE.name} — {PROFILE.roleHeadline}
          </p>
        </div>
      </div>

      {/* Bottom Studio Registration Strip */}
      <div
        id="about"
        className="relative z-20 max-w-6xl w-full mx-auto px-5 sm:px-8 pb-7 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400"
      >
        <p className="max-w-xl text-sm text-slate-300 leading-relaxed">{PROFILE.bio}</p>
        <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] uppercase tracking-wider shrink-0">
          <span>
            <strong className="text-white">$2.33M</strong> Audited
          </span>
          <span className="text-white/20">/</span>
          <span>
            <strong className="text-[#0DD9B8]">+334.9%</strong> Fan-Out Fixed
          </span>
          <span className="text-white/20">/</span>
          <span>
            <strong className="text-[#84CC16]">14</strong> Whale Accounts
          </span>
        </div>
      </div>
    </section>
  );
}
