import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { z } from 'zod'

import { CompletedMatrix } from '@/features/attempts/CompletedMatrix'
import { formatAge } from '@/features/children/age'
import { useChildren } from '@/features/children/hooks'
import { useMatrixHistory } from '@/features/matrix-results/hooks'
import { matrixTestType } from '@/features/questionnaire/api'
import { completeQuestionnaire } from '@/features/questionnaire/assessment'
import type { BehaviourAnswer, EntryAnswer, MatrixLevel } from '@/features/questionnaire/types'
import { useMatrixQuestionnaire } from '@/features/questionnaire/useMatrixQuestionnaire'
import { apiRequest } from '@/lib/api/client'

const question = z.object({
  id: z.string(),
  answer: z.enum(['notUsed', 'emerging', 'mastered']),
})

const cell = z.object({
  id: z.string(),
  questions: z.array(question),
})

const level = z.object({
  id: z.string(),
  entry: z.enum(['yes', 'noStop', 'noOutgrown']),
  cells: z.array(cell),
})

const attemptSchema = z.object({
  id: z.number().int().positive(),
  testType: z.literal(matrixTestType),
  completedAt: z.iso.datetime({ offset: true }),
  result: z.object({
    questionnaireVersion: z.string(),
    levels: z.array(level),
  }),
})

const codes = {
  yes: 'yes',
  noStop: 'no',
  noOutgrown: 'surpassed',
} as const

function restore(
  attempt: z.infer<typeof attemptSchema>,
  questionnaire: {
    version: string
    levels: readonly MatrixLevel[]
  },
) {
  const { id, completedAt, result } = attempt

  if (
    result.questionnaireVersion !== questionnaire.version ||
    result.levels.length !== questionnaire.levels.length
  ) {
    return
  }

  const entries = new Map<string, EntryAnswer>()
  const cells = new Map<string, 'yes'>()
  const behaviours = new Map<string, BehaviourAnswer>()

  for (const row of questionnaire.levels) {
    const saved = result.levels.find((item) => item.id === row.id)

    if (!saved || saved.cells.length !== row.cells.length) {
      return
    }

    entries.set(row.entryQuestion.id, codes[saved.entry])

    for (const skill of row.cells) {
      const answers = saved.cells.find((item) => item.id === skill.id)?.questions

      if (!answers || answers.length !== skill.questions.length) {
        return
      }

      cells.set(skill.id, 'yes')

      for (const item of skill.questions) {
        const answer = answers.find((value) => value.id === item.id)

        if (!answer) return

        behaviours.set(item.id, answer.answer)
      }
    }
  }

  const { matrix } = completeQuestionnaire(questionnaire.levels, {
    entries,
    cells,
    behaviours,
    comments: new Map(),
  })

  return {
    ...matrix,
    id,
    completedAt,
  }
}

function Unavailable({ incompatible = false }: { incompatible?: boolean }) {
  return (
    <section className="page-container grid gap-4 py-8">
      <h1 className="text-h1">Результат недоступен</h1>

      {incompatible && <p>Ответы не соответствуют текущей версии опросника.</p>}

      <Link to="/results/matrix" className="link">
        К результатам
      </Link>
    </section>
  )
}

export function SavedMatrix({ resultId }: { resultId: string }) {
  const id = Number(resultId)

  if (!/^[1-9]\d*$/.test(resultId) || !Number.isSafeInteger(id)) {
    return <Unavailable />
  }

  return <Attempt id={id} />
}

function Attempt({ id }: { id: number }) {
  const children = useChildren()

  const history = useMatrixHistory(children.data?.map((child) => child.id) ?? [])

  const questionnaire = useMatrixQuestionnaire()

  const attempt = useQuery({
    queryKey: ['matrix-attempt', id],

    queryFn: async ({ signal }) => {
      const data = await apiRequest<unknown>(`/api/attempts/${id}`, { signal })

      return attemptSchema
        .extend({
          id: z.literal(id),
        })
        .parse(data)
    },

    retry: false,
    gcTime: 0,
  })

  if (
    attempt.isError ||
    children.isError ||
    history.isError ||
    questionnaire.isError ||
    children.data?.length === 0
  ) {
    return <Unavailable />
  }

  if (!attempt.data || !children.data || !history.data || !questionnaire.data) {
    return (
      <p role="status" className="page-container py-8">
        Загружаем результат…
      </p>
    )
  }

  const childId = history.data.find((item) => item.id === id)?.childId

  const child = children.data.find((item) => item.id === childId)

  if (!child) return <Unavailable />

  const result = restore(attempt.data, questionnaire.data)

  if (!result) return <Unavailable incompatible />

  return (
    <CompletedMatrix
      backTo="/results/matrix"
      childName={child.name}
      childAge={formatAge(child.birthDate, new Date(result.completedAt))}
      result={result}
      saving={false}
      saveError={null}
    />
  )
}
