import { useEffect, useState } from 'react'
import { Calendar, Plus, Trash2 } from 'lucide-react'
import type { DeptConfig } from './dental_types'
import { dentalApi } from '../utils/api'

export function DeptAppointments({ api, deptName: _deptName, basePath: _basePath, accent }: DeptConfig) {
  const [appointments, setAppointments] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ patientId: '', doctorId: '', date: '', time: '', reason: '' })
  const [searchDate, setSearchDate] = useState(new Date().toISOString().slice(0, 10))

  const refresh = async () => {
    setLoading(true)
    try {
      const [apptsRes, docsRes] = await Promise.all([api.listAppointments({ date: searchDate }), api.listDoctors()])
      setAppointments(apptsRes?.items || [])
      setDoctors(docsRes?.items || [])
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { refresh() }, [searchDate])

  const searchPatient = async (q: string) => {
    if (!q.trim()) { setPatients([]); return }
    try {
      const res = await api.listPatients({ search: q, limit: 10 })
      setPatients(res?.items || [])
    } catch { setPatients([]) }
  }

  const save = async () => {
    if (!form.patientId || !form.date) return alert('Patient and date are required')
    const patient = patients.find(p => p._id === form.patientId)
    const doctor = doctors.find(d => d._id === form.doctorId)
    try {
      await api.createAppointment({
        patientId: form.patientId,
        patientName: patient?.fullName || '',
        patientPhone: patient?.phone || '',
        mrn: patient?.mrn || '',
        doctorId: form.doctorId || undefined,
        doctorName: doctor?.name || '',
        date: form.date,
        time: form.time,
        reason: form.reason,
      })
      setForm({ patientId: '', doctorId: '', date: '', time: '', reason: '' })
      setShowForm(false)
      refresh()
    } catch (e: any) { alert(e?.message || 'Failed') }
  }

  const updateStatus = async (id: string, status: string) => {
    try { await api.updateAppointment(id, { status }); refresh() } catch {}
  }

  const remove = async (id: string) => {
    if (!confirm('Delete appointment?')) return
    try { await api.deleteAppointment(id); refresh() } catch {}
  }

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${accent}-600 shadow-lg shadow-${accent}-600/30`}>
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Appointments</h1>
            <p className="text-sm text-slate-500">{appointments.length} for {searchDate}</p>
          </div>
        </div>
        <button onClick={() => setShowForm(!showForm)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700 shadow-lg shadow-${accent}-600/30`}>
          <Plus className="h-4 w-4" /> New Appointment
        </button>
      </div>

      <div className="flex gap-2">
        <input type="date" value={searchDate} onChange={(e) => setSearchDate(e.target.value)}
          className={`px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
      </div>

      {showForm && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <h2 className="font-bold text-slate-800">New Appointment</h2>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Search Patient</label>
            <input type="text" onChange={(e) => searchPatient(e.target.value)} placeholder="Type name or phone..."
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            {patients.length > 0 && (
              <div className="mt-1 max-h-40 overflow-y-auto rounded-xl border border-slate-200">
                {patients.map((p: any) => (
                  <button key={p._id} onClick={() => setForm(f => ({ ...f, patientId: p._id }))}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 ${form.patientId === p._id ? `bg-${accent}-50` : ''}`}>
                    {p.fullName} — MRN: {p.mrn} — {p.phone}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Doctor</label>
              <select value={form.doctorId} onChange={(e) => setForm(f => ({ ...f, doctorId: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
                <option value="">Select...</option>
                {doctors.map((d: any) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date *</label>
              <input type="date" value={form.date} onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Time</label>
              <input type="time" value={form.time} onChange={(e) => setForm(f => ({ ...f, time: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Reason</label>
              <input type="text" value={form.reason} onChange={(e) => setForm(f => ({ ...f, reason: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
          </div>
          <button onClick={save} className={`px-5 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>Save</button>
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm divide-y divide-slate-50">
        {loading ? (
          <div className="px-5 py-8 text-center text-slate-400 text-sm">Loading...</div>
        ) : appointments.length === 0 ? (
          <div className="px-5 py-8 text-center text-slate-400 text-sm">No appointments for this date</div>
        ) : (
          appointments.map((a: any) => (
            <div key={a._id} className="flex items-center gap-4 px-5 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Calendar className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-slate-800 truncate">{a.patientName} {a.time ? `at ${a.time}` : ''}</div>
                <div className="text-xs text-slate-400">{a.doctorName || 'No doctor'} {a.reason ? `• ${a.reason}` : ''}</div>
              </div>
              <select value={a.status} onChange={(e) => updateStatus(a._id, e.target.value)}
                className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border-0 cursor-pointer ${
                  a.status === 'scheduled' ? 'bg-violet-50 text-violet-600' :
                  a.status === 'completed' ? 'bg-emerald-50 text-emerald-600' :
                  a.status === 'cancelled' ? 'bg-red-50 text-red-600' :
                  'bg-slate-100 text-slate-500'
                }`}>
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no-show">No Show</option>
              </select>
              <button onClick={() => remove(a._id)} className="text-slate-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default function Dental_Appointments() {
  return <DeptAppointments api={dentalApi} deptName="Dental" basePath="/hospital/dental" accent="blue" />
}
