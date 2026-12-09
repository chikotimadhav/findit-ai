import { Route, Routes, Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import AppLayout from './components/AppLayout'
import { ToastProvider } from './components/Toast'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import LostItems from './pages/LostItems'
import FoundItems from './pages/FoundItems'
import MatchesPage from './pages/MatchesPage'
import DetectivePage from './pages/DetectivePage'
import VerifyPage from './pages/VerifyPage'
import NotificationsPage from './pages/NotificationsPage'
import RecoveryPage from './pages/RecoveryPage'
import AdminPage from './pages/AdminPage'
import AuthPage from './pages/AuthPage'
import { ReportProvider } from './services/reportStore'
import { AuthProvider, useAuth } from './services/authContext'
import { AgentProvider } from './services/agentOrchestrator'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading...</div>
  if (!user) return <Navigate to="/auth" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ReportProvider>
          <AgentProvider>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="lost" element={<LostItems />} />
                <Route path="found" element={<FoundItems />} />
                <Route path="matches" element={<MatchesPage />} />
                <Route path="detective" element={<DetectivePage />} />
                <Route path="verify" element={<VerifyPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="recovery" element={<RecoveryPage />} />
                <Route path="admin" element={<AdminPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AgentProvider>
        </ReportProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
