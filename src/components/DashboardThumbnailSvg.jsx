import React from 'react';

export default function DashboardThumbnailSvg() {
  return (
    <svg
      viewBox="0 0 640 360"
      className="w-full h-auto border border-white/10 bg-[#111317]"
      role="img"
      aria-label="Preview of Superstore Executive Profitability Audit Dashboard"
    >
      <rect width="640" height="360" fill="#111317" />
      <rect x="0" y="0" width="640" height="44" fill="#171B21" />
      <line x1="0" y1="44" x2="640" y2="44" stroke="#FFFFFF" strokeOpacity="0.1" strokeWidth="1" />
      <text x="20" y="20" fill="#F1F5F2" fontSize="10.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
        SUPERSTORE EXECUTIVE PROFITABILITY AUDIT
      </text>
      <text x="20" y="34" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono, monospace">
        2020–2023 • 10,194 LINE ITEMS • 296 DEDUPLICATED RETURNS • TABLEAU PUBLIC
      </text>
      <rect x="524" y="13" width="96" height="18" fill="#0DD9B8" fillOpacity="0.14" stroke="#0DD9B8" strokeOpacity="0.5" />
      <text x="572" y="25" textAnchor="middle" fill="#0DD9B8" fontSize="8" fontWeight="600" fontFamily="JetBrains Mono, monospace">
        12.56% MARGIN
      </text>

      {[
        { x: 20, label: 'GROSS SALES', val: '$2.33M', sub: '5,111 Orders', accent: '#F1F5F2' },
        { x: 172, label: 'TOTAL PROFIT', val: '$292.3K', sub: '12.56% Weighted', accent: '#34D399' },
        { x: 324, label: 'DISC >20% LOSS', val: '-$136.0K', sub: '1,415 Line Items', accent: '#F87171' },
        { x: 476, label: 'WEST RETURNS', val: '11.56%', sub: '3.9x Avg Rate', accent: '#F87171' },
      ].map((kpi) => (
        <g key={kpi.label}>
          <rect x={kpi.x} y="56" width="144" height="54" fill="#171B21" stroke="#FFFFFF" strokeOpacity="0.09" />
          <text x={kpi.x + 10} y="71" fill="#94A3B8" fontSize="7.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            {kpi.label}
          </text>
          <text x={kpi.x + 10} y="90" fill={kpi.accent} fontSize="14.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            {kpi.val}
          </text>
          <text x={kpi.x + 10} y="102" fill="#64748B" fontSize="7.5" fontFamily="Space Grotesk, sans-serif">
            {kpi.sub}
          </text>
        </g>
      ))}

      {/* Bottom Left: Discount Cliff */}
      <rect x="20" y="124" width="294" height="216" fill="#171B21" stroke="#FFFFFF" strokeOpacity="0.09" />
      <text x="34" y="144" fill="#F1F5F2" fontSize="9.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
        The 20% Discount Cliff (Weighted Profit Ratio)
      </text>
      <line x1="34" y1="232" x2="300" y2="232" stroke="#64748B" strokeWidth="1" strokeDasharray="3 3" />
      {[
        { x: 52, h: 52, pos: true, label: '0%', val: '+29.6%' },
        { x: 102, h: 30, pos: true, label: '1-10%', val: '+16.6%' },
        { x: 152, h: 21, pos: true, label: '11-20%', val: '+11.5%' },
        { x: 202, h: 19, pos: false, label: '21-30%', val: '-10.1%' },
        { x: 252, h: 78, pos: false, label: '>30%', val: '-48.2%' },
      ].map((b) => (
        <g key={b.label}>
          <rect
            x={b.x}
            y={b.pos ? 232 - b.h : 232}
            width="32"
            height={b.h}
            fill={b.pos ? '#0DD9B8' : '#DC2626'}
            opacity="0.9"
          />
          <text
            x={b.x + 16}
            y={b.pos ? 232 - b.h - 5 : 232 + b.h + 11}
            textAnchor="middle"
            fill={b.pos ? '#A7F3D0' : '#FCA5A5'}
            fontSize="7.5"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
          >
            {b.val}
          </text>
          <text x={b.x + 16} y="328" textAnchor="middle" fill="#94A3B8" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
            {b.label}
          </text>
        </g>
      ))}

      {/* Bottom Right: Customer Whale Quadrant */}
      <rect x="326" y="124" width="294" height="216" fill="#171B21" stroke="#FFFFFF" strokeOpacity="0.09" />
      <text x="340" y="144" fill="#F1F5F2" fontSize="9.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
        Customer Quadrant — 14 Unprofitable Whales
      </text>
      <line x1="344" y1="262" x2="604" y2="262" stroke="#64748B" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="344" y1="158" x2="344" y2="318" stroke="#334155" strokeWidth="1" />
      {[
        [365, 246], [378, 232], [392, 240], [410, 218], [428, 224], [446, 206],
        [462, 198], [485, 190], [508, 178], [534, 172], [390, 252], [418, 246],
        [454, 228], [478, 216], [516, 202], [566, 168],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="3.5" fill="#64748B" opacity="0.7" />
      ))}
      {[
        [478, 276], [492, 286], [505, 294], [520, 282], [538, 304], [556, 274], [588, 288],
      ].map(([cx, cy], i) => (
        <circle key={`w-${i}`} cx={cx} cy={cy} r="5" fill="#EF4444" stroke="#111317" strokeWidth="1.2" />
      ))}
      <rect x="444" y="302" width="160" height="24" fill="#7F1D1D" fillOpacity="0.45" stroke="#EF4444" strokeOpacity="0.5" />
      <text x="524" y="317" textAnchor="middle" fill="#FCA5A5" fontSize="7.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
        14 WHALES: -$24,814.60 LOSS
      </text>
    </svg>
  );
}
