import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type FormEvent
} from 'react'
import {
  ArrowRight as ArrowRightIcon,
  Check as CheckIcon,
  CheckCircle2 as CheckCircleIcon,
  ClipboardList as ClipboardListIcon,
  CreditCard as CreditCardIcon,
  Download as DownloadIcon,
  FileText as FileTextIcon,
  Gift as GiftIcon,
  Headphones as HeadphonesIcon,
  History as HistoryIcon,
  Image as ImageIcon,
  Lock as LockIcon,
  Mail as MailIcon,
  MessageSquare as MessageSquareIcon,
  Phone as PhoneIcon,
  Printer as PrinterIcon,
  Search as SearchIcon,
  ShieldCheck as ShieldCheckIcon,
  Sparkles as SparklesIcon,
  Store as StoreIcon,
  Users as UsersIcon,
  Zap as ZapIcon
} from 'lucide-react'
import {
  clearSession,
  createRazorpayOrder,
  fetchSubscriptionStatus,
  getSession,
  loginUser,
  registerShop,
  registerUser,
  saveSession,
  verifyRazorpayPayment,
  type AuthSession,
  type SubscriptionStatus
} from './api'
import AdminPanel from './AdminPanel'
import ForgotPasswordView from './ForgotPasswordView'

const DOWNLOAD_URL =
  'https://github.com/bhaveshka23/PrintDesk-frontend/releases/download/v1.0.4/PrintDesk.Setup.1.0.0.exe' 

interface IconItem {
  Icon: ComponentType<{ size?: number; className?: string }>
  accent: string
  title: string
  description: string
  num?: string
}

const FEATURES: IconItem[] = [
  {
    Icon: MessageSquareIcon,
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    title: 'WhatsApp Intake',
    description: 'Receive customer PDFs & images from chats automatically'
  },
  {
    Icon: UsersIcon,
    accent: 'bg-muted text-primary border-border',
    title: 'Customer Management',
    description: 'Identify, assign & organise customers effortlessly'
  },
  {
    Icon: SearchIcon,
    accent: 'bg-sky-50 text-sky-700 border-sky-200',
    title: 'Built-in Preview',
    description: 'Preview PDFs & images with zoom, rotate & colour options'
  },
  {
    Icon: PrinterIcon,
    accent: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    title: 'Flexible Print Setup',
    description: 'Choose printer, copies, paper size, duplex & B&W'
  },
  {
    Icon: ClipboardListIcon,
    accent: 'bg-muted text-primary border-border',
    title: 'Print Queue',
    description: 'Track pending, printing & completed jobs in real-time'
  },
  {
    Icon: HistoryIcon,
    accent: 'bg-slate-100 text-slate-700 border-border',
    title: 'Print History',
    description: 'Review past print records by customer or date'
  }
]

const STEPS: IconItem[] = [
  {
    num: '1',
    Icon: DownloadIcon,
    accent: 'text-primary',
    title: 'Download',
    description: 'Install PrintDesk on your Windows shop PC'
  },
  {
    num: '2',
    Icon: MessageSquareIcon,
    accent: 'text-emerald-600',
    title: 'Receive',
    description: 'Scan WhatsApp QR once to capture chat files'
  },
  {
    num: '3',
    Icon: CheckCircleIcon,
    accent: 'text-sky-600',
    title: 'Organise',
    description: 'Preview pages, assign customers & set copies'
  },
  {
    num: '4',
    Icon: PrinterIcon,
    accent: 'text-indigo-600',
    title: 'Print',
    description: 'Send to your local printer with one click'
  }
]

const WHY_CHOOSE = [
  {
    Icon: ZapIcon,
    title: 'Boost Productivity',
    description: 'Serve more counter customers without digging through chats'
  },
  {
    Icon: ShieldCheckIcon,
    title: 'Local-First Privacy',
    description: 'Files stay fast & safe on your shop computer in SQLite'
  },
  {
    Icon: CreditCardIcon,
    title: 'Easy Website Billing',
    description: 'Manage your ₹400/month recharge securely via Razorpay'
  },
  {
    Icon: HeadphonesIcon,
    title: 'Reliable Support',
    description: 'Built specifically for print shops & photocopy centres'
  }
]

interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill?: { name?: string; email?: string; contact?: string }
  theme?: { color?: string }
  handler: (response: {
    razorpay_order_id: string
    razorpay_payment_id: string
    razorpay_signature: string
  }) => void
  modal?: { ondismiss?: () => void }
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void }
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

type View = 'home' | 'login' | 'signup' | 'shopRegister' | 'dashboard' | 'forgotPassword' | 'admin'
type SectionId = 'home' | 'features' | 'workflow' | 'pricing' | 'why'

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'features', label: 'Features' },
  { id: 'workflow', label: 'How It Works' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'why', label: 'About' }
]

function getInitialView(): View {
  const params = new URLSearchParams(window.location.search)
  const page = params.get('page')
  const session = getSession()
  if (page === 'subscription' || page === 'dashboard') {
    if (!session) return 'login'
    return session.shop ? 'dashboard' : 'shopRegister'
  }
  if (page === 'login') return session?.shop ? 'dashboard' : 'login'
  if (page === 'signup') return session?.shop ? 'dashboard' : 'signup'
  return 'home'
}

export default function App() {
  const [view, setView] = useState<View>(getInitialView)
  const [session, setSession] = useState<AuthSession | null>(() => getSession())
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [shopName, setShopName] = useState('')

  const [activeSection, setActiveSection] = useState<SectionId>('home')
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false
  })
  const navRef = useRef<HTMLElement | null>(null)
  const navItemRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  const scrollLockRef = useRef<number | null>(null)

  const measurePill = () => {
    const el = navItemRefs.current[activeSection]
    if (!el) return
    setPillStyle({ left: el.offsetLeft, width: el.offsetWidth, ready: true })
  }

  useLayoutEffect(() => {
    if (view !== 'home') return
    measurePill()
    const onResize = () => measurePill()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection, view])

  useEffect(() => {
    if (view !== 'home') return
    const handleScroll = () => {
      if (scrollLockRef.current !== null && Date.now() < scrollLockRef.current) return
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40
      if (atBottom) {
        setActiveSection('why')
        return
      }
      const probeY = window.scrollY + 140
      let current: SectionId = 'home'
      for (const item of NAV_ITEMS) {
        const section = document.getElementById(item.id)
        if (section && section.offsetTop <= probeY) {
          current = item.id
        }
      }
      setActiveSection(current)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [view])

  function handleNavClick(id: SectionId): void {
    setActiveSection(id)
    scrollLockRef.current = Date.now() + 700
  }

  useEffect(() => {
    if (view === 'dashboard' && session?.access_token) {
      fetchSubscriptionStatus(session.access_token)
        .then(setSubscription)
        .catch(() => setSubscription(null))
    }
  }, [view, session?.access_token])

  function navigate(next: View): void {
    setError(null)
    setNotice(null)
    setView(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleLogout(): void {
    clearSession()
    setSession(null)
    setSubscription(null)
    navigate('home')
  }

  async function handleLogin(e: FormEvent): Promise<void> {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const next = await loginUser(email, password)
      saveSession(next)
      setSession(next)
      navigate(next.shop ? 'dashboard' : 'shopRegister')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSignup(e: FormEvent): Promise<void> {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const next = await registerUser({ name, email, mobile, password })
      saveSession(next)
      setSession(next)
      navigate('shopRegister')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed.')
    } finally {
      setLoading(false)
    }
  }

  async function handleShopRegister(e: FormEvent): Promise<void> {
    e.preventDefault()
    if (!session?.access_token) return navigate('login')
    setLoading(true)
    setError(null)
    try {
      const shop = await registerShop(
        {
          shop_name: shopName,
          owner_name: session.user.name,
          mobile: session.user.mobile_no
        },
        session.access_token
      )
      const updated: AuthSession = { ...session, shop }
      saveSession(updated)
      setSession(updated)
      navigate('dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Shop registration failed.')
    } finally {
      setLoading(false)
    }
  }

  async function handlePay(): Promise<void> {
    if (!session?.access_token) return navigate('login')
    setLoading(true)
    setError(null)
    setNotice(null)
    try {
      const loaded = await loadRazorpayScript()
      if (!loaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout. Check your internet connection.')
      }
      const order = await createRazorpayOrder(session.access_token)
      const rzp = new window.Razorpay({
        key: order.key_id,
        amount: order.amount_paise,
        currency: order.currency,
        name: 'PrintDesk',
        description: 'Monthly Shop Subscription (30 Days)',
        order_id: order.order_id,
        prefill: {
          name: session.user.name,
          email: session.user.email,
          contact: session.user.mobile_no
        },
        theme: { color: '#2563EB' },
        handler: async (response) => {
          try {
            const verified = await verifyRazorpayPayment(response, session.access_token)
            setSubscription(verified.subscription)
            setNotice('Payment successful! Your PrintDesk desktop app subscription is now active.')
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Payment verification failed.')
          } finally {
            setLoading(false)
          }
        },
        modal: {
          ondismiss: () => setLoading(false)
        }
      })
      rzp.open()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start payment.')
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Frosted Glass Header */}
      <header className="sticky top-0 z-30 border-b border-border/80 bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-6">
          <button
            className="inline-flex items-center gap-2.5 text-left transition-opacity duration-150 hover:opacity-90"
            onClick={() => navigate('home')}
            type="button"
          >
            <img
              alt="PrintDesk logo"
              className="h-10 w-10 rounded-xl shadow-sm shadow-slate-900/15"
              height={40}
              src="/favicon.svg"
              width={40}
            />
            <span className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-foreground">
                Print<span className="text-primary">Desk</span>
              </span>
              <span className="block text-[10px] font-medium text-muted-foreground">
                Receive. Organise. Print.
              </span>
            </span>
          </button>

          {view === 'home' && (
            <nav
              aria-label="Primary navigation"
              className="relative hidden items-center gap-1 rounded-full border border-border bg-muted/70 p-1 text-[13px] font-medium text-muted-foreground md:flex"
              ref={navRef}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-card shadow-xs ${pillStyle.ready ? 'transition-[transform,width] duration-300 ease-out' : 'opacity-0'
                  }`}
                style={{
                  transform: `translateX(${pillStyle.left}px)`,
                  width: `${pillStyle.width}px`
                }}
              />
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id
                return (
                  <a
                    aria-current={isActive ? 'true' : undefined}
                    className={`relative z-10 rounded-full px-4 py-1.5 whitespace-nowrap transition-colors duration-200 ${isActive ? 'font-semibold text-primary' : 'hover:text-foreground'
                      }`}
                    href={`#${item.id}`}
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    ref={(el) => {
                      navItemRefs.current[item.id] = el
                    }}
                  >
                    {item.label}
                  </a>
                )
              })}
            </nav>
          )}

          <div className="flex items-center gap-2.5">
            {session ? (
              <>
                <button
                  className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow-xs transition-colors duration-150 hover:bg-primary-hover"
                  onClick={() => navigate(session.shop ? 'dashboard' : 'shopRegister')}
                  type="button"
                >
                  Dashboard
                </button>
                <button
                  className="rounded-full border border-border-strong bg-card px-4 py-2 text-xs font-semibold text-foreground transition-colors duration-150 hover:bg-muted"
                  onClick={handleLogout}
                  type="button"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  className="rounded-full border border-border-strong bg-card px-4 py-2 text-xs font-semibold text-foreground transition-colors duration-150 hover:bg-muted"
                  onClick={() => navigate('login')}
                  type="button"
                >
                  Login
                </button>
                <a
                  className="hidden items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-on-accent shadow-xs transition-colors duration-150 hover:bg-accent-hover sm:inline-flex"
                  href={DOWNLOAD_URL}
                >
                  <DownloadIcon size={14} />
                  Download App
                </a>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        {view === 'forgotPassword' && (
          <ForgotPasswordView
            initialEmail={email}
            onBackToLogin={() => navigate('login')}
          />
        )}

        {view === 'admin' && <AdminPanel onBackHome={() => navigate('home')} />}

        {view === 'login' && (
          <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-5 py-12">
            <div className="w-full rounded-2xl border border-border bg-card/95 p-8 shadow-lg shadow-foreground/5 backdrop-blur-sm">
              <div className="mb-6 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-primary">
                  <LockIcon size={22} />
                </span>
                <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
                  Login to PrintDesk
                </h1>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Sign in with your shop account to manage your ₹400/month subscription.
                </p>
              </div>
              {error && (
                <div
                  className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-destructive"
                  role="alert"
                >
                  {error}
                </div>
              )}
              <form className="space-y-4" onSubmit={handleLogin}>
                <div>
                  <label
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                    htmlFor="login-email"
                  >
                    Email
                  </label>
                  <input
                    autoComplete="email"
                    className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors duration-150 placeholder:text-muted-foreground/70 focus:border-primary"
                    id="login-email"
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="shop@example.com"
                    required
                    type="email"
                    value={email}
                  />
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      className="block text-xs font-semibold text-foreground"
                      htmlFor="login-password"
                    >
                      Password
                    </label>
                    <button
                      className="text-xs font-semibold text-primary hover:underline"
                      onClick={() => navigate('forgotPassword')}
                      type="button"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors duration-150 placeholder:text-muted-foreground/70 focus:border-primary"
                    id="login-password"
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    type="password"
                    value={password}
                  />
                </div>
                <button
                  className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors duration-150 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={loading}
                  type="submit"
                >
                  {loading ? 'Logging in...' : 'Login'}
                </button>
              </form>
              <p className="mt-5 text-center text-xs text-muted-foreground">
                Don&apos;t have an account?{' '}
                <button
                  className="font-semibold text-primary hover:underline"
                  onClick={() => navigate('signup')}
                  type="button"
                >
                  Sign Up
                </button>
              </p>
            </div>
          </main>
        )}

        {view === 'signup' && (
          <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-5 py-12">
            <div className="w-full rounded-2xl border border-border bg-card/95 p-8 shadow-lg shadow-foreground/5 backdrop-blur-sm">
              <div className="mb-6 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-primary">
                  <StoreIcon size={22} />
                </span>
                <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
                  Create Shop Account
                </h1>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Sign up to activate and manage your PrintDesk subscription online.
                </p>
              </div>
              {error && (
                <div
                  className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-destructive"
                  role="alert"
                >
                  {error}
                </div>
              )}
              <form className="space-y-3.5" onSubmit={handleSignup}>
                <div>
                  <label
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                    htmlFor="signup-name"
                  >
                    Full Name
                  </label>
                  <input
                    autoComplete="name"
                    className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors duration-150 focus:border-primary"
                    id="signup-name"
                    onChange={(e) => setName(e.target.value)}
                    required
                    type="text"
                    value={name}
                  />
                </div>
                <div>
                  <label
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                    htmlFor="signup-email"
                  >
                    Email
                  </label>
                  <input
                    autoComplete="email"
                    className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors duration-150 focus:border-primary"
                    id="signup-email"
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    type="email"
                    value={email}
                  />
                </div>
                <div>
                  <label
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                    htmlFor="signup-mobile"
                  >
                    Mobile Number
                  </label>
                  <input
                    autoComplete="tel"
                    className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors duration-150 focus:border-primary"
                    id="signup-mobile"
                    onChange={(e) => setMobile(e.target.value)}
                    required
                    type="tel"
                    value={mobile}
                  />
                </div>
                <div>
                  <label
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                    htmlFor="signup-password"
                  >
                    Password
                  </label>
                  <input
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors duration-150 focus:border-primary"
                    id="signup-password"
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    type="password"
                    value={password}
                  />
                </div>
                <button
                  className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors duration-150 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={loading}
                  type="submit"
                >
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>
              </form>
              <p className="mt-5 text-center text-xs text-muted-foreground">
                Already have an account?{' '}
                <button
                  className="font-semibold text-primary hover:underline"
                  onClick={() => navigate('login')}
                  type="button"
                >
                  Login
                </button>
              </p>
            </div>
          </main>
        )}

        {view === 'shopRegister' && session && (
          <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-5 py-12">
            <div className="w-full rounded-2xl border border-border bg-card/95 p-8 shadow-lg shadow-foreground/5 backdrop-blur-sm">
              <div className="mb-5">
                <h1 className="text-xl font-bold text-foreground">Register Your Printing Shop</h1>
                <p className="mt-1 text-xs text-muted-foreground">
                  Enter your shop name to link your account and subscription.
                </p>
              </div>
              {error && (
                <div
                  className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-destructive"
                  role="alert"
                >
                  {error}
                </div>
              )}
              <form className="space-y-4" onSubmit={handleShopRegister}>
                <div>
                  <label
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                    htmlFor="shop-name"
                  >
                    Shop Name
                  </label>
                  <input
                    className="w-full rounded-xl border border-border-strong bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors duration-150 placeholder:text-muted-foreground/70 focus:border-primary"
                    id="shop-name"
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g. Shree Ganesh Printers"
                    required
                    type="text"
                    value={shopName}
                  />
                </div>
                <button
                  className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={loading}
                  type="submit"
                >
                  {loading ? 'Saving...' : 'Save Shop & Continue'}
                </button>
              </form>
            </div>
          </main>
        )}

        {view === 'dashboard' && session && (
          <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-lg shadow-foreground/5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
                <div>
                  <p className="text-[11px] font-bold tracking-[1.2px] text-primary">
                    SUBSCRIPTION DASHBOARD
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground">
                    {session.shop?.shop_name ?? 'Your Printing Shop'}
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    {session.user.name} · {session.user.email}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold ${subscription?.active
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${subscription?.active ? 'bg-emerald-600' : 'bg-amber-600'
                      }`}
                  />
                  {subscription?.active ? 'Plan Active' : 'Inactive'}
                </span>
              </div>

              {notice && (
                <div
                  className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
                  role="status"
                >
                  {notice}
                </div>
              )}
              {error && (
                <div
                  className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-destructive"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-muted/60 p-5">
                  <p className="text-xs font-medium text-muted-foreground">Monthly Plan</p>
                  <p className="mt-1 text-3xl font-extrabold text-foreground">
                    ₹400<span className="text-sm font-medium text-muted-foreground"> / month</span>
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-muted/60 p-5">
                  <p className="text-xs font-medium text-muted-foreground">Days Remaining</p>
                  <p className="mt-1 text-3xl font-extrabold text-foreground">
                    {subscription?.active ? subscription.days_remaining : 0}{' '}
                    <span className="text-sm font-medium text-muted-foreground">days</span>
                  </p>
                  {subscription?.expires_at && (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Expires: {new Date(subscription.expires_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-on-accent shadow-sm transition-colors duration-150 hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={loading}
                  onClick={handlePay}
                  type="button"
                >
                  {loading
                    ? 'Processing...'
                    : subscription?.active
                      ? 'Extend Plan (+30 Days for ₹400)'
                      : 'Pay ₹400 with Razorpay'}
                  {!loading && <ArrowRightIcon size={16} />}
                </button>
                <a
                  className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-card px-6 py-3 text-sm font-semibold text-foreground transition-colors duration-150 hover:bg-muted"
                  href={DOWNLOAD_URL}
                >
                  <DownloadIcon size={16} />
                  Download Desktop App
                </a>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Once payment succeeds, return to your PrintDesk desktop app—your subscription status
                syncs automatically.
              </p>
            </div>
          </main>
        )}

        {view === 'home' && (
          <main className="flex-1" id="home">
            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-muted via-background to-card py-16 lg:py-22">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-primary/10 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-accent/10 blur-3xl"
              />

              <div className="relative mx-auto grid max-w-[1280px] items-center gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-3.5 py-1 text-xs font-semibold text-primary shadow-xs backdrop-blur-sm">
                    <SparklesIcon size={13} />
                    Built for Windows Print Shops
                  </span>

                  <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl">
                    Print<span className="text-primary">Desk</span>
                  </h1>
                  <p className="mt-2.5 text-xl font-bold text-foreground sm:text-2xl">
                    Receive. Organise.{' '}
                    <span className="underline decoration-accent decoration-4 underline-offset-4">
                      Print.
                    </span>
                  </p>
                  <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted-foreground">
                    A smart Windows desktop workspace for printing shops and photocopy centres to
                    receive customer files from WhatsApp and print them fast.
                  </p>

                  <ul className="mt-6 space-y-2.5 text-sm font-medium text-foreground">
                    <li className="flex items-center gap-2.5">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                        <CheckIcon size={12} strokeWidth={2.5} />
                      </span>
                      Receive PDFs &amp; Images from WhatsApp Chats
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                        <CheckIcon size={12} strokeWidth={2.5} />
                      </span>
                      Built-in Preview, Copies, Size &amp; B&amp;W Settings
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                        <CheckIcon size={12} strokeWidth={2.5} />
                      </span>
                      Track Every Print Job &amp; Customer History
                    </li>
                  </ul>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <a
                      className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-on-accent shadow-md shadow-accent/25 transition-colors duration-150 hover:bg-accent-hover"
                      href={DOWNLOAD_URL}
                    >
                      <DownloadIcon size={16} />
                      Download for Windows
                      <ArrowRightIcon size={15} />
                    </a>
                    <button
                      className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-card/90 px-6 py-3 text-sm font-semibold text-foreground shadow-xs backdrop-blur-sm transition-colors duration-150 hover:bg-muted"
                      onClick={() => navigate(session?.shop ? 'dashboard' : 'login')}
                      type="button"
                    >
                      Manage Subscription
                    </button>
                  </div>

                  <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <ShieldCheckIcon className="text-emerald-600" size={15} />
                    <span className="text-foreground underline decoration-border-strong underline-offset-2">
                      5-Day Free Trial
                    </span>{' '}
                    · ₹400 / Month
                  </p>
                </div>

                {/* Desktop App Preview Mockup (Glass Frame) */}
                <div className="w-full rounded-2xl border border-card/80 bg-card/75 p-2.5 shadow-2xl shadow-primary/10 backdrop-blur-md lg:col-span-7">
                  <div className="overflow-hidden rounded-xl border border-border bg-card">
                    <div className="flex items-center justify-between bg-slate-900 px-5 py-3 text-white">
                      <span className="inline-flex items-center gap-2 text-sm font-bold">
                        <img
                          alt=""
                          aria-hidden="true"
                          className="h-5 w-5 rounded-md"
                          height={20}
                          src="/favicon.svg"
                          width={20}
                        />
                        PrintDesk
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        WhatsApp Connected
                      </span>
                    </div>
                    <div className="grid min-h-[340px] sm:grid-cols-[155px_1fr] divide-x divide-border">
                      <div className="hidden space-y-1.5 bg-background p-4 text-xs font-medium text-muted-foreground sm:block">
                        <div className="rounded-lg bg-card px-3 py-2 text-foreground shadow-xs">
                          Dashboard
                        </div>
                        <div className="px-3 py-1.5">Customers</div>
                        <div className="rounded-lg bg-muted px-3 py-2 font-semibold text-primary">
                          Print Queue
                        </div>
                        <div className="px-3 py-1.5">History</div>
                        <div className="px-3 py-1.5">Subscription</div>
                      </div>
                      <div className="p-5">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-foreground">Print Queue</span>
                          <div className="flex gap-1.5 text-[10px] font-semibold">
                            <span className="rounded-full bg-muted px-2 py-0.5 text-primary">
                              Pending 2
                            </span>
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
                              Done 5
                            </span>
                          </div>
                        </div>
                        <div className="space-y-2 text-[11px]">
                          <div className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
                            <span className="inline-flex min-w-0 items-center gap-2 font-medium text-foreground">
                              <FileTextIcon className="shrink-0 text-primary" size={14} />
                              <span className="truncate">Resume_Print.pdf</span>
                            </span>
                            <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                              Pending
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
                            <span className="inline-flex min-w-0 items-center gap-2 font-medium text-foreground">
                              <ImageIcon className="shrink-0 text-accent" size={14} />
                              <span className="truncate">Poster_Design.png</span>
                            </span>
                            <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-primary">
                              Printing
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
                            <span className="inline-flex min-w-0 items-center gap-2 font-medium text-foreground">
                              <FileTextIcon className="shrink-0 text-emerald-600" size={14} />
                              <span className="truncate">Project_Report.pdf</span>
                            </span>
                            <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              Completed
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Features */}
            <section className="scroll-mt-20 py-16" id="features">
              <div className="mx-auto max-w-[1280px] px-5 sm:px-6">
                <div className="mb-10 text-center">
                  <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
                    Powerful <span className="text-primary">Features</span>
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Everything your shop needs for a faster, smoother printing workflow
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                  {FEATURES.map(({ Icon, accent, title, description }) => (
                    <article
                      className="rounded-2xl border border-border bg-card p-5 text-center shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md"
                      key={title}
                    >
                      <div
                        className={`mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl border ${accent}`}
                      >
                        <Icon size={22} />
                      </div>
                      <h3 className="text-sm font-bold text-foreground">{title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {description}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* How It Works */}
            <section className="scroll-mt-20 py-8" id="workflow">
              <div className="mx-auto max-w-[1280px] px-5 sm:px-6">
                <div className="grid items-center gap-8 rounded-3xl border border-border bg-muted/75 p-8 lg:grid-cols-[260px_1fr] lg:p-10">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
                      How It <span className="text-primary">Works?</span>
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      Get your shop running in just a few simple steps.
                    </p>
                    <button
                      className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-on-accent shadow-sm transition-colors duration-150 hover:bg-accent-hover"
                      onClick={() => navigate(session?.shop ? 'dashboard' : 'signup')}
                      type="button"
                    >
                      Start Now
                      <ArrowRightIcon size={14} />
                    </button>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {STEPS.map(({ num, Icon, accent, title, description }) => (
                      <div className="text-center" key={num}>
                        <div
                          className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card shadow-sm ${accent}`}
                        >
                          <Icon size={24} />
                        </div>
                        <h3 className="text-sm font-bold text-foreground">
                          {num}. {title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Pricing */}
            <section className="scroll-mt-20 py-16" id="pricing">
              <div className="mx-auto max-w-[1000px] px-5 sm:px-6">
                <div className="mb-10 text-center">
                  <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
                    Simple &amp; Affordable <span className="text-primary">Pricing</span>
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Start with a{' '}
                    <span className="font-semibold text-foreground underline decoration-border-strong underline-offset-2">
                      5-day free trial
                    </span>
                    . Continue for just ₹400/month per shop.
                  </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-8 text-center shadow-xs">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-primary">
                      <GiftIcon size={24} />
                    </span>
                    <h3 className="mt-4 text-xl font-extrabold text-foreground">
                      5-Day Free Trial
                    </h3>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Explore all PrintDesk features with no commitment.
                    </p>
                    <a
                      className="mt-6 rounded-full border border-border-strong bg-muted/60 px-6 py-2.5 text-xs font-semibold text-foreground transition-colors duration-150 hover:bg-muted"
                      href={DOWNLOAD_URL}
                    >
                      Try for Free
                    </a>
                  </div>

                  <div className="relative rounded-2xl border-2 border-primary bg-card p-8 shadow-lg shadow-primary/10">
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-[11px] font-bold text-on-primary">
                      Most Popular
                    </span>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-3xl font-extrabold text-foreground">
                          ₹400
                          <span className="text-sm font-medium text-muted-foreground">
                            {' '}
                            / Month
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">Per printing shop</p>
                      </div>
                      <ul className="space-y-1.5 text-xs font-medium text-foreground">
                        <li className="flex items-center gap-2">
                          <CheckIcon className="text-emerald-600" size={14} strokeWidth={2.5} />
                          Full Access to All Features
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckIcon className="text-emerald-600" size={14} strokeWidth={2.5} />
                          Secure Razorpay Website Payment
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckIcon className="text-emerald-600" size={14} strokeWidth={2.5} />
                          Instant Desktop App Sync
                        </li>
                      </ul>
                    </div>
                    <button
                      className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-semibold text-on-accent shadow-sm transition-colors duration-150 hover:bg-accent-hover"
                      onClick={() => navigate(session?.shop ? 'dashboard' : 'login')}
                      type="button"
                    >
                      Subscribe Now
                      <ArrowRightIcon size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Why Choose PrintDesk */}
            <section className="scroll-mt-20 border-t border-border bg-card py-14" id="why">
              <div className="mx-auto max-w-[1280px] px-5 sm:px-6">
                <h2 className="mb-8 text-2xl font-extrabold tracking-tight text-foreground">
                  Why Choose <span className="text-primary">PrintDesk?</span>
                </h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {WHY_CHOOSE.map(({ Icon, title, description }) => (
                    <div className="flex items-start gap-3.5" key={title}>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-primary">
                        <Icon size={19} />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-foreground">{title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </main>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-auto border-t border-border/80 bg-muted/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-6 px-5 py-7 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              alt="PrintDesk logo"
              className="h-10 w-10 rounded-xl shadow-sm shadow-slate-900/15"
              height={40}
              src="/favicon.svg"
              width={40}
            />
            <div>
              <p className="text-base font-extrabold tracking-tight text-foreground">
                Print<span className="text-primary">Desk</span>
              </p>
              <p className="text-[11px] font-medium text-muted-foreground">
                Receive. Organise. Print.
              </p>
            </div>
          </div>

          <div className="text-center text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">Developers Team</p>
            <p className="mt-1">Akash Shyam Shankhapal · Bhavesh Kale · Niraj Bava</p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
              <a
                className="inline-flex items-center gap-1.5 font-medium text-foreground transition-colors duration-150 hover:text-primary"
                href="tel:+918208912469"
              >
                <PhoneIcon className="text-primary" size={13} />
                +91 820 891 2469
              </a>
              <a
                className="inline-flex items-center gap-1.5 font-medium text-foreground transition-colors duration-150 hover:text-primary"
                href="mailto:shankhapalakash@gmail.com"
              >
                <MailIcon className="text-primary" size={13} />
                shankhapalakash@gmail.com
              </a>
            </div>
          </div>

          <div className="text-right text-[11px] text-muted-foreground">
            <p>© 2026 PrintDesk. All rights reserved.</p>
            <div className="mt-1.5 flex flex-wrap items-center justify-end gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-2.5 py-0.5 font-medium text-foreground">
                Made for Windows · v1.0.0
              </span>
              <button
                className="inline-flex items-center rounded-full border border-border-strong bg-card px-2.5 py-0.5 font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                onClick={() => navigate('admin')}
                type="button"
              >
                Admin Login
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
