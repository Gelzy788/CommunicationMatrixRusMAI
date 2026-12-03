import type { RegisterInput, User } from '@/features/auth/types'
import { apiRequest } from '@/lib/api/client'
import { ApiError } from '@/lib/api/errors'

export function registerAccount(body: RegisterInput) {
  return apiRequest<User>('/api/auth/register', { method: 'POST', body })
}

export async function getMe(signal: AbortSignal) {
  try {
    return await apiRequest<User>('/api/auth/me', { signal })
  } catch (error) {
    if (error instanceof ApiError && error.code === 'UNAUTHORIZED') return null
    throw error
  }
}
