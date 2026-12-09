// SYNTHETIC DEMO DATA — placeholder values for Phase 1 UI only.
// Replaced by live Firestore queries in Phase 3. Not real AI output.
export const DEMO_LABEL = 'Synthetic sample data'

export const stats = [
  { key: 'lost', label: 'Lost reports', value: 42, hint: '+6 this week' },
  { key: 'found', label: 'Found reports', value: 37, hint: '+4 this week' },
  { key: 'matches', label: 'Potential matches', value: 15, hint: '5 need review' },
  { key: 'recovered', label: 'Items recovered', value: 21, hint: '50% recovery rate' },
]

export const categoryData = [
  { name: 'Wallets', value: 14 },
  { name: 'Phones', value: 11 },
  { name: 'ID cards', value: 16 },
  { name: 'Laptops', value: 5 },
  { name: 'Earphones', value: 9 },
  { name: 'Bottles', value: 7 },
  { name: 'Books', value: 8 },
  { name: 'Bags', value: 9 },
]

export const weeklyData = [
  { day: 'Mon', lost: 5, found: 3, recovered: 2 },
  { day: 'Tue', lost: 7, found: 6, recovered: 3 },
  { day: 'Wed', lost: 4, found: 5, recovered: 4 },
  { day: 'Thu', lost: 8, found: 4, recovered: 3 },
  { day: 'Fri', lost: 6, found: 7, recovered: 5 },
  { day: 'Sat', lost: 2, found: 3, recovered: 2 },
  { day: 'Sun', lost: 1, found: 2, recovered: 2 },
]

export const activity = [
  { id: 1, text: 'Lost report submitted: Black leather wallet', time: '10 min ago', kind: 'lost' },
  { id: 2, text: 'Found report submitted: Black wallet near Library', time: '24 min ago', kind: 'found' },
  { id: 3, text: 'Smart Matching agent flagged a possible match', time: '25 min ago', kind: 'match' },
  { id: 4, text: 'Verification question sent to claimant', time: '1 hr ago', kind: 'verify' },
  { id: 5, text: 'Earphones handed over at Admin Block', time: '3 hrs ago', kind: 'recovered' },
]

export const agents = [
  { name: 'Vision Detective', desc: 'Reads photos: category, color, brand, features.' },
  { name: 'Smart Matching', desc: 'Scores lost and found reports with an explainable formula.' },
  { name: 'Ownership Verification', desc: 'Asks private questions; escalates doubtful claims.' },
  { name: 'Notification', desc: 'Alerts the right people once, without private details.' },
  { name: 'Recovery Coordinator', desc: 'Plans handover; a human confirms the return.' },
]
