import { useState } from 'react'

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
import { Button } from '@/components/ui/button'
import { useDeleteChild } from './hooks'
import type { Child } from './mocks'

export function DeleteChildDialog({ child, disabled }: { child: Child; disabled: boolean }) {
  const [open, setOpen] = useState(false)
  const mutation = useDeleteChild()
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (mutation.isPending) return
        mutation.reset()
        setOpen(next)
      }}
    >
      <AlertDialogTrigger
        disabled={disabled}
        render={<Button type="button" variant="destructive" />}
      >
        Удалить ребёнка
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Удалить профиль ребёнка «{child.name}»?</AlertDialogTitle>
        <AlertDialogDescription>
          Профиль ребёнка и все его прохождения будут удалены без возможности восстановления.
        </AlertDialogDescription>
        {mutation.isError && (
          <p role="alert" className="text-small text-destructive">
            Не удалось удалить ребёнка. Попробуйте ещё раз.
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel type="button" disabled={mutation.isPending}>
            Отмена
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(child.id)}
          >
            {mutation.isPending ? 'Удаляем…' : 'Удалить'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
