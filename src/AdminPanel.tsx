import { useEffect, useState, type FormEvent } from 'react'
import {
  adminLogin,
  clearAdminToken,
  deleteInactiveUser,
  fetchAdminOverview,
  getAdminToken,
  saveAdminToken,
  type AdminOverview
} from './api'

interface AdminPanelProps {
  onBackHome: () => void
}

export default function AdminPanel({ onBackHome }: AdminPanelProps) {
  const [token, setToken] = useState<string | null>(() => getAdminToken())
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!token) return
    setLoading(true)
    setError(null)
    fetchAdminOverview(token)
      .then(setOverview)
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load admin data.')
        clearAdminToken()
        setToken(null)
      })
      .finally(() => setLoading(false))
  }, [token])

  async function handleLogin(e: FormEvent): Promise<void> {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await adminLogin(email, password)
      saveAdminToken(res.access_token)
      setToken(res.access_token)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid admin credentials.')
    } finally {
      setLoading(false)
    }
  }

  function handleLogout(): void {
    clearAdminToken()
    setToken(null)
    setOverview(null)
  }

  async function handleDeleteUser(userId: number, userName: string): Promise<void> {
    if (!token) return
    if (!window.confirm(`Delete inactive user "${userName}" (ID #${userId})? This cannot be undone.`)) {
      return
    }
    setError(null)
    try {
      await deleteInactiveUser(userId, token)
      const updated = await fetchAdminOverview(token)
      setOverview(updated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete user.')
    }
  }

  if (!token) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-5 py-12">
        <div className="w-full rounded-2xl border border-border bg-card/95 p-8 shadow-lg shadow-foreground/5 backdrop-blur-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
            PrintDesk Admin
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">Admin Login</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Sign in with your administrator credentials configured in the backend.
          </p>

          {error && (
            <div
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-destructive"
              role="alert"
            >
              {error}
            </div>
          )}

          <form className="mt-5 space-y-4" onSubmit={handleLogin}>
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-foreground"
                htmlFor="admin-email"
              >
                Admin Email
              </label>
              <input
                autoComplete="username"
                className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-primary"
                id="admin-email"
                onChange={(e) => setEmail(e.target.value)}
                required
                type="email"
                value={email}
              />
            </div>
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-foreground"
                htmlFor="admin-password"
              >
                Password
              </label>
              <input
                autoComplete="current-password"
                className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-primary"
                id="admin-password"
                onChange={(e) => setPassword(e.target.value)}
                required
                type="password"
                value={password}
              />
            </div>
            <button
              className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 disabled:opacity-60"
              disabled={loading}
              type="submit"
            >
              {loading ? 'Signing in...' : 'Sign In as Admin'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            <button
              className="font-semibold text-primary hover:underline"
              onClick={onBackHome}
              type="button"
            >
              ← Back to Website
            </button>
          </p>
        </div>
      </main>
    )
  }

  const query = search.trim().toLowerCase()
  const filtered = (overview?.users ?? []).filter((u) => {
    if (!query) return true
    return [
      u.name,
      u.email,
      u.mobile_no,
      u.shop?.shop_name,
      u.shop?.city,
      u.shop?.state,
      u.subscription.status
    ]
      .filter(Boolean)
      .some((field) => String(field).toLowerCase().includes(query))
  })

  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
            Administrator Console
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground">
            Users &amp; Subscriptions
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            className="rounded-lg border border-border-strong bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted"
            onClick={() => token && fetchAdminOverview(token).then(setOverview)}
            type="button"
          >
            Refresh
          </button>
          <button
            className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            onClick={handleLogout}
            type="button"
          >
            Admin Logout
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground">Total Users</p>
          <p className="mt-1 text-3xl font-extrabold text-foreground">
            {overview?.stats.total_users ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground">Registered Shops</p>
          <p className="mt-1 text-3xl font-extrabold text-foreground">
            {overview?.stats.total_shops ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground">Active Subscriptions</p>
          <p className="mt-1 text-3xl font-extrabold text-emerald-700">
            {overview?.stats.active_subscriptions ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground">Total Revenue</p>
          <p className="mt-1 text-3xl font-extrabold text-foreground">
            ₹{overview?.stats.total_revenue_inr ?? 0}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <input
          className="w-full max-w-sm rounded-xl border border-border-strong bg-card px-4 py-2 text-sm text-foreground focus:border-primary"
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, mobile, shop, city..."
          type="search"
          value={search}
        />
        <span className="text-xs text-muted-foreground">
          Showing {filtered.length} of {overview?.users.length ?? 0} accounts
        </span>
      </div>

      {/* Users Table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[920px] border-collapse text-left text-xs">
          <thead className="border-b border-border bg-muted/60 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Shop Details</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Subscription</th>
              <th className="px-4 py-3 text-right">Total Paid</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading && !overview ? (
              <tr>
                <td className="px-4 py-8 text-center text-muted-foreground" colSpan={7}>
                  Loading users...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-muted-foreground" colSpan={7}>
                  No accounts found.
                </td>
              </tr>
            ) : (
              filtered.map((u) => {
                const location = [u.shop?.address, u.shop?.city, u.shop?.state, u.shop?.pincode]
                  .filter(Boolean)
                  .join(', ')
                return (
                  <tr className="hover:bg-muted/30" key={u.id}>
                    <td className="px-4 py-3 align-top">
                      <p className="font-semibold text-foreground">{u.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        ID #{u.id}
                        {u.created_at
                          ? ` · Joined ${new Date(u.created_at).toLocaleDateString()}`
                          : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="text-foreground">{u.email}</p>
                      <p className="text-[11px] text-muted-foreground">{u.mobile_no}</p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      {u.shop ? (
                        <>
                          <p className="font-semibold text-foreground">{u.shop.shop_name}</p>
                          <p className="text-[11px] text-muted-foreground">
                            Owner: {u.shop.owner_name} · {u.shop.mobile_no}
                          </p>
                        </>
                      ) : (
                        <span className="text-muted-foreground">Not registered</span>
                      )}
                    </td>
                    <td className="max-w-[220px] px-4 py-3 align-top text-muted-foreground">
                      {location || '—'}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          u.subscription.active
                            ? 'bg-emerald-50 text-emerald-700'
                            : u.subscription.status === 'expired'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.subscription.status}
                      </span>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {u.subscription.active
                          ? `₹${u.subscription.amount_inr}/mo · ${u.subscription.days_remaining}d left`
                          : u.subscription.expires_at
                            ? `Ended ${new Date(u.subscription.expires_at).toLocaleDateString()}`
                            : 'No plan yet'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right align-top font-semibold text-foreground">
                      ₹{u.subscription.total_paid_inr}
                    </td>
                    <td className="px-4 py-3 text-right align-top">
                      {!u.subscription.active ? (
                        <button
                          className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 transition-colors hover:bg-red-100"
                          onClick={() => handleDeleteUser(u.id, u.name)}
                          type="button"
                        >
                          Delete
                        </button>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">Active</span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </main>
  )
}
