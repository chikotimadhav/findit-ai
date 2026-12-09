// SYNTHETIC DEMO DATA — placeholder values for Phase 1 UI only.
// Replaced by live Firestore queries in Phase 3. Not real AI output.
export const DEMO_LABEL = 'Synthetic sample data'

export const stats = [
  { key: 'lost', label: 'Lost reports', value: 0, hint: '0 this week' },
  { key: 'found', label: 'Found reports', value: 0, hint: '0 this week' },
  { key: 'matches', label: 'Potential matches', value: 0, hint: '0 need review' },
  { key: 'recovered', label: 'Items recovered', value: 0, hint: '0% recovery rate' },
]

export const categoryData = [
  { name: 'Wallets', value: 0 },
  { name: 'Phones', value: 0 },
  { name: 'ID cards', value: 0 },
  { name: 'Laptops', value: 0 },
  { name: 'Earphones', value: 0 },
  { name: 'Bottles', value: 0 },
  { name: 'Books', value: 0 },
  { name: 'Bags', value: 0 },
]

export const weeklyData = [
  { day: 'Mon', lost: 0, found: 0, recovered: 0 },
  { day: 'Tue', lost: 0, found: 0, recovered: 0 },
  { day: 'Wed', lost: 0, found: 0, recovered: 0 },
  { day: 'Thu', lost: 0, found: 0, recovered: 0 },
  { day: 'Fri', lost: 0, found: 0, recovered: 0 },
  { day: 'Sat', lost: 0, found: 0, recovered: 0 },
  { day: 'Sun', lost: 0, found: 0, recovered: 0 },
]

export const activity: { id: number; text: string; time: string; kind: string }[] = []

export const agents = [
  { name: 'Vision Detective', desc: 'Reads photos: category, color, brand, features.' },
  { name: 'Smart Matching', desc: 'Scores lost and found reports with an explainable formula.' },
  { name: 'Ownership Verification', desc: 'Asks private questions; escalates doubtful claims.' },
  { name: 'Notification', desc: 'Alerts the right people once, without private details.' },
  { name: 'Recovery Coordinator', desc: 'Plans handover; a human confirms the return.' },
]
