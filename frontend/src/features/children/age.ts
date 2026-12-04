// Правила склонения для русского языка
const pluralRules = new Intl.PluralRules('ru')

type Forms = {
  one: string
  few: string
  many: string
}

function plural(n: number, forms: Forms): string {
  const rule = pluralRules.select(n)
  if (rule === 'one') {
    return forms.one
  }
  if (rule === 'few') {
    return forms.few
  }
  return forms.many
}

export function formatAge(birthDate: string, today: Date = new Date()): string {
  const [year, month, day] = birthDate.split('-').map(Number)

  let totalMonths = (today.getFullYear() - year) * 12 + (today.getMonth() + 1 - month)

  if (today.getDate() < day) {
    totalMonths -= 1
  }

  if (totalMonths < 1) {
    return 'меньше месяца'
  }

  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12

  const parts: string[] = []
  if (years > 0) {
    parts.push(`${years} ${plural(years, { one: 'год', few: 'года', many: 'лет' })}`)
  }

  if (months > 0) {
    parts.push(`${months} ${plural(months, { one: 'месяц', few: 'месяца', many: 'месяцев' })}`)
  }

  return parts.join(' ') //склеиваем полученную дату в массиве
}
