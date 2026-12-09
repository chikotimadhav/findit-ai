import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from '../lib/firebase'

export type UserRole = 'user' | 'admin'

export interface AppUser {
  uid: string
  email: string
  displayName: string
  role: UserRole
  isDemo?: boolean
}

interface AuthContextValue {
  user: AppUser | null
  loading: boolean
  isFirebaseReady: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, displayName: string) => Promise<void>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  switchDemoRole: (role: UserRole) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const DEMO_USER: AppUser = {
  uid: 'demo-user-1',
  email: 'alex.rivera@university.edu',
  displayName: 'Alex Rivera',
  role: 'admin',
  isDemo: true,
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(isFirebaseConfigured)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false)
      return
    }

    const unsub = onAuthStateChanged(auth, async (fbUser: User | null) => {
      if (!fbUser) {
        setUser(null)
        setLoading(false)
        return
      }
      let role: UserRole = 'user'
      if (db) {
        try {
          const snap = await getDoc(doc(db, 'users', fbUser.uid))
          if (snap.exists() && snap.data().role === 'admin') {
            role = 'admin'
          }
        } catch {
          // Default to user role if profile read fails
        }
      }
      setUser({
        uid: fbUser.uid,
        email: fbUser.email ?? '',
        displayName: fbUser.displayName ?? fbUser.email?.split('@')[0] ?? 'User',
        role,
      })
      setLoading(false)
    })

    return () => unsub()
  }, [])

  const login = async (email: string, password: string) => {
    if (!auth) throw new Error('Firebase Auth is not configured. Add VITE_FIREBASE_* keys to .env.')
    await signInWithEmailAndPassword(auth, email, password)
  }

  const register = async (email: string, password: string, displayName: string) => {
    if (!auth || !db) throw new Error('Firebase is not configured. Add VITE_FIREBASE_* keys to .env.')
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(cred.user, { displayName })
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      email,
      displayName,
      role: 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }

  const logout = async () => {
    if (!auth) return
    await signOut(auth)
  }

  const resetPassword = async (email: string) => {
    if (!auth) throw new Error('Firebase Auth is not configured.')
    await sendPasswordResetEmail(auth, email)
  }

  const switchDemoRole = (role: UserRole) => {
    if (isFirebaseConfigured) return
    setUser((prev) => (prev ? { ...prev, role } : { ...DEMO_USER, role }))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseReady: isFirebaseConfigured,
        login,
        register,
        logout,
        resetPassword,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
