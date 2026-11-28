import { useEffect, useState } from 'react'
import { hospitalApi } from '../utils/api'
import { useNavigate } from 'react-router-dom'
import { User, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react'

const LOGO_SRC = '/pharmacy-icon.ico'

export default function Hospital_Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [hospitalName, setHospitalName] = useState('Nabeel Dentistry')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    hospitalApi.getSettings().then((s: any) => {
      if (s?.name) setHospitalName(s.name)
    }).catch(() => {})
  }, [])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const uname = username.trim()
    const pwd = password

    if (!uname || !pwd) {
      setError('Enter username and password')
      return
    }

    setError('')
    setLoading(true)

    try {
      const res: any = await hospitalApi.loginHospitalUser(uname, pwd)
      const u = res?.user

      try {
        if (res?.token) {
          localStorage.setItem('hospital.token', res.token)
          localStorage.setItem('lab.token', res.token)
          localStorage.setItem('token', res.token)
        }
      } catch {}

      localStorage.setItem('hospital.session', JSON.stringify({ username: u?.username, role: u?.role }))
      const role = u?.role || 'admin'
      try {
        const permsRes = await (hospitalApi as any).listSidebarPermissions?.(role)
        const doc = Array.isArray(permsRes) ? permsRes[0] : permsRes
        const perms = (doc?.permissions || []) as Array<{ path: string; visible?: boolean }>
        const firstVisible = perms.find((p: any) => p.visible)
        if (firstVisible?.path) {
          navigate(firstVisible.path)
        } else {
          navigate('/hospital')
        }
      } catch {
        navigate('/hospital')
      }
    } catch {
      setError('Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="hospital-scope min-h-dvh" style={{ fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif' }}>
      <div className="relative min-h-dvh overflow-hidden bg-[#f3faf8]">
        {/* Atmosphere */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 50% at 15% 10%, rgba(13,148,136,0.18), transparent 55%), radial-gradient(ellipse 55% 45% at 90% 85%, rgba(14,165,233,0.14), transparent 50%), linear-gradient(160deg, #ecfdf8 0%, #f8fafc 45%, #e0f2fe 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(15,118,110,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(15,118,110,0.06) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
        />

        <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl items-center px-4 py-8 sm:px-6 lg:px-8">
          <div
            className={`grid w-full overflow-hidden rounded-[28px] border border-teal-900/10 bg-white/70 shadow-[0_30px_80px_-28px_rgba(15,118,110,0.35)] backdrop-blur-xl transition-all duration-700 lg:grid-cols-[1.05fr_0.95fr] ${
              mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            {/* Brand panel */}
            <section className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0f766e] via-[#0d9488] to-[#0284c7] px-8 py-10 text-white sm:px-10 sm:py-12 lg:min-h-[640px]">
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
                style={{ animation: 'loginFloat 8s ease-in-out infinite' }}
              />
              <div
                className="pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-sky-300/20 blur-3xl"
                style={{ animation: 'loginFloat 10s ease-in-out infinite reverse' }}
              />

              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/90">
                  <Sparkles className="h-3.5 w-3.5" />
                  Clinic Portal
                </div>
              </div>

              <div className="relative my-10 flex flex-1 flex-col items-center justify-center text-center lg:items-start lg:text-left">
                <div
                  className={`mb-6 flex h-24 w-24 items-center justify-center overflow-hidden rounded-[28px] bg-white p-2 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.35)] ring-1 ring-white/50 transition-all duration-700 delay-150 sm:h-28 sm:w-28 ${
                    mounted ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
                  }`}
                >
                  <img src={LOGO_SRC} alt={hospitalName} className="h-full w-full object-contain" />
                </div>

                <h1
                  className="max-w-md text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl"
                  style={{ fontFamily: '"Fraunces", Georgia, serif' }}
                >
                  {hospitalName}
                </h1>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-teal-50/90 sm:text-base">
                  Secure access to appointments, patients, tokens, and clinic operations — all in one place.
                </p>

                <div className="mt-8 hidden w-full max-w-sm gap-3 lg:grid lg:grid-cols-2">
                  <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                    <div className="text-2xl font-bold" style={{ fontFamily: '"Fraunces", Georgia, serif' }}>24/7</div>
                    <div className="mt-1 text-xs text-teal-50/80">Clinic access</div>
                  </div>
                  <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                    <div className="flex items-center gap-2 text-2xl font-bold" style={{ fontFamily: '"Fraunces", Georgia, serif' }}>
                      <ShieldCheck className="h-6 w-6" />
                      Safe
                    </div>
                    <div className="mt-1 text-xs text-teal-50/80">Role-based login</div>
                  </div>
                </div>
              </div>

              <p className="relative text-xs text-teal-50/70">
                &copy; {new Date().getFullYear()} {hospitalName}
              </p>
            </section>

            {/* Form panel */}
            <section className="relative flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-12 lg:px-12">
              <div
                className={`transition-all duration-700 delay-200 ${
                  mounted ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
                }`}
              >
                <div className="mb-8 flex items-center gap-3 lg:hidden">
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-teal-900/10">
                    <img src={LOGO_SRC} alt={hospitalName} className="h-full w-full object-contain p-1" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900" style={{ fontFamily: '"Fraunces", Georgia, serif' }}>
                      {hospitalName}
                    </div>
                    <div className="text-xs text-slate-500">Sign in to continue</div>
                  </div>
                </div>

                <div className="hidden lg:block">
                  <h2
                    className="text-3xl font-semibold tracking-tight text-slate-900"
                    style={{ fontFamily: '"Fraunces", Georgia, serif' }}
                  >
                    Welcome back
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Sign in with your clinic credentials to open the dashboard.
                  </p>
                </div>

                <form onSubmit={onSubmit} className="mt-8 space-y-5">
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                      Username
                    </label>
                    <div className="group relative">
                      <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-teal-600">
                        <User className="h-[18px] w-[18px]" />
                      </div>
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-11 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15"
                        placeholder="Enter your username"
                        autoComplete="username"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                      Password
                    </label>
                    <div className="group relative">
                      <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-teal-600">
                        <Lock className="h-[18px] w-[18px]" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-11 py-3.5 pr-12 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15"
                        placeholder="Enter your password"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="group mt-1 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-12px_rgba(13,148,136,0.7)] transition hover:from-teal-500 hover:to-sky-500 hover:shadow-[0_18px_36px_-12px_rgba(13,148,136,0.85)] focus:outline-none focus:ring-4 focus:ring-teal-500/25 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? 'Signing in…' : 'Sign In'}
                    {!loading && (
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    )}
                  </button>
                </form>

                <p className="mt-8 text-center text-xs text-slate-400 lg:text-left">
                  Authorized staff only. Contact admin if you need access.
                </p>
              </div>
            </section>
          </div>
        </div>

        <style>{`
          @keyframes loginFloat {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-14px); }
          }
        `}</style>
      </div>
    </div>
  )
}
