import { ArrowDownIcon, ArrowLeftIcon, UserRoundIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { CommunicationMatrix } from '@/features/attempts/CommunicationMatrix'
import { demoResult, demoResultDateLabel } from '@/features/attempts/demoResult'
import { formatAge } from '@/features/children/age'

export function MatrixResultPage() {
  const { resultId } = useParams()
  const age = formatAge(demoResult.birthDate, new Date(`${demoResult.completedDate}T12:00:00`))

  if (resultId !== String(demoResult.id)) {
    return (
      <section className="page-container grid gap-4 py-(--section-gap)">
        <h1 className="text-h1">Результат недоступен</h1>
        <Link to="/results/matrix" className="link">
          К результатам
        </Link>
      </section>
    )
  }

  return (
    <section className="page-container grid grid-cols-1 gap-4 pt-5 pb-4 lg:gap-6 lg:pt-10 lg:pb-8">
      <Link
        to="/results/matrix"
        className="inline-flex min-h-10 w-fit items-center gap-1 text-label link lg:hidden"
      >
        <ArrowLeftIcon aria-hidden="true" className="size-4" />
        Назад
      </Link>
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
        <div className="grid gap-4 lg:gap-2">
          <h1 className="text-h1">Матрица коммуникаций</h1>
          <div className="flex flex-col gap-4 text-small lg:flex-row-reverse lg:justify-end lg:gap-1 lg:text-muted-foreground">
            <p className="flex items-center gap-2">
              <UserRoundIcon aria-hidden="true" className="size-4 text-primary lg:hidden" />
              <span className="hidden lg:inline">·</span>
              <span className="lg:hidden">
                {demoResult.childName} · {age}
              </span>
              <span className="hidden lg:inline">
                {demoResult.childName}, {age}
              </span>
            </p>
            <time dateTime={demoResult.completedDate} className="text-muted-foreground">
              {demoResultDateLabel}
            </time>
          </div>
        </div>
        <div className="grid gap-4 lg:flex lg:flex-row-reverse">
          <Button type="button" disabled aria-describedby="demo-actions" className="lg:w-56">
            Отправить на почту
          </Button>
          <Button
            variant="outline"
            type="button"
            disabled
            aria-describedby="demo-actions"
            className="lg:w-46"
          >
            <ArrowDownIcon aria-hidden="true" className="hidden lg:inline" />
            Скачать PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:rounded-xl lg:border lg:p-6">
        <p className="hidden w-fit rounded-lg bg-secondary px-2 py-2 text-caption text-link uppercase lg:block">
          Демонстрационные данные
        </p>
        <CommunicationMatrix rows={demoResult.rows} />
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="grid gap-2 rounded-xl bg-secondary p-4 lg:gap-1 lg:bg-transparent lg:p-0">
            <h2 className="text-body font-medium">Возвращайтесь, чтобы отметить новые навыки</h2>
            <p className="text-small text-muted-foreground">
              Можно ещё раз пройти демонстрационный опрос.
            </p>
          </div>
          <Button
            variant="outline"
            type="button"
            disabled
            aria-describedby="demo-actions"
            className="w-full lg:w-64"
          >
            Пройти повторно
          </Button>
        </div>
      </div>
      <p id="demo-actions" className="text-small text-muted-foreground lg:text-caption">
        Пример структуры из макета. Скачать PDF можно будет после подключения результатов с сервера.
      </p>
    </section>
  )
}
