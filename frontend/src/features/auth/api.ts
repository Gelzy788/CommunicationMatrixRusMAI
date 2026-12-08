import type { RegisterInput, User } from '@/features/auth/types'
import { apiRequest, sendMutation } from '@/lib/api/client'
import { deleteDemoUser, demoProfileEnabled, getDemoUser, logoutDemoUser } from '@/lib/demoProfile'
import { ApiError } from '@/lib/api/errors'

export type LoginInputs = {
  email: string
  password: string
}

export function registerAccount(body: RegisterInput) {
  return apiRequest<User>('/api/auth/register', { method: 'POST', body })
}

export const login = (loginInputs: LoginInputs) => {
  return apiRequest<User>('/api/auth/login', { method: 'POST', body: loginInputs })
}

export async function getMe(signal: AbortSignal) {
  if (demoProfileEnabled) return getDemoUser()
  try {
    return await apiRequest<User>('/api/auth/me', { signal })
  } catch (error) {
    if (error instanceof ApiError && error.code === 'UNAUTHORIZED') return null
    throw error
  }
}

export async function logout() {
  if (demoProfileEnabled) return logoutDemoUser()
  await sendMutation('/api/auth/logout')
}

export async function deleteAccount(password: string) {
  if (demoProfileEnabled) return deleteDemoUser()
  await sendMutation('/api/auth/me', { password }, 'DELETE')
}
