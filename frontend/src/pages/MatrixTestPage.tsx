import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { submitMatrixAttempt } from '@/features/attempts/api'
import { CompletedMatrix } from '@/features/attempts/CompletedMatrix'
import { formatAge } from '@/features/children/age'
import { ChildrenLoadError } from '@/features/children/ChildrenLoadError'
import { useChildren } from '@/features/children/hooks'
import { completeQuestionnaire } from '@/features/questionnaire/assessment'
import { MatrixQuestionnaire } from '@/features/questionnaire/MatrixQuestionnaire'
import type { QuestionnaireDraft } from '@/features/questionnaire/types'
import { useMatrixQuestionnaire } from '@/features/questionnaire/useMatrixQuestionnaire'
import { ApiError } from '@/lib/api/errors'

export function MatrixTestPage() {
  const [search] = useSearchParams()
  const childId = search.get('childId') ?? ''

  if (!/^[1-9]\d*$/.test(childId) || !Number.isSafeInteger(Number(childId))) {
    return <Navigate to="/tests" replace />
  }

  return <ChildQuestionnaire key={childId} childId={childId} />
}

function ChildQuestionnaire({ childId }: { childId: string }) {
  const childrenQuery = useChildren()
  const questionnaire = useMatrixQuestionnaire()
  const [assessment, setAssessment] = useState<ReturnType<typeof completeQuestionnaire>>()
  const attempt = useMutation({ mutationFn: submitMatrixAttempt, retry: false })
  const child = childrenQuery.data?.find(({ id }) => String(id) === childId)

  if (child && questionnaire.data) {
    const { version, levels } = questionnaire.data
    const childAge = formatAge(child.birthDate)

    if (assessment) {
      return (
        <CompletedMatrix
          childName={child.name}
          childAge={childAge}
          result={attempt.data ?? assessment.matrix}
          saving={attempt.isPending}
          saveError={attempt.error}
        />
      )
    }

    function finish(draft: QuestionnaireDraft) {
      const completed = completeQuestionnaire(levels, draft)
      setAssessment(completed)
      attempt.mutate({
        childId,
        questionnaireVersion: version,
        levels: completed.levels,
        localMatrix: completed.matrix,
      })
    }

    return (
      <MatrixQuestionnaire
        key={version}
        childName={child.name}
        childAge={childAge}
        levels={levels}
        onFinish={finish}
      />
    )
  }

  return (
    <section className="page-container grid gap-4 py-(--section-gap)">
      <h1 className="text-h1">Матрица коммуникаций</h1>
      {childrenQuery.isError ? (
        <ChildrenLoadError
          error={childrenQuery.error}
          onRetry={() => void childrenQuery.refetch()}
        />
      ) : childrenQuery.isSuccess && !child ? (
        <p>
          Ребёнок не найден.{' '}
          <Link to="/tests" className="link">
            Вернуться к выбору ребёнка
          </Link>
        </p>
      ) : questionnaire.isError ? (
        <QuestionnaireError
          error={questionnaire.error}
          retry={() => void questionnaire.refetch()}
        />
      ) : (
        <p role="status">Загружаем опросник и данные ребёнка…</p>
      )}
    </section>
  )
}

function QuestionnaireError({ error, retry }: { error: Error; retry: () => void }) {
  const needsLogin = error instanceof ApiError && error.code === 'UNAUTHORIZED'

  return (
    <div className="grid gap-3">
      <p role="alert">
        {error instanceof ApiError ? error.message : 'Не удалось загрузить опросник.'}
      </p>
      {needsLogin ? (
        <Link to="/login" className="link">
          Войти в аккаунт
        </Link>
      ) : (
        <Button type="button" className="w-fit" variant="outline" onClick={retry}>
          Повторить
        </Button>
      )}
    </div>
  )
}
