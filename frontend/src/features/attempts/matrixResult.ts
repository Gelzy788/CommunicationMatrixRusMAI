import { z } from 'zod'

import type { MatrixRow, MatrixStatus } from '@/features/attempts/demoResult'
import { ApiError } from '@/lib/api/errors'

const statusCodes = {
  notUsed: 'NOT_USED',
  emerging: 'EMERGING',
  mastered: 'MASTERED',
  surpassed: 'SURPASSED',
} satisfies Record<string, MatrixStatus>

const positiveInteger = z.number().int().positive()

const matrixSchema = z.object({
  layout: z.object({ columns: positiveInteger }),
  levels: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        row: positiveInteger,
        cells: z.array(
          z.object({
            id: z.string(),
            name: z.string(),
            columnStart: positiveInteger,
            columnSpan: positiveInteger,
            cellState: z.enum(['notUsed', 'emerging', 'mastered', 'surpassed']),
          }),
        ),
      }),
    )
    .min(1),
})

const metadata = z.object({
  id: positiveInteger.optional(),
  completedAt: z.iso.datetime({ offset: true }).optional(),
})

const resultSchema = z.union([
  metadata.extend({ matrix: matrixSchema }),
  matrixSchema.extend(metadata.shape),
])

export function readMatrixResult(response: unknown) {
  const parsed = resultSchema.safeParse(response)
  if (!parsed.success) throw invalidMatrix()

  const { id, completedAt } = parsed.data
  const matrix = 'matrix' in parsed.data ? parsed.data.matrix : parsed.data
  const { columns } = matrix.layout

  const rows = [...matrix.levels]
    .sort((a, b) => a.row - b.row)
    .map<MatrixRow>((level) => {
      const slots: MatrixRow['slots'] = []
      const statuses: NonNullable<MatrixRow['statuses']> = {}
      let nextColumn = 1

      for (const cell of [...level.cells].sort((a, b) => a.columnStart - b.columnStart)) {
        const afterCell = cell.columnStart + cell.columnSpan

        if (cell.columnStart < nextColumn || afterCell > columns + 1) {
          throw invalidMatrix()
        }

        if (cell.columnStart > nextColumn) {
          slots.push({ span: cell.columnStart - nextColumn })
        }

        const code = cell.id.replace(`${level.id}_`, '')
        slots.push({ code, label: cell.name, span: cell.columnSpan })
        statuses[code] = statusCodes[cell.cellState]
        nextColumn = afterCell
      }

      if (nextColumn <= columns) {
        slots.push({ span: columns + 1 - nextColumn })
      }

      return { level: level.row, label: level.name, slots, statuses }
    })

  return { id, completedAt, columns, rows }
}

function invalidMatrix() {
  return new ApiError(
    'INVALID_RESPONSE',
    'Сервер ответил на сохранение, но матрицу не удалось прочитать. Проверьте раздел результатов перед повторным прохождением.',
    201,
  )
}
