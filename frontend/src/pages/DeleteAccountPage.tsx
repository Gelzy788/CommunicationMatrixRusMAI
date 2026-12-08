import { ArrowLeft } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useDeleteAccount, useMe } from '@/features/auth/hooks'
import { ApiError } from '@/lib/api/errors'

export function DeleteAccountPage() {
  const account = useMe()
  const deletion = useDeleteAccount()
  const [password, setPassword] = useState('')
  const failure = deletion.error instanceof ApiError ? deletion.error : null
  const wrongPassword = failure?.code === 'INVALID_CREDENTIALS'

  if (account.isPending) {
    return (
      <p className="page-container py-8" role="status">
        Загружаем профиль…
      </p>
    )
  }

  if (account.isError) {
    return (
      <div className="page-container grid justify-items-start gap-4 py-8">
        <p role="alert">Не удалось загрузить профиль.</p>
        <Button type="button" variant="outline" onClick={() => void account.refetch()}>
          Повторить
        </Button>
      </div>
    )
  }

  if (!account.data || failure?.code === 'UNAUTHORIZED') {
    return <Navigate to="/login" replace />
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (deletion.isPending) return
    deletion.mutate(password)
  }

  return (
    <section className="page-container pt-(--section-gap) pb-12 lg:pb-20">
      <Link
        to="/profile"
        className="inline-flex min-h-11 items-center gap-1.5 text-label link lg:ml-12"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />К настройкам профиля
      </Link>

      <div className="mt-5 grid max-w-196 gap-5 lg:mt-6 lg:gap-6">
        <h1 className="text-h1">Удаление аккаунта</h1>
        <Card className="bg-background">
          <CardContent>
            <form
              aria-labelledby="delete-account-confirmation"
              className="grid gap-6"
              onSubmit={handleSubmit}
            >
              <div className="grid gap-3 rounded-xl border border-border bg-destructive-bg p-4 text-destructive lg:gap-4 lg:p-6">
                <h2 className="text-h3">Это действие нельзя отменить</h2>
                <p className="max-w-148 text-body">
                  Будут удалены данные профиля, данные детей, сохранённые ответы, все матрицы
                  коммуникаций и сенсорные профили.
                </p>
              </div>

              <h2 id="delete-account-confirmation" className="text-h3">
                Подтвердите действие паролем
              </h2>
              <div className="grid gap-2">
                <Label htmlFor="delete-account-password" className="text-muted-foreground">
                  Текущий пароль
                </Label>
                <Input
                  id="delete-account-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  readOnly={deletion.isPending}
                  required
                  pattern={'.*\\S.*'}
                  placeholder="••••••••••"
                  aria-invalid={wrongPassword}
                  aria-describedby={wrongPassword ? 'delete-account-error' : undefined}
                  className="bg-background"
                  onChange={(event) => {
                    setPassword(event.currentTarget.value)
                    if (deletion.isError) deletion.reset()
                  }}
                />
              </div>
              {deletion.isError && (
                <p id="delete-account-error" role="alert" className="text-small text-destructive">
                  {wrongPassword
                    ? 'Неверный пароль. Проверьте его и попробуйте ещё раз.'
                    : (failure?.message ?? 'Не удалось удалить аккаунт. Попробуйте ещё раз.')}
                </p>
              )}

              <p className="text-small text-muted-foreground">
                Перед удалением скачайте результаты, которые хотите сохранить.
              </p>

              <div className="grid gap-3 sm:max-w-148 sm:grid-cols-[1.45fr_1fr] lg:gap-4">
                <Button
                  type="submit"
                  disabled={deletion.isPending}
                  className="bg-destructive text-white hover:bg-destructive/90"
                >
                  {deletion.isPending ? 'Удаляем аккаунт…' : 'Удалить аккаунт'}
                </Button>
                <Button
                  variant="outline"
                  nativeButton={false}
                  disabled={deletion.isPending}
                  render={<Link to="/profile" />}
                >
                  Отмена
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
