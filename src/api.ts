/// <reference types="vite/client" />

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

export interface UserOut {
  id: number
  name: string
  email: string
  mobile_no: string
}

export interface ShopOut {
  id: number
  shop_name: string
  owner_name: string
  status: string
}

export interface AuthSession {
  message: string
  access_token: string
  token_type: string
  user: UserOut
  shop: ShopOut | null
}

export interface SubscriptionStatus {
  active: boolean
  plan_name: string
  amount_inr: number
  status: string
  expires_at: string | null
  days_remaining: number
}

export interface CreateOrderResponse {
  order_id: string
  amount_paise: number
  currency: string
  key_id: string
  shop_name: string
}

const SESSION_KEY = 'printdesk_web_session'

export function saveSession(session: AuthSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function getSession(): AuthSession | null {
  const raw = localStorage.getItem(SESSION_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthSession
  } catch {
    return null
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {})
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  })
  const data = (await res.json().catch(() => ({}))) as { detail?: string } & T
  if (!res.ok) {
    throw new Error(data.detail || 'Something went wrong. Please try again.')
  }
  return data
}

export function loginUser(email: string, password: string): Promise<AuthSession> {
  return requestJson<AuthSession>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  })
}

export function registerUser(payload: {
  name: string
  email: string
  mobile: string
  password: string
}): Promise<AuthSession> {
  return requestJson<AuthSession>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
}

export function registerShop(
  payload: { shop_name: string; owner_name: string; mobile: string },
  token: string
): Promise<ShopOut> {
  return requestJson<ShopOut>(
    '/api/shops/register',
    {
      method: 'POST',
      body: JSON.stringify(payload)
    },
    token
  )
}

export function fetchSubscriptionStatus(token: string): Promise<SubscriptionStatus> {
  return requestJson<SubscriptionStatus>('/api/subscription/status', { method: 'GET' }, token)
}

export function createRazorpayOrder(token: string): Promise<CreateOrderResponse> {
  return requestJson<CreateOrderResponse>(
    '/api/subscription/create-order',
    { method: 'POST', body: JSON.stringify({}) },
    token
  )
}

export function verifyRazorpayPayment(
  payload: {
    razorpay_order_id: string
    razorpay_payment_id: string
    razorpay_signature: string
  },
  token: string
): Promise<{ success: boolean; message: string; subscription: SubscriptionStatus }> {
  return requestJson(
    '/api/subscription/verify-payment',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  )
}

/* ── Password Reset ─────────────────────────────────────────── */

export function requestPasswordReset(email: string): Promise<{ message: string }> {
  return requestJson<{ message: string }>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email })
  })
}

export function confirmPasswordReset(
  email: string,
  otp: string,
  new_password: string
): Promise<{ message: string }> {
  return requestJson<{ message: string }>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, otp, new_password })
  })
}

/* ── Admin ──────────────────────────────────────────────────── */

export interface AdminUserRecord {
  id: number
  name: string
  email: string
  mobile_no: string
  is_email_verified: boolean
  created_at: string | null
  shop: {
    id: number
    shop_name: string
    owner_name: string
    email: string | null
    mobile_no: string
    address: string | null
    city: string | null
    state: string | null
    pincode: string | null
    status: string
  } | null
  subscription: {
    active: boolean
    plan_name: string
    status: string
    amount_inr: number
    expires_at: string | null
    days_remaining: number
    total_paid_inr: number
  }
}

export interface AdminOverview {
  stats: {
    total_users: number
    total_shops: number
    active_subscriptions: number
    total_revenue_inr: number
  }
  users: AdminUserRecord[]
}

const ADMIN_TOKEN_KEY = 'printdesk_admin_token'

export function saveAdminToken(token: string): void {
  sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY)
}

export function clearAdminToken(): void {
  sessionStorage.removeItem(ADMIN_TOKEN_KEY)
}

export function adminLogin(
  email: string,
  password: string
): Promise<{ access_token: string; email: string }> {
  return requestJson('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  })
}

export function fetchAdminOverview(token: string): Promise<AdminOverview> {
  return requestJson<AdminOverview>('/api/admin/overview', { method: 'GET' }, token)
}

export function deleteInactiveUser(
  userId: number,
  token: string
): Promise<{ deleted: boolean; user_id: number; message: string }> {
  return requestJson(
    `/api/admin/users/${userId}`,
    { method: 'DELETE' },
    token
  )
}
