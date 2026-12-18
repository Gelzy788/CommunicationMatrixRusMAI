import { demoResult, type MatrixRow, type MatrixStatus } from '@/features/attempts/demoResult'
import { cn } from '@/lib/utils'

const statusStyles = {
  NOT_USED: { label: 'Не используется', color: 'bg-matrix-unused' },
  EMERGING: { label: 'На стадии становления', color: 'bg-matrix-emerging' },
  MASTERED: { label: 'Усвоено', color: 'bg-matrix-mastered' },
  SURPASSED: { label: 'Уже не используется', color: 'bg-matrix-retired' },
} satisfies Record<MatrixStatus, { label: string; color: string }>

const assessmentStatusStyles = {
  NOT_USED: { ...statusStyles.NOT_USED, color: 'bg-card' },
  EMERGING: { ...statusStyles.EMERGING, color: 'bg-assessment-emerging' },
  MASTERED: { ...statusStyles.MASTERED, color: 'bg-assessment-mastered' },
  SURPASSED: { ...statusStyles.SURPASSED, color: 'bg-assessment-surpassed' },
}

function layoutTopRow(row: MatrixRow, columns: number): MatrixRow['slots'] | undefined {
  if (columns !== 17 || (row.level !== 1 && row.level !== 2)) return

  const template: MatrixRow['slots'] = demoResult.rows[row.level - 1].slots
  const skills = row.slots.filter((slot) => 'code' in slot)
  const templateSkills = template.filter((slot) => 'code' in slot)

  if (skills.length !== templateSkills.length) return

  const byCode = new Map(skills.map((skill) => [skill.code, skill]))
  if (!templateSkills.every(({ code }) => byCode.has(code))) return

  return template.map((slot) => {
    if (!('code' in slot)) return slot

    return {
      code: slot.code,
      label: byCode.get(slot.code)?.label ?? slot.label,
      span: slot.span,
    }
  })
}

type Props = {
  rows: MatrixRow[]
  columns?: number
  showMatrixOnMobile?: boolean
  assessmentColors?: boolean
}

export function CommunicationMatrix({ rows, columns = 17, assessmentColors = false }: Props) {
  const styles = assessmentColors ? assessmentStatusStyles : statusStyles
  const firstRow = rows[0]
  const legendInTable = firstRow?.level === 1 && Boolean(layoutTopRow(firstRow, columns))

  const legend = (
    <ul aria-label="Статусы навыков" className="grid gap-1.5 text-small lg:text-muted-foreground">
      {Object.values(styles).map(({ label, color }) => (
        <li key={label} className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={cn('size-3.5 shrink-0 rounded-sm border border-border lg:size-5', color)}
          />
          {label}
        </li>
      ))}
    </ul>
  )

  return (
    <div className="grid min-w-0 gap-4 lg:rounded-xl lg:bg-secondary">
      <div className={cn('grid gap-2 rounded-xl border p-4', legendInTable && 'lg:hidden')}>
        <h2 className="text-label font-semibold">Как читать результат</h2>
        {legend}
      </div>

      <div className="hidden min-w-0 rounded-xl bg-secondary lg:block">
        <div
          role="region"
          aria-label="Таблица навыков по уровням"
          tabIndex={0}
          className="relative overflow-x-auto rounded-xl p-3 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <table
            lang="ru"
            className="w-full min-w-274 table-fixed border-separate border-spacing-2 text-center text-[11px] leading-tight"
          >
            <caption className="sr-only">Матрица коммуникаций</caption>

            <colgroup>
              <col className="w-20" />
              <col span={columns} />
            </colgroup>

            <tbody>
              {rows.map((row) => {
                const { level, label, statuses } = row
                const slots = layoutTopRow(row, columns) ?? row.slots

                return (
                  <tr key={level} className="h-26">
                    <th
                      scope="row"
                      className="rounded-lg bg-foreground p-1 font-normal text-background"
                    >
                      <span className="block">Уровень</span>
                      <span className="block text-h3">{level}</span>
                      <span className="block leading-tight wrap-break-word hyphens-auto">
                        {label}
                      </span>
                    </th>

                    {slots.map((slot, index) => {
                      if (!('code' in slot)) {
                        if (legendInTable && level === 1 && index === slots.length - 1) {
                          return (
                            <td key={index} colSpan={slot.span} className="align-top">
                              <div className="hidden px-5 py-1 text-left lg:block">{legend}</div>
                            </td>
                          )
                        }

                        return <td key={index} colSpan={slot.span} aria-hidden="true" />
                      }

                      const code = statuses?.[slot.code] ?? 'NOT_USED'
                      const status = styles[code]

                      return (
                        <td
                          key={index}
                          colSpan={slot.span}
                          data-status={code}
                          className={cn(
                            'rounded-lg border p-1 align-top wrap-break-word hyphens-auto',
                            status.color,
                          )}
                        >
                          <span className="mb-1 block font-semibold">{slot.code}</span>
                          {slot.label}
                          <span className="sr-only"> · {status.label}</span>
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
