import type { ReactNode } from 'react'
import { CheckIcon, PlayIcon, UserRoundIcon } from 'lucide-react'
import { Link } from 'react-router'

import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { useChildren } from '@/features/children/hooks'
import { StartTestButton } from '@/features/children/StartTestButton'
import { formatAge } from '@/features/children/age'

const exampleResult = { id: 41, childName: 'Миша', completedAt: '2024-10-12T12:00:00Z' }
const resultDate = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' })

type TestCardProps = {
  category: string
  title: string
  description: string
  className?: string
  children: ReactNode
}

function TestCard({ category, title, description, className, children }: TestCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="gap-4 lg:gap-5">
        <p className="w-fit text-overline text-link lg:rounded-lg lg:bg-secondary lg:p-2">
          {category}
        </p>
        <h2 className="text-h2">{title}</h2>
        <p className="text-body text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="mt-auto grid gap-4 lg:gap-5">{children}</CardContent>
    </Card>
  )
}

export function TestsPage() {
  const childrenQuery = useChildren()
  const childList = childrenQuery.isSuccess ? childrenQuery.data : []

  return (
    <section className="page-container flex flex-col gap-4 py-(--section-gap) lg:gap-6 lg:pt-16">
      <div className="space-y-3">
        <h1 className="text-h1">Здравствуйте, Анна</h1>
        <p className="text-body text-muted-foreground">
          Выберите тестирование и замечайте новые достижения ребёнка.
        </p>
      </div>

      <div className="space-y-3 lg:hidden">
        {childList.length > 0 && (
          <ul className="space-y-2">
            {childList.map((child) => (
              <li key={child.id} className="flex items-center gap-3 text-label">
                <UserRoundIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  {child.name} · {formatAge(child.birthDate)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <Link to="/profile" className="inline-flex min-h-11 items-center text-label link">
          Дети в профиле
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <TestCard
          category="01 / Общение"
          title="Матрица коммуникаций"
          description="Помогает увидеть, какие коммуникативные навыки ребёнок уже использует, а какие пока осваивает."
          className="bg-background lg:bg-secondary"
        >
          <ul className="flex flex-col gap-2 text-small text-muted-foreground lg:flex-row lg:gap-3">
            <li className="flex items-center gap-3 lg:rounded-lg lg:bg-secondary lg:p-2">
              <PlayIcon className="size-4 text-primary lg:hidden" aria-hidden="true" />
              Видео к каждому вопросу
            </li>
            <li className="flex items-center gap-3 lg:rounded-lg lg:bg-secondary lg:p-2">
              <CheckIcon className="size-4 text-primary lg:hidden" aria-hidden="true" />
              Сохранение результатов
            </li>
          </ul>

          <div className="grid gap-3 lg:grid-cols-2">
            <StartTestButton childrenQuery={childrenQuery} className="lg:px-2" />
            <Link
              to="/results/matrix"
              className={buttonVariants({ variant: 'outline', className: 'lg:px-2' })}
            >
              Прошлые результаты
            </Link>
          </div>
        </TestCard>

        <TestCard
          category="02 / Восприятие"
          title="Сенсорный профиль"
          description="Помогает описать особенности восприятия и реакции ребёнка на повседневные ощущения."
          className="bg-background"
        >
          <p className="text-label text-link">Скоро</p>
        </TestCard>
      </div>

      <aside className="space-y-2 rounded-xl bg-secondary p-4 lg:hidden">
        <h2 className="text-label font-semibold">История тестирований</h2>
        <p className="text-small text-muted-foreground">
          Завершённые тестирования можно открыть в разделе результатов.
        </p>
      </aside>

      <section aria-labelledby="recent-results" className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <h2 id="recent-results" className="text-h2 lg:sr-only">
          Последние результаты
        </h2>
        <Card className="bg-background" size="sm">
          <CardContent className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:px-6">
            <div className="space-y-2">
              <h3 className="text-h4 lg:text-label">Матрица коммуникаций</h3>
              <p className="text-small text-muted-foreground">
                Пример · {exampleResult.childName} ·{' '}
                {resultDate.format(new Date(exampleResult.completedAt))}
              </p>
            </div>
            <Link
              to={`/results/matrix/${exampleResult.id}`}
              className={buttonVariants({
                variant: 'outline',
                className: 'lg:border-transparent',
              })}
            >
              Открыть
            </Link>
          </CardContent>
        </Card>
      </section>
    </section>
  )
}
