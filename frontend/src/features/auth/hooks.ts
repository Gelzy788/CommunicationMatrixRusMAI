import { useMutation, useQueryClient } from '@tanstack/react-query'

import { refreshCsrf } from '@/lib/api/client'

import { login } from './api'

const userKey = ['auth', 'me'] as const

export const useLogin = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: login,
    gcTime: 0,
    onSuccess: async (user) => {
      await queryClient.cancelQueries({ queryKey: userKey })
      queryClient.setQueryData(userKey, user)
      void refreshCsrf().catch(() => undefined)
    },
  })
}
