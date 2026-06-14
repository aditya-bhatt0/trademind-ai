import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  reload,
} from 'firebase/auth'


import { auth } from '../firebase/config'
import { toast } from 'react-hot-toast'




const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authLoading, setAuthLoading] = useState(false)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const value = useMemo(() => {
    const isVerified = !!user?.emailVerified

    const signup = async ({ email, password }) => {
      setAuthLoading(true)
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password)
        // Always trigger email verification (user must verify before access)
        await sendEmailVerification(cred.user)

        toast.success('Verification email sent. Please verify to continue.')
        return cred
      } catch (e) {
        toast.error(e?.message || 'Sign up failed')
        throw e
      } finally {
        setAuthLoading(false)
      }
    }

    const login = async ({ email, password }) => {

      setAuthLoading(true)
      try {
        const cred = await signInWithEmailAndPassword(auth, email, password)
        if (!cred.user.emailVerified) {
          toast.error('Please verify your email before accessing the dashboard.')
          return cred
        }
        toast.success('Signed in successfully.')
        return cred
      } catch (e) {
        toast.error(e?.message || 'Invalid credentials')
        throw e
      } finally {
        setAuthLoading(false)
      }
    }

    const loginWithGoogle = async () => {
      setAuthLoading(true)
      try {
        const provider = new GoogleAuthProvider()
        const result = await signInWithPopup(auth, provider)
        const u = result.user
        // Email verification badge required
        if (!u.emailVerified) {
          toast.error('Please verify your email before accessing the dashboard.')
          setUser(u)
          return result
        }
        toast.success('Signed in with Google successfully.')
        return result
      } catch (e) {
        toast.error(e?.message || 'Google sign-in failed')
        throw e
      } finally {
        setAuthLoading(false)
      }
    }

    const resendVerification = async () => {
      if (!user) return
      setAuthLoading(true)
      try {
        await sendEmailVerification(user)
        toast.success('Verification email resent.')
      } catch (e) {
        toast.error(e?.message || 'Failed to resend verification email')
        throw e
      } finally {
        setAuthLoading(false)
      }
    }

    const refreshUser = async () => {
      if (!user) return
      setAuthLoading(true)
      try {
        await reload(user)
        // listener will update user; protected route will redirect automatically
        toast.success('Email verification status updated.')
      } catch (e) {
        toast.error(e?.message || 'Failed to refresh user')
        throw e
      } finally {
        setAuthLoading(false)
      }
    }

    const logout = async () => {

      setAuthLoading(true)
      try {
        await signOut(auth)
        toast.success('Logged out')
      } catch (e) {
        toast.error(e?.message || 'Logout failed')
        throw e
      } finally {
        setAuthLoading(false)
      }
    }

    return {
      user,
      loading,
      authLoading,
      isAuthenticated: !!user,
      isVerified,
      signup,
      login,
      loginWithGoogle,
      resendVerification,
      refreshUser,
      logout,
    }
  }, [user, loading, authLoading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

