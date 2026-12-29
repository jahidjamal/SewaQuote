import type { Errors } from '../utils/validation'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'
const TOKEN_KEY = 'sewaquote_token'

// The login token is kept in the browser, so the user stays signed in after a refresh
export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const saveToken = (token: string) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

export class ApiError extends Error {
  status: number
  errors: Errors // One message for each wrong form field

  constructor(status: number, message: string, errors: Errors = {}) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

// Every call to Laravel goes through this function
export async function api<T>(path: string, body?: object): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json', 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    // With a body it is a POST request, without a body it is a GET request
    response = await fetch(API_URL + path, {
      method: body ? 'POST' : 'GET',
      headers,
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Please try again.')
  }

  const data = await response.json().catch(() => ({}))
  if (response.ok) return data as T

  // Laravel sends a list of messages for each field. We show the first one.
  const errors: Errors = {}
  for (const [field, messages] of Object.entries((data.errors ?? {}) as Record<string, string[]>)) {
    errors[field] = messages[0]
  }

  if (response.status === 429) throw new ApiError(429, 'Too many attempts. Please wait a minute.')
  if (response.status === 422) throw new ApiError(422, 'Please check the form.', errors)
  throw new ApiError(response.status, data.message || 'Something went wrong. Please try again.')
}
