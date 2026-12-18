import { useQuery } from '@tanstack/react-query'

import { getMatrixQuestionnaire, matrixTestType } from '@/features/questionnaire/api'
import { ApiError } from '@/lib/api/errors'

export function useMatrixQuestionnaire() {
  return useQuery({
    queryKey: ['questionnaires', matrixTestType],
    queryFn: ({ signal }) => getMatrixQuestionnaire(signal),
    staleTime: Infinity,
    gcTime: 0,
    retry: (count, error) => count < 1 && (!(error instanceof ApiError) || error.status >= 500),
  })
}
