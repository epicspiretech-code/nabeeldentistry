import { useEffect, useState } from 'react'
import { Stethoscope, Plus, Edit, Trash2 } from 'lucide-react'
import type { DeptConfig } from './dental_types'
import { dentalApi } from '../utils/api'

export function DeptDoctors({ api, deptName, basePath: _basePath, accent }: DeptConfig) {
  const [doctors, setDoctors] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ name: '', specialization: '', phone: '', email: '', active: true })

  const refresh = async () => {
    setLoading(true)
    try {
      const res = await api.listDoctors()
      setDoctors(res?.items || [])
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { refresh() }, [])

  const save = async () => {
    if (!form.name.trim()) return alert('Name is required')
    try {
      if (editing) { await api.updateDoctor(editing._id, form) } else { await api.createDoctor(form) }
      setForm({ name: '', specialization: '', phone: '', email: '', active: true })
      setEditing(null)
      setShowForm(false)
      refresh()
    } catch (e: any) { alert(e?.message || 'Failed') }
  }

  const edit = (d: any) => {
    setEditing(d)
    setForm({ name: d.name, specialization: d.specialization || '', phone: d.phone || '', email: d.email || '', active: d.active })
    setShowForm(true)
  }

  const remove = async (id: string) => {
    if (!confirm('Delete this doctor?')) return
    try { await api.deleteDoctor(id); refresh() } catch {}
  }

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${accent}-600 shadow-lg shadow-${accent}-600/30`}>
            <Stethoscope className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{deptName} Doctors</h1>
            <p className="text-sm text-slate-500">{doctors.length} doctors</p>
          </div>
        </div>
        <button onClick={() => { setEditing(null); setForm({ name: '', specialization: '', phone: '', email: '', active: true }); setShowForm(!showForm) }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700 shadow-lg shadow-${accent}-600/30`}>
          <Plus className="h-4 w-4" /> Add Doctor
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <h2 className="font-bold text-slate-800">{editing ? 'Edit Doctor' : 'Add Doctor'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Specialization</label>
              <input type="text" value={form.specialization} onChange={(e) => setForm(f => ({ ...f, specialization: e.target.value }))} placeholder="e.g. Specialist" className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone</label>
              <input type="text" value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
              <input type="text" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm(f => ({ ...f, active: e.target.checked }))} className="rounded" />
            <span className="text-slate-700">Active</span>
          </label>
          <button onClick={save} className={`px-5 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>{editing ? 'Update' : 'Save'}</button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center text-slate-400 py-8">Loading...</div>
        ) : doctors.length === 0 ? (
          <div className="col-span-full text-center text-slate-400 py-8">No doctors added yet</div>
        ) : (
          doctors.map((d: any) => (
            <div key={d._id} className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-${accent}-50 text-${accent}-600 font-bold`}>
                    {(d.name || '?')[0].toUpperCase()}
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">{d.name}</div>
                    {d.specialization && <div className="text-xs text-slate-400">{d.specialization}</div>}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => edit(d)} className="text-slate-300 hover:text-blue-500"><Edit className="h-4 w-4" /></button>
                  <button onClick={() => remove(d._id)} className="text-slate-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-sm">
                {d.phone && <div className="text-slate-500">{d.phone}</div>}
                {d.email && <div className="text-slate-500">{d.email}</div>}
              </div>
              <span className={`mt-3 inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${d.active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                {d.active ? 'Active' : 'Inactive'}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default function Dental_Doctors() {
  return <DeptDoctors api={dentalApi} deptName="Dental" basePath="/hospital/dental" accent="blue" />
}
