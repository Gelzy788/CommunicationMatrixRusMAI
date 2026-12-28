import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeOffIcon } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm, type UseFormRegisterReturn } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRegister } from '@/features/auth/hooks'
import { registerSchema, type RegisterValues } from '@/features/auth/schemas.ts'
import { ApiError } from '@/lib/api/errors'
import { cn } from '@/lib/utils'
import { EMAIL_MAX_LENGTH, FULL_NAME_MAX_LENGTH, PASSWORD_MAX_LENGTH } from '@/lib/validation'

const fields = [
  {
    name: 'fullName',
    label: 'Имя родителя',
    type: 'text',
    autoComplete: 'name',
    maxLength: FULL_NAME_MAX_LENGTH,
    placeholder: 'Анна Иванова',
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
    maxLength: EMAIL_MAX_LENGTH,
    placeholder: 'anna@example.com',
  },
  {
    name: 'password',
    label: 'Пароль',
    type: 'password',
    autoComplete: 'new-password',
    maxLength: PASSWORD_MAX_LENGTH,
  },
  {
    name: 'confirmPassword',
    label: 'Подтвердите пароль',
    type: 'password',
    autoComplete: 'new-password',
    maxLength: PASSWORD_MAX_LENGTH,
  },
] as const

type FieldProps = {
  field: (typeof fields)[number]
  registration: UseFormRegisterReturn
  error: string | undefined
}

function RegisterField({ field, registration, error }: FieldProps) {
  const [visible, setVisible] = useState(false)
  const password = field.type === 'password'
  const id = `register-${field.name}`

  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-label">
        {field.label}
      </Label>

      <div className="relative isolate">
        <Input
          id={id}
          autoComplete={field.autoComplete}
          type={password && visible ? 'text' : field.type}
          maxLength={field.maxLength}
          placeholder={'placeholder' in field ? field.placeholder : undefined}
          className={cn('bg-background', password && 'pr-12 [&::-ms-reveal]:hidden')}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...registration}
        />

        {password && (
          <button
            type="button"
            className="absolute inset-y-0 right-0 z-10 grid w-11 cursor-pointer place-items-center rounded-r-lg text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            aria-label={
              field.name === 'password' ? 'Показывать пароль' : 'Показывать подтверждение пароля'
            }
            aria-controls={id}
            aria-pressed={visible}
            onClick={() => setVisible((previous) => !previous)}
          >
            {visible ? (
              <EyeOffIcon aria-hidden="true" className="pointer-events-none size-4" />
            ) : (
              <EyeIcon aria-hidden="true" className="pointer-events-none size-4" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={`${id}-error`} className="text-small text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export function RegisterForm() {
  const navigate = useNavigate()
  const mutation = useRegister()

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      consentAccepted: false,
    },
  })

  const submit = handleSubmit(async ({ fullName, email, password, consentAccepted }) => {
    try {
      await mutation.mutateAsync({ fullName, email, password, consentAccepted })
      void navigate('/profile', { replace: true })
    } catch (error) {
      if (error instanceof ApiError && error.code === 'EMAIL_TAKEN') {
        setError('email', { message: 'Этот email уже зарегистрирован.' }, { shouldFocus: true })
        return
      }

      setError('root', {
        message:
          error instanceof ApiError
            ? error.message
            : 'Не удалось создать аккаунт. Попробуйте ещё раз.',
      })
    }
  })

  return (
    <form noValidate className="grid gap-5" onSubmit={(event) => void submit(event)}>
      {fields.map((field) => (
        <RegisterField
          key={field.name}
          field={field}
          registration={register(field.name)}
          error={errors[field.name]?.message}
        />
      ))}

      <div className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-2">
        <Controller
          name="consentAccepted"
          control={control}
          render={({ field }) => (
            <Checkbox
              id="register-consent"
              name={field.name}
              ref={field.ref}
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
              required
              aria-invalid={Boolean(errors.consentAccepted)}
              aria-describedby={errors.consentAccepted ? 'register-consent-error' : undefined}
              className="mt-1 size-5"
            />
          )}
        />
        <Label htmlFor="register-consent" className="cursor-pointer text-small">
          Я согласен(на) на обработку персональных данных
        </Label>
        <Link
          to="/privacy"
          target="_blank"
          rel="noopener"
          className="col-start-2 w-fit text-label link underline"
        >
          Политика конфиденциальности
          <span className="sr-only"> (откроется в новой вкладке)</span>
        </Link>
        {errors.consentAccepted && (
          <p id="register-consent-error" className="col-start-2 text-small text-destructive">
            {errors.consentAccepted.message}
          </p>
        )}
      </div>

      {errors.root?.message && (
        <p role="alert" className="text-small text-destructive">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Создаём аккаунт…' : 'Зарегистрироваться'}
      </Button>
    </form>
  )
}
