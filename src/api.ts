type QueryParams = Record<string, string | number | boolean | undefined | null>

export type CachedApiOptions = { ttl?: number; ttlMs?: number; key?: string; forceRefresh?: boolean }

const getToken = () => {
  try { return localStorage.getItem('hospital.token') || localStorage.getItem('token') || '' } catch { return '' }
}

const getSecretKey = () => {
  try { return localStorage.getItem('hospital.secretKey') || '' } catch { return '' }
}

function getBaseURL() {
  try {
    if (typeof window !== 'undefined' && window.location?.protocol === 'file:') return '/api'
  } catch {}
  try {
    const w = window as any
    if (typeof w.__API_BASE_URL === 'string' && w.__API_BASE_URL.trim()) return w.__API_BASE_URL.trim()
  } catch {}
  try {
    const meta = document.querySelector('meta[name="api-base-url"]') as HTMLMetaElement | null
    if (meta?.content?.trim()) return meta.content.trim()
  } catch {}
  const envUrl = (import.meta as any).env?.VITE_API_URL as string | undefined
  const isDev = Boolean((import.meta as any).env?.DEV)
  if (isDev) {
    if (!envUrl) return '/api'
    if (envUrl.includes('localhost') || envUrl.includes('127.0.0.1')) return '/api'
  }
  return envUrl?.replace(/\/$/, '') || '/api'
}

const baseURL = getBaseURL()

export function withQuery(path: string, params?: QueryParams): string {
  if (!params) return path
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  if (entries.length === 0) return path
  const qs = entries.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&')
  return `${path}${path.includes('?') ? '&' : '?'}${qs}`
}

const cache = new Map<string, { ts: number; data: any }>()
const inflight = new Map<string, Promise<any>>()

export async function api(path: string, init?: RequestInit & { timeoutMs?: number }): Promise<any> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as any || {}),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`
  const secretKey = getSecretKey()
  if (secretKey) headers['x-secret-key'] = secretKey

  const method = String(init?.method || 'GET').toUpperCase()
  const timeoutMs = (init as any)?.timeoutMs || (method === 'GET' ? 30000 : 60000)
  const maxRetries = method === 'GET' ? 2 : 1

  let lastErr: any
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await fetch(`${baseURL}${path}`, { ...init, headers, signal: controller.signal })
      if (!res.ok) {
        const text = await res.text().catch(() => res.statusText)
        let data: any = undefined
        try { data = JSON.parse(text) } catch {}
        const err = new Error(data?.message || text || res.statusText)
        ;(err as any).status = res.status
        ;(err as any).data = data
        throw err
      }
      const contentType = res.headers.get('content-type') || ''
      return contentType.includes('application/json') ? await res.json() : await res.text()
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        lastErr = new Error('Request timed out. Please try again.')
      } else {
        lastErr = err
      }
      const isNetworkErr = !lastErr?.status || lastErr?.name === 'AbortError' || lastErr?.status === 500 || lastErr?.status === 503
      if (attempt < maxRetries && isNetworkErr) {
        await new Promise(r => setTimeout(r, 1000 * (attempt + 1)))
        continue
      }
    } finally {
      clearTimeout(timeoutId)
    }
  }
  throw lastErr
}

export async function cachedApi(path: string, init?: RequestInit, opts?: CachedApiOptions): Promise<any> {
  const key = opts?.key || path
  const ttl = opts?.ttlMs ?? opts?.ttl ?? 15_000
  const method = String(init?.method || 'GET').toUpperCase()
  if (method !== 'GET') return api(path, init)

  if (!opts?.forceRefresh) {
    const hit = cache.get(key)
    if (hit && Date.now() - hit.ts < ttl) return hit.data
  }

  const existing = inflight.get(key)
  if (existing) return existing

  const promise = api(path, init).then(data => {
    cache.set(key, { ts: Date.now(), data })
    inflight.delete(key)
    return data
  }).catch(err => {
    inflight.delete(key)
    throw err
  })
  inflight.set(key, promise)
  return promise
}
