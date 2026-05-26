// Service API principal — connexion au backend Django
// Les méthodes sont préparées mais utilisent des mocks jusqu'au déploiement backend

const BASE_URL = (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ?? 'http://localhost:8000/api'
const TIMEOUT_MS = 10000

const getToken = (): string | null => {
  try {
    const stored = localStorage.getItem('caisse-auth')
    if (!stored) return null
    return JSON.parse(stored)?.state?.token ?? null
  } catch { return null }
}

const fetchWithTimeout = async (url: string, options: RequestInit = {}): Promise<Response> => {
  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const token = getToken()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> ?? {}),
    }
    if (token) headers['Authorization'] = `Bearer ${token}`
    const res = await fetch(`${BASE_URL}${url}`, { ...options, headers, signal: controller.signal })
    if (res.status === 401) {
      localStorage.removeItem('caisse-auth')
      window.location.href = '/auth/login'
    }
    return res
  } finally {
    clearTimeout(id)
  }
}

export const api = {
  get: (url: string) => fetchWithTimeout(url),
  post: (url: string, body: unknown) => fetchWithTimeout(url, { method: 'POST', body: JSON.stringify(body) }),
  put: (url: string, body: unknown) => fetchWithTimeout(url, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (url: string) => fetchWithTimeout(url, { method: 'DELETE' }),
}

export default api
