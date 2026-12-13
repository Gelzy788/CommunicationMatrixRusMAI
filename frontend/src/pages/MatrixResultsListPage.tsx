import { useState } from 'react'
import { Link } from 'react-router'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ChildrenLoadError } from '@/features/children/ChildrenLoadError'
import { StartTestButton } from '@/features/children/StartTestButton'
import { formatAge } from '@/features/children/age'
import { useChildren } from '@/features/children/hooks'
import { useDeleteMatrixAttempt, useMatrixHistory } from '@/features/matrix-results/hooks'

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const visibleResults = 5

export function MatrixResultsListPage() {
  const childrenQuery = useChildren()
  const children = childrenQuery.data ?? []
  const childrenById = new Map(children.map((child) => [child.id, child]))
  const history = useMatrixHistory(children.map((child) => child.id))
  const attempts = history.data?.slice(0, visibleResults) ?? []

  return (
    <section className="page-container grid gap-6 py-(--section-gap) lg:gap-8">
      <header className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between sm:gap-6">
        <div className="space-y-2">
          <h1 className="text-h1">Результаты матрицы коммуникаций</h1>
          <p className="text-body text-muted-foreground">Последние пять прохождений всех детей.</p>
        </div>
        <StartTestButton childrenQuery={childrenQuery} label="Новое тестирование" />
      </header>

      {childrenQuery.isError ? (
        <Card className="bg-background">
          <CardContent>
            <ChildrenLoadError
              error={childrenQuery.error}
              onRetry={() => void childrenQuery.refetch()}
            />
          </CardContent>
        </Card>
      ) : childrenQuery.isPending || (children.length > 0 && history.isPending) ? (
        <Card className="bg-background">
          <CardContent>
            <p role="status" className="text-muted-foreground">
              Загружаем результаты…
            </p>
          </CardContent>
        </Card>
      ) : children.length === 0 ? (
        <Card className="bg-background">
          <CardContent>
            <p className="text-muted-foreground">В профиле пока нет детей.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {history.isError && (
            <Card className="bg-background">
              <CardContent className="grid justify-items-start gap-3">
                <p role="alert">Не удалось загрузить результаты.</p>
                <Button
                  type="button"
                  variant="outline"
                  disabled={history.isFetching}
                  onClick={() => void history.refetch()}
                >
                  {history.isFetching ? 'Загружаем…' : 'Повторить'}
                </Button>
              </CardContent>
            </Card>
          )}

          {attempts.length > 0 && (
            <ul
              aria-label="Последние прохождения"
              className="overflow-hidden rounded-xl border border-border"
            >
              {attempts.map((attempt) => {
                const child = childrenById.get(attempt.childId)
                const completedAt = new Date(attempt.completedAt)
                const date = dateFormatter.format(completedAt)

                return (
                  <li
                    key={attempt.id}
                    className="flex flex-col gap-4 p-4 even:bg-secondary/50 sm:flex-row sm:items-center sm:justify-between lg:px-6 lg:py-5"
                  >
                    <div className="min-w-0 space-y-1">
                      <time
                        dateTime={attempt.completedAt}
                        className="block text-body font-semibold"
                      >
                        {date}
                      </time>
                      {child && (
                        <p className="text-small wrap-break-word text-muted-foreground">
                          {child.name} · {formatAge(child.birthDate, completedAt)}
                        </p>
                      )}
                      {attempt.sentToCenterAt && (
                        <p className="text-small text-success">Отправлено в логоцентр</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 sm:shrink-0 lg:gap-4">
                      <Link
                        to={`/results/matrix/${attempt.id}`}
                        className={buttonVariants({ variant: 'outline' })}
                        aria-label={`Открыть результат за ${date}`}
                      >
                        Открыть
                      </Link>
                      <DeleteAttemptDialog id={attempt.id} date={date} />
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {history.isSuccess && attempts.length === 0 && (
            <Card className="bg-background">
              <CardContent>
                <p className="text-muted-foreground">Завершённых прохождений пока нет.</p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </section>
  )
}

function DeleteAttemptDialog({ id, date }: { id: number; date: string }) {
  const [open, setOpen] = useState(false)
  const deletion = useDeleteMatrixAttempt()

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next: boolean) => {
        if (deletion.isPending) return
        deletion.reset()
        setOpen(next)
      }}
    >
      <AlertDialogTrigger
        render={<Button type="button" variant="ghost" />}
        aria-label={`Удалить результат за ${date}`}
      >
        Удалить
      </AlertDialogTrigger>
      <AlertDialogContent className="w-[calc(100%-2rem)]">
        <AlertDialogTitle>Удалить результат за {date}?</AlertDialogTitle>
        <AlertDialogDescription>
          Восстановить результат после удаления нельзя.
        </AlertDialogDescription>
        {deletion.isError && (
          <p role="alert" className="text-small text-destructive">
            Не удалось удалить результат. Попробуйте ещё раз.
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel type="button" disabled={deletion.isPending}>
            Отмена
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            disabled={deletion.isPending}
            onClick={() => deletion.mutate(id, { onSuccess: () => setOpen(false) })}
          >
            {deletion.isPending ? 'Удаляем…' : 'Удалить'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
