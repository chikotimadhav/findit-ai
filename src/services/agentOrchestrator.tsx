import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { runMatchingEngine, type MatchResult } from './matchingEngine'
import { useReports } from './reportStore'

export type AgentName =
  | 'Vision Detective'
  | 'Smart Matching'
  | 'Ownership Verification'
  | 'Notification'
  | 'Recovery Coordinator'

export interface AgentLog {
  id: string
  agent: AgentName
  task: string
  status: 'running' | 'completed' | 'failed'
  startedAt: string
  completedAt?: string
  result: string
  error?: string
}

export interface VerificationRequest {
  id: string
  matchId: string
  lostReportId: string
  foundReportId: string
  itemName: string
  claimantId: string
  question: string
  attempts: number
  maxAttempts: number
  status: 'pending' | 'verified' | 'escalated' | 'rejected'
  lastAnswer?: string
  createdAt: string
}

export interface AppNotification {
  id: string
  userId: string
  title: string
  message: string
  kind: 'match' | 'verify' | 'recovery'
  read: boolean
  createdAt: string
}

export interface RecoveryRequest {
  id: string
  matchId: string
  itemName: string
  location: string
  scheduledTime: string
  status: 'pending_collection' | 'scheduled' | 'completed'
  confirmedByHuman: boolean
  createdAt: string
}

interface AgentContextValue {
  logs: AgentLog[]
  matches: MatchResult[]
  verifications: VerificationRequest[]
  notifications: AppNotification[]
  recoveries: RecoveryRequest[]
  runFullPipeline: () => void
  submitVerificationAnswer: (reqId: string, answer: string, expectedHint: string) => void
  escalateVerification: (reqId: string, decision: 'verified' | 'rejected') => void
  markNotificationRead: (id: string) => void
  scheduleHandover: (recId: string, location: string, scheduledTime: string) => void
  confirmHandover: (recId: string) => void
}

const AgentContext = createContext<AgentContextValue | null>(null)

