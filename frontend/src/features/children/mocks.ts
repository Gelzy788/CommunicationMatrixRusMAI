/* Ответ от бэка по ребенку*/

export type Child = {
  id: number
  name: string
  birthDate: string
  createdAt: string
}

export type CreateChildInput = Pick<Child, 'name' | 'birthDate'>
