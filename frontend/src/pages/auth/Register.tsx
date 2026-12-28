import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/layouts/AuthLayout'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { validateRegister, type Errors } from '../../utils/validation'

const roles = [
  { value: 'customer', label: 'Get services' },
  { value: 'provider', label: 'Offer my services' },
]

export default function Register() {
  const [form, setForm] = useState({
    role: 'customer',
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
  })
  const [errors, setErrors] = useState<Errors>({})

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const found = validateRegister(form)
    setErrors(found)
    if (Object.keys(found).length === 0) console.log('Register:', form) // TODO: call API
  }

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold">Create account</h2>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {/* Role choice */}
        <div className="grid grid-cols-2 gap-3">
          {roles.map((r) => (
            <label
              key={r.value}
              className={`cursor-pointer rounded-lg border p-3 text-center text-sm font-semibold ${
                form.role === r.value ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-300'
              }`}
            >
              <input type="radio" name="role" value={r.value} checked={form.role === r.value} onChange={handleChange} className="sr-only" />
              {r.label}
            </label>
          ))}
        </div>

        <Input label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} />
        <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
        <Input label="Mobile (optional)" name="phone" placeholder="98XXXXXXXX" value={form.phone} onChange={handleChange} error={errors.phone} />
        <Input label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} />
        <Input label="Confirm password" name="password_confirmation" type="password" value={form.password_confirmation} onChange={handleChange} error={errors.password_confirmation} />
        <Button type="submit">Create account</Button>
      </form>

      <p className="mt-6 text-center text-sm">
        Have an account? <Link to="/login" className="font-semibold text-brand-600">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
