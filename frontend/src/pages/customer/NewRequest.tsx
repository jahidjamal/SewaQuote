import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { ApiError } from '../../api/client'
import { createRequest, getCategories, getQuestions } from '../../api/services'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Input from '../../components/Input'
import PageLayout from '../../components/PageLayout'
import Select from '../../components/Select'
import type { Category, Question } from '../../types'
import { districts } from '../../utils/districts'
import type { Errors } from '../../utils/validation'

const urgencies = [
  { value: 'normal', label: 'Normal' },
  { value: 'urgent', label: 'Urgent (within 24 hours)' },
  { value: 'emergency', label: 'Emergency' },
]
const timeSlots = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
]

export default function NewRequest() {
  const [categories, setCategories] = useState<Category[]>([])
  const [categoryId, setCategoryId] = useState(useSearchParams()[0].get('category') ?? '')
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [form, setForm] = useState({
    service_id: '',
    description: '',
    urgency: 'normal',
    preferred_date: '',
    time_slot: '',
    district: '',
    municipality: '',
    ward: '',
    street: '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data.categories))
      .catch((e: Error) => setMessage(e.message))
  }, [])

  // Each service has its own questions, so load them when the service changes
  useEffect(() => {
    if (!form.service_id) return
    let current = true // Ignore a slow answer if the user has already changed the service
    getQuestions(form.service_id)
      .then((data) => current && setQuestions(data.questions))
      .catch((e: Error) => current && setMessage(e.message))
    return () => {
      current = false
    }
  }, [form.service_id])

  const services = categories.find((c) => String(c.id) === categoryId)?.services ?? []

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const chooseService = (serviceId: string) => {
    setForm({ ...form, service_id: serviceId })
    setQuestions([])
    setAnswers({})
    setErrors({})
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrors({})
    setMessage('')
    setSending(true)
    try {
      await createRequest({ ...form, answers }) // Laravel checks every field
      navigate('/customer', { state: { sent: true } })
    } catch (error) {
      const apiError = error as ApiError
      setErrors(apiError.errors)
      setMessage(apiError.message)
      setSending(false)
    }
  }

  return (
    <PageLayout>
      <h1 className="text-2xl font-bold">New service request</h1>

      <form onSubmit={handleSubmit} noValidate className="max-w-2xl space-y-6">
        <Card title="Service">
          <Select
            label="Category"
            name="category"
            value={categoryId}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            onChange={(e) => {
              setCategoryId(e.target.value)
              chooseService('')
            }}
          />
          <Select
            label="Service"
            name="service_id"
            value={form.service_id}
            options={services.map((s) => ({ value: s.id, label: s.name }))}
            onChange={(e) => chooseService(e.target.value)}
            error={errors.service_id}
          />
        </Card>

        <Card title="About the problem">
          {questions.map((q) => {
            const field = {
              label: q.required ? q.question : `${q.question} (optional)`,
              name: `question-${q.id}`,
              value: answers[q.id] ?? '',
              error: errors[`answers.${q.id}`],
              onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setAnswers({ ...answers, [q.id]: e.target.value }),
            }
            return q.type === 'choice' ? (
              <Select key={q.id} {...field} options={(q.options ?? []).map((o) => ({ value: o, label: o }))} />
            ) : (
              <Input key={q.id} {...field} type={q.type} min={1} />
            )
          })}
          <div>
            <label htmlFor="description" className="mb-1 block text-sm font-medium">Describe the problem</label>
            <textarea
              id="description"
              name="description"
              rows={3}
              maxLength={1000}
              value={form.description}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
          </div>
        </Card>

        <Card title="When">
          <Select label="Urgency" name="urgency" value={form.urgency} options={urgencies} onChange={handleChange} error={errors.urgency} />
          <Input label="Preferred date" name="preferred_date" type="date" value={form.preferred_date} onChange={handleChange} error={errors.preferred_date} />
          <Select label="Time" name="time_slot" value={form.time_slot} options={timeSlots} onChange={handleChange} error={errors.time_slot} />
        </Card>

        <Card title="Where">
          <Select label="District" name="district" value={form.district} options={districts.map((d) => ({ value: d, label: d }))} onChange={handleChange} error={errors.district} />
          <Input label="Municipality" name="municipality" value={form.municipality} onChange={handleChange} error={errors.municipality} />
          <Input label="Ward number" name="ward" type="number" min={1} max={35} value={form.ward} onChange={handleChange} error={errors.ward} />
          <Input label="Street or landmark (optional)" name="street" value={form.street} onChange={handleChange} error={errors.street} />
        </Card>

        {message && <p role="alert" className="text-sm text-red-600">{message}</p>}
        <Button type="submit" disabled={sending}>{sending ? 'Please wait...' : 'Send request'}</Button>
      </form>
    </PageLayout>
  )
}
