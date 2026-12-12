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

const attemptListSchema = z.array(
  z.object({
    id: z.number().int().positive(),
    completedAt: z.iso.datetime({ offset: true }),
  }),
)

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
    matrix = readMatrixResult(await response.json())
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
