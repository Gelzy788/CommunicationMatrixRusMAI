import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'

import { deleteAccount, getMe, login, logout, registerAccount } from '@/features/auth/api.ts'
import { refreshCsrf } from '@/lib/api/client'

const userKey = ['auth', 'me'] as const

async function clearSessionQueries(queryClient: QueryClient) {
  const currentUser = { queryKey: userKey, exact: true }
  await queryClient.cancelQueries(currentUser)
  queryClient.setQueryData(userKey, null)
  const userQuery = queryClient.getQueryCache().find(currentUser)
  queryClient.removeQueries({ predicate: (query) => query !== userQuery })
}

export function useMe() {
  return useQuery({
    queryKey: userKey,
    queryFn: ({ signal }) => getMe(signal),
    retry: false,
  })
}

export function useRegister() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registerAccount,
    gcTime: 0,
    onSuccess: async (user) => {
      await queryClient.cancelQueries({ queryKey: userKey })
      queryClient.setQueryData(userKey, user)

      void refreshCsrf().catch(() => undefined)
    },
  })
}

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

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: logout,
    gcTime: 0,
    onSuccess: () => clearSessionQueries(queryClient),
  })
}

export function useDeleteAccount() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAccount,
    gcTime: 0,
    onSuccess: () => clearSessionQueries(queryClient),
  })
}
