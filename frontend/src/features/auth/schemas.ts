import { z } from 'zod'

import {
  EMAIL_MAX_LENGTH,
  FULL_NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '@/lib/validation'

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, 'Введите имя родителя.')
      .max(FULL_NAME_MAX_LENGTH, `Имя должно содержать до ${FULL_NAME_MAX_LENGTH} символов.`),
    email: z
      .string()
      .trim()
      .max(EMAIL_MAX_LENGTH, `Email должен содержать до ${EMAIL_MAX_LENGTH} символов.`)
      .pipe(z.email('Введите корректный email.')),
    password: z
      .string()
      .min(PASSWORD_MIN_LENGTH, `Пароль должен содержать от ${PASSWORD_MIN_LENGTH} символов.`)
      .max(PASSWORD_MAX_LENGTH, `Пароль должен содержать до ${PASSWORD_MAX_LENGTH} символов.`),
    confirmPassword: z.string().min(1, 'Подтвердите пароль.'),
    consentAccepted: z.boolean().refine(Boolean, 'Подтвердите согласие на обработку данных.'),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Пароли не совпадают.',
  })

export type RegisterValues = z.infer<typeof registerSchema>
