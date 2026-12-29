import type { ReactNode } from 'react'

export default function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-2xl bg-white p-6 shadow">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  )
}
