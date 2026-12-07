export const DEFAULT_FETCH_TIMEOUT_MS = 15_000;

export function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs: number = DEFAULT_FETCH_TIMEOUT_MS
): Promise<Response> {
  if (init.signal || typeof AbortSignal.timeout !== 'function') {
    return fetch(url, init);
  }
  return fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}

export async function readJsonOrNull<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}
