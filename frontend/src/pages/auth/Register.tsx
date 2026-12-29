import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { register } from '../../api/auth'
import type { ApiError } from '../../api/client'
import AuthLayout from '../../components/AuthLayout'
import Button from '../../components/Button'
import Input from '../../components/Input'
import RolePicker from '../../components/RolePicker'
import { useAuth } from '../../context/useAuth'
import { validateRegister, type Errors } from '../../utils/validation'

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
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const { signIn } = useAuth()

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validateRegister(form)
    setErrors(found)
    setMessage('')
    if (Object.keys(found).length > 0) return

    setSending(true)
    try {
      signIn(await register(form)) // GuestRoute then opens the user's home page
    } catch (error) {
      const apiError = error as ApiError
      setErrors(apiError.errors)
      setMessage(apiError.message)
      setSending(false)
    }
  }

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold">Create account</h2>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <RolePicker value={form.role} onChange={handleChange} />

        <Input label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} />
        <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
        <Input label="Mobile (optional)" name="phone" placeholder="98XXXXXXXX" value={form.phone} onChange={handleChange} error={errors.phone} />
        <Input label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} />
        <Input label="Confirm password" name="password_confirmation" type="password" value={form.password_confirmation} onChange={handleChange} error={errors.password_confirmation} />
        {message && <p role="alert" className="text-sm text-red-600">{message}</p>}
        <Button type="submit" disabled={sending}>{sending ? 'Please wait...' : 'Create account'}</Button>
      </form>

      <p className="mt-6 text-center text-sm">
        Have an account? <Link to="/login" className="font-semibold text-brand-600">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
