import { ArrowLeftIcon } from 'lucide-react'
import { Link } from 'react-router'

import { buttonVariants } from '@/components/ui/button'

export function PrivacyPage() {
  return (
    <div className="page-container py-6 lg:py-16">
      <section
        aria-labelledby="privacy-title"
        className="mx-auto grid max-w-243 gap-5 lg:gap-6 lg:rounded-xl lg:border lg:border-border lg:p-10"
      >
        <Link
          to="/register"
          className="mb-1 inline-flex min-h-7 w-fit items-center gap-2 text-label link lg:hidden"
        >
          <ArrowLeftIcon aria-hidden="true" className="size-4" />
          Назад
        </Link>
        <h1 id="privacy-title" className="text-h1">
          Политика конфиденциальности
        </h1>

        <article className="space-y-4 text-body wrap-break-word text-muted-foreground empty:hidden [&_a]:text-link [&_a]:underline [&_h2]:mt-6 [&_h2]:text-h3 [&_h2]:text-foreground [&_h3]:mt-4 [&_h3]:text-h4 [&_h3]:text-foreground [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:pl-5">
          {/*Текст политики конф.*/}
        </article>

        <Link
          to="/register"
          className={buttonVariants({ variant: 'outline', className: 'w-full lg:w-fit lg:px-11' })}
        >
          Вернуться к регистрации
        </Link>
      </section>
    </div>
  )
}
