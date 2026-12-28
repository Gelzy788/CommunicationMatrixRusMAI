import { EyeIcon, EyeOffIcon } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { ApiError } from '@/lib/api/errors'
import { EMAIL_MAX_LENGTH, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@/lib/validation'
import { zodResolver } from '@hookform/resolvers/zod'
import type { LoginInputs } from './api'
import { useLogin } from './hooks'

const schema = z.object({
  email: z.email('Введите корректный email').max(EMAIL_MAX_LENGTH, 'Слишком длинный email'),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, 'Минимальная длина пароля - 8 символов')
    .max(PASSWORD_MAX_LENGTH, 'Слишком длинный пароль'),
})

export function LoginForm() {
  const navigate = useNavigate()
  const [passwordVisible, setPasswordVisible] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInputs>({ resolver: zodResolver(schema) })

  const { mutate, isPending, error: loginError } = useLogin()
  const onSubmit = handleSubmit((data) => {
    mutate(data, {
      onSuccess: () => {
        void navigate('/profile', { replace: true })
      },
    })
  })
  const wrongLogin = loginError instanceof ApiError && loginError.code === 'INVALID_CREDENTIALS'

  return (
    <form
      noValidate
      aria-labelledby="login-title"
      className="flex flex-col gap-4 bg-background lg:rounded-xl lg:p-8 lg:ring-1 lg:ring-border"
      onSubmit={(e) => {
        void onSubmit(e)
      }}
    >
      <h1 id="login-title" className="text-h1 lg:text-h2">
        Добро пожаловать!
      </h1>
      <p className="text-body text-muted-foreground lg:text-small">
        <span className="lg:hidden">
          Войдите в аккаунт, чтобы продолжить с того места, где остановились.
        </span>
        <span className="hidden lg:inline">Войдите в свой аккаунт, чтобы продолжить.</span>
      </p>
      <Field className="gap-1">
        <FieldLabel htmlFor="email" className="text-label lg:text-muted-foreground">
          Email
        </FieldLabel>
        <Input
          id="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'login-email-error' : undefined}
          type="email"
          autoComplete="username"
          placeholder="anna@example.com"
          className="bg-background placeholder:text-subtle lg:px-3 lg:text-small"
          required
          {...register('email')}
        />
        <FieldError id="login-email-error">{errors.email?.message}</FieldError>
      </Field>
      <Field className="gap-1">
        <FieldLabel htmlFor="password" className="text-label lg:text-muted-foreground">
          Пароль
        </FieldLabel>
        <div className="relative">
          <Input
            id="password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
            type={passwordVisible ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••••"
            className="bg-background pr-12 placeholder:text-subtle lg:px-3 lg:text-small"
            required
            {...register('password')}
          />
          <button
            type="button"
            aria-label={passwordVisible ? 'Скрыть пароль' : 'Показать пароль'}
            onClick={() => setPasswordVisible(!passwordVisible)}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-lg text-muted-foreground"
          >
            {passwordVisible ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
          </button>
        </div>
        <FieldError id="login-password-error">{errors.password?.message}</FieldError>
      </Field>
      {loginError && (
        <FieldError>
          {wrongLogin ? 'Неверный email или пароль' : 'Не удалось войти. Попробуйте ещё раз.'}
        </FieldError>
      )}
      <Button
        type="submit"
        className="w-full text-body font-medium lg:text-label"
        disabled={isPending}
      >
        Войти
      </Button>
      <Link
        to="/register"
        className="inline-flex min-h-11 items-center self-start text-label link lg:min-h-0 lg:text-small"
      >
        <span className="lg:hidden">Создать аккаунт</span>
        <span className="hidden lg:inline">Ещё нет аккаунта? Зарегистрироваться</span>
      </Link>
    </form>
  )
}
