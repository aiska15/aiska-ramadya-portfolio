// Central registry of all portfolio projects.
// To add a new project later, simply append a new object to PROJECTS_REGISTRY.
export const PROJECT_CATEGORIES = ['All', 'Data Analytics & BI', 'Data Science & ML'];

export const PROJECTS_REGISTRY = [
  {
    id: 'superstore-profitability-audit',
    category: 'Data Analytics & BI',
    badge: 'Flagship BI & ETL Case Study',
    status: 'Live Dashboard',
    title: 'Superstore Profitability, Discount Cliff & Return Leakage Audit',
    summary:
      'Reconciled 5 raw retail files ($2.33M gross sales, 10,194 rows) to prevent +334.9% return join fan-out, fixed a +25.7% Tableau LOD bias, and exposed a 20% discount cliff alongside 14 unprofitable whale accounts.',
    metrics: [
      { label: 'Fan-Out Avoided', value: '+334.9%', tone: 'emerald' },
      { label: '>20% Disc. Loss', value: '-$136.0K', tone: 'red' },
      { label: 'West Returns', value: '11.56%', tone: 'red' },
    ],
    stack: ['Tableau Public', 'Python ETL', 'Data Quality Audit', 'Combined Sets & LOD'],
    thumbnailType: 'superstore',
  },
  {
    id: 'jakarta-traffic-random-forest',
    category: 'Data Science & ML',
    badge: 'Undergraduate Thesis • Applied ML',
    status: 'Holdout Eval In Progress',
    title: 'Jakarta Corridor Traffic Congestion Prediction Engine',
    summary:
      'End-to-end TomTom Traffic API pipeline across 30 monitoring points on 4 major Jakarta corridors, engineering 20 current, temporal, and lag/delta features for 3-class Random Forest congestion forecasting (~20.6-min horizon).',
    metrics: [
      { label: 'Monitoring Points', value: '30 Points', tone: 'blue' },
      { label: 'Engineered Features', value: '20 Features', tone: 'emerald' },
      { label: 'Temporal CV Fits', value: '120 Fits', tone: 'blue' },
    ],
    stack: ['Python', 'Random Forest', 'TomTom Traffic API', 'Temporal CV', 'Streamlit'],
    thumbnailType: 'traffic',
  },
];
