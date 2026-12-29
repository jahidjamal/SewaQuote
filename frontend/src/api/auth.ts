import type { User } from '../types'
import { api } from './client'

type Session = { user: User; token: string }

export const login = (form: { email: string; password: string }) => api<Session>('/auth/login', form)

export const register = (form: object) => api<Session>('/auth/register', form)

// A new Google user gets needs_profile, because they must choose a role first
export const googleLogin = (form: { credential: string; role?: string; phone?: string }) =>
  api<Session | { needs_profile: true }>('/auth/google', form)

export const getMe = () => api<{ user: User }>('/auth/me')

export const logout = () => api('/auth/logout', {})
