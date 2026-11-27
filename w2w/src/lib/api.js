const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '')
const TOKEN_KEY = 'w2w-auth-token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const saveToken = token => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

export async function apiRequest(path, {method = 'GET', body} = {}) {
  const headers = {'Content-Type': 'application/json'}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      ...(body === undefined ? {} : {body: JSON.stringify(body)})
    })
  } catch {
    throw new Error('API request failed. Check that the backend is running, VITE_API_URL is correct, and the frontend origin is allowed by backend CORS.')
  }
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || `API request failed (${response.status})`)
  return result
}
