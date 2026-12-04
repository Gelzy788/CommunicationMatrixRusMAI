import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { ApiError } from '@/lib/api/errors'

type Props = {
  error: Error
  onRetry: () => void
}

export function ChildrenLoadError({ error, onRetry }: Props) {
  if (error instanceof ApiError && error.code === 'UNAUTHORIZED') {
    return (
      <div className="space-y-2">
        <p role="alert">Войдите в аккаунт, чтобы увидеть список детей.</p>
        <Link to="/login" className="link">
          Перейти ко входу
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <p role="alert">Не удалось загрузить список детей.</p>
      <Button variant="outline" onClick={onRetry}>
        Повторить
      </Button>
    </div>
  )
}
