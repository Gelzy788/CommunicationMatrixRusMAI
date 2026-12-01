import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError } from '@/lib/api/errors'
import { CHILD_NAME_MAX_LENGTH, localDateString } from '@/lib/validation'

import { useCreateChild } from './hooks'
import type { Child, CreateChildInput } from './mocks'

const schema = z.object({
  name: z.string().trim().min(1, 'Введите имя ребёнка.').max(CHILD_NAME_MAX_LENGTH),
  birthDate: z.iso
    .date('Укажите дату рождения.')
    .refine((value) => value <= localDateString(), 'Дата рождения не может быть в будущем.'),
})

type Props = {
  onCancel?: () => void
  onCreated?: (child: Child) => void
}

export function AddChildForm({ onCancel, onCreated }: Props) {
  const mutation = useCreateChild()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateChildInput>({
    defaultValues: { name: '', birthDate: '' },
    resolver: zodResolver(schema),
  })

  const needsLogin = mutation.error instanceof ApiError && mutation.error.code === 'UNAUTHORIZED'

  const submit = handleSubmit((values) => {
    mutation.mutate(values, {
      onSuccess: (child) => {
        reset()
        onCreated?.(child)
      },
    })
  })

  return (
    <form
      noValidate
      className={onCancel ? 'grid gap-5' : 'grid max-w-md gap-4'}
      onSubmit={(event) => {
        void submit(event)
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="child-name" className="text-muted-foreground">
          Имя ребёнка
        </Label>
        <Input
          id="child-name"
          className="bg-background"
          placeholder={onCancel ? 'Саша' : undefined}
          required
          maxLength={CHILD_NAME_MAX_LENGTH}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'child-name-error' : undefined}
          {...register('name')}
        />
        {errors.name && (
          <p id="child-name-error" className="text-small text-destructive">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="child-birth-date" className="text-muted-foreground">
          Дата рождения
        </Label>
        <Input
          id="child-birth-date"
          className="bg-background"
          type="date"
          required
          max={localDateString()}
          aria-invalid={Boolean(errors.birthDate)}
          aria-describedby={errors.birthDate ? 'child-birth-date-error' : undefined}
          {...register('birthDate')}
        />
        {errors.birthDate && (
          <p id="child-birth-date-error" className="text-small text-destructive">
            {errors.birthDate.message}
          </p>
        )}
      </div>

      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? 'Сохраняем…' : 'Добавить ребёнка'}
      </Button>

      {onCancel && (
        <Button type="button" variant="outline" disabled={mutation.isPending} onClick={onCancel}>
          Отмена
        </Button>
      )}

      {!onCreated && mutation.isSuccess && <p role="status">Ребёнок добавлен.</p>}

      {mutation.isError && (
        <p role="alert" className="text-small text-destructive">
          {needsLogin ? 'Сессия закончилась. Войдите в аккаунт ещё раз.' : mutation.error.message}
        </p>
      )}

      {needsLogin && (
        <Link className="link" to="/login">
          Перейти ко входу
        </Link>
      )}
    </form>
  )
}
