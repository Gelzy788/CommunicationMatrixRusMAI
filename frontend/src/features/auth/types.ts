export type User = {
  id: number
  email: string
  fullName: string
}

export type RegisterInput = Pick<User, 'email' | 'fullName'> & {
  password: string
  consentAccepted: boolean
}
