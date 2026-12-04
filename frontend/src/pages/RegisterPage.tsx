import { ArrowLeftIcon, CheckIcon } from 'lucide-react'
import { Link } from 'react-router'

import illustration from '@/assets/parentWithChildIllustration.svg'
import { RegisterForm } from '@/features/auth/RegisterForm'

const benefits = [
  'Результаты доступны в любое время',
  'История прохождений в одном месте',
  'Видео-примеры для каждого вопроса',
]

export function RegisterPage() {
  return (
    <div className="page-container py-6 lg:py-16">
      <div className="mx-auto grid max-w-296 gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16">
        <aside className="hidden flex-col gap-6 rounded-xl border border-border bg-secondary p-10 lg:flex">
          <h2 className="text-h1">
            Маленькие шаги.
            <br />
            Важные открытия.
          </h2>
          <p className="text-body text-muted-foreground">
            Создайте аккаунт, чтобы сохранять результаты и возвращаться к ним по мере взросления
            ребёнка.
          </p>
          <ul className="grid gap-4 text-small text-muted-foreground">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-2">
                <CheckIcon aria-hidden="true" className="size-3 shrink-0" />
                {benefit}
              </li>
            ))}
          </ul>
          <img
            src={illustration}
            alt=""
            width={174}
            height={260}
            className="mt-4 h-auto w-41 rounded-xl"
          />
        </aside>

        <section
          aria-labelledby="registration-title"
          className="grid gap-5 lg:rounded-xl lg:border lg:border-border lg:p-8"
        >
          <Link
            to="/"
            className="mb-1 inline-flex min-h-7 w-fit items-center gap-2 text-label link lg:hidden"
          >
            <ArrowLeftIcon aria-hidden="true" className="size-4" />
            На главную
          </Link>
          <p className="rounded-lg bg-secondary px-3 py-2 text-overline text-link lg:hidden">
            Первый шаг к пониманию
          </p>
          <h1 id="registration-title" className="text-h1 lg:text-h2">
            Создайте аккаунт
          </h1>
          <p className="text-body text-muted-foreground lg:text-small">
            Сохраняйте результаты и замечайте изменения по мере взросления ребёнка.
          </p>
          <RegisterForm />
          <p className="text-label text-link">
            Уже есть аккаунт?{' '}
            <Link to="/login" className="link">
              Войти
            </Link>
          </p>
        </section>

        <aside className="grid gap-2 rounded-xl bg-secondary p-4 lg:hidden">
          <h2 className="text-label">Ваши результаты рядом</h2>
          <p className="text-small text-muted-foreground">
            История тестирований будет доступна в личном кабинете.
          </p>
        </aside>
      </div>
    </div>
  )
}
