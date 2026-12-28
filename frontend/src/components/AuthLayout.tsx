import type { ReactNode } from 'react'

const points = ['Compare quotes from local providers', 'Verified professionals', 'Book in a few taps']

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen font-sans">
      {/* Left: purple panel (hidden on small screens) */}
      <div className="hidden w-1/2 flex-col justify-center gap-6 bg-gradient-to-br from-brand-600 to-accent-600 p-12 text-white lg:flex">
        <p className="text-xl font-bold">SewaQuote</p>
        <h1 className="text-4xl font-bold">Get the right service at the right price.</h1>
        <ul className="space-y-2 text-brand-50">
          {points.map((p) => (
            <li key={p}>✓ {p}</li>
          ))}
        </ul>
      </div>

      {/* Right: form card */}
      <div className="flex flex-1 items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow">{children}</div>
      </div>
    </div>
  )
}