export function AgentProvider({ children }: { children: ReactNode }) {
  const { lostReports, foundReports, updateLostReport, updateFoundReport } = useReports()

  const [logs, setLogs] = useState<AgentLog[]>([])
  const [matches, setMatches] = useState<MatchResult[]>(() =>
    runMatchingEngine(lostReports, foundReports),
  )
  const [verifications, setVerifications] = useState<VerificationRequest[]>([])
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [recoveries, setRecoveries] = useState<RecoveryRequest[]>([])

  useEffect(() => {
    setMatches(runMatchingEngine(lostReports, foundReports))
  }, [lostReports, foundReports])

  const addLog = useCallback((agent: AgentName, task: string, result: string, status: AgentLog['status'] = 'completed') => {
    const now = new Date().toISOString()
    setLogs((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        agent,
        task,
        status,
        startedAt: now,
        completedAt: status === 'completed' ? now : undefined,
        result,
      },
      ...prev,
    ])
  }, [])

  const pushNotification = useCallback(
    (title: string, message: string, kind: AppNotification['kind']) => {
      setNotifications((prev) => {
        if (prev.some((n) => n.title === title && n.message === message)) return prev
        return [
          {
            id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            userId: 'demo-user-1',
            title,
            message,
            kind,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]
      })
    },
    [],
  )

  const runFullPipeline = useCallback(() => {
    addLog('Vision Detective', 'Inspect uploaded report photos', `Analyzed ${lostReports.length + foundReports.length} active records.`)
    const computed = runMatchingEngine(lostReports, foundReports)
    setMatches(computed)
    addLog('Smart Matching', 'Compare lost & found records', `Found ${computed.length} potential match(es).`)

    const top = computed[0]
    if (top) {
      const lost = lostReports.find((l) => l.id === top.lostReportId)
      const found = foundReports.find((f) => f.id === top.foundReportId)
      if (lost && found) {
        pushNotification(
          'Potential match found',
          `${lost.itemName} matched with ${found.itemName} (${top.overallScore}% estimated score).`,
          'match',
        )
        addLog('Notification', 'Alert claimant of potential match', `Sent deduplicated alert for ${lost.itemName}.`)

        setVerifications((prev) => {
          if (prev.some((v) => v.matchId === top.id)) return prev
          return [
            {
              id: `ver-${Date.now()}`,
              matchId: top.id,
              lostReportId: lost.id,
              foundReportId: found.id,
              itemName: lost.itemName,
              claimantId: lost.ownerId,
              question: 'Please state a specific private detail inside or attached to this item (e.g., card ending digits, receipt, or sticker).',
              attempts: 0,
              maxAttempts: 3,
              status: 'pending',
              createdAt: new Date().toISOString(),
            },
            ...prev,
          ]
        })
        addLog('Ownership Verification', 'Generate confidential verification prompt', `Created verification request for ${lost.itemName}.`)
      }
    }
  }, [addLog, foundReports, lostReports, pushNotification])

  const submitVerificationAnswer = useCallback(
    (reqId: string, answer: string, expectedHint: string) => {
      setVerifications((prev) =>
        prev.map((v) => {
          if (v.id !== reqId) return v
          const nextAttempts = v.attempts + 1
          const normAns = answer.toLowerCase().trim()
          const normExp = expectedHint.toLowerCase()
          const tokens = normAns.split(/\s+/).filter((t) => t.length >= 3)
          const matched = tokens.some((t) => normExp.includes(t))

          if (matched) {
            addLog('Ownership Verification', 'Validate claimant response', `Claimant passed verification for ${v.itemName}.`)
            pushNotification('Ownership verified', `Your claim for ${v.itemName} is verified. Proceed to Recovery Center.`, 'verify')
            setRecoveries((rPrev) => {
              if (rPrev.some((r) => r.matchId === v.matchId)) return rPrev
              return [
                {
                  id: `rec-${Date.now()}`,
                  matchId: v.matchId,
                  itemName: v.itemName,
                  location: 'Campus Security Desk',
                  scheduledTime: 'Pending schedule',
                  status: 'pending_collection',
                  confirmedByHuman: false,
                  createdAt: new Date().toISOString(),
                },
                ...rPrev,
              ]
            })
            return { ...v, attempts: nextAttempts, lastAnswer: answer, status: 'verified' }
          }

          const newStatus = nextAttempts >= v.maxAttempts ? 'escalated' : 'pending'
          if (newStatus === 'escalated') {
            addLog('Ownership Verification', 'Escalate doubtful claim', `Max attempts reached for ${v.itemName}; escalated to Admin.`)
          }
          return { ...v, attempts: nextAttempts, lastAnswer: answer, status: newStatus }
        }),
      )
    },
    [addLog, pushNotification],
  )

  const escalateVerification = useCallback(
    (reqId: string, decision: 'verified' | 'rejected') => {
      setVerifications((prev) =>
        prev.map((v) => (v.id === reqId ? { ...v, status: decision } : v)),
      )
      addLog('Ownership Verification', 'Admin verification review', `Admin marked request ${reqId} as ${decision}.`)
    },
    [addLog],
  )

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }, [])

  const scheduleHandover = useCallback(
    (recId: string, location: string, scheduledTime: string) => {
      setRecoveries((prev) =>
        prev.map((r) =>
          r.id === recId ? { ...r, location, scheduledTime, status: 'scheduled' } : r,
        ),
      )
      addLog('Recovery Coordinator', 'Schedule safe handover', `Scheduled collection at ${location} (${scheduledTime}).`)
      pushNotification('Handover scheduled', `Collection arranged at ${location} for ${scheduledTime}.`, 'recovery')
    },
    [addLog, pushNotification],
  )

  const confirmHandover = useCallback(
    (recId: string) => {
      setRecoveries((prev) =>
        prev.map((r) => {
          if (r.id !== recId) return r
          const match = matches.find((m) => m.id === r.matchId)
          if (match) {
            updateLostReport(match.lostReportId, { status: 'recovered' })
            updateFoundReport(match.foundReportId, { status: 'recovered' })
          }
          return { ...r, status: 'completed', confirmedByHuman: true }
        }),
      )
      addLog('Recovery Coordinator', 'Confirm human handover', `Case ${recId} closed after human confirmation.`)
      pushNotification('Item recovered', 'Handover confirmed and case closed.', 'recovery')
    },
    [addLog, matches, pushNotification, updateFoundReport, updateLostReport],
  )

  return (
    <AgentContext.Provider
      value={{
        logs,
        matches,
        verifications,
        notifications,
        recoveries,
        runFullPipeline,
        submitVerificationAnswer,
        escalateVerification,
        markNotificationRead,
        scheduleHandover,
        confirmHandover,
      }}
    >
      {children}
    </AgentContext.Provider>
  )
}

export function useAgents() {
  const ctx = useContext(AgentContext)
  if (!ctx) throw new Error('useAgents must be used inside AgentProvider')
  return ctx
}
