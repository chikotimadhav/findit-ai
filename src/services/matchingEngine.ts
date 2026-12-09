import type { FoundItemReport, LostItemReport } from '../types/reports'

export type ConfidenceLevel = 'High potential match' | 'Possible match' | 'Low confidence match'

export interface MatchResult {
  id: string
  lostReportId: string
  foundReportId: string
  overallScore: number
  imageSimilarity: number | null
  descriptionSimilarity: number
  locationScore: number
  timeScore: number
  matchingCharacteristics: string[]
  conflictingCharacteristics: string[]
  explanation: string
  confidenceLevel: ConfidenceLevel
  recommendedAction: string
  status: 'pending_review' | 'verified' | 'dismissed'
  createdAt: string
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2),
  )
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0
  let intersection = 0
  for (const item of a) {
    if (b.has(item)) intersection++
  }
  const union = a.size + b.size - intersection
  return union === 0 ? 0 : intersection / union
}

export function computeDeterministicMatch(
  lost: LostItemReport,
  found: FoundItemReport,
): MatchResult | null {
  if (lost.status === 'cancelled' || found.status === 'cancelled') return null

  const matching: string[] = []
  const conflicting: string[] = []

  // 1. Category (0.25)
  const categoryScore = lost.category === found.category ? 1 : 0
  if (categoryScore === 1) matching.push(`Same category (${lost.category})`)
  else conflicting.push(`Different categories (${lost.category} vs ${found.category})`)

  // 2. Color (0.15)
  const lostColor = lost.color.toLowerCase().trim()
  const foundColor = found.color.toLowerCase().trim()
  const colorScore =
    lostColor === foundColor || lostColor.includes(foundColor) || foundColor.includes(lostColor)
      ? 1
      : 0
  if (colorScore === 1) matching.push(`Matching color (${lost.color})`)
  else conflicting.push(`Color differs (${lost.color} vs ${found.color})`)

  // 3. Brand (0.10)
  const lostBrand = lost.brand.toLowerCase().trim()
  const foundBrand = found.brand.toLowerCase().trim()
  const brandScore =
    lostBrand !== 'unknown' && foundBrand !== 'unknown' && lostBrand === foundBrand ? 1 : 0.3
  if (brandScore === 1) matching.push(`Same brand (${lost.brand})`)

  // 4. Description similarity (0.25)
  const descSim = jaccard(
    tokenize(`${lost.itemName} ${lost.description} ${lost.distinguishingFeatures}`),
    tokenize(`${found.itemName} ${found.description}`),
  )
  if (descSim >= 0.25) matching.push('Similar item description keywords')

  // 5. Location proximity (0.15)
  const locSim = jaccard(tokenize(lost.lastSeenLocation), tokenize(found.foundLocation))
  if (locSim >= 0.25) matching.push('Nearby reported locations')

  // 6. Time difference (0.10)
  const lostDate = new Date(lost.dateLost).getTime()
  const foundDate = new Date(found.dateFound).getTime()
  const daysDiff = Math.abs(foundDate - lostDate) / (1000 * 60 * 60 * 24)
  const timeScore = daysDiff <= 1 ? 1 : daysDiff <= 3 ? 0.7 : daysDiff <= 7 ? 0.4 : 0.1
  if (daysDiff <= 2) matching.push('Reported within 48 hours of each other')

  const overall = Math.round(
    (categoryScore * 0.25 +
      colorScore * 0.15 +
      brandScore * 0.1 +
      descSim * 0.25 +
      locSim * 0.15 +
      timeScore * 0.1) *
      100,
  )

  if (overall < 35) return null

  const confidenceLevel: ConfidenceLevel =
    overall >= 72 ? 'High potential match' : overall >= 52 ? 'Possible match' : 'Low confidence match'

  const recommendedAction =
    confidenceLevel === 'High potential match'
      ? 'Trigger Ownership Verification question'
      : 'Review details or request additional photos'

  return {
    id: `match-${lost.id}-${found.id}`,
    lostReportId: lost.id,
    foundReportId: found.id,
    overallScore: overall,
    imageSimilarity: null,
    descriptionSimilarity: Math.round(descSim * 100),
    locationScore: Math.round(locSim * 100),
    timeScore: Math.round(timeScore * 100),
    matchingCharacteristics: matching,
    conflictingCharacteristics: conflicting,
    explanation:
      matching.length > 0
        ? `${matching.join('; ')}. Scores are algorithmic estimates and do not prove ownership.`
        : 'Partial attribute overlap. Scores are estimates and do not prove ownership.',
    confidenceLevel,
    recommendedAction,
    status: 'pending_review',
    createdAt: new Date().toISOString(),
  }
}

export function runMatchingEngine(
  lostReports: LostItemReport[],
  foundReports: FoundItemReport[],
): MatchResult[] {
  const results: MatchResult[] = []
  for (const lost of lostReports) {
    for (const found of foundReports) {
      const m = computeDeterministicMatch(lost, found)
      if (m) results.push(m)
    }
  }
  return results.sort((a, b) => b.overallScore - a.overallScore)
}
