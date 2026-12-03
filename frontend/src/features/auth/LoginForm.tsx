import { EyeIcon, EyeOffIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

export function LoginForm() {
  const [passwordVisible, setPasswordVisible] = useState(false)

  return (
    <form
      aria-labelledby="login-title"
      className="flex flex-col gap-4 bg-background lg:rounded-xl lg:p-8 lg:ring-1 lg:ring-border"
      onSubmit={(event) => event.preventDefault()}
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
          type="email"
          autoComplete="username"
          placeholder="anna@example.com"
          className="bg-background placeholder:text-subtle lg:px-3 lg:text-small"
          required
        />
      </Field>
      <Field className="gap-1">
        <FieldLabel htmlFor="password" className="text-label lg:text-muted-foreground">
          Пароль
        </FieldLabel>
        <div className="relative">
          <Input
            id="password"
            type={passwordVisible ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••••"
            className="bg-background pr-12 placeholder:text-subtle lg:px-3 lg:text-small"
            required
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
      </Field>
      <Button type="submit" className="w-full text-body font-medium lg:text-label">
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
