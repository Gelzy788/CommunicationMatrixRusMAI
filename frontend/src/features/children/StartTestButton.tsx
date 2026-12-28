import { useState } from 'react'
import { useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'

import { ChildPickerDialog } from './ChildPickerDialog'
import type { useChildren } from './hooks'

type Props = {
  childrenQuery: ReturnType<typeof useChildren>
  className?: string
  label?: string
}

export function StartTestButton({
  childrenQuery,
  className,
  label = 'Начать тестирование',
}: Props) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  function handleContinue(childId: string) {
    setOpen(false)
    const search = new URLSearchParams({ childId })
    void navigate(`/tests/matrix?${search}`)
  }

  return (
    <ChildPickerDialog
      trigger={<Button className={className}>{label}</Button>}
      open={open}
      onOpenChange={setOpen}
      childrenQuery={childrenQuery}
      onContinue={handleContinue}
    />
  )
}
