import { apiRequest, sendMutation } from '@/lib/api/client'

export type MatrixAttempt = {
  id: number
  completedAt: string
  sentToCenterAt: string | null
}

export type MatrixHistoryEntry = MatrixAttempt & { childId: number }

export async function getMatrixHistory(childIds: number[], signal: AbortSignal) {
  const histories = await Promise.all(
    childIds.map(async (childId) => {
      const attempts = await apiRequest<MatrixAttempt[]>(
        `/api/children/${childId}/attempts?testType=COMMUNICATION_MATRIX`,
        { signal },
      )

      return attempts.map((attempt) => ({ ...attempt, childId }))
    }),
  )

  return histories.flat().sort((first, second) => {
    return Date.parse(second.completedAt) - Date.parse(first.completedAt) || second.id - first.id
  })
}

export async function deleteMatrixAttempt(id: number) {
  await sendMutation(`/api/attempts/${id}`, undefined, 'DELETE')
}
