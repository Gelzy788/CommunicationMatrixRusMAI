import { CircleAlert, LoaderCircle } from 'lucide-react'
import { Navigate, Outlet } from 'react-router'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useMe } from '@/features/auth/hooks'

export function RequireAuth() {
  const account = useMe()

  if (account.isSuccess) {
    return account.data === null ? <Navigate to="/login" replace /> : <Outlet />
  }

  return (
    <div className="page-container py-(--section-gap)">
      <Card className="mx-auto max-w-md bg-background">
        <CardContent className="grid justify-items-center gap-5 text-center">
          {account.isError ? (
            <>
              <div role="alert" className="grid justify-items-center gap-3">
                <span className="grid size-12 place-items-center rounded-full bg-destructive-bg text-destructive">
                  <CircleAlert aria-hidden="true" className="size-6" />
                </span>
                <h1 className="text-h3">Не удалось проверить сессию</h1>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={account.isFetching}
                onClick={() => void account.refetch()}
              >
                {account.isFetching ? 'Проверяем сессию…' : 'Повторить'}
              </Button>
            </>
          ) : (
            <div role="status" className="grid justify-items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full bg-secondary text-link">
                <LoaderCircle
                  aria-hidden="true"
                  className="size-6 animate-spin motion-reduce:animate-none"
                />
              </span>
              <p className="text-body font-medium">Проверяем сессию…</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
