import { Link, Navigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLogout, useMe } from '@/features/auth/hooks'
import type { User } from '@/features/auth/types'
import { ProfileChildren } from '@/features/children/ProfileChildren'

export function ProfilePage() {
  const account = useMe()
  const logout = useLogout()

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
        <Button variant="outline" onClick={() => void account.refetch()}>
          Повторить
        </Button>
      </div>
    )
  }

  if (!account.data) return <Navigate to="/login" replace />
  return (
    <section className="page-container py-(--section-gap) lg:py-12">
      <div className="mx-auto grid max-w-5xl gap-6">
        <h1 className="text-h1">Мой профиль</h1>
        <p className="text-body text-muted-foreground">Ваши личные данные и информация о детях.</p>
        <ProfileDetails user={account.data} />
        <section className="grid gap-2 rounded-xl border border-border bg-secondary p-5 lg:p-6">
          <h2 className="text-body font-medium">Безопасность</h2>
          <p className="text-small text-muted-foreground">
            Выйдите из аккаунта на чужом или общем устройстве.
          </p>
        </section>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="ghost" disabled={logout.isPending} onClick={() => logout.mutate()}>
            {logout.isPending ? 'Выходим…' : 'Выйти из аккаунта'}
          </Button>
          <Button variant="ghost" nativeButton={false} render={<Link to="/profile/delete" />}>
            Удалить аккаунт
          </Button>
        </div>
        {logout.isError && (
          <p role="alert" className="text-small text-destructive">
            Не удалось выйти из аккаунта. Попробуйте ещё раз.
          </p>
        )}
      </div>
    </section>
  )
}

function ProfileDetails({ user }: { user: User }) {
  return (
    <Card className="bg-background lg:py-8">
      <CardContent className="grid gap-4 lg:px-8">
        <h2 className="text-h3">Личные данные</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="parent-name">Имя родителя</Label>
            <Input className="bg-background" id="parent-name" value={user.fullName} readOnly />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="parent-email">Email</Label>
            <Input className="bg-background" id="parent-email" value={user.email} readOnly />
          </div>
        </div>
        <ProfileChildren />
      </CardContent>
    </Card>
  )
}
