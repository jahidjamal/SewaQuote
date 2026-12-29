import { createContext, useContext } from 'react'
import type { User } from '../types'

type Auth = {
  user: User | null
  signIn: (session: { user: User; token: string }) => void
  signOut: () => Promise<void>
}

export const AuthContext = createContext<Auth | null>(null)

// Any page can call useAuth() to know who is signed in
export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside AuthProvider')
  return auth
}
