import { Card, CardContent, CardHeader } from '@/components/ui/card'

import { AddChildForm } from './AddChildForm'
import { ChildrenLoadError } from './ChildrenLoadError'
import { formatAge } from './age'
import { useChildren } from './hooks'

export function ProfileChildren() {
  const query = useChildren()

  return (
    <Card>
      <CardHeader>
        <h2 className="text-h2">Дети</h2>
      </CardHeader>

      <CardContent className="grid gap-6">
        {query.isPending && <p role="status">Загружаем список детей…</p>}

        {query.isError && (
          <ChildrenLoadError error={query.error} onRetry={() => void query.refetch()} />
        )}

        {query.isSuccess && (
          <>
            {query.data.length > 0 ? (
              <ul className="grid gap-2">
                {query.data.map((child) => (
                  <li key={child.id}>
                    {child.name} · {formatAge(child.birthDate)}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Добавьте ребёнка, чтобы начать тестирование.</p>
            )}

            <AddChildForm />
          </>
        )}
      </CardContent>
    </Card>
  )
}
