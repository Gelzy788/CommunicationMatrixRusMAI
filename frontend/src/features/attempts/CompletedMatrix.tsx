import { ArrowDownIcon, ArrowLeftIcon, UserRoundIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'

import { Button, buttonVariants } from '@/components/ui/button'
import { CommunicationMatrix } from '@/features/attempts/CommunicationMatrix'
import type { readMatrixResult } from '@/features/attempts/matrixResult'
import { ApiError } from '@/lib/api/errors'

type Props = {
  childName: string
  childAge: string
  result: ReturnType<typeof readMatrixResult>
  saving: boolean
  saveError: Error | null
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long' })

export function CompletedMatrix({ childName, childAge, result, saving, saveError }: Props) {
  const client = useQueryClient()
  const heading = useRef<HTMLHeadingElement>(null)
  const [finishedAt] = useState(() => new Date().toISOString())

  const completedAt = result.completedAt ?? finishedAt
  const pdfUrl = result.id ? `/api/attempts/${result.id}/pdf` : undefined

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])

  return (
    <section className="page-container grid min-w-0 grid-cols-1 gap-4 pt-5 pb-4 lg:gap-6 lg:pt-10 lg:pb-8">
      <Link
        to="/tests"
        className="inline-flex min-h-10 w-fit items-center gap-1 text-label link lg:hidden"
      >
        <ArrowLeftIcon aria-hidden="true" className="size-4" />
        Назад
      </Link>

      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
        <div className="grid gap-4 lg:gap-2">
          <h1 ref={heading} tabIndex={-1} className="text-h1">
            Матрица коммуникаций
          </h1>

          <div className="flex flex-col gap-4 text-small lg:flex-row-reverse lg:justify-end lg:gap-1 lg:text-muted-foreground">
            <p className="flex items-center gap-2">
              <UserRoundIcon aria-hidden="true" className="size-4 text-primary lg:hidden" />
              <span className="hidden lg:inline">·</span>
              <span>
                {childName} · {childAge}
              </span>
            </p>

            <time dateTime={completedAt} className="text-muted-foreground">
              {dateFormat.format(new Date(completedAt))}
            </time>
          </div>
        </div>

        <div className="grid gap-4 lg:flex lg:flex-row-reverse">
          {result.id ? (
            <Link
              to={`/results/matrix/${result.id}/share`}
              onClick={() => client.setQueryData(['completed-matrix', result.id], result)}
              className={buttonVariants({ className: 'lg:w-56' })}
            >
              Отправить на почту
            </Link>
          ) : (
            <Button type="button" disabled className="lg:w-56">
              Отправить на почту
            </Button>
          )}

          {pdfUrl ? (
            <a
              href={pdfUrl}
              download
              className={buttonVariants({ variant: 'outline', className: 'lg:w-46' })}
            >
              <ArrowDownIcon aria-hidden="true" className="hidden lg:inline" />
              Скачать PDF
            </a>
          ) : (
            <Button type="button" variant="outline" disabled className="lg:w-46">
              <ArrowDownIcon aria-hidden="true" className="hidden lg:inline" />
              Скачать PDF
            </Button>
          )}
        </div>
      </div>

      {saving && (
        <p role="status" className="text-small text-muted-foreground">
          Сохраняем результат…
        </p>
      )}

      {saveError && (
        <p role="alert" className="text-small text-destructive">
          Сервер не подтвердил сохранение. Показан результат по вашим ответам. PDF и отправка на
          почту доступны после сохранения.
          {saveError instanceof ApiError && <> {saveError.message}</>}
        </p>
      )}

      {!saving && !saveError && !result.id && (
        <p className="text-small text-muted-foreground">
          Результат сохранён. Номер прохождения не удалось определить. PDF и отправка на почту пока
          недоступны.
        </p>
      )}

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:rounded-xl lg:border lg:p-6">
        <CommunicationMatrix rows={result.rows} columns={result.columns} assessmentColors />

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="grid gap-2 rounded-xl bg-secondary p-4 lg:gap-1 lg:bg-transparent lg:p-0">
            <h2 className="text-body font-medium">Возвращайтесь, чтобы отметить новые навыки</h2>
            <p className="text-small text-muted-foreground">
              Пройдите тест ещё раз, чтобы отметить изменения.
            </p>
          </div>

          <Link
            to="/tests"
            className={buttonVariants({ variant: 'outline', className: 'w-full lg:w-64' })}
          >
            Пройти повторно
          </Link>
        </div>
      </div>
    </section>
  )
}
