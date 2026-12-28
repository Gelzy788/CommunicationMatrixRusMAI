import { ApiError } from './errors'

type ApiPath = `/api/${string}`
type Options = { signal?: AbortSignal; cache?: RequestCache } | { method: 'POST'; body: object }

let pendingCsrf: Promise<string> | undefined

declare global {
  interface ImportMetaEnv {
    readonly VITE_CSRF_HEADER?: string
  }
}

//отправляем запрос
async function send(path: ApiPath, options: RequestInit = {}) {
  const response = await fetch(path, {
    ...options /*копируем переданные параметры в новый объект*/,
    credentials: 'same-origin',
  })

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null)

    if (body && typeof body === 'object' && 'code' in body && 'message' in body) {
      if (typeof body.code === 'string' && typeof body.message === 'string') {
        throw new ApiError(body.code, body.message, response.status)
      }
    }

    throw new ApiError(
      response.status === 401 ? 'UNAUTHORIZED' : 'HTTP_ERROR',
      'Сервер не смог обработать запрос.',
      response.status,
    )
  }

  return response
}

//получаем токен
function readCsrfCookie() {
  const cookie = document.cookie.split('; ').find((entry) => entry.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : undefined
}

//запрашиваем токен у сервера
export function refreshCsrf() {
  pendingCsrf ??= send('/api/auth/csrf', { cache: 'no-store' })
    .then(() => {
      const token = readCsrfCookie()
      if (!token) {
        throw new Error(
          'Не удалось получить токен для сохранения. Обновите страницу и попробуйте ещё раз.',
        )
      }
      return token
    })
    .finally(() => {
      pendingCsrf = undefined
    })

  return pendingCsrf
}

async function readJson<T>(response: Response): Promise<T> {
  try {
    const data: unknown = await response.json()
    return data as T
  } catch {
    throw new ApiError(
      'INVALID_RESPONSE',
      'Сервер вернул ответ, который не удалось прочитать.',
      response.status,
    )
  }
}

export async function apiResponse(path: ApiPath, options: Options = {}): Promise<Response> {
  if (!('method' in options)) {
    return send(path, {
      signal: options.signal,
      cache: options.cache ?? 'no-store',
    })
  }

  return sendMutation(path, options.body, options.method)
}

export async function sendMutation(
  path: ApiPath,
  payload?: object,
  method: 'POST' | 'PUT' | 'DELETE' = 'POST',
) {
  const body = JSON.stringify(payload)
  const headerName = import.meta.env.VITE_CSRF_HEADER || 'X-XSRF-TOKEN'

  const post = (token: string) =>
    send(path, {
      method,
      headers: { 'Content-Type': 'application/json', [headerName]: token },
      body,
    })

  const token = readCsrfCookie() || (await refreshCsrf())

  try {
    return await post(token)
  } catch (error) {
    if (!(error instanceof ApiError) || error.code !== 'CSRF_INVALID') {
      throw error
    }

    return post(await refreshCsrf())
  }
}

export async function apiRequest<T>(path: ApiPath, options: Options = {}): Promise<T> {
  return readJson<T>(await apiResponse(path, options))
}
