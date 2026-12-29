export type Role = 'customer' | 'provider' | 'admin' | 'management'

export type User = {
  id: number
  name: string
  email: string
  phone: string | null
  role: Role
}

export type Service = { id: number; name: string }

export type Category = { id: number; name: string; description: string; services: Service[] }

export type Question = {
  id: number
  question: string
  type: 'choice' | 'number' | 'text'
  options: string[] | null
  required: boolean
}

export type ServiceRequest = {
  id: number
  status: string
  urgency: string
  preferred_date: string
  service: Service & { category: { name: string } }
}
