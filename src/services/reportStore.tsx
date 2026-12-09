import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { FoundItemReport, LostItemReport } from '../types/reports'

const LOST_STORAGE_KEY = 'findit_phase2_lost_reports'
const FOUND_STORAGE_KEY = 'findit_phase2_found_reports'

export const DEMO_CURRENT_USER = {
  id: 'demo-user-1',
  name: 'Alex Rivera (Demo User)',
}

const SEED_LOST_REPORTS: LostItemReport[] = [
  {
    id: 'lost-demo-1',
    kind: 'lost',
    ownerId: 'demo-user-1',
    ownerName: 'Alex Rivera',
    itemName: 'Black leather bifold wallet',
    category: 'Wallets',
    description: 'Slim black leather wallet with a small silver corner emblem. Contains student ID and metro card.',
    brand: 'Bellroy',
    color: 'Black',
    distinguishingFeatures: 'Small silver corner logo, slightly worn bottom-left edge',
    lastSeenLocation: 'Central Library, 2nd Floor Reading Room',
    dateLost: '2026-12-08',
    approximateTimeLost: '16:30',
    images: [],
    contactPreference: 'in_app',
    status: 'active',
    createdAt: '2026-12-08T17:10:00.000Z',
    updatedAt: '2026-12-08T17:10:00.000Z',
    isDemo: true,
  },
  {
    id: 'lost-demo-2',
    kind: 'lost',
    ownerId: 'demo-user-2',
    ownerName: 'Priya Nair',
    itemName: 'Sony WH-1000XM5 Headphones',
    category: 'Earphones',
    description: 'Matte midnight blue over-ear wireless headphones in a grey fabric carrying case.',
    brand: 'Sony',
    color: 'Midnight Blue',
    distinguishingFeatures: 'Small sticker of a crescent moon on the inside of the case',
    lastSeenLocation: 'Engineering Block B, Room 204',
    dateLost: '2026-12-07',
    approximateTimeLost: '11:15',
    images: [],
    contactPreference: 'email',
    status: 'matched',
    createdAt: '2026-12-07T12:00:00.000Z',
    updatedAt: '2026-12-07T14:20:00.000Z',
    isDemo: true,
  },
  {
    id: 'lost-demo-3',
    kind: 'lost',
    ownerId: 'demo-user-3',
    ownerName: 'Jordan Lee',
    itemName: 'Hydro Flask 32oz Water Bottle',
    category: 'Bottles',
    description: 'Insulated stainless steel water bottle with black straw lid.',
    brand: 'Hydro Flask',
    color: 'Cobalt Blue',
    distinguishingFeatures: 'Dented base and two coding hackathon stickers',
    lastSeenLocation: 'Main Cafeteria',
    dateLost: '2026-12-06',
    approximateTimeLost: '13:45',
    images: [],
    contactPreference: 'in_app',
    status: 'active',
    createdAt: '2026-12-06T15:00:00.000Z',
    updatedAt: '2026-12-06T15:00:00.000Z',
    isDemo: true,
  },
]

const SEED_FOUND_REPORTS: FoundItemReport[] = [
  {
    id: 'found-demo-1',
    kind: 'found',
    ownerId: 'demo-user-4',
    ownerName: 'Samira Patel',
    itemName: 'Black leather wallet',
    category: 'Wallets',
    description: 'Found a black leather wallet on a study table near the library entrance.',
    brand: 'Bellroy',
    color: 'Black',
    foundLocation: 'Central Library Entrance Desk',
    dateFound: '2026-12-08',
    approximateTimeFound: '17:05',
    images: [],
    custodyStatus: 'security_desk',
    privateIdentifyingDetails: 'Contains a blue metro pass ending in 4821 and a library receipt.',
    status: 'active',
    createdAt: '2026-12-08T17:25:00.000Z',
    updatedAt: '2026-12-08T17:25:00.000Z',
    isDemo: true,
  },
  {
    id: 'found-demo-2',
    kind: 'found',
    ownerId: 'demo-user-1',
    ownerName: 'Alex Rivera',
    itemName: 'University Student ID Card',
    category: 'ID cards',
    description: 'Found a student ID card in a clear plastic lanyard holder near the bus stop.',
    brand: 'University Press',
    color: 'White / Navy',
    foundLocation: 'North Gate Bus Stop',
    dateFound: '2026-12-07',
    approximateTimeFound: '09:20',
    images: [],
    custodyStatus: 'admin_office',
    privateIdentifyingDetails: 'ID number ends in 9034; lanyard has a small brass key attached.',
    status: 'verifying',
    createdAt: '2026-12-07T09:45:00.000Z',
    updatedAt: '2026-12-07T10:15:00.000Z',
    isDemo: true,
  },
]

