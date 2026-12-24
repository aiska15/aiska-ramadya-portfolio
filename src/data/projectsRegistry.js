// Central registry of all completed portfolio projects.
// When you finish a new project later, add a new object to PROJECTS_REGISTRY below.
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
  /* Template for adding your next completed project:
  {
    id: 'your-next-project-slug',
    category: 'Data Science & ML',
    badge: 'Machine Learning Case Study',
    status: 'Completed',
    title: 'Your Next Project Title',
    summary: 'Concise 2-sentence problem statement and verified business impact.',
    metrics: [
      { label: 'Metric 1', value: '00%', tone: 'emerald' },
      { label: 'Metric 2', value: '00', tone: 'blue' },
      { label: 'Metric 3', value: '00', tone: 'blue' },
    ],
    stack: ['Python', 'scikit-learn', 'Streamlit'],
    thumbnailType: 'superstore',
  },
  */
];
