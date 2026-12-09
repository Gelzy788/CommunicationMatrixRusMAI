import { apiRequest, sendMutation } from '@/lib/api/client'
import {
  addDemoChild,
  deleteDemoChild,
  demoProfileEnabled,
  getDemoChildren,
  updateDemoChild,
} from '@/lib/demoProfile'
import type { Child, CreateChildInput } from './mocks'

export async function getChildren(signal?: AbortSignal) {
  if (demoProfileEnabled) return getDemoChildren()
  return apiRequest<Child[]>('/api/children', { signal })
}

export async function createChild(body: CreateChildInput) {
  if (demoProfileEnabled) return addDemoChild(body)
  const response = await sendMutation('/api/children', body)
  const data = await response.text()
  return data ? (JSON.parse(data) as Child) : undefined
}

export async function updateChild(id: number, body: CreateChildInput) {
  if (demoProfileEnabled) return updateDemoChild(id, body)
  await sendMutation(`/api/children/${id}`, body, 'PUT')
}

export async function deleteChild(id: number) {
  if (demoProfileEnabled) return deleteDemoChild(id)
  await sendMutation(`/api/children/${id}`, undefined, 'DELETE')
}
