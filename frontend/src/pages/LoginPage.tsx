import { Link, Navigate } from 'react-router'

import momWithChild from '@/assets/momWithChild.svg'
import { LoginForm } from '@/features/auth/LoginForm'

import { demoProfileEnabled, getDemoUser } from '@/lib/demoProfile'

const benefits = [
  'Результаты доступны в любое время',
  'История прохождений в одном месте',
  'Видео-примеры для каждого вопроса',
]

export function LoginPage() {
  if (demoProfileEnabled && getDemoUser()) return <Navigate to="/profile" replace />

  return (
    <div className="page-container pt-8 pb-4 lg:py-16">
      <div className="mx-auto grid max-w-124 gap-4 lg:max-w-296 lg:grid-cols-[minmax(0,37.5rem)_minmax(0,31rem)] lg:items-center lg:justify-between lg:gap-8">
        <div className="hidden flex-col items-start gap-6 rounded-xl bg-secondary px-10 pt-10 pb-6 ring-1 ring-border lg:flex">
          <h2 className="text-h1">
            Рады видеть
            <br />
            вас снова
          </h2>
          <p className="text-body text-muted-foreground">
            Продолжите с того места, где остановились. Все прошлые результаты уже ждут в вашем
            профиле.
          </p>
          <ul className="grid gap-4 text-muted-foreground">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2 text-small">
                <span aria-hidden="true">✓</span>
                {benefit}
              </li>
            ))}
          </ul>
          <img
            src={momWithChild}
            alt=""
            width="268"
            height="400"
            className="mt-6 h-auto w-41 rounded-xl"
          />
        </div>

        <div className="flex flex-col items-start gap-6 lg:hidden">
          <Link to="/" className="inline-flex items-center gap-2 text-small link">
            <span aria-hidden="true">←</span> На главную
          </Link>
          <span className="w-full rounded-lg bg-secondary px-3 py-2 text-overline text-link">
            Рады видеть вас снова
          </span>
        </div>
        <LoginForm />
        <section className="rounded-xl bg-secondary p-4 lg:hidden">
          <h2 className="text-body font-semibold">Всё на своём месте</h2>
          <p className="mt-2 text-small text-muted-foreground">
            Ваши прошлые результаты сохранены в профиле.
          </p>
        </section>
      </div>
    </div>
  )
}
