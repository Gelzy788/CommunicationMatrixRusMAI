export type MatrixStatus = 'NOT_USED' | 'EMERGING' | 'MASTERED' | 'SURPASSED'

type Skill = {
  code: string
  label: string
  span?: number
}

type Slot = Skill | { span: number }

export type MatrixRow = {
  level: number
  label: string
  slots: Slot[]
  statuses?: Partial<Record<string, MatrixStatus>>
}

const skills = [
  'Отказывается, отклоняет',
  'Просит продолжить действие',
  'Просит новое действие',
  'Просит чего-то больше',
  'Делает выбор',
  'Просит новый предмет',
  'Просит дать отсутствующий предмет',
  'Требует внимания',
  'Демонстрирует привязанность',
  'Приветствует людей',
  'Предлагает, делится',
  'Привлекает ваше внимание к чему-либо',
  'Вежливые формы общения',
  'Отвечает на закрытые вопросы',
  'Задаёт вопросы',
  'Называет предметы и людей',
  'Комментирует',
].map((label, index) => ({ code: `C${index + 1}`, label }))

const firstSixSkills = skills.slice(0, 6)

export const demoResult = {
  id: 41,
  childName: 'Миша',
  completedDate: '2024-10-12',
  birthDate: '2021-04-12',
  rows: [
    {
      level: 1,
      label: 'Ненамеренное поведение',
      slots: [
        { code: 'A1', label: 'Выражение дискомфорта' },
        { code: 'A2', label: 'Выражение комфорта', span: 5 },
        { span: 1 },
        { code: 'A3', label: 'Проявляет интерес к другим людям', span: 2 },
        { span: 8 },
      ],
    },
    {
      level: 2,
      label: 'Намеренное поведение',
      slots: [
        { code: 'B1', label: 'Протестует' },
        { code: 'B2', label: 'Продолжает действие', span: 2 },
        { code: 'B3', label: 'Хочет получить больше', span: 3 },
        { span: 1 },
        { code: 'B4', label: 'Привлекает внимание', span: 2 },
        { span: 8 },
      ],
      statuses: { B1: 'EMERGING' },
    },
    {
      level: 3,
      label: 'Нестандартное общение',
      slots: [...firstSixSkills, { span: 1 }, ...skills.slice(7, 9), { span: 8 }],
      statuses: { C1: 'EMERGING', C2: 'EMERGING' },
    },
    {
      level: 4,
      label: 'Стандартное общение',
      slots: [...firstSixSkills, { span: 1 }, ...skills.slice(7, 15), { span: 2 }],
      statuses: { C1: 'EMERGING' },
    },
    {
      level: 5,
      label: 'Конкретные символы',
      slots: skills,
      statuses: { C15: 'EMERGING', C16: 'EMERGING' },
    },
    {
      level: 6,
      label: 'Абстрактные символы',
      slots: skills,
      statuses: { C1: 'EMERGING', C15: 'EMERGING' },
    },
    {
      level: 7,
      label: 'Язык',
      slots: skills,
      statuses: { C2: 'EMERGING', C15: 'EMERGING' },
    },
  ] satisfies MatrixRow[],
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export const demoResultDateLabel = dateFormat
  .format(new Date(demoResult.completedDate))
  .replace(/\sг\.$/, '')
