import { useEffect, useState } from 'react'
import { hospitalApi } from '../utils/api'
import { ClipboardList, Search, Download, RefreshCw } from 'lucide-react'
import Pagination from '../components/ui/Pagination'
import DatePickerModern from '../components/DatePickerModern'

const actions: string[] = [
  'login','logout',
  'user_add','user_edit','user_delete',
  'settings_update',
]

type Row = { _id: string; actor?: string; action: string; label?: string; method?: string; path?: string; at: string; detail?: string }

export default function Hospital_AuditLogs() {
  const today = new Date().toISOString().slice(0,10)
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(today)
  const [action, setAction] = useState<string>('All')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)
  const [items, setItems] = useState<Row[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const refresh = async (goToPage?: number) => {
    setLoading(true)
    try {
      const res: any = await hospitalApi.listHospitalAuditLogs({
        search: search || undefined,
        action: action && action !== 'All' ? action : undefined,
        from: from || undefined,
        to: to || undefined,
        page: goToPage ?? page,
        limit,
      })
      setItems(Array.isArray(res?.items) ? res.items : [])
      setTotal(Number(res?.total || 0))
      if (goToPage != null) setPage(goToPage)
    } catch {
      setItems([]); setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(()=>{ refresh(1) }, [])

  const exportCSV = () => {
    const header = ['Time','Actor','Action','Details']
    const lines = [header.join(',')]
    for (const e of items) {
      const row = [new Date(e.at).toLocaleString(), e.actor||'', e.action||'', e.detail||'']
        .map(v => typeof v === 'string' && v.includes(',') ? `"${v.replace(/"/g,'""')}"` : String(v))
      lines.push(row.join(','))
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `audit-${new Date().toISOString().slice(0,10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-6 px-3 sm:px-6 py-4 sm:py-6 pb-10 min-h-screen">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-b-3xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-700 px-6 py-8 shadow-2xl">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md ring-1 ring-white/30">
              <ClipboardList className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-white sm:text-2xl">Audit Logs</h2>
              <p className="text-xs font-medium text-blue-100 opacity-90 sm:text-sm">Track system activity and user actions</p>
            </div>
          </div>
          <button onClick={exportCSV} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-700 shadow-lg hover:bg-blue-50 active:scale-95 transition-all">
            <Download className="h-3.5 w-3.5" /> Export
          </button>
        </div>
      </div>

      {/* Filters Card */}
      <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 p-5 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">From Date</label>
            <DatePickerModern value={from} onChange={setFrom} />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">To Date</label>
            <DatePickerModern value={to} onChange={setTo} />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Action</label>
            <select value={action} onChange={e=>setAction(e.target.value)} className="w-full rounded-xl border-slate-200 bg-slate-50 py-2.5 px-3 text-sm focus:border-blue-500 focus:ring-blue-200 transition-all font-medium">
              <option value="All">All Actions</option>
              {actions.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-4 flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search actor, action, details..." className="w-full rounded-xl border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-500 focus:ring-blue-200 transition-all font-medium placeholder:text-slate-400" />
          </div>
          <button onClick={()=>refresh(1)} className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-all active:scale-95 shadow-sm whitespace-nowrap">
            <RefreshCw className="h-4 w-4" />
            Apply
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-100 text-slate-700 border-b-2 border-slate-300">
            <tr>
              <th className="px-4 py-3 text-[13px] font-bold uppercase tracking-wider text-left">Time</th>
              <th className="px-4 py-3 text-[13px] font-bold uppercase tracking-wider text-left">Actor</th>
              <th className="px-4 py-3 text-[13px] font-bold uppercase tracking-wider text-left">Action</th>
              <th className="px-4 py-3 text-[13px] font-bold uppercase tracking-wider text-left">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-slate-700">
            {items.map(e => (
              <tr key={e._id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{new Date(e.at).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-500/10 px-2.5 py-0.5 text-xs font-bold text-blue-700 dark:text-blue-400">
                    {e.actor || '-'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${
                    e.action === 'login' ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' :
                    e.action === 'logout' ? 'bg-slate-100 dark:bg-slate-500/10 text-slate-700 dark:text-slate-400' :
                    e.action.includes('delete') ? 'bg-rose-100 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400' :
                    e.action.includes('add') ? 'bg-blue-100 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400' :
                    'bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400'
                  }`}>
                    {e.action}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">{e.detail || e.label || e.path || ''}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td className="px-4 py-10 text-center text-slate-500" colSpan={4}>{loading ? 'Loading...' : 'No logs found'}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination page={page} setPage={setPage} limit={limit} setLimit={(l)=>{ setLimit(l); setPage(1) }} total={total} />
    </div>
  )
}
