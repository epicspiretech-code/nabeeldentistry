import { useEffect, useState } from 'react'
import { Building, Plus, Edit, Trash2 } from 'lucide-react'
import type { DeptConfig } from './dental_types'
import { dentalApi } from '../utils/api'

export function DeptDepartments({ api, deptName, basePath: _basePath, accent }: DeptConfig) {
  const [departments, setDepartments] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ name: '', description: '', headDoctor: '', phone: '', email: '', location: '', active: true })

  const refresh = async () => {
    setLoading(true)
    try {
      const res = await api.listDepartments()
      setDepartments(res?.items || [])
    } catch { setDepartments([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { refresh() }, [])

  const save = async () => {
    if (!form.name.trim()) return alert('Department name is required')
    try {
      if (editing) { await api.updateDepartment(editing._id, form) } else { await api.createDepartment(form) }
      setForm({ name: '', description: '', headDoctor: '', phone: '', email: '', location: '', active: true })
      setEditing(null)
      setShowForm(false)
      refresh()
    } catch (e: any) { alert(e?.message || 'Failed') }
  }

  const editDept = (d: any) => {
    setEditing(d)
    setForm({ name: d.name || '', description: d.description || '', headDoctor: d.headDoctor || '', phone: d.phone || '', email: d.email || '', location: d.location || '', active: d.active !== false })
    setShowForm(true)
  }

  const remove = async (id: string) => {
    if (!confirm('Delete this department?')) return
    try { await api.deleteDepartment(id); refresh() } catch {}
  }

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${accent}-600 shadow-lg shadow-${accent}-600/30`}>
            <Building className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{deptName} Departments</h1>
            <p className="text-sm text-slate-500">Manage sub-departments and units</p>
          </div>
        </div>
        <button onClick={() => { setEditing(null); setForm({ name: '', description: '', headDoctor: '', phone: '', email: '', location: '', active: true }); setShowForm(!showForm) }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700 shadow-lg shadow-${accent}-600/30`}>
          <Plus className="h-4 w-4" /> Add Department
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <h2 className="font-bold text-slate-800">{editing ? 'Edit Department' : 'Add Department'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Head Doctor</label>
              <input type="text" value={form.headDoctor} onChange={(e) => setForm(f => ({ ...f, headDoctor: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone</label>
              <input type="text" value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
              <input type="text" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Location</label>
              <input type="text" value={form.location} onChange={(e) => setForm(f => ({ ...f, location: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
              <input type="text" value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={save} className={`px-5 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>{editing ? 'Update' : 'Save'}</button>
            <button onClick={() => { setShowForm(false); setEditing(null) }} className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200">Cancel</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center text-slate-400 text-sm py-8">Loading...</div>
        ) : departments.length === 0 ? (
          <div className="col-span-full text-center text-slate-400 text-sm py-8">No departments found</div>
        ) : (
          departments.map((d: any) => (
            <div key={d._id} className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">{d.name}</h3>
                  {d.headDoctor && <p className="text-xs text-slate-400">Head: {d.headDoctor}</p>}
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${d.active !== false ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>{d.active !== false ? 'Active' : 'Inactive'}</span>
              </div>
              {d.description && <p className="text-sm text-slate-500">{d.description}</p>}
              <div className="text-xs text-slate-400 space-y-0.5">
                {d.phone && <div>Phone: {d.phone}</div>}
                {d.email && <div>Email: {d.email}</div>}
                {d.location && <div>Location: {d.location}</div>}
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => editDept(d)} className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-800"><Edit className="h-3.5 w-3.5" /> Edit</button>
                <button onClick={() => remove(d._id)} className="flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-700"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default function Dental_Departments() {
  return <DeptDepartments api={dentalApi} deptName="Dental" basePath="/hospital/dental" accent="blue" />
}
