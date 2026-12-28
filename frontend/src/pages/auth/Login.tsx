import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/layouts/AuthLayout'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { validateLogin, type Errors } from '../../utils/validation'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const found = validateLogin(form)
    setErrors(found)
    if (Object.keys(found).length === 0) console.log('Login:', form) // TODO: call API
  }

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold">Sign in</h2>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
        <Input label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} />
        <Button type="submit">Sign in</Button>
      </form>

      <button disabled className="mt-4 w-full rounded-lg border border-slate-300 py-2.5 text-sm opacity-50">
        Continue with Google (coming soon)
      </button>

      <p className="mt-6 text-center text-sm">
        No account? <Link to="/register" className="font-semibold text-brand-600">Register</Link>
      </p>
    </AuthLayout>
  )
}
