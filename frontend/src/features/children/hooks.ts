import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { ApiError } from '@/lib/api/errors'

import { createChild, deleteChild, getChildren, updateChild } from './api'
import type { Child, CreateChildInput } from './mocks'

const childrenKey = ['children'] as const

export function useChildren() {
  return useQuery({
    queryKey: childrenKey,
    queryFn: ({ signal }) => getChildren(signal),
    retry: (failures, error) =>
      failures < 1 && (!(error instanceof ApiError) || error.status >= 500),
  })
}

export function useSaveChild(child?: Child) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateChildInput) => {
      if (!child) return createChild(input)
      await updateChild(child.id, input)
      return { ...child, ...input }
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'INVALID_RESPONSE') {
        void queryClient.invalidateQueries({ queryKey: childrenKey })
      }
    },
    onSuccess: async (created) => {
      await queryClient.cancelQueries({ queryKey: childrenKey })
      if (created) {
        queryClient.setQueryData<Child[]>(childrenKey, (children = []) =>
          children.some((item) => item.id === created.id)
            ? children.map((item) => (item.id === created.id ? created : item))
            : [...children, created],
        )
      }
      await queryClient.invalidateQueries({ queryKey: childrenKey })
    },
  })
}

export function useDeleteChild() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteChild,
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: childrenKey })
      queryClient.setQueryData<Child[]>(childrenKey, (children) =>
        children?.filter((child) => child.id !== id),
      )
      await queryClient.invalidateQueries({ queryKey: childrenKey })
    },
  })
}
