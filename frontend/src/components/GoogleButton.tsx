import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { googleLogin } from '../api/auth'
import { useAuth } from '../context/useAuth'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined

type GoogleId = {
  initialize: (options: { client_id: string; callback: (response: { credential: string }) => void }) => void
  renderButton: (element: HTMLElement, options: object) => void
}

export default function GoogleButton() {
  const box = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')
  const { signIn } = useAuth()
  const navigate = useNavigate()

  // Google calls this after the user picks their Google account
  const handleGoogle = async ({ credential }: { credential: string }) => {
    try {
      const result = await googleLogin({ credential })
      if ('needs_profile' in result) navigate('/complete-profile', { state: { credential } })
      else signIn(result)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  // Load Google's own script, then let it draw the button
  useEffect(() => {
    if (!CLIENT_ID) return
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.onload = () => {
      const google = (window as unknown as { google: { accounts: { id: GoogleId } } }).google.accounts.id
      google.initialize({ client_id: CLIENT_ID, callback: handleGoogle })
      if (box.current) google.renderButton(box.current, { text: 'continue_with', width: 320 })
    }
    script.onerror = () => setError('Could not load Google Sign-In.')
    document.head.append(script)
    return () => script.remove()
    // Run once, when the button first appears
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!CLIENT_ID) {
    return (
      <button disabled className="mt-4 w-full rounded-lg border border-slate-300 py-2.5 text-sm opacity-50">
        Continue with Google (not set up yet)
      </button>
    )
  }

  return (
    <div className="mt-4">
      <div ref={box} className="flex justify-center" />
      {error && <p className="mt-2 text-center text-sm text-red-600">{error}</p>}
    </div>
  )
}
