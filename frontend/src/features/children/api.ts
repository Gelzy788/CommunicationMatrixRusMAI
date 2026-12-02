import { apiRequest } from '@/lib/api/client'
import type { Child, CreateChildInput } from './mocks'

export function getChildren(signal?: AbortSignal) {
  return apiRequest<Child[]>('/api/children', { signal })
}

export function createChild(body: CreateChildInput) {
  return apiRequest<Child>('/api/children', { method: 'POST', body })
}
