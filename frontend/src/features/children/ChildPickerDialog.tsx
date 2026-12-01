import { PlusIcon } from 'lucide-react'
import { type ReactElement, useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

import { AddChildForm } from './AddChildForm'
import { ChildrenLoadError } from './ChildrenLoadError'
import { formatAge } from './age'
import type { useChildren } from './hooks'

type Props = {
  trigger: ReactElement
  open: boolean
  onOpenChange: (open: boolean) => void
  childrenQuery: ReturnType<typeof useChildren>
  onContinue: (childId: string) => void
}

export function ChildPickerDialog({
  trigger,
  open,
  onOpenChange,
  childrenQuery,
  onContinue,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto bg-background p-5 ring-0 sm:max-w-130 lg:p-8"
      >
        <ChildPickerContent childrenQuery={childrenQuery} onContinue={onContinue} />
      </DialogContent>
    </Dialog>
  )
}

type ContentProps = Pick<Props, 'childrenQuery' | 'onContinue'>

function ChildPickerContent({ childrenQuery, onContinue }: ContentProps) {
  const [addingChild, setAddingChild] = useState(false)
  const [selectedId, setSelectedId] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)

  const childList = childrenQuery.isSuccess ? childrenQuery.data : []
  const isEmpty = childrenQuery.isSuccess && childList.length === 0
  const selectedChild = childList.find((child) => String(child.id) === selectedId)

  useEffect(() => {
    heading.current?.focus()
  }, [addingChild])

  return (
    <>
      <DialogHeader className="gap-5">
        <DialogTitle ref={heading} tabIndex={-1} className="text-h2 outline-none">
          {addingChild
            ? 'Добавить ребёнка'
            : isEmpty
              ? 'Добавьте ребёнка'
              : 'Для кого тестирование?'}
        </DialogTitle>
        <DialogDescription className="text-body">
          {addingChild
            ? 'Для каждого ребёнка сохраняется отдельная история тестирований.'
            : isEmpty
              ? 'В профиле пока нет детей. Укажите имя и дату рождения, чтобы начать тестирование.'
              : 'Выберите ребёнка для прохождения матрицы коммуникаций.'}
        </DialogDescription>
      </DialogHeader>

      {addingChild ? (
        <AddChildForm
          onCancel={() => setAddingChild(false)}
          onCreated={(child) => {
            setSelectedId(String(child.id))
            setAddingChild(false)
          }}
        />
      ) : (
        <>
          {childrenQuery.isPending && <p role="status">Загружаем список детей…</p>}

          {childrenQuery.isError && (
            <ChildrenLoadError
              error={childrenQuery.error}
              onRetry={() => void childrenQuery.refetch()}
            />
          )}

          {childrenQuery.isSuccess && !isEmpty && (
            <RadioGroup
              aria-label="Выберите ребёнка"
              className="gap-5"
              value={selectedId}
              onValueChange={(value) => {
                if (typeof value === 'string') setSelectedId(value)
              }}
            >
              {childList.map((child) => {
                const label = `${child.name} · ${formatAge(child.birthDate)}`

                return (
                  <label
                    key={child.id}
                    className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border border-border px-4 py-3 transition-colors hover:bg-muted has-data-checked:border-primary has-data-checked:bg-secondary"
                  >
                    <RadioGroupItem
                      value={String(child.id)}
                      aria-label={label}
                      className="size-4"
                    />
                    <span className="text-label">{label}</span>
                  </label>
                )
              })}
            </RadioGroup>
          )}

          {childrenQuery.isSuccess && (
            <Button
              type="button"
              variant={isEmpty ? 'default' : 'outline'}
              onClick={() => setAddingChild(true)}
            >
              {!isEmpty && <PlusIcon aria-hidden="true" />}
              Добавить ребёнка
            </Button>
          )}

          <div
            className={
              isEmpty || !childrenQuery.isSuccess
                ? 'grid'
                : 'grid gap-3 sm:grid-cols-[1fr_1.8fr]'
            }
          >
            <DialogClose render={<Button type="button" variant="outline" />}>
              Отмена
            </DialogClose>

            {childrenQuery.isSuccess && !isEmpty && (
              <Button
                type="button"
                disabled={!selectedChild}
                onClick={() => {
                  if (selectedChild) onContinue(String(selectedChild.id))
                }}
              >
                Продолжить
              </Button>
            )}
          </div>
        </>
      )}
    </>
  )
}