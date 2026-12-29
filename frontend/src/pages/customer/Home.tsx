import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getCategories, getRequests } from '../../api/services'
import Card from '../../components/Card'
import PageLayout from '../../components/PageLayout'
import type { Category, ServiceRequest } from '../../types'

export default function CustomerHome() {
  const [categories, setCategories] = useState<Category[]>([])
  const [requests, setRequests] = useState<ServiceRequest[] | null>(null)
  const [error, setError] = useState('')
  const justSent = (useLocation().state as { sent?: boolean } | null)?.sent

  useEffect(() => {
    Promise.all([getCategories(), getRequests()])
      .then(([c, r]) => {
        setCategories(c.categories)
        setRequests(r.requests)
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  return (
    <PageLayout>
      <h1 className="text-2xl font-bold">What needs fixing?</h1>
      {justSent && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">Your request was saved.</p>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map((c) => (
          <Link key={c.id} to={`/customer/new-request?category=${c.id}`} className="rounded-2xl bg-white p-4 shadow hover:bg-brand-50">
            <p className="font-semibold">{c.name}</p>
            <p className="mt-1 text-sm text-slate-600">{c.description}</p>
          </Link>
        ))}
      </div>

      <Card title="Your requests">
        {requests?.length === 0 && <p className="text-sm text-slate-600">No requests yet. Choose a category to start.</p>}
        <ul className="divide-y divide-slate-200">
          {requests?.map((r) => (
            <li key={r.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
              <span className="font-medium">{r.service.category.name}: {r.service.name}</span>
              <span className="text-slate-600">
                {r.preferred_date} · <span className="capitalize">{r.urgency} · {r.status}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </PageLayout>
  )
}
