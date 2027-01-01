import { useState, type FormEvent } from 'react'
import { confirmPasswordReset, requestPasswordReset } from './api'

interface ForgotPasswordViewProps {
  onBackToLogin: () => void
  initialEmail?: string
}

export default function ForgotPasswordView({
  onBackToLogin,
  initialEmail = ''
}: ForgotPasswordViewProps) {
  const lockedEmail = initialEmail.trim()
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request')
  const [email, setEmail] = useState(lockedEmail)
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function handleRequestOtp(e: FormEvent): Promise<void> {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)
    try {
      const res = await requestPasswordReset(email)
      setMessage(res.message)
      setStep('reset')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset code.')
    } finally {
      setLoading(false)
    }
  }

  async function handleReset(e: FormEvent): Promise<void> {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    setError(null)
    setMessage(null)
    try {
      const res = await confirmPasswordReset(email, otp, newPassword)
      setMessage(res.message)
      setStep('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-5 py-12">
      <div className="w-full rounded-2xl border border-border bg-card/95 p-8 shadow-lg shadow-foreground/5 backdrop-blur-sm">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Reset Password</h1>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {step === 'request'
            ? 'Enter your registered email to receive a 6-digit verification code.'
            : step === 'reset'
              ? `Enter the 6-digit code sent to ${email} and choose a new password.`
              : 'Your password has been updated for both the website and desktop app.'}
        </p>

        {error && (
          <div
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-destructive"
            role="alert"
          >
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            {message}
          </div>
        )}

        {step === 'request' && (
          <form className="mt-5 space-y-4" onSubmit={handleRequestOtp}>
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-foreground"
                htmlFor="fp-email"
              >
                Email
              </label>
              <input
                autoComplete="email"
                className={`w-full rounded-xl border border-border-strong px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-primary ${
                  lockedEmail ? 'cursor-not-allowed bg-muted/60 text-muted-foreground' : 'bg-card'
                }`}
                id="fp-email"
                onChange={(e) => {
                  if (!lockedEmail) setEmail(e.target.value)
                }}
                placeholder="you@yourshop.com"
                readOnly={Boolean(lockedEmail)}
                required
                type="email"
                value={email}
              />
              {lockedEmail && (
                <p className="mt-1 text-[11px] text-muted-foreground">
                  The reset code will only be sent to your registered account email.
                </p>
              )}
            </div>
            <button
              className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-60"
              disabled={loading}
              type="submit"
            >
              {loading ? 'Sending code...' : 'Send Reset Code'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form className="mt-5 space-y-4" onSubmit={handleReset}>
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-foreground"
                htmlFor="fp-otp"
              >
                6-Digit Code
              </label>
              <input
                className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm tracking-widest text-foreground transition-colors focus:border-primary"
                id="fp-otp"
                maxLength={6}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                required
                type="text"
                value={otp}
              />
            </div>
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-foreground"
                htmlFor="fp-new-pass"
              >
                New Password
              </label>
              <input
                autoComplete="new-password"
                className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-primary"
                id="fp-new-pass"
                minLength={6}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                type="password"
                value={newPassword}
              />
            </div>
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold text-foreground"
                htmlFor="fp-confirm-pass"
              >
                Confirm Password
              </label>
              <input
                autoComplete="new-password"
                className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-primary"
                id="fp-confirm-pass"
                minLength={6}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                type="password"
                value={confirmPassword}
              />
            </div>
            <button
              className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-60"
              disabled={loading}
              type="submit"
            >
              {loading ? 'Updating password...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-xs text-muted-foreground">
          <button
            className="font-semibold text-primary hover:underline"
            onClick={onBackToLogin}
            type="button"
          >
            ← Back to Login
          </button>
        </p>
      </div>
    </main>
  )
}
