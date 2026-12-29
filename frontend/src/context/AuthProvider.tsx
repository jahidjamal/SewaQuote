import { useEffect, useState, type ReactNode } from 'react'
import { getMe, logout } from '../api/auth'
import { ApiError, clearToken, getToken, saveToken } from '../api/client'
import type { User } from '../types'
import { AuthContext } from './useAuth'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(getToken() !== null)
  const [error, setError] = useState('')

  // After a refresh, use the saved token to find out who is signed in
  useEffect(() => {
    if (!getToken()) return
    getMe()
      .then((data) => setUser(data.user))
      .catch((e: ApiError) => {
        if (e.status === 401) clearToken() // The token is old, so sign in again
        else setError(e.message)
      })
      .finally(() => setLoading(false))
  }, [])

  const signIn = (session: { user: User; token: string }) => {
    saveToken(session.token)
    setUser(session.user)
  }

  const signOut = async () => {
    await logout().catch(() => {}) // Sign out here even if the server is off
    clearToken()
    setUser(null)
  }

  if (loading) return <p className="p-8 text-center text-sm">Loading...</p>
  if (error) return <p className="p-8 text-center text-sm text-red-600">{error}</p>

  return <AuthContext.Provider value={{ user, signIn, signOut }}>{children}</AuthContext.Provider>
}
