import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { googleLogin } from '../../api/auth'
import type { ApiError } from '../../api/client'
import AuthLayout from '../../components/AuthLayout'
import Button from '../../components/Button'
import Input from '../../components/Input'
import RolePicker from '../../components/RolePicker'
import { useAuth } from '../../context/useAuth'

// A new Google user chooses a role here before the account is made
export default function CompleteProfile() {
  const credential = (useLocation().state as { credential?: string } | null)?.credential
  const [role, setRole] = useState('customer')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const { signIn } = useAuth()

  if (!credential) return <Navigate to="/login" replace />

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      const result = await googleLogin({ credential, role, phone })
      if ('token' in result) signIn(result)
    } catch (e) {
      const apiError = e as ApiError
      setError(apiError.errors.phone ? 'Enter a valid Nepali mobile number.' : apiError.message)
      setSending(false)
    }
  }

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold">Complete your profile</h2>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <RolePicker value={role} onChange={(e) => setRole(e.target.value)} />
        <Input label="Mobile (optional)" name="phone" placeholder="98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={sending}>{sending ? 'Please wait...' : 'Continue'}</Button>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="font-semibold text-brand-600">Back to sign in</Link>
      </p>
    </AuthLayout>
  )
}
