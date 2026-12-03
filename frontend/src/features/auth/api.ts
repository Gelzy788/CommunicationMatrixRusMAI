import { apiRequest } from '@/lib/api/client'

export type LoginInputs = {
  email: string
  password: string
}

export type User = {
  id: number
  email: string
  fullName: string
}

export const login = (loginInputs: LoginInputs) => {
  return apiRequest<User>('/api/auth/login', { method: 'POST', body: loginInputs })
}

export const getMe = (signal?: AbortSignal) => {
  return apiRequest<User>('/api/auth/me', { signal })
}
