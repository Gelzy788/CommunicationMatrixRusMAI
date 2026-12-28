import { z } from 'zod'

import { readMatrixResult } from '@/features/attempts/matrixResult'
import { apiRequest, apiResponse } from '@/lib/api/client'
import { ApiError } from '@/lib/api/errors'

type AnswerLevel = {
  id: string
  cells: Record<string, Record<string, string>>
} & Record<string, string | Record<string, Record<string, string>>>

type SubmitMatrixAttempt = {
  childId: string
  questionnaireVersion: string
  levels: AnswerLevel[]
  localMatrix: ReturnType<typeof readMatrixResult>
}

const attemptSummarySchema = z.object({
  id: z.number().int().positive(),
  completedAt: z.iso.datetime({ offset: true }),
})
const attemptListSchema = z.array(attemptSummarySchema)
const savedAttemptSchema = attemptSummarySchema.extend({
  result: z.object({ questionnaireVersion: z.string(), levels: z.array(z.unknown()) }),
})

export async function submitMatrixAttempt({
  childId,
  questionnaireVersion,
  levels,
  localMatrix,
}: SubmitMatrixAttempt) {
  const path = `/api/children/${childId}/attempts?testType=COMMUNICATION_MATRIX` as const

  const getAttempts = async () => {
    const data = await apiRequest<unknown>(path)
    return attemptListSchema.parse(data)
  }

  const before = await getAttempts().catch(() => undefined)

  const response = await apiResponse(path, {
    method: 'POST',
    body: { questionnaireVersion, levels },
  })

  let matrix = localMatrix

  try {
    const data: unknown = await response.json()
    const savedAttempt = savedAttemptSchema.safeParse(data)
    if (savedAttempt.success) {
      const { id, completedAt } = savedAttempt.data
      return { ...localMatrix, id, completedAt }
    }

    matrix = readMatrixResult(data)
  } catch (error) {
    if (
      !(error instanceof SyntaxError) &&
      !(error instanceof ApiError && error.code === 'INVALID_RESPONSE')
    ) {
      throw error
    }
  }

  if (matrix.id || !before) return matrix

  const previousIds = new Set(before.map(({ id }) => id))
  const after = await getAttempts().catch(() => undefined)
  const newAttempts = after?.filter(({ id }) => !previousIds.has(id))

  if (newAttempts?.length === 1) {
    const [{ id, completedAt }] = newAttempts
    return { ...matrix, id, completedAt }
  }

  return matrix
}
