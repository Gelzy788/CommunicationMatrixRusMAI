import { readMatrixResult } from '@/features/attempts/matrixResult'
import type {
  BehaviourAnswer,
  MatrixCell,
  MatrixLevel,
  QuestionnaireDraft,
} from '@/features/questionnaire/types'

export type QuestionnaireStep =
  | { kind: 'entry'; level: MatrixLevel; levelNumber: number }
  | {
      kind: 'cell'
      level: MatrixLevel
      levelNumber: number
      cell: MatrixCell
      cellNumber: number
    }

export function getQuestionnaireSteps(
  levels: readonly MatrixLevel[],
  entries: QuestionnaireDraft['entries'],
): QuestionnaireStep[] {
  const steps: QuestionnaireStep[] = []

  for (const [levelIndex, level] of levels.entries()) {
    const levelNumber = levelIndex + 1
    steps.push({ kind: 'entry', level, levelNumber })

    const answer = entries.get(level.entryQuestion.id)

    if (answer === 'no') break

    if (answer === 'yes') {
      level.cells.forEach((cell, cellIndex) => {
        steps.push({
          kind: 'cell',
          level,
          levelNumber,
          cell,
          cellNumber: cellIndex + 1,
        })
      })
    }
  }

  return steps
}

const points: Record<BehaviourAnswer, number> = {
  notUsed: 0,
  emerging: 1,
  mastered: 2,
}

function statusForPoints(score: number, max: number): BehaviourAnswer {
  if (max === 0 || score * 5 < max * 2) return 'notUsed'
  return score * 5 < max * 4 ? 'emerging' : 'mastered'
}

const wideCells: Record<string, readonly [number, number]> = {
  A1: [1, 1],
  A2: [2, 6],
  A3: [8, 7],
  B1: [1, 1],
  B2: [2, 3],
  B3: [5, 3],
  B4: [8, 7],
}

export function getMatrixCellResult(
  cell: MatrixCell,
  answers: readonly BehaviourAnswer[],
  outgrown: boolean,
) {
  const score = answers.reduce((total, answer) => total + points[answer], 0)
  const cellState = outgrown
    ? 'surpassed'
    : statusForPoints(score, answers.length * points.mastered)
  const code = cell.id.split('_').at(-1) ?? ''
  const [columnStart, columnSpan] = wideCells[code] ?? [Number(code.slice(1)), 1]

  return { id: cell.id, name: cell.name, columnStart, columnSpan, cellState }
}

const entryCodes = {
  yes: 'yes',
  no: 'noStop',
  surpassed: 'noOutgrown',
} as const

export function completeQuestionnaire(levels: readonly MatrixLevel[], draft: QuestionnaireDraft) {
  let stopped = false

  const assessedLevels = levels.map((level, index) => {
    const entry = stopped ? undefined : draft.entries.get(level.entryQuestion.id)
    if (entry === 'no') stopped = true

    const cells = level.cells.map((cell) => {
      const included = entry === 'yes' && draft.cells.get(cell.id) === 'yes'
      const answers = cell.questions.map(({ id }) => ({
        id,
        value: included ? (draft.behaviours.get(id) ?? 'notUsed') : 'notUsed',
      }))

      const comment =
        included && cell.allowComment ? (draft.comments.get(cell.id)?.trim() ?? '') : ''

      return {
        response: [
          cell.id,
          {
            ...Object.fromEntries(answers.map(({ id, value }) => [id, value])),
            comment,
          },
        ] as const,
        result: getMatrixCellResult(
          cell,
          answers.map(({ value }) => value),
          entry === 'surpassed',
        ),
      }
    })

    return {
      response: {
        id: level.id,
        [level.entryQuestion.id]: entryCodes[entry ?? 'no'],
        cells: Object.fromEntries(cells.map(({ response }) => response)),
      },
      result: {
        id: level.id,
        name: level.name,
        row: index + 1,
        cells: cells.map(({ result }) => result),
      },
    }
  })

  return {
    levels: assessedLevels.map(({ response }) => response),
    matrix: readMatrixResult({
      layout: { columns: 17 },
      levels: assessedLevels.map(({ result }) => result),
    }),
  }
}
