export const API_BASE = (import.meta.env.VITE_API_URL ?? '/__api').replace(/\/$/, '');
export const GOOGLE_CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '';

export class NetworkError extends Error {
  constructor() {
    super('Serveur injoignable');
  }
}

export interface ApiResponse<T = unknown> {
  status: number;
  data: T;
}

/** Requête JSON avec le cookie de session. Les statuts HTTP ne lèvent pas d'exception ; seule la coupure réseau le fait. */
export async function api<T = unknown>(method: string, path: string, body?: unknown): Promise<ApiResponse<T>> {
  let res: Response;
  try {
    res = await fetch(API_BASE + path, {
      method,
      credentials: 'include',
      headers: { Accept: 'application/json', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new NetworkError();
  }
  let data: unknown = null;
  if (res.status !== 204) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }
  return { status: res.status, data: data as T };
}

export function errorMessage(data: unknown, fallback: string): string {
  const d = (data as { detail?: unknown } | null)?.detail;
  return typeof d === 'string' && d ? d : fallback;
}