interface ReportContextValue {
  lostReports: LostItemReport[]
  foundReports: FoundItemReport[]
  addLostReport: (data: Omit<LostItemReport, 'id' | 'kind' | 'ownerId' | 'ownerName' | 'status' | 'createdAt' | 'updatedAt'>) => LostItemReport
  updateLostReport: (id: string, patch: Partial<LostItemReport>) => void
  cancelLostReport: (id: string) => void
  addFoundReport: (data: Omit<FoundItemReport, 'id' | 'kind' | 'ownerId' | 'ownerName' | 'status' | 'createdAt' | 'updatedAt'>) => FoundItemReport
  updateFoundReport: (id: string, patch: Partial<FoundItemReport>) => void
  cancelFoundReport: (id: string) => void
  resetDemoData: () => void
}

const ReportContext = createContext<ReportContextValue | null>(null)

function loadFromStorage<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

export function ReportProvider({ children }: { children: ReactNode }) {
  const [lostReports, setLostReports] = useState<LostItemReport[]>(() =>
    loadFromStorage(LOST_STORAGE_KEY, []),
  )
  const [foundReports, setFoundReports] = useState<FoundItemReport[]>(() =>
    loadFromStorage(FOUND_STORAGE_KEY, []),
  )

  useEffect(() => {
    try {
      localStorage.setItem(LOST_STORAGE_KEY, JSON.stringify(lostReports))
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [lostReports])

  useEffect(() => {
    try {
      localStorage.setItem(FOUND_STORAGE_KEY, JSON.stringify(foundReports))
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [foundReports])

  const addLostReport: ReportContextValue['addLostReport'] = useCallback((data) => {
    const now = new Date().toISOString()
    const newReport: LostItemReport = {
      ...data,
      id: `lost-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind: 'lost',
      ownerId: DEMO_CURRENT_USER.id,
      ownerName: DEMO_CURRENT_USER.name,
      status: 'active',
      createdAt: now,
      updatedAt: now,
      isDemo: false,
    }
    setLostReports((prev) => [newReport, ...prev])
    return newReport
  }, [])

  const updateLostReport = useCallback((id: string, patch: Partial<LostItemReport>) => {
    const now = new Date().toISOString()
    setLostReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch, updatedAt: now } : r)),
    )
  }, [])

  const cancelLostReport = useCallback((id: string) => {
    const now = new Date().toISOString()
    setLostReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'cancelled', updatedAt: now } : r)),
    )
  }, [])

  const addFoundReport: ReportContextValue['addFoundReport'] = useCallback((data) => {
    const now = new Date().toISOString()
    const newReport: FoundItemReport = {
      ...data,
      id: `found-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind: 'found',
      ownerId: DEMO_CURRENT_USER.id,
      ownerName: DEMO_CURRENT_USER.name,
      status: 'active',
      createdAt: now,
      updatedAt: now,
      isDemo: false,
    }
    setFoundReports((prev) => [newReport, ...prev])
    return newReport
  }, [])

  const updateFoundReport = useCallback((id: string, patch: Partial<FoundItemReport>) => {
    const now = new Date().toISOString()
    setFoundReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch, updatedAt: now } : r)),
    )
  }, [])

  const cancelFoundReport = useCallback((id: string) => {
    const now = new Date().toISOString()
    setFoundReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'cancelled', updatedAt: now } : r)),
    )
  }, [])

  const resetDemoData = useCallback(() => {
    setLostReports(SEED_LOST_REPORTS)
    setFoundReports(SEED_FOUND_REPORTS)
  }, [])

  return (
    <ReportContext.Provider
      value={{
        lostReports,
        foundReports,
        addLostReport,
        updateLostReport,
        cancelLostReport,
        addFoundReport,
        updateFoundReport,
        cancelFoundReport,
        resetDemoData,
      }}
    >
      {children}
    </ReportContext.Provider>
  )
}

export function useReports() {
  const ctx = useContext(ReportContext)
  if (!ctx) throw new Error('useReports must be used inside ReportProvider')
  return ctx
}
