// Central profile configuration — edit here anytime to update your links, portrait, CV, or bio.
export const PROFILE = {
  name: 'Aiska Ramadya',
  shortWordmark: 'AISKA',
  roleHeadline: 'Business Intelligence • Data Analytics • Tableau',
  institution: 'Universitas Nasional — Information Systems (FTKI)',
  location: 'Jakarta, Indonesia',
  coordinates: '-6.2088° S, 106.8456° E',
  // Optional: drop a transparent PNG cutout photo in /public/aiska-photo.png and set '/aiska-photo.png'
  portraitUrl: '',
  headline: 'Turning raw multi-source retail data into sharp Tableau diagnostics.',
  bio: 'Final-year Information Systems student in Jakarta building audited Business Intelligence dashboards and reproducible Python ETL pipelines. Every number on this site is reconciled programmatically before a single chart is drawn.',
  links: {
    tableauPublic:
      'https://public.tableau.com/views/Superstore_Executive_Dashboard_Aiska_Ramadya/ExecutiveProfitabilityDashboard?:language=en-US&:display_count=n&:origin=viz_share_link',
    github: 'https://github.com/aiska15',
    linkedin: '', // Optional: add your LinkedIn URL
    email: 'mailto:aiska.ramadya@example.com', // Optional: update with your email
  },
  capabilities: [
    {
      numeral: 'I.',
      group: 'Business Intelligence & Tableau',
      summary: 'Executive dashboards built on statistically accurate ratios, LOD safeguards, and Combined Sets.',
      skills: ['Tableau Public', 'Weighted Profit Ratio', 'LOD & Combined Sets', 'Margin & Return Diagnostics'],
    },
    {
      numeral: 'II.',
      group: 'Data Engineering & Quality Audit',
      summary: 'Reconciling dirty multi-sheet exports before visualization to eliminate silent join fan-out.',
      skills: ['Python ETL', 'Pandas', 'Key Deduplication', 'Schema Drift Audits'],
    },
    {
      numeral: 'III.',
      group: 'Statistical & Commercial Rigor',
      summary: 'Translating transaction-level anomalies into concrete pricing guardrails and operational audits.',
      skills: ['Cohort & Whale Segmentation', 'Discount Elasticity', 'Return Rate Auditing', 'Reproducible Metrics'],
    },
  ],
};
