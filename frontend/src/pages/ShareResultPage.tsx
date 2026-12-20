import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowLeft, Check, Download } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { z } from 'zod'

import { Button, buttonVariants } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { CompletedMatrix } from '@/features/attempts/CompletedMatrix'
import type { readMatrixResult } from '@/features/attempts/matrixResult'
import { formatAge } from '@/features/children/age'
import { useChildren } from '@/features/children/hooks'
import { useMatrixHistory } from '@/features/matrix-results/hooks'
import { apiRequest } from '@/lib/api/client'
import { ApiError } from '@/lib/api/errors'

const SLOVA_EMAIL = 'negm.ali@mail.ru'

const emailSchema = z.email().max(254)

const outline = buttonVariants({
  variant: 'outline',
  className: 'border-border!',
})

export function ShareResultPage() {
  const { resultId = '' } = useParams()
  const id = Number(resultId)

  if (!/^[1-9]\d*$/.test(resultId) || !Number.isSafeInteger(id)) {
    return <Unavailable />
  }

  return <ShareForm key={id} id={id} />
}

function Unavailable() {
  return (
    <section className="page-container grid gap-4 py-8">
      <h1 className="text-h1">Результат недоступен</h1>

      <Link to="/results/matrix" className="link">
        К результатам
      </Link>
    </section>
  )
}

