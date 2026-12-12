import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import type { BehaviourAnswer, MatrixCell } from '@/features/questionnaire/types'

const options: readonly { value: BehaviourAnswer; label: string }[] = [
  { value: 'notUsed', label: 'Не используется' },
  { value: 'emerging', label: 'На стадии становления' },
  { value: 'mastered', label: 'Усвоено' },
]

type Props = {
  cell: MatrixCell
  answers: ReadonlyMap<string, BehaviourAnswer>
  comment: string
  onAnswer: (questionId: string, value: BehaviourAnswer) => void
  onComment: (value: string) => void
}

export function CellQuestions({ cell, answers, comment, onAnswer, onComment }: Props) {
  return (
    <section aria-labelledby="behaviour-heading" className="grid gap-4 rounded-lg bg-secondary p-4">
      <div className="grid gap-1">
        <h3 id="behaviour-heading" className="text-label font-semibold">
          Что делает ваш ребёнок, чтобы это показать?
        </h3>
        <p className="text-small text-muted-foreground">
          Выберите один вариант для каждого поведения.
        </p>
      </div>

      {cell.questions.map((question, index) => (
        <div key={question.id} className="grid gap-2">
          <p id={question.id} className="text-small font-semibold">
            {index + 1}. {question.text}
          </p>
          <RadioGroup
            aria-labelledby={question.id}
            value={answers.get(question.id) ?? ''}
            onValueChange={(value) => {
              const option = options.find((item) => item.value === value)
              if (option) onAnswer(question.id, option.value)
            }}
          >
            {options.map(({ value, label }) => (
              <label
                key={value}
                className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border bg-background px-3 py-2 text-center text-small hover:border-primary has-data-checked:border-primary has-data-checked:bg-accent-light has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
              >
                <RadioGroupItem value={value} aria-label={label} className="sr-only" />
                <span>{label}</span>
              </label>
            ))}
          </RadioGroup>
        </div>
      ))}

      {cell.allowComment && (
        <label className="grid gap-2 text-label">
          Комментарий (необязательно)
          <textarea
            className="min-h-24 w-full resize-y rounded-lg border bg-background p-3 text-small focus-visible:outline-2 focus-visible:outline-ring"
            placeholder="Напишите, что ещё вы замечаете"
            maxLength={511}
            value={comment}
            onChange={(event) => onComment(event.target.value)}
          />
        </label>
      )}
    </section>
  )
}
