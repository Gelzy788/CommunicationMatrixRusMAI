import { PlusIcon } from 'lucide-react'
import { useState, type ReactElement } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { AddChildForm } from './AddChildForm'
import { ChildrenLoadError } from './ChildrenLoadError'
import { useChildren } from './hooks'
import type { Child } from './mocks'

export function ProfileChildren() {
  const query = useChildren()

  return (
    <section className="grid gap-4" aria-labelledby="children-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="children-heading" className="text-h3">
          Дети
        </h2>
        {query.isSuccess && (
          <ChildFormDialog
            trigger={
              <Button size="sm" variant="outline">
                <PlusIcon aria-hidden="true" />
                Добавить ребёнка
              </Button>
            }
          />
        )}
      </div>
      {query.isPending && <p role="status">Загружаем список детей…</p>}
      {query.isError && (
        <ChildrenLoadError error={query.error} onRetry={() => void query.refetch()} />
      )}
      {query.isSuccess &&
        (query.data.length ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {query.data.map((child) => (
              <li
                key={child.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
              >
                <div className="min-w-0">
                  <p className="text-body font-medium wrap-anywhere">{child.name}</p>
                  <time dateTime={child.birthDate} className="text-small text-muted-foreground">
                    {child.birthDate.split('-').reverse().join('.')}
                  </time>
                </div>
                <ChildFormDialog
                  child={child}
                  trigger={
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Изменить данные ребёнка: ${child.name}`}
                    >
                      Изменить
                    </Button>
                  }
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">Добавьте ребёнка, чтобы начать тестирование.</p>
        ))}
    </section>
  )
}

function ChildFormDialog({ child, trigger }: { child?: Child; trigger: ReactElement }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-background p-5 sm:max-w-md lg:p-8">
        <DialogTitle className="pr-6 text-h3">
          {child ? 'Изменить данные ребёнка' : 'Добавить ребёнка'}
        </DialogTitle>
        <AddChildForm child={child} onCancel={close} onCreated={close} />
      </DialogContent>
    </Dialog>
  )
}
