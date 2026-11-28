import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, Ticket, Users, Calendar, Stethoscope } from 'lucide-react'
import type { DeptConfig } from './dental_types'
import { dentalApi } from '../utils/api'

export function DeptDashboard({ api, deptName, basePath, accent }: DeptConfig) {
  const [stats, setStats] = useState({ todayTokens: 0, totalPatients: 0, todayAppointments: 0, activeDoctors: 0 })
  const [recentTokens, setRecentTokens] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      setLoading(true)
      try {
        const today = new Date().toISOString().slice(0, 10)
        const [tokensRes, patientsRes, apptsRes, doctorsRes] = await Promise.allSettled([
          api.listTokens({ date: today }),
          api.listPatients({ limit: 1 }),
          api.listAppointments({ date: today }),
          api.listDoctors(),
        ])
        if (!mounted) return
        const todayTokens = tokensRes.status === 'fulfilled' ? (tokensRes.value?.items?.length || 0) : 0
        const totalPatients = patientsRes.status === 'fulfilled' ? (patientsRes.value?.total || 0) : 0
        const todayAppointments = apptsRes.status === 'fulfilled' ? (apptsRes.value?.items?.length || 0) : 0
        const activeDoctors = doctorsRes.status === 'fulfilled' ? (doctorsRes.value?.items?.filter((d: any) => d.active).length || 0) : 0
        setStats({ todayTokens, totalPatients, todayAppointments, activeDoctors })
        if (tokensRes.status === 'fulfilled') setRecentTokens((tokensRes.value?.items || []).slice(0, 5))
      } catch {}
      finally { if (mounted) setLoading(false) }
    })()
    return () => { mounted = false }
  }, [])

  const cards = [
    { label: "Today's Tokens", value: stats.todayTokens, icon: Ticket, color: `from-${accent}-500 to-${accent}-600`, link: `${basePath}/tokens` },
    { label: 'Total Patients', value: stats.totalPatients, icon: Users, color: 'from-emerald-500 to-emerald-600', link: `${basePath}/patients` },
    { label: "Today's Appointments", value: stats.todayAppointments, icon: Calendar, color: 'from-violet-500 to-violet-600', link: `${basePath}/appointments` },
    { label: 'Active Doctors', value: stats.activeDoctors, icon: Stethoscope, color: 'from-amber-500 to-amber-600', link: `${basePath}/doctors` },
  ]

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${accent}-600 shadow-lg shadow-${accent}-600/30`}>
          <Activity className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{deptName} Dashboard</h1>
          <p className="text-sm text-slate-500">Overview of today's activity</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Link key={c.label} to={c.link} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${c.color} p-5 text-white shadow-lg transition-transform hover:scale-[1.02]`}>
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
            <div className="relative z-10">
              <c.icon className="h-7 w-7 mb-3 opacity-90" />
              <div className="text-3xl font-extrabold">{loading ? '...' : c.value}</div>
              <div className="text-sm font-medium opacity-90 mt-1">{c.label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-800">Recent Tokens</h2>
          <Link to={`${basePath}/tokens`} className={`text-sm text-${accent}-600 hover:underline`}>View all</Link>
        </div>
        <div className="divide-y divide-slate-50">
          {recentTokens.length === 0 ? (
            <div className="px-5 py-8 text-center text-slate-400 text-sm">No tokens generated today</div>
          ) : (
            recentTokens.map((t: any) => (
              <div key={t._id} className="flex items-center gap-4 px-5 py-3">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-${accent}-50 text-${accent}-600 font-bold text-sm`}>
                  #{t.tokenNo}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-800 truncate">{t.patientName || 'Unknown'}</div>
                  <div className="text-xs text-slate-400">{t.doctorName || 'No doctor assigned'}</div>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  t.status === 'waiting' ? 'bg-amber-50 text-amber-600' :
                  t.status === 'in-progress' ? `bg-${accent}-50 text-${accent}-600` :
                  t.status === 'completed' ? 'bg-emerald-50 text-emerald-600' :
                  'bg-slate-100 text-slate-500'
                }`}>{t.status}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default function Dental_Dashboard() {
  return <DeptDashboard api={dentalApi} deptName="Dental" basePath="/hospital/dental" accent="blue" />
}