function ShareForm({ id }: { id: number }) {
  const [search] = useSearchParams()
  const client = useQueryClient()

  const children = useChildren()

  const history = useMatrixHistory(children.data?.map((child) => child.id) ?? [])

  const attempt = history.data?.find((item) => item.id === id)

  const child = children.data?.find((item) => item.id === attempt?.childId)

  const [custom, setCustom] = useState(false)
  const [address, setAddress] = useState('')
  const [consent, setConsent] = useState(false)
  const [open, setOpen] = useState(false)

  const email = custom ? address.trim() : SLOVA_EMAIL.trim()

  const valid = emailSchema.safeParse(email).success

  const send = useMutation({
    retry: false,

    mutationFn: async (recipient: string) => {
      const data = await apiRequest<unknown>(`/api/attempts/${id}/send`, {
        method: 'POST',
        body: {
          email: recipient,
          transferConsent: true,
        },
      })

      z.object({
        id: z.literal(id),
        sentToCenterAt: z.iso.datetime({ offset: true }),
      }).parse(data)

      return recipient
    },

    onSuccess: () => setOpen(true),

    onSettled: () => {
      void client.invalidateQueries({
        queryKey: ['matrix-history'],
      })
    },
  })

  if (children.isError || history.isError || children.data?.length === 0) {
    return <Unavailable />
  }

  if (children.isPending || history.isPending) {
    return (
      <p role="status" className="page-container py-8">
        Загружаем результат…
      </p>
    )
  }

  if (!attempt || !child) {
    return <Unavailable />
  }

  const date = new Date(attempt.completedAt)

  const error = send.error instanceof ApiError ? send.error : null

  const sent = Boolean(attempt.sentToCenterAt || send.isSuccess || error?.code === 'ALREADY_SENT')

  const locked = sent || send.isPending

  const cached = client.getQueryData<ReturnType<typeof readMatrixResult>>(['completed-matrix', id])

  if (search.get('view') === 'result' && cached?.id === id) {
    return (
      <CompletedMatrix
        result={cached}
        childName={child.name}
        childAge={formatAge(child.birthDate, date)}
        saving={false}
        saveError={null}
      />
    )
  }

  const back = cached ? '?view=result' : '/results/matrix'

  const card = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border p-4 lg:flex-nowrap lg:bg-secondary/50 lg:p-6">
      <Download className="size-5 text-primary lg:hidden" aria-hidden />

      <span className="hidden rounded-lg bg-secondary px-2 py-2 text-caption text-link lg:block">
        PDF
      </span>

      <div className="min-w-0">
        <p className="font-semibold lg:text-label">
          Матрица коммуникаций
          <span className="hidden lg:inline"> · {date.toLocaleDateString('ru-RU')}</span>
        </p>

        <p className="text-small text-muted-foreground lg:hidden">
          {date.toLocaleDateString('ru-RU', {
            dateStyle: 'long',
          })}{' '}
          · PDF
        </p>

        <p className="hidden text-small wrap-anywhere text-muted-foreground lg:block">
          {child.name} · PDF-документ
        </p>
      </div>

      <p className="w-full text-small wrap-anywhere text-muted-foreground lg:hidden">
        {child.name} · {formatAge(child.birthDate, date)}
      </p>
    </div>
  )

  return (
    <section className="page-container grid min-w-0 grid-cols-1 gap-4 py-6 lg:gap-6 lg:py-16">
      <Link
        to={back}
        className="inline-flex min-h-10 w-fit items-center gap-1 text-label link lg:px-11"
      >
        <ArrowLeft className="size-4" aria-hidden />

        {back === '/results/matrix' ? 'К результатам' : 'К результату'}
      </Link>

      <h1 className="text-h1">Поделиться результатом</h1>

      <p className="text-body text-muted-foreground">
        Выберите логоцентр, которому отправить PDF с результатом ребёнка.
      </p>

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[1.48fr_1fr] lg:gap-6">
        <form
          className="grid min-w-0 grid-cols-1 gap-4 lg:gap-5 lg:rounded-xl lg:border lg:p-8"
          onSubmit={(event) => {
            event.preventDefault()

            if (!locked && valid && consent) {
              send.mutate(email)
            }
          }}
        >
          {!sent && (
            <fieldset disabled={locked} className="grid min-w-0 grid-cols-1 gap-4 lg:gap-5">
              <legend className="mb-4 text-h3 lg:text-h2">Кому отправить?</legend>

              {['Логоцентр «Слова»', 'Мой логоцентр'].map((label, index) => (
                <label
                  key={label}
                  className="flex min-h-13 cursor-pointer items-center gap-3 rounded-lg border px-4 has-checked:border-primary has-checked:bg-secondary has-checked:font-semibold lg:text-small"
                >
                  <input
                    type="radio"
                    name="center"
                    className="size-5 accent-primary"
                    checked={custom === (index === 1)}
                    onChange={() => {
                      setCustom(index === 1)
                      setConsent(false)
                      send.reset()
                    }}
                  />

                  {label}
                </label>
              ))}

              {custom ? (
                <div className="grid gap-2">
                  <label htmlFor="email" className="text-label">
                    Email моего логоцентра
                  </label>

                  <Input
                    id="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="off"
                    placeholder="center@example.com"
                    value={address}
                    onChange={(event) => {
                      setAddress(event.target.value)
                      setConsent(false)
                      send.reset()
                    }}
                  />

                  <p className="text-small text-muted-foreground">
                    {address && !valid
                      ? 'Введите корректный email.'
                      : 'Проверьте адрес. Файл содержит данные ребёнка.'}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-secondary p-4 wrap-anywhere lg:row-start-2 lg:bg-transparent lg:p-0 lg:text-small lg:text-muted-foreground">
                  <p className="text-label lg:hidden">Email получателя</p>

                  {valid
                    ? email
                    : 'Адрес логоцентра «Слова» пока не указан. Выберите «Мой логоцентр».'}
                </div>
              )}
            </fieldset>
          )}

          <h2 className="text-h3 lg:hidden">Какой результат отправляем</h2>

          {card}

          {sent ? (
            <p role="status">Этот результат уже отправлен в логоцентр.</p>
          ) : (
            <>
              <label className="flex items-start gap-2 text-small text-muted-foreground">
                <input
                  type="checkbox"
                  className="mt-1 size-4 shrink-0 accent-primary"
                  required
                  checked={consent}
                  disabled={locked || !valid}
                  onChange={(event) => setConsent(event.target.checked)}
                />
                Я согласен на передачу результата и данных ребёнка указанному получателю.
              </label>

              {send.isError && (
                <p role="alert" className="text-small text-destructive">
                  {error?.message ??
                    'Не удалось подтвердить отправку. Проверьте статус в разделе «Мои результаты».'}
                </p>
              )}

              <div className="grid gap-4 lg:grid-cols-[minmax(0,21rem)_minmax(0,11.5rem)]">
                <Button type="submit" disabled={locked || !valid || !consent}>
                  {send.isPending ? 'Отправляем…' : 'Отправить результат'}
                </Button>

                <Link to={back} className={outline}>
                  Отмена
                </Link>
              </div>
            </>
          )}
        </form>

        <aside className="grid min-w-0 gap-4 border-t pt-4 lg:gap-6 lg:rounded-xl lg:border lg:bg-secondary lg:p-8">
          <h2 className="text-h3 lg:text-h2">Нужен файл с собой?</h2>

          <p className="text-muted-foreground">
            Скачайте PDF, чтобы распечатать его или показать специалисту.
          </p>

          <a href={`/api/attempts/${id}/pdf`} download className={outline}>
            <ArrowDown className="hidden lg:block" aria-hidden />
            Скачать PDF
          </a>

          <p className="text-small text-muted-foreground">
            Отправка письма не удаляет результат. Копия останется в вашем профиле.
          </p>
        </aside>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] grid-cols-1 overflow-y-auto bg-background p-5 sm:max-w-lg sm:p-8">
          <DialogTitle className="text-h2">Результат отправлен</DialogTitle>

          <Check className="size-12 rounded-xl bg-secondary p-3 text-link" aria-hidden />

          <DialogDescription>Письмо с PDF отправлено на указанный адрес</DialogDescription>

          <div className="rounded-xl bg-secondary p-4 wrap-anywhere">
            <strong>{send.data}</strong>

            <p className="text-small text-muted-foreground">
              {custom ? 'Мой логоцентр' : 'Логоцентр «Слова»'}
            </p>
          </div>

          {card}

          <p className="text-small text-muted-foreground">
            Копия результата по-прежнему доступна в вашем профиле.
          </p>

          <Link to={back} className={buttonVariants()}>
            {back === '/results/matrix' ? 'К результатам' : 'Вернуться к результату'}
          </Link>
        </DialogContent>
      </Dialog>
    </section>
  )
}
