import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { deleteMatrixAttempt, getMatrixHistory, type MatrixHistoryEntry } from './api'

const historyKey = ['matrix-history'] as const

export function useMatrixHistory(childIds: number[]) {
  const sortedIds = childIds.toSorted((first, second) => first - second)

  return useQuery({
    queryKey: [...historyKey, sortedIds],
    queryFn: ({ signal }) => getMatrixHistory(sortedIds, signal),
    enabled: sortedIds.length > 0,
  })
}

export function useDeleteMatrixAttempt() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteMatrixAttempt,
    onSuccess: async (_, attemptId) => {
      await queryClient.cancelQueries({ queryKey: historyKey })
      queryClient.setQueriesData<MatrixHistoryEntry[]>({ queryKey: historyKey }, (history) =>
        history?.filter((attempt) => attempt.id !== attemptId),
      )
      void queryClient.invalidateQueries({ queryKey: historyKey })
    },
  })
}
