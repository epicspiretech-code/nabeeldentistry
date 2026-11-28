import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, UserPlus, Search } from 'lucide-react'
import type { DeptConfig } from './dental_types'
import { dentalApi } from '../utils/api'

export function DeptPatientList({ api, deptName, basePath, accent }: DeptConfig) {
  const [patients, setPatients] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [newPatient, setNewPatient] = useState({ fullName: '', phone: '', cnic: '', gender: '', age: '', guardian: '', guardianName: '', address: '' })
  const limit = 20

  const refresh = async (goToPage?: number) => {
    setLoading(true)
    try {
      const res = await api.listPatients({ search: search || undefined, page: goToPage ?? page, limit })
      setPatients(res?.items || [])
      setTotal(res?.total || 0)
      if (goToPage) setPage(goToPage)
    } catch { setPatients([]); setTotal(0) }
    finally { setLoading(false) }
  }

  useEffect(() => { refresh(1) }, [])

  const addPatient = async () => {
    if (!newPatient.fullName.trim()) return alert('Name is required')
    try {
      await api.createPatient(newPatient)
      setNewPatient({ fullName: '', phone: '', cnic: '', gender: '', age: '', guardian: '', guardianName: '', address: '' })
      setShowAdd(false)
      refresh(1)
    } catch (e: any) { alert(e?.message || 'Failed to add patient') }
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${accent}-600 shadow-lg shadow-${accent}-600/30`}>
            <Users className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{deptName} Patients</h1>
            <p className="text-sm text-slate-500">{total} total patients</p>
          </div>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700 shadow-lg shadow-${accent}-600/30`}>
          <UserPlus className="h-4 w-4" /> Add Patient
        </button>
      </div>

      {showAdd && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <h2 className="font-bold text-slate-800">Register New Patient</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name *</label>
              <input type="text" value={newPatient.fullName} onChange={(e) => setNewPatient(p => ({ ...p, fullName: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone</label>
              <input type="text" value={newPatient.phone} onChange={(e) => setNewPatient(p => ({ ...p, phone: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">CNIC</label>
              <input type="text" value={newPatient.cnic} onChange={(e) => setNewPatient(p => ({ ...p, cnic: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Gender</label>
              <select value={newPatient.gender} onChange={(e) => setNewPatient(p => ({ ...p, gender: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Age</label>
              <input type="text" value={newPatient.age} onChange={(e) => setNewPatient(p => ({ ...p, age: e.target.value }))}
                placeholder="e.g., 25"
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Guardian</label>
              <select value={newPatient.guardian} onChange={(e) => setNewPatient(p => ({ ...p, guardian: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
                <option value="">Select</option>
                <option value="father">Father</option>
                <option value="mother">Mother</option>
                <option value="husband">Husband</option>
                <option value="brother">Brother</option>
                <option value="sister">Sister</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Guardian Name</label>
              <input type="text" value={newPatient.guardianName} onChange={(e) => setNewPatient(p => ({ ...p, guardianName: e.target.value }))}
                placeholder="Father/Guardian Name"
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Address</label>
              <input type="text" value={newPatient.address} onChange={(e) => setNewPatient(p => ({ ...p, address: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
          </div>
          <button onClick={addPatient} className={`px-5 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>Save Patient</button>
        </div>
      )}

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && refresh(1)}
            placeholder="Search by name, phone, or MRN..."
            className={`w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
        </div>
        <button onClick={() => refresh(1)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200">Search</button>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="divide-y divide-slate-50">
          {loading ? (
            <div className="px-5 py-8 text-center text-slate-400 text-sm">Loading...</div>
          ) : patients.length === 0 ? (
            <div className="px-5 py-8 text-center text-slate-400 text-sm">No patients found</div>
          ) : (
            patients.map((p: any) => (
              <Link key={p._id} to={`${basePath}/patients/${p._id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50">
                <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-${accent}-50 text-${accent}-600 font-bold text-sm`}>
                  {(p.fullName || '?')[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-800 truncate">{p.fullName}</div>
                  <div className="text-xs text-slate-400">MRN: {p.mrn || 'N/A'} | {p.phone || 'No phone'} {p.gender ? `• ${p.gender}` : ''} {p.age ? `• ${p.age}y` : ''}</div>
                </div>
              </Link>
            ))
          )}
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
            <span className="text-xs text-slate-400">Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => refresh(page - 1)} className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold disabled:opacity-40">Prev</button>
              <button disabled={page >= totalPages} onClick={() => refresh(page + 1)} className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Dental_PatientList() {
  return <DeptPatientList api={dentalApi} deptName="Dental" basePath="/hospital/dental" accent="blue" />
}
