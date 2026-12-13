import { ArrowLeftIcon, ArrowRightIcon, UserRoundIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useBeforeUnload, useBlocker } from 'react-router'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button, buttonVariants } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { getQuestionnaireSteps } from '@/features/questionnaire/assessment'
import { CellQuestions } from '@/features/questionnaire/CellQuestions'
import { QuestionVideo } from '@/features/questionnaire/QuestionVideo'
import type { MatrixLevel, QuestionnaireDraft } from '@/features/questionnaire/types'
import { cn } from '@/lib/utils'

const entryOptions = [
  { value: 'yes', label: 'Да' },
  { value: 'no', label: 'Нет — навыки этой стадии отсутствуют' },
  { value: 'surpassed', label: 'Нет — мой ребёнок вырос из этой стадии' },
] as const

const cellOptions = [
  { value: 'yes', label: 'Да' },
  { value: 'no', label: 'Нет' },
] as const

type Props = {
  childName: string
  childAge: string
  levels: readonly MatrixLevel[]
  onFinish: (draft: QuestionnaireDraft) => void
}

export function MatrixQuestionnaire({ childName, childAge, levels, onFinish }: Props) {
  const [stepIndex, setStepIndex] = useState(0)
  const [videoHidden, setVideoHidden] = useState(false)
  const [draft, setDraft] = useState<QuestionnaireDraft>(() => ({
    entries: new Map(),
    cells: new Map(),
    behaviours: new Map(),
    comments: new Map(),
  }))
  const questionHeading = useRef<HTMLHeadingElement>(null)
  const hasDraft = draft.entries.size > 0
  const blocker = useBlocker(hasDraft)

  useBeforeUnload((event) => {
    if (hasDraft) {
      event.preventDefault()
      event.returnValue = true
    }
  })

  useEffect(() => {
    questionHeading.current?.focus({ preventScroll: true })
    if (stepIndex > 0) window.scrollTo(0, 0)
  }, [stepIndex])

  const steps = getQuestionnaireSteps(levels, draft.entries)
  const step = steps[stepIndex]
  const cell = step.kind === 'cell' ? step.cell : undefined
  const { entryQuestion } = step.level
  const code = cell?.id.slice(step.level.id.length + 1)
  const title = cell ? `${code}: ${cell.name}` : 'Входной вопрос'
  const video = cell ? (cell.video ?? { title: `Видеопример ${code}` }) : undefined
  const showVideo = Boolean(video && !videoHidden)
  const selected = cell ? draft.cells.get(cell.id) : draft.entries.get(entryQuestion.id)
  const details = cell && selected === 'yes' ? cell : undefined
  const options = cell ? cellOptions : entryOptions
  const last = stepIndex === steps.length - 1
  const canContinue =
    selected !== undefined &&
    (!details || details.questions.every(({ id }) => draft.behaviours.has(id)))
  const progress =
    step.kind === 'cell'
      ? Math.round((step.cellNumber / step.level.cells.length) * 100)
      : Math.round((step.levelNumber / levels.length) * 100)

  function setAnswer(value: unknown) {
    if (value !== 'yes' && value !== 'no' && value !== 'surpassed') return
    if (cell) {
      if (value !== 'surpassed') {
        setDraft((previous) => ({
          ...previous,
          cells: new Map(previous.cells).set(cell.id, value),
        }))
      }
    } else {
      setDraft((previous) => ({
        ...previous,
        entries: new Map(previous.entries).set(entryQuestion.id, value),
      }))
    }
  }

  function goTo(next: number) {
    setVideoHidden(false)
    setStepIndex(next)
  }

  return (
    <section className="page-container grid min-w-0 gap-4 py-(--section-gap) lg:gap-6 lg:py-10">
      <header className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-start">
        <h1 className="text-h2">{title}</h1>
        <Link
          to="/tests"
          className={cn(
            buttonVariants({
              variant: 'outline',
              className: 'hidden lg:inline-flex lg:w-52',
            }),
          )}
        >
          Выйти из теста
        </Link>
        <p className="flex items-center gap-2 text-label lg:hidden">
          <UserRoundIcon aria-hidden="true" className="size-4 text-primary" />
          {childName} · {childAge}
        </p>
        <p className="text-small text-muted-foreground lg:col-start-1">
          Уровень {step.levelNumber} · {step.level.name}
          <span className="hidden lg:inline"> · {childName}</span>
        </p>
      </header>

      <Progress
        value={progress}
        aria-label="Прогресс блока"
        className="justify-between gap-3 [&_[data-slot=progress-track]]:h-1.5"
      >
        <span className="text-small text-muted-foreground">
          {step.kind === 'cell'
            ? `Вопрос ${step.cellNumber} из ${step.level.cells.length}`
            : `Уровень ${step.levelNumber} из ${levels.length}`}
        </span>
        <span className="text-label text-link">{progress}%</span>
      </Progress>

      <div
        className={cn(
          'grid min-w-0 items-start gap-4 lg:grid-rows-[auto_auto_1fr] lg:gap-x-8 lg:gap-y-5',
          showVideo
            ? 'lg:grid-cols-[minmax(0,37rem)_minmax(0,1fr)]'
            : 'lg:mx-auto lg:w-full lg:max-w-212',
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none hidden self-stretch rounded-xl border lg:row-span-2 lg:row-start-1 lg:block',
            showVideo ? 'lg:col-start-2' : 'lg:col-start-1',
          )}
        />

        <div
          className={cn(
            'grid min-w-0 gap-2 lg:row-start-1 lg:px-8 lg:pt-8',
            showVideo ? 'lg:col-start-2' : 'lg:col-start-1',
          )}
        >
          <h2
            id="matrix-question"
            ref={questionHeading}
            tabIndex={-1}
            className="text-h3 text-wrap"
          >
            {cell?.description ?? entryQuestion.text}
          </h2>
          {!cell && <p className="text-small text-muted-foreground">{entryQuestion.description}</p>}
        </div>

        {video && (
          <div
            className={cn(
              'grid min-w-0 gap-3',
              showVideo
                ? 'lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:rounded-xl lg:border lg:p-8'
                : 'order-last lg:col-start-1 lg:px-8',
            )}
          >
            <div id="matrix-question-video" hidden={!showVideo}>
              {showVideo && <QuestionVideo {...video} />}
            </div>
            <button
              type="button"
              aria-expanded={showVideo}
              aria-controls="matrix-question-video"
              className="min-h-11 w-fit text-left text-label link"
              onClick={() => setVideoHidden(showVideo)}
            >
              {showVideo ? 'Открыть вопрос без видео' : 'Посмотреть видео с примером'}
            </button>
          </div>
        )}

        <div
          className={cn(
            'grid min-w-0 gap-4 lg:row-start-2 lg:px-8 lg:pb-8',
            showVideo ? 'lg:col-start-2' : 'lg:col-start-1',
          )}
        >
          <RadioGroup
            aria-labelledby="matrix-question"
            value={selected ?? ''}
            onValueChange={setAnswer}
            className={cell ? 'grid-cols-2' : ''}
          >
            {options.map(({ value, label }) => (
              <label
                key={value}
                className="flex min-h-13 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-small hover:bg-muted has-data-checked:border-primary has-data-checked:bg-secondary"
              >
                <RadioGroupItem
                  value={value}
                  aria-label={label}
                  className="size-5 border-muted-foreground"
                />
                <span>{label}</span>
              </label>
            ))}
          </RadioGroup>

          {details && (
            <CellQuestions
              key={details.id}
              cell={details}
              answers={draft.behaviours}
              comment={draft.comments.get(details.id) ?? ''}
              onAnswer={(questionId, value) =>
                setDraft((previous) => ({
                  ...previous,
                  behaviours: new Map(previous.behaviours).set(questionId, value),
                }))
              }
              onComment={(value) =>
                setDraft((previous) => ({
                  ...previous,
                  comments: new Map(previous.comments).set(details.id, value),
                }))
              }
            />
          )}

          <Link
            to="/tests"
            className="inline-flex min-h-11 w-fit items-center text-label link lg:hidden"
          >
            Выйти из теста
          </Link>
          <div className="grid grid-cols-2 gap-3 lg:flex lg:justify-between">
            <Button
              type="button"
              variant="outline"
              disabled={stepIndex === 0}
              onClick={() => goTo(stepIndex - 1)}
            >
              <ArrowLeftIcon aria-hidden="true" />
              Назад
            </Button>
            <Button
              type="button"
              disabled={!canContinue}
              onClick={() => {
                if (last) onFinish(draft)
                else goTo(stepIndex + 1)
              }}
            >
              {last ? 'Показать матрицу' : 'Далее'}
              {!last && <ArrowRightIcon aria-hidden="true" />}
            </Button>
          </div>
        </div>
      </div>

      <AlertDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open && blocker.state === 'blocked') blocker.reset()
        }}
      >
        <AlertDialogContent className="bg-background">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-h3">Выйти из теста?</AlertDialogTitle>
            <AlertDialogDescription className="text-small">
              Выбранные ответы будут потеряны.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Остаться</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (blocker.state === 'blocked') blocker.proceed()
              }}
            >
              Выйти
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
