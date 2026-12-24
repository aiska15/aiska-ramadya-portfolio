import React from 'react';

export default function TrafficMlThumbnailSvg() {
  return (
    <svg
      viewBox="0 0 640 360"
      className="w-full h-auto border border-white/10 bg-[#111317]"
      role="img"
      aria-label="Preview of Jakarta Arterial Traffic Congestion Prediction Architecture"
    >
      <rect width="640" height="360" fill="#111317" />
      <rect x="0" y="0" width="640" height="44" fill="#171B21" />
      <line x1="0" y1="44" x2="640" y2="44" stroke="#FFFFFF" strokeOpacity="0.1" strokeWidth="1" />
      <text x="20" y="20" fill="#F1F5F2" fontSize="10.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
        JAKARTA CORRIDOR TRAFFIC CONGESTION ENGINE
      </text>
      <text x="20" y="34" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono, monospace">
        TOMTOM TRAFFIC API • 30 MONITORING POINTS • RANDOM FOREST • STREAMLIT
      </text>
      <rect x="522" y="13" width="98" height="18" fill="#84CC16" fillOpacity="0.16" stroke="#84CC16" strokeOpacity="0.5" />
      <text x="571" y="25" textAnchor="middle" fill="#A3E635" fontSize="8" fontWeight="600" fontFamily="JetBrains Mono, monospace">
        TEMPORAL CV
      </text>

      <rect x="20" y="58" width="298" height="282" fill="#171B21" stroke="#FFFFFF" strokeOpacity="0.09" />
      <text x="34" y="78" fill="#F1F5F2" fontSize="9.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
        4 Major Corridors (30 Monitoring Nodes)
      </text>
      <line x1="74" y1="104" x2="152" y2="300" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
      <line x1="152" y1="104" x2="210" y2="296" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
      <line x1="48" y1="224" x2="294" y2="254" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
      <line x1="214" y1="114" x2="262" y2="292" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
      {[
        [86, 134, '#34D399'], [104, 180, '#F59E0B'], [122, 228, '#EF4444'], [140, 276, '#34D399'],
        [164, 146, '#34D399'], [182, 206, '#EF4444'], [196, 256, '#F59E0B'],
        [82, 228, '#F59E0B'], [160, 238, '#EF4444'], [238, 248, '#34D399'], [274, 252, '#34D399'],
        [226, 158, '#34D399'], [242, 212, '#F59E0B'], [254, 272, '#34D399'],
      ].map(([cx, cy, fill], i) => (
        <circle key={i} cx={cx} cy={cy} r="5.5" fill={fill} stroke="#111317" strokeWidth="1.5" />
      ))}
      <rect x="34" y="302" width="270" height="26" fill="#111317" stroke="#FFFFFF" strokeOpacity="0.08" />
      <circle cx="50" cy="315" r="4" fill="#34D399" />
      <text x="60" y="318" fill="#CBD5E1" fontSize="8" fontFamily="JetBrains Mono, monospace">Lancar (≥0.75)</text>
      <circle cx="144" cy="315" r="4" fill="#F59E0B" />
      <text x="154" y="318" fill="#CBD5E1" fontSize="8" fontFamily="JetBrains Mono, monospace">Padat</text>
      <circle cx="204" cy="315" r="4" fill="#EF4444" />
      <text x="214" y="318" fill="#CBD5E1" fontSize="8" fontFamily="JetBrains Mono, monospace">Macet (&lt;0.50)</text>

      <rect x="332" y="58" width="288" height="134" fill="#171B21" stroke="#FFFFFF" strokeOpacity="0.09" />
      <text x="346" y="78" fill="#F1F5F2" fontSize="9.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
        Chronological Split &amp; 3-Fold Temporal CV
      </text>
      {[
        { y: 94, label: 'Fold 1', tr: 66, va: 54 },
        { y: 118, label: 'Fold 2', tr: 118, va: 54 },
        { y: 142, label: 'Fold 3', tr: 168, va: 54 },
        { y: 166, label: 'Holdout', tr: 184, va: 58, holdout: true },
      ].map((f) => (
        <g key={f.label}>
          <text x="346" y={f.y + 10} fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono, monospace">
            {f.label}
          </text>
          <rect x="394" y={f.y} width={f.tr} height="13" fill="#157AFB" opacity="0.88" />
          <rect
            x={394 + f.tr + 3}
            y={f.y}
            width={f.va}
            height="13"
            fill={f.holdout ? '#84CC16' : '#0DD9B8'}
          />
        </g>
      ))}

      <rect x="332" y="204" width="288" height="136" fill="#171B21" stroke="#FFFFFF" strokeOpacity="0.09" />
      <text x="346" y="224" fill="#F1F5F2" fontSize="9.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
        20 Engineered Features (4 Groups)
      </text>
      {[
        { y: 242, grp: 'Current Flow (5)', desc: 'Speed, Free-Flow, Travel Time, Ratio' },
        { y: 266, grp: 'Location (4)', desc: 'Corridor, Segment, Lat, Lon' },
        { y: 290, grp: 'Temporal (4)', desc: 'Hour, Minute, Weekday, Weekend' },
        { y: 314, grp: 'Lag & Delta (7)', desc: 'Prev Speed/Ratio + Delta Kinetics' },
      ].map((r) => (
        <g key={r.grp}>
          <rect x="346" y={r.y - 10} width="94" height="18" fill="#0DD9B8" fillOpacity="0.14" />
          <text x="352" y={r.y + 2} fill="#0DD9B8" fontSize="7.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            {r.grp}
          </text>
          <text x="448" y={r.y + 2} fill="#CBD5E1" fontSize="8" fontFamily="Space Grotesk, sans-serif">
            {r.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}
