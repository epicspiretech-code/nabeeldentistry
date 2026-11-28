import { useEffect, useState } from 'react'
import { hospitalApi } from '../utils/api'
import { useNavigate } from 'react-router-dom'
import {
  User, Lock, Eye, EyeOff, ArrowRight, Activity
} from 'lucide-react'

export default function Hospital_Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [hospitalName, setHospitalName] = useState('Dental Portal')
  const [hospitalLogo, setHospitalLogo] = useState('')
  const [theme] = useState<'light'|'dark'>(()=>{
    try { return (localStorage.getItem('hospital.theme') as 'light'|'dark') || 'light' } catch { return 'light' }
  })
  useEffect(()=>{}, [theme])

  useEffect(() => {
    hospitalApi.getSettings().then((s: any) => {
      if (s?.name) setHospitalName(s.name)
      if (s?.logoDataUrl) setHospitalLogo(s.logoDataUrl)
    }).catch(() => {})
  }, [])

  const isDark = theme === 'dark'

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const uname = username.trim()
    const pwd = password

    if (!uname || !pwd) {
      setError('Enter username and password')
      return
    }

    setError('')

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

      if (u?.role === 'Doctor') {
        // Doctor portal removed - redirect to hospital dashboard
      }

      if (u?.role === 'Reception') {
        // Reception portal removed - redirect to hospital dashboard
      }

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
      return
    } catch (err) {
      setError('Invalid credentials')
    }
  }

  const pageBg = 'bg-[#0f172a]'
  const cardBg = 'bg-white'
  const cardBorder = 'border-white/10'
  const textPrimary = 'text-slate-900'
  const textSecondary = 'text-slate-500'
  const inputBg = 'bg-slate-50'
  const inputBorder = 'border-slate-200'
  const inputText = 'text-slate-900'
  const inputPlaceholder = 'placeholder-slate-400'
  const iconColor = 'text-slate-400'
  const iconFocusColor = 'text-blue-600'
  const errorBg = 'bg-rose-50'
  const errorBorder = 'border-rose-200'
  const errorText = 'text-rose-700'

  return (
    <div className={isDark ? 'hospital-scope dark' : 'hospital-scope'}>
      <div className={`min-h-screen ${pageBg} flex items-center justify-center relative overflow-hidden p-6`}>
        {/* Subtle radial glow from top center */}
        <div className="absolute inset-x-0 top-0 h-[60vh] pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(37,99,235,0.18) 0%, transparent 70%)' }}
        />

        {/* Dot pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.25) 1px, transparent 0)`,
            backgroundSize: '28px 28px'
          }}
        />

        {/* Floating orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-10 left-10 h-64 w-64 rounded-full blur-3xl opacity-25 bg-blue-500/30" />
          <div className="absolute bottom-10 right-10 h-80 w-80 rounded-full blur-3xl opacity-20 bg-indigo-500/30" />
          <div className="absolute top-1/3 right-1/4 h-56 w-56 rounded-full blur-3xl opacity-20 bg-sky-500/25" />
        </div>

        {/* Center content */}
        <div className="relative z-10 w-full max-w-xl">
          {/* Login card */}
          <div className={`w-full ${cardBg} border ${cardBorder} rounded-2xl shadow-2xl overflow-hidden`}>
            {/* Top accent bar */}
            <div className="h-2 w-full bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600" />

            <div className="p-10 sm:p-12">
              {/* Logo + Title inside card */}
              <div className="flex flex-col items-center text-center mb-8">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/30 mb-4 overflow-hidden">
                  {hospitalLogo ? (
                    <img src={hospitalLogo} alt={hospitalName} className="h-full w-full object-contain" />
                  ) : (
                    <Activity className="h-8 w-8 text-white" />
                  )}
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">{hospitalName}</h1>
                <p className="mt-1.5 text-sm text-slate-500">Dental Management System</p>
              </div>
              <div className="mb-6">
                <h2 className={`text-xl font-bold ${textPrimary}`}>Welcome back</h2>
                <p className={`mt-1 text-sm ${textSecondary}`}>Please enter your credentials to sign in.</p>
              </div>

              <form onSubmit={onSubmit} className="space-y-5">
                <div>
                  <label className={`mb-2 block text-sm font-semibold ${textPrimary}`}>Username</label>
                  <div className="relative group">
                    <div className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${iconColor} transition-colors group-focus-within:${iconFocusColor}`}>
                      <User className="h-5 w-5" />
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className={`w-full rounded-xl border-2 ${inputBorder} ${inputBg} px-10 py-4 ${inputText} ${inputPlaceholder} outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20`}
                      placeholder="Enter your username"
                      autoComplete="username"
                    />
                  </div>
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-semibold ${textPrimary}`}>Password</label>
                  <div className="relative group">
                    <div className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${iconColor} transition-colors group-focus-within:${iconFocusColor}`}>
                      <Lock className="h-5 w-5" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full rounded-xl border-2 ${inputBorder} ${inputBg} px-10 py-4 pr-10 ${inputText} ${inputPlaceholder} outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20`}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(s => !s)}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 ${textSecondary} hover:${textPrimary}`}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className={`rounded-xl border ${errorBorder} ${errorBg} px-4 py-3 text-sm font-medium ${errorText}`}>
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-blue-600/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </button>

              </form>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Dental Management System. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  )
}
