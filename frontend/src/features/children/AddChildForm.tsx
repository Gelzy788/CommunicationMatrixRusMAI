import { zodResolver } from '@hookform/resolvers/zod'
import { subDays } from 'date-fns'
import { ru } from 'date-fns/locale/ru'
import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ApiError } from '@/lib/api/errors'
import { CHILD_NAME_MAX_LENGTH, localDateString } from '@/lib/validation'

import { DeleteChildDialog } from './DeleteChildDialog'
import { useSaveChild } from './hooks'
import type { Child, CreateChildInput } from './mocks'

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Введите имя ребёнка.')
    .max(
      CHILD_NAME_MAX_LENGTH,
      `Имя ребёнка должно быть не длиннее ${CHILD_NAME_MAX_LENGTH} символов.`,
    ),
  birthDate: z.iso
    .date('Укажите дату рождения.')
    .refine((value) => value < localDateString(), 'Дата рождения должна быть в прошлом.'),
})

type Props = {
  child?: Child
  onCancel?: () => void
  onCreated?: (child?: Child) => void
}

export function AddChildForm({ child, onCancel, onCreated }: Props) {
  const [calendarOpen, setCalendarOpen] = useState(false)
  const latestBirthDate = subDays(new Date(), 1)
  const mutation = useSaveChild(child)

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateChildInput>({
    defaultValues: { name: child?.name ?? '', birthDate: child?.birthDate ?? '' },
    resolver: zodResolver(schema),
  })

  const needsLogin = mutation.error instanceof ApiError && mutation.error.code === 'UNAUTHORIZED'

  const missingConfirmation =
    mutation.error instanceof ApiError && mutation.error.code === 'INVALID_RESPONSE'

  let errorMessage = mutation.error?.message

  if (needsLogin) {
    errorMessage = 'Сессия закончилась. Войдите в аккаунт ещё раз.'
  }

  if (missingConfirmation) {
    errorMessage =
      'Сервер не подтвердил добавление. Проверьте список детей перед повторной отправкой.'
  }

  const submit = handleSubmit((values) => {
    if (missingConfirmation || mutation.isPending) return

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
        <Controller
          name="birthDate"
          control={control}
          render={({ field }) => {
            const selected = field.value ? new Date(field.value + 'T00:00:00') : undefined
            return (
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      id="child-birth-date"
                      ref={field.ref}
                      onBlur={field.onBlur}
                      aria-invalid={Boolean(errors.birthDate)}
                      aria-describedby={errors.birthDate ? 'child-birth-date-error' : undefined}
                      className="w-full justify-between px-4 font-normal"
                    />
                  }
                >
                  {selected ? selected.toLocaleDateString('ru-RU') : 'Выберите дату'}
                  <CalendarIcon aria-hidden="true" />
                </PopoverTrigger>
                <PopoverContent align="start" className="w-auto p-0">
                  <Calendar
                    mode="single"
                    required
                    locale={ru}
                    captionLayout="dropdown"
                    autoFocus
                    defaultMonth={selected ?? latestBirthDate}
                    selected={selected}
                    startMonth={new Date(Math.min(1900, selected?.getFullYear() ?? 1900), 0)}
                    endMonth={latestBirthDate}
                    disabled={{ after: latestBirthDate }}
                    onSelect={(day: Date) => {
                      field.onChange(localDateString(day))
                      setCalendarOpen(false)
                    }}
                  />
                </PopoverContent>
              </Popover>
            )
          }}
        />
        {errors.birthDate && (
          <p id="child-birth-date-error" className="text-small text-destructive">
            {errors.birthDate.message}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Button type="submit" disabled={mutation.isPending || missingConfirmation}>
          {mutation.isPending ? 'Сохраняем…' : child ? 'Сохранить' : 'Добавить ребёнка'}
        </Button>

        {onCancel && (
          <Button type="button" variant="outline" disabled={mutation.isPending} onClick={onCancel}>
            {missingConfirmation ? 'Вернуться к списку' : 'Отмена'}
          </Button>
        )}

        {child && <DeleteChildDialog child={child} disabled={mutation.isPending} />}
      </div>

      {!onCreated && mutation.isSuccess && <p role="status">Ребёнок добавлен.</p>}

      {errorMessage && (
        <p role="alert" className="text-small text-destructive">
          {errorMessage}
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
