import type { Category, Question, ServiceRequest } from '../types'
import { api } from './client'

export const getCategories = () => api<{ categories: Category[] }>('/services')

export const getQuestions = (serviceId: string) => api<{ questions: Question[] }>(`/services/${serviceId}/questions`)

export const getRequests = () => api<{ requests: ServiceRequest[] }>('/requests')

export const createRequest = (form: object) => api<{ request: ServiceRequest }>('/requests', form)
