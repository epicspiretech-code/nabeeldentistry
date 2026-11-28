import { useEffect, useState } from 'react'
import { Ticket, Plus, Search, Trash2, User } from 'lucide-react'
import type { DeptConfig } from './dental_types'
import { dentalApi } from '../utils/api'

export function DeptTokenGenerator({ api, deptName, basePath: _basePath, accent }: DeptConfig) {
  const [tokens, setTokens] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [searchPhone, setSearchPhone] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [showResults, setShowResults] = useState(false)
  const [form, setForm] = useState({ patientId: '', patientName: '', patientPhone: '', cnic: '', gender: '', age: '', guardian: '', guardianName: '', address: '', doctorId: '', doctorName: '', reason: '' })

  const today = new Date().toISOString().slice(0, 10)

  const refresh = async () => {
    setLoading(true)
    try {
      const [tokensRes, doctorsRes] = await Promise.all([api.listTokens({ date: today }), api.listDoctors()])
      setTokens(tokensRes?.items || [])
      setDoctors(doctorsRes?.items || [])
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { refresh() }, [])

  const searchPatient = async () => {
    if (!searchPhone.trim()) return
    try {
      const res = await api.searchPatients({ phone: searchPhone.trim() })
      setSearchResults(res?.items || [])
      setShowResults(true)
    } catch { setSearchResults([]); setShowResults(true) }
  }

  const selectPatient = (p: any) => {
    setForm(f => ({ ...f, patientId: p._id, patientName: p.fullName, patientPhone: p.phone || '', cnic: p.cnic || '', gender: p.gender || '', age: p.age || '', guardian: p.guardian || '', guardianName: p.guardianName || '', address: p.address || '' }))
    setShowResults(false)
    setSearchPhone(p.phone || '')
  }

  const generateToken = async () => {
    if (!form.patientName.trim()) return alert('Patient name is required')
    try {
      await api.createToken({
        patientId: form.patientId || undefined,
        patientName: form.patientName,
        patientPhone: form.patientPhone,
        cnic: form.cnic,
        gender: form.gender,
        age: form.age,
        guardian: form.guardian,
        guardianName: form.guardianName,
        address: form.address,
        doctorId: form.doctorId || undefined,
        doctorName: form.doctorId ? doctors.find(d => d._id === form.doctorId)?.name || '' : '',
        reason: form.reason,
      })
      setForm({ patientId: '', patientName: '', patientPhone: '', cnic: '', gender: '', age: '', guardian: '', guardianName: '', address: '', doctorId: '', doctorName: '', reason: '' })
      setSearchPhone('')
      refresh()
    } catch (e: any) { alert(e?.message || 'Failed to generate token') }
  }

  const updateStatus = async (id: string, status: string) => {
    try { await api.updateTokenStatus(id, status); refresh() } catch {}
  }

  const deleteToken = async (id: string) => {
    if (!confirm('Delete this token?')) return
    try { await api.deleteToken(id); refresh() } catch {}
  }

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${accent}-600 shadow-lg shadow-${accent}-600/30`}>
          <Ticket className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Token Generator</h1>
          <p className="text-sm text-slate-500">Generate and manage {deptName.toLowerCase()} department tokens</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
        <h2 className="font-bold text-slate-800">Generate New Token</h2>

        <div className="relative">
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Search existing patient by phone</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input type="text" value={searchPhone} onChange={(e) => setSearchPhone(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && searchPatient()} placeholder="Enter phone number..."
                className={`w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <button onClick={searchPatient} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200">Search</button>
          </div>
          {showResults && (
            <div className="absolute z-10 mt-1 w-full bg-white rounded-xl border border-slate-200 shadow-lg max-h-60 overflow-y-auto">
              {searchResults.length === 0 ? (
                <div className="px-4 py-3 text-sm text-slate-400">No patient found. Fill the form below to register new patient.</div>
              ) : (
                searchResults.map((p: any) => (
                  <button key={p._id} onClick={() => selectPatient(p)} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 text-left">
                    <User className="h-4 w-4 text-slate-400" />
                    <div>
                      <div className="text-sm font-medium text-slate-800">{p.fullName}</div>
                      <div className="text-xs text-slate-400">MRN: {p.mrn} | {p.phone}</div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone</label>
            <input type="text" value={form.patientPhone} onChange={(e) => setForm(f => ({ ...f, patientPhone: e.target.value, patientId: '' }))}
              placeholder="Type phone to search"
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Patient Name *</label>
            <input type="text" value={form.patientName} onChange={(e) => setForm(f => ({ ...f, patientName: e.target.value, patientId: '' }))}
              placeholder="Type name to search"
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">CNIC</label>
            <input type="text" value={form.cnic} onChange={(e) => setForm(f => ({ ...f, cnic: e.target.value }))}
              placeholder="13-digit CNIC (no dashes)"
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Age</label>
            <input type="text" value={form.age} onChange={(e) => setForm(f => ({ ...f, age: e.target.value }))}
              placeholder="e.g., 25"
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Gender</label>
            <select value={form.gender} onChange={(e) => setForm(f => ({ ...f, gender: e.target.value }))}
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Guardian</label>
            <select value={form.guardian} onChange={(e) => setForm(f => ({ ...f, guardian: e.target.value }))}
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
            <input type="text" value={form.guardianName} onChange={(e) => setForm(f => ({ ...f, guardianName: e.target.value }))}
              placeholder="Father/Guardian Name"
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Address</label>
            <input type="text" value={form.address} onChange={(e) => setForm(f => ({ ...f, address: e.target.value }))}
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Doctor</label>
            <select value={form.doctorId} onChange={(e) => setForm(f => ({ ...f, doctorId: e.target.value }))}
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
              <option value="">Select doctor...</option>
              {doctors.map((d: any) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Reason</label>
            <input type="text" value={form.reason} onChange={(e) => setForm(f => ({ ...f, reason: e.target.value }))}
              className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
          </div>
        </div>

        <button onClick={generateToken} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700 shadow-lg shadow-${accent}-600/30`}>
          <Plus className="h-4 w-4" /> Generate Token
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-800">Today's Tokens ({tokens.length})</h2>
        </div>
        <div className="divide-y divide-slate-50">
          {loading ? (
            <div className="px-5 py-8 text-center text-slate-400 text-sm">Loading...</div>
          ) : tokens.length === 0 ? (
            <div className="px-5 py-8 text-center text-slate-400 text-sm">No tokens generated today</div>
          ) : (
            tokens.map((t: any) => (
              <div key={t._id} className="flex items-center gap-4 px-5 py-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${accent}-50 text-${accent}-600 font-bold`}>
                  #{t.tokenNo}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-800 truncate">{t.patientName || 'Unknown'}</div>
                  <div className="text-xs text-slate-400">{t.doctorName || 'No doctor'} {t.reason ? `• ${t.reason}` : ''}</div>
                </div>
                <select value={t.status} onChange={(e) => updateStatus(t._id, e.target.value)}
                  className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border-0 cursor-pointer ${
                    t.status === 'waiting' ? 'bg-amber-50 text-amber-600' :
                    t.status === 'in-progress' ? `bg-${accent}-50 text-${accent}-600` :
                    t.status === 'completed' ? 'bg-emerald-50 text-emerald-600' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                  <option value="waiting">Waiting</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <button onClick={() => deleteToken(t._id)} className="text-slate-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default function Dental_TokenGenerator() {
  return <DeptTokenGenerator api={dentalApi} deptName="Dental" basePath="/hospital/dental" accent="blue" />
}
