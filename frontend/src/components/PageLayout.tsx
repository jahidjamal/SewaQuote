import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const linkStyle = ({ isActive }: { isActive: boolean }) => (isActive ? 'font-semibold text-brand-700' : 'text-slate-600')

// The top menu and page frame for signed-in users
export default function PageLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 p-4 text-sm">
          <span className="text-lg font-bold text-brand-700">SewaQuote</span>
          <NavLink to={`/${user?.role}`} end className={linkStyle}>Home</NavLink>
          {user?.role === 'customer' && <NavLink to="/customer/new-request" className={linkStyle}>New request</NavLink>}
          <span className="ml-auto text-slate-600">{user?.name}</span>
          <button onClick={signOut} className="font-semibold text-brand-600">Sign out</button>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl space-y-6 p-4 py-8">{children}</main>
    </div>
  )
}
