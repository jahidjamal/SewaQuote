import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { login } from '../../api/auth'
import type { ApiError } from '../../api/client'
import AuthLayout from '../../components/AuthLayout'
import Button from '../../components/Button'
import GoogleButton from '../../components/GoogleButton'
import Input from '../../components/Input'
import { useAuth } from '../../context/useAuth'
import { validateLogin, type Errors } from '../../utils/validation'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const { signIn } = useAuth()

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validateLogin(form)
    setErrors(found)
    setMessage('')
    if (Object.keys(found).length > 0) return

    setSending(true)
    try {
      signIn(await login(form)) // GuestRoute then opens the user's home page
    } catch (error) {
      const apiError = error as ApiError
      setErrors(apiError.errors)
      setMessage(apiError.message)
      setSending(false)
    }
  }

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold">Sign in</h2>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
        <Input label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} />
        {message && <p role="alert" className="text-sm text-red-600">{message}</p>}
        <Button type="submit" disabled={sending}>{sending ? 'Please wait...' : 'Sign in'}</Button>
      </form>

      <GoogleButton />

      <p className="mt-6 text-center text-sm">
        No account? <Link to="/register" className="font-semibold text-brand-600">Register</Link>
      </p>
    </AuthLayout>
  )
}
