import type { User } from '@/features/auth/types'
import type { Child, CreateChildInput } from '@/features/children/mocks'
import { ApiError } from '@/lib/api/errors'

export const demoProfileEnabled =
  import.meta.env.DEV && import.meta.env.VITE_DEMO_PROFILE === 'true'

const user: User = {
  id: 1,
  fullName: 'Анна Иванова',
  email: 'anna@example.test',
}
const logoutKey = 'demo-profile.signed-out'
const childrenKey = 'demo-profile.children'

const userKey = 'demo-profile.user'

export function getDemoUser(): User | null {
  if (sessionStorage.getItem(logoutKey)) return null
  const saved = sessionStorage.getItem(userKey)
  if (!saved) return user
  const { id, fullName, email } = JSON.parse(saved) as User
  const profile = { id, fullName, email }
  if (saved !== JSON.stringify(profile)) saveDemoUser(profile)
  return profile
}

function saveDemoUser(updated: User) {
  sessionStorage.setItem(userKey, JSON.stringify(updated))
}

export function logoutDemoUser() {
  sessionStorage.setItem(logoutKey, 'true')
}

export function deleteDemoUser() {
  if (!getDemoUser()) throw new ApiError('UNAUTHORIZED', 'Войдите в аккаунт.', 401)
  logoutDemoUser()
  sessionStorage.removeItem(userKey)
  sessionStorage.removeItem(childrenKey)
}

export function getDemoChildren(): Child[] {
  if (!getDemoUser()) throw new ApiError('UNAUTHORIZED', 'Войдите в аккаунт.', 401)
  const saved = sessionStorage.getItem(childrenKey)
  if (saved) return JSON.parse(saved) as Child[]
  return [
    { id: 1, name: 'Миша', birthDate: '2021-04-12', createdAt: '2024-01-01' },
    { id: 2, name: 'Алиса', birthDate: '2019-02-05', createdAt: '2024-01-01' },
  ]
}

export function addDemoChild(input: CreateChildInput): Child {
  const children = getDemoChildren()
  const child = {
    ...input,
    id: Math.max(0, ...children.map((item) => item.id)) + 1,
    createdAt: new Date().toISOString(),
  }
  sessionStorage.setItem(childrenKey, JSON.stringify([...children, child]))
  return child
}

export function updateDemoChild(id: number, input: CreateChildInput) {
  const children = getDemoChildren()
  sessionStorage.setItem(
    childrenKey,
    JSON.stringify(children.map((child) => (child.id === id ? { ...child, ...input } : child))),
  )
}

export function deleteDemoChild(id: number) {
  const remaining = getDemoChildren().filter((child) => child.id !== id)
  sessionStorage.setItem(childrenKey, JSON.stringify(remaining))
}
