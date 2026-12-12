import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { ApiError } from '@/lib/api/errors'

import { createChild, getChildren } from './api'
import type { Child } from './mocks'

const childrenKey = ['children'] as const

export function useChildren() {
  return useQuery({
    queryKey: childrenKey,
    queryFn: ({ signal }) => getChildren(signal),
    retry: (failures, error) =>
      failures < 1 && (!(error instanceof ApiError) || error.status >= 500),
  })
}

export function useCreateChild() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createChild,
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'INVALID_RESPONSE') {
        void queryClient.invalidateQueries({ queryKey: childrenKey })
      }
    },
    onSuccess: async (created) => {
      await queryClient.cancelQueries({ queryKey: childrenKey })
      queryClient.setQueryData<Child[]>(childrenKey, (children) => [
        ...(children ?? []).filter((child) => child.id !== created.id),
        created,
      ])
      void queryClient.invalidateQueries({ queryKey: childrenKey })
    },
  })
}
