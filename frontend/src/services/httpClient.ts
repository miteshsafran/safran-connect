interface ApiErrorPayload {
  detail?: string
}

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'

export async function postJson<TResponse, TBody>(
  path: string,
  payload: TBody,
  signal?: AbortSignal,
): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  })

  if (!response.ok) {
    const errorPayload = (await response.json().catch(() => ({}))) as ApiErrorPayload
    throw new Error(errorPayload.detail ?? 'Request failed. Please try again.')
  }

  return (await response.json()) as TResponse
}
