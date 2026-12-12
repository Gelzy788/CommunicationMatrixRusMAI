import { z } from 'zod'

import type { MatrixLevel, QuestionVideoData } from '@/features/questionnaire/types'
import { apiRequest } from '@/lib/api/client'
import { ApiError } from '@/lib/api/errors'

export const matrixTestType = 'COMMUNICATION_MATRIX'

const item = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
})

const videoSchema = z
  .object({
    provider: z.string(),
    videoId: z.string(),
  })
  .nullish()

const questionnaireSchema = z.object({
  testType: z.literal(matrixTestType).optional(),
  questionnaireVersion: z.string().min(1).optional(),
  version: z.string().min(1).optional(),
  levels: z
    .array(
      z.object({
        id: z.string().regex(/^L[1-9]\d*$/),
        name: z.string().min(1),
        entryQuestion: item.extend({
          description: z.string(),
          video: videoSchema,
        }),
        cells: z
          .array(
            z.object({
              id: z.string().regex(/^L[1-9]\d*_(?:A[1-3]|B[1-4]|C(?:[1-9]|1[0-7]))$/),
              name: z.string().min(1),
              description: z.string(),
              allowComment: z.boolean(),
              video: videoSchema,
              questions: z.array(item).min(1),
            }),
          )
          .min(1),
      }),
    )
    .min(1),
})

function questionVideo(
  video: z.infer<typeof videoSchema>,
  title: string,
): QuestionVideoData | undefined {
  if (video?.provider !== 'rutube') return undefined

  return {
    title,
    rutubeId: /^[a-f0-9]{32}$/i.test(video.videoId) ? video.videoId : undefined,
  }
}

export async function getMatrixQuestionnaire(signal?: AbortSignal) {
  const data = await apiRequest<unknown>(`/api/questionnaires/${matrixTestType}`, {
    signal,
    cache: 'no-cache',
  })

  const parsed = questionnaireSchema.safeParse(data)
  if (!parsed.success) throw invalidQuestionnaire()

  const version = parsed.data.questionnaireVersion ?? parsed.data.version
  const ids = parsed.data.levels.flatMap((level) => [
    level.id,
    level.entryQuestion.id,
    ...level.cells.flatMap((cell) => [cell.id, ...cell.questions.map(({ id }) => id)]),
  ])

  if (!version || new Set(ids).size !== ids.length) {
    throw invalidQuestionnaire()
  }

  const levels = parsed.data.levels.map<MatrixLevel>((level) => ({
    ...level,
    entryQuestion: {
      ...level.entryQuestion,
      video: questionVideo(level.entryQuestion.video, 'Видеопример'),
    },
    cells: level.cells.map((cell) => ({
      ...cell,
      video: questionVideo(cell.video, `Видеопример ${cell.id.slice(level.id.length + 1)}`),
    })),
  }))

  return { version, levels }
}

function invalidQuestionnaire() {
  return new ApiError('INVALID_RESPONSE', 'Сервер вернул опросник в неподдерживаемом формате.', 200)
}
