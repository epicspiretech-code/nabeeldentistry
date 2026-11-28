import { useEffect, useState } from 'react'
import { History } from 'lucide-react'
import type { DeptConfig } from './dental_types'
import { dentalApi } from '../utils/api'

export function DeptTokenHistory({ api, deptName, basePath: _basePath, accent }: DeptConfig) {
  const [tokens, setTokens] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedDate, setSelectedDate] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [doctorFilter, setDoctorFilter] = useState('')
  const [doctors, setDoctors] = useState<any[]>([])

  const refresh = async () => {
    setLoading(true)
    try {
      const params: any = {}
      if (selectedDate) params.date = selectedDate
      if (statusFilter) params.status = statusFilter
      if (doctorFilter) params.doctorId = doctorFilter
      const [tokensRes, doctorsRes] = await Promise.all([
        api.listTokens(params),
        api.listDoctors(),
      ])
      setTokens(tokensRes?.items || [])
      setDoctors(doctorsRes?.items || [])
    } catch { setTokens([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { refresh() }, [selectedDate, statusFilter, doctorFilter])

  const stats = {
    total: tokens.length,
    waiting: tokens.filter((t: any) => t.status === 'waiting').length,
    inProgress: tokens.filter((t: any) => t.status === 'in-progress').length,
    completed: tokens.filter((t: any) => t.status === 'completed').length,
    cancelled: tokens.filter((t: any) => t.status === 'cancelled').length,
  }

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${accent}-600 shadow-lg shadow-${accent}-600/30`}>
          <History className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Token History</h1>
          <p className="text-sm text-slate-500">View and filter {deptName.toLowerCase()} department token history</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          <div className="text-xs text-slate-400 font-semibold uppercase">Total</div>
          <div className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          <div className="text-xs text-amber-500 font-semibold uppercase">Waiting</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">{stats.waiting}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          <div className={`text-xs text-${accent}-500 font-semibold uppercase`}>In Progress</div>
          <div className={`text-2xl font-bold text-${accent}-600 mt-1`}>{stats.inProgress}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          <div className="text-xs text-emerald-500 font-semibold uppercase">Completed</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.completed}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          <div className="text-xs text-slate-400 font-semibold uppercase">Cancelled</div>
          <div className="text-2xl font-bold text-slate-500 mt-1">{stats.cancelled}</div>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
        <h2 className="font-bold text-slate-800">Filters</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date</label>
            <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Status</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
              <option value="">All statuses</option>
              <option value="waiting">Waiting</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Doctor</label>
            <select value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
              <option value="">All doctors</option>
              {doctors.map((d: any) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>
        </div>
        {(selectedDate || statusFilter || doctorFilter) && (
          <button onClick={() => { setSelectedDate(''); setStatusFilter(''); setDoctorFilter('') }}
            className="text-sm text-slate-500 hover:text-slate-700 font-medium">Clear filters</button>
        )}
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-800">Tokens ({tokens.length})</h2>
        </div>
        <div className="divide-y divide-slate-50">
          {loading ? (
            <div className="px-5 py-8 text-center text-slate-400 text-sm">Loading...</div>
          ) : tokens.length === 0 ? (
            <div className="px-5 py-8 text-center text-slate-400 text-sm">No tokens found for the selected filters</div>
          ) : (
            tokens.map((t: any) => (
              <div key={t._id} className="flex items-center gap-4 px-5 py-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${accent}-50 text-${accent}-600 font-bold`}>
                  #{t.tokenNo}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-800 truncate">{t.patientName || 'Unknown'}</div>
                  <div className="text-xs text-slate-400">
                    {t.date} {t.doctorName ? `• Dr. ${t.doctorName}` : ''} {t.reason ? `• ${t.reason}` : ''}
                    {t.mrn ? ` • MRN: ${t.mrn}` : ''}
                  </div>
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

export default function Dental_TokenHistory() {
  return <DeptTokenHistory api={dentalApi} deptName="Dental" basePath="/hospital/dental" accent="blue" />
}
