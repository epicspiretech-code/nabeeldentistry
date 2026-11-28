import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, User, FileText, CreditCard, Calendar, ClipboardList, Plus, Trash2, Camera, CheckCircle2, Clock, XCircle } from 'lucide-react'
import type { DeptConfig } from './dental_types'
import { dentalApi } from '../utils/api'

type Tab = 'overview' | 'records' | 'treatments' | 'billing' | 'next-visit'

type FullApi = DeptConfig['api'] & {
  getPatient: (id: string) => Promise<any>
  listMedicalRecords: (patientId?: string) => Promise<any>
  createMedicalRecord: (d: any) => Promise<any>
  deleteMedicalRecord: (id: string) => Promise<any>
  listTreatments: (p?: any) => Promise<any>
  createTreatment: (d: any) => Promise<any>
  updateProcedureStatus: (treatmentId: string, d: any) => Promise<any>
  listPayments: (p?: any) => Promise<any>
  createPayment: (d: any) => Promise<any>
  deletePayment: (id: string) => Promise<any>
  listNextVisits: (p?: any) => Promise<any>
  createNextVisit: (d: any) => Promise<any>
  deleteNextVisit: (id: string) => Promise<any>
}

export function DeptPatientProfile({ api, deptName: _deptName, basePath, accent }: DeptConfig) {
  const fullApi = api as FullApi
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [patient, setPatient] = useState<any>(null)
  const [tab, setTab] = useState<Tab>('overview')
  const [loading, setLoading] = useState(true)

  const [records, setRecords] = useState<any[]>([])
  const [treatments, setTreatments] = useState<any[]>([])
  const [payments, setPayments] = useState<any[]>([])
  const [nextVisits, setNextVisits] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])

  const [showRecordForm, setShowRecordForm] = useState(false)
  const [showTreatmentForm, setShowTreatmentForm] = useState(false)
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [showVisitForm, setShowVisitForm] = useState(false)

  useEffect(() => {
    if (!id) return
    let mounted = true
    ;(async () => {
      setLoading(true)
      try {
        const [p, docs] = await Promise.all([fullApi.getPatient(id), fullApi.listDoctors()])
        if (!mounted) return
        setPatient(p)
        setDoctors(docs?.items || [])
      } catch {}
      finally { if (mounted) setLoading(false) }
    })()
    return () => { mounted = false }
  }, [id])

  const loadTabData = async (t: Tab) => {
    if (!id) return
    if (t === 'records') {
      const res = await fullApi.listMedicalRecords(id); setRecords(res?.items || [])
    } else if (t === 'treatments') {
      const res = await fullApi.listTreatments({ patientId: id }); setTreatments(res?.items || [])
    } else if (t === 'billing') {
      const res = await fullApi.listPayments({ patientId: id }); setPayments(res?.items || [])
    } else if (t === 'next-visit') {
      const res = await fullApi.listNextVisits({ patientId: id }); setNextVisits(res?.items || [])
    }
  }

  useEffect(() => { loadTabData(tab) }, [tab, id])

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'overview', label: 'Overview', icon: User },
    { key: 'records', label: 'Medical Records', icon: FileText },
    { key: 'treatments', label: 'Treatments', icon: ClipboardList },
    { key: 'billing', label: 'Billing', icon: CreditCard },
    { key: 'next-visit', label: 'Next Visit', icon: Calendar },
  ]

  if (loading) return <div className="px-3 sm:px-6 py-12 text-center text-slate-400">Loading patient...</div>
  if (!patient) return <div className="px-3 sm:px-6 py-12 text-center text-slate-400">Patient not found</div>

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(`${basePath}/patients`)} className="p-2 rounded-lg hover:bg-slate-100">
          <ArrowLeft className="h-5 w-5 text-slate-600" />
        </button>
        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-${accent}-50 text-${accent}-600 font-bold text-xl`}>
          {(patient.fullName || '?')[0].toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-800">{patient.fullName}</h1>
          <p className="text-sm text-slate-500">
            MRN: {patient.mrn || 'N/A'} | {patient.phone || 'No phone'}
            {patient.gender ? ` • ${patient.gender}` : ''} {patient.age ? ` • ${patient.age}y` : ''}
          </p>
        </div>
      </div>

      <div className="flex gap-1 border-b border-slate-200">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
              tab === t.key ? `border-${accent}-600 text-${accent}-600` : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}>
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <OverviewTab patient={patient} treatments={treatments} nextVisits={nextVisits} />}
      {tab === 'records' && <RecordsTab patientId={id!} records={records} doctors={doctors} showForm={showRecordForm} setShowForm={setShowRecordForm} onRefresh={() => loadTabData('records')} api={fullApi} accent={accent} />}
      {tab === 'treatments' && <TreatmentsTab patientId={id!} treatments={treatments} doctors={doctors} showForm={showTreatmentForm} setShowForm={setShowTreatmentForm} onRefresh={() => loadTabData('treatments')} api={fullApi} accent={accent} />}
      {tab === 'billing' && <BillingTab patientId={id!} payments={payments} treatments={treatments} showForm={showPaymentForm} setShowForm={setShowPaymentForm} onRefresh={() => loadTabData('billing')} api={fullApi} accent={accent} />}
      {tab === 'next-visit' && <NextVisitTab patientId={id!} visits={nextVisits} doctors={doctors} showForm={showVisitForm} setShowForm={setShowVisitForm} onRefresh={() => loadTabData('next-visit')} api={fullApi} accent={accent} />}
    </div>
  )
}

export default function Dental_PatientProfile() {
  return <DeptPatientProfile api={dentalApi} deptName="Dental" basePath="/hospital/dental" accent="blue" />
}

function OverviewTab({ patient, treatments, nextVisits }: { patient: any; treatments: any[]; nextVisits: any[] }) {
  const activeTreatment = treatments.find((t: any) => t.status === 'active')
  const upcomingVisit = nextVisits.find((v: any) => v.status === 'scheduled')
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
        <h3 className="font-bold text-slate-800 mb-3">Patient Information</h3>
        <div className="space-y-2 text-sm">
          <InfoRow label="MRN" value={patient.mrn || 'N/A'} />
          <InfoRow label="Phone" value={patient.phone || 'N/A'} />
          <InfoRow label="CNIC" value={patient.cnic || 'N/A'} />
          <InfoRow label="Gender" value={patient.gender || 'N/A'} />
          <InfoRow label="Age" value={patient.age || 'N/A'} />
          <InfoRow label="Guardian" value={patient.guardian ? `${patient.guardian.charAt(0).toUpperCase() + patient.guardian.slice(1)}` : 'N/A'} />
          <InfoRow label="Guardian Name" value={patient.guardianName || 'N/A'} />
          <InfoRow label="Address" value={patient.address || 'N/A'} />
          <InfoRow label="Allergies" value={patient.allergies || 'None'} />
          <InfoRow label="Medical History" value={patient.medicalHistory || 'None'} />
        </div>
      </div>
      <div className="space-y-4">
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
          <h3 className="font-bold text-slate-800 mb-3">Active Treatment</h3>
          {activeTreatment ? (
            <div className="space-y-2 text-sm">
              <InfoRow label="Package" value={activeTreatment.packageName || 'Custom'} />
              <InfoRow label="Total" value={`Rs. ${activeTreatment.totalAmount}`} />
              <InfoRow label="Paid" value={`Rs. ${activeTreatment.paidAmount}`} />
              <InfoRow label="Remaining" value={`Rs. ${activeTreatment.remainingAmount}`} />
              <div className="mt-3">
                <div className="text-xs text-slate-400 mb-1">Procedures</div>
                {activeTreatment.procedures?.map((p: any) => (
                  <div key={p._id} className="flex items-center gap-2 text-sm py-1">
                    {p.status === 'completed' ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> :
                     p.status === 'in-progress' ? <Clock className="h-4 w-4 text-blue-500" /> :
                     <XCircle className="h-4 w-4 text-slate-300" />}
                    <span className={p.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-700'}>{p.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <div className="text-sm text-slate-400">No active treatment</div>}
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
          <h3 className="font-bold text-slate-800 mb-3">Next Visit</h3>
          {upcomingVisit ? (
            <div className="space-y-2 text-sm">
              <InfoRow label="Date" value={upcomingVisit.date} />
              <InfoRow label="Time" value={upcomingVisit.time || 'N/A'} />
              <InfoRow label="Doctor" value={upcomingVisit.doctorName || 'N/A'} />
              <InfoRow label="Reason" value={upcomingVisit.reason || 'N/A'} />
            </div>
          ) : <div className="text-sm text-slate-400">No upcoming visit scheduled</div>}
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-400">{label}</span>
      <span className="text-slate-800 font-medium text-right">{value}</span>
    </div>
  )
}

function RecordsTab({ patientId, records, doctors, showForm, setShowForm, onRefresh, api, accent }: any) {
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), doctorId: '', diagnosis: '', notes: '', prescription: '' })
  const [images, setImages] = useState<any[]>([])

  const addImage = (e: any, type: string) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setImages(prev => [...prev, { type, dataUrl: String(reader.result), caption: '', date: new Date().toISOString().slice(0, 10) }])
    reader.readAsDataURL(file)
  }

  const save = async () => {
    try {
      await api.createMedicalRecord({ patientId, ...form, doctorId: form.doctorId || undefined, images })
      setForm({ date: new Date().toISOString().slice(0, 10), doctorId: '', diagnosis: '', notes: '', prescription: '' })
      setImages([])
      setShowForm(false)
      onRefresh()
    } catch (e: any) { alert(e?.message || 'Failed') }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowForm(!showForm)} className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>
          <Plus className="h-4 w-4" /> Add Record
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date</label>
              <input type="date" value={form.date} onChange={(e) => setForm((f: any) => ({ ...f, date: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Doctor</label>
              <select value={form.doctorId} onChange={(e) => setForm((f: any) => ({ ...f, doctorId: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
                <option value="">Select...</option>
                {doctors.map((d: any) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Diagnosis</label>
            <input type="text" value={form.diagnosis} onChange={(e) => setForm((f: any) => ({ ...f, diagnosis: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm((f: any) => ({ ...f, notes: e.target.value }))} rows={3} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Prescription</label>
            <textarea value={form.prescription} onChange={(e) => setForm((f: any) => ({ ...f, prescription: e.target.value }))} rows={3} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Before/After Images</label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 text-sm cursor-pointer hover:bg-slate-200">
                <Camera className="h-4 w-4" /> Before
                <input type="file" accept="image/*" className="hidden" onChange={(e) => addImage(e, 'before')} />
              </label>
              <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 text-sm cursor-pointer hover:bg-slate-200">
                <Camera className="h-4 w-4" /> After
                <input type="file" accept="image/*" className="hidden" onChange={(e) => addImage(e, 'after')} />
              </label>
            </div>
            {images.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {images.map((img, i) => (
                  <div key={i} className="relative">
                    <img src={img.dataUrl} alt={img.type} className="h-20 w-20 object-cover rounded-lg border border-slate-200" />
                    <span className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs text-center py-0.5 rounded-b-lg">{img.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button onClick={save} className={`px-5 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>Save Record</button>
        </div>
      )}

      {records.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm px-5 py-8 text-center text-slate-400 text-sm">No medical records yet</div>
      ) : (
        <div className="space-y-3">
          {records.map((r: any) => (
            <div key={r._id} className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold text-slate-800">{r.date} {r.doctorName ? `• Dr. ${r.doctorName}` : ''}</div>
                <button onClick={async () => { if (confirm('Delete record?')) { await api.deleteMedicalRecord(r._id); onRefresh() } }} className="text-slate-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
              </div>
              {r.diagnosis && <div className="text-sm text-slate-700"><b>Diagnosis:</b> {r.diagnosis}</div>}
              {r.notes && <div className="text-sm text-slate-600 mt-1">{r.notes}</div>}
              {r.prescription && <div className="text-sm text-slate-600 mt-1"><b>Rx:</b> {r.prescription}</div>}
              {r.images?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {r.images.map((img: any, i: number) => (
                    <div key={i} className="relative">
                      <img src={img.dataUrl} alt={img.type} className="h-24 w-24 object-cover rounded-lg border border-slate-200" />
                      <span className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs text-center py-0.5 rounded-b-lg">{img.type}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function TreatmentsTab({ patientId, treatments, doctors, showForm, setShowForm, onRefresh, api, accent }: any) {
  const [form, setForm] = useState({ packageName: '', doctorId: '', procedures: [{ name: '', price: 0 }] })

  const addProcedure = () => setForm(f => ({ ...f, procedures: [...f.procedures, { name: '', price: 0 }] }))
  const updateProc = (i: number, field: string, val: any) => setForm(f => ({ ...f, procedures: f.procedures.map((p: any, idx: number) => idx === i ? { ...p, [field]: val } : p) }))
  const removeProc = (i: number) => setForm(f => ({ ...f, procedures: f.procedures.filter((_: any, idx: number) => idx !== i) }))

  const save = async () => {
    try {
      await api.createTreatment({ patientId, packageName: form.packageName, doctorId: form.doctorId || undefined, procedures: form.procedures.filter((p: any) => p.name) })
      setForm({ packageName: '', doctorId: '', procedures: [{ name: '', price: 0 }] })
      setShowForm(false)
      onRefresh()
    } catch (e: any) { alert(e?.message || 'Failed') }
  }

  const cycleProcedureStatus = async (treatmentId: string, proc: any) => {
    const next = proc.status === 'pending' ? 'in-progress' : proc.status === 'in-progress' ? 'completed' : 'pending'
    await api.updateProcedureStatus(treatmentId, { procedureId: proc._id, status: next, completedDate: next === 'completed' ? new Date().toISOString().slice(0, 10) : undefined })
    onRefresh()
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowForm(!showForm)} className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>
          <Plus className="h-4 w-4" /> Add Treatment
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Package Name</label>
              <input type="text" value={form.packageName} onChange={(e) => setForm(f => ({ ...f, packageName: e.target.value }))} placeholder="e.g. Treatment Package" className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Doctor</label>
              <select value={form.doctorId} onChange={(e) => setForm(f => ({ ...f, doctorId: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
                <option value="">Select...</option>
                {doctors.map((d: any) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-slate-700">Procedures</label>
              <button onClick={addProcedure} className={`text-sm text-${accent}-600 font-semibold`}>+ Add</button>
            </div>
            {form.procedures.map((p: any, i: number) => (
              <div key={i} className="flex gap-2 mb-2">
                <input type="text" value={p.name} onChange={(e) => updateProc(i, 'name', e.target.value)} placeholder="Procedure name" className={`flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
                <input type="number" value={p.price} onChange={(e) => updateProc(i, 'price', Number(e.target.value))} placeholder="Price" className={`w-28 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
                <button onClick={() => removeProc(i)} className="text-slate-300 hover:text-red-500 px-2"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <button onClick={save} className={`px-5 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>Save Treatment</button>
        </div>
      )}

      {treatments.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm px-5 py-8 text-center text-slate-400 text-sm">No treatments yet</div>
      ) : (
        <div className="space-y-3">
          {treatments.map((t: any) => (
            <div key={t._id} className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="font-semibold text-slate-800">{t.packageName || 'Custom Treatment'} {t.doctorName ? `• Dr. ${t.doctorName}` : ''}</div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${t.status === 'active' ? `bg-${accent}-50 text-${accent}-600` : t.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>{t.status}</span>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-3 text-sm">
                <div className="rounded-lg bg-slate-50 p-3 text-center"><div className="text-xs text-slate-400">Total</div><div className="font-bold text-slate-800">Rs. {t.totalAmount}</div></div>
                <div className="rounded-lg bg-emerald-50 p-3 text-center"><div className="text-xs text-emerald-400">Paid</div><div className="font-bold text-emerald-700">Rs. {t.paidAmount}</div></div>
                <div className="rounded-lg bg-amber-50 p-3 text-center"><div className="text-xs text-amber-400">Remaining</div><div className="font-bold text-amber-700">Rs. {t.remainingAmount}</div></div>
              </div>
              <div>
                {t.procedures?.map((p: any) => (
                  <button key={p._id} onClick={() => cycleProcedureStatus(t._id, p)} className="flex items-center gap-2 text-sm py-1.5 w-full text-left hover:bg-slate-50 rounded-lg px-2">
                    {p.status === 'completed' ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> :
                     p.status === 'in-progress' ? <Clock className="h-4 w-4 text-blue-500" /> :
                     <XCircle className="h-4 w-4 text-slate-300" />}
                    <span className={p.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-700'}>{p.name}</span>
                    <span className="ml-auto text-slate-400">Rs. {p.price}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function BillingTab({ patientId, payments, treatments, showForm, setShowForm, onRefresh, api, accent }: any) {
  const [form, setForm] = useState({ treatmentId: '', amount: 0, method: 'cash', date: new Date().toISOString().slice(0, 10), receivedBy: '', notes: '' })

  const save = async () => {
    if (!form.amount) return alert('Amount is required')
    try {
      await api.createPayment({ patientId, treatmentId: form.treatmentId || undefined, amount: form.amount, method: form.method, date: form.date, receivedBy: form.receivedBy, notes: form.notes })
      setForm({ treatmentId: '', amount: 0, method: 'cash', date: new Date().toISOString().slice(0, 10), receivedBy: '', notes: '' })
      setShowForm(false)
      onRefresh()
    } catch (e: any) { alert(e?.message || 'Failed') }
  }

  const totalPaid = payments.reduce((s: number, p: any) => s + Number(p.amount || 0), 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-500">Total Paid: <b className="text-emerald-600 text-base">Rs. {totalPaid}</b></div>
        <button onClick={() => setShowForm(!showForm)} className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>
          <Plus className="h-4 w-4" /> Add Payment
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Treatment (optional)</label>
              <select value={form.treatmentId} onChange={(e) => setForm(f => ({ ...f, treatmentId: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
                <option value="">Select treatment...</option>
                {treatments.map((t: any) => <option key={t._id} value={t._id}>{t.packageName || 'Custom'} (Rs. {t.remainingAmount} remaining)</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Amount *</label>
              <input type="number" value={form.amount} onChange={(e) => setForm(f => ({ ...f, amount: Number(e.target.value) }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Method</label>
              <select value={form.method} onChange={(e) => setForm(f => ({ ...f, method: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="transfer">Transfer</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date</label>
              <input type="date" value={form.date} onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Received By</label>
              <input type="text" value={form.receivedBy} onChange={(e) => setForm(f => ({ ...f, receivedBy: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
          </div>
          <button onClick={save} className={`px-5 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>Save Payment</button>
        </div>
      )}

      {payments.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm px-5 py-8 text-center text-slate-400 text-sm">No payments recorded</div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm divide-y divide-slate-50">
          {payments.map((p: any) => (
            <div key={p._id} className="flex items-center gap-4 px-5 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 font-bold text-sm">Rs</div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-slate-800">Rs. {p.amount}</div>
                <div className="text-xs text-slate-400">{p.date} • {p.method} {p.receivedBy ? `• ${p.receivedBy}` : ''}</div>
              </div>
              <button onClick={async () => { if (confirm('Delete payment?')) { await api.deletePayment(p._id); onRefresh() } }} className="text-slate-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function NextVisitTab({ patientId, visits, doctors, showForm, setShowForm, onRefresh, api, accent }: any) {
  const [form, setForm] = useState({ date: '', time: '', doctorId: '', reason: '' })

  const save = async () => {
    if (!form.date) return alert('Date is required')
    try {
      await api.createNextVisit({ patientId, date: form.date, time: form.time, doctorId: form.doctorId || undefined, reason: form.reason })
      setForm({ date: '', time: '', doctorId: '', reason: '' })
      setShowForm(false)
      onRefresh()
    } catch (e: any) { alert(e?.message || 'Failed') }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowForm(!showForm)} className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>
          <Plus className="h-4 w-4" /> Schedule Visit
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date *</label>
              <input type="date" value={form.date} onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Time</label>
              <input type="time" value={form.time} onChange={(e) => setForm(f => ({ ...f, time: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Doctor</label>
              <select value={form.doctorId} onChange={(e) => setForm(f => ({ ...f, doctorId: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
                <option value="">Select...</option>
                {doctors.map((d: any) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Reason</label>
              <input type="text" value={form.reason} onChange={(e) => setForm(f => ({ ...f, reason: e.target.value }))} className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
          </div>
          <button onClick={save} className={`px-5 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>Schedule</button>
        </div>
      )}

      {visits.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm px-5 py-8 text-center text-slate-400 text-sm">No visits scheduled</div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm divide-y divide-slate-50">
          {visits.map((v: any) => (
            <div key={v._id} className="flex items-center gap-4 px-5 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <Calendar className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-slate-800">{v.date} {v.time ? `at ${v.time}` : ''}</div>
                <div className="text-xs text-slate-400">{v.doctorName || 'No doctor'} {v.reason ? `• ${v.reason}` : ''}</div>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${v.status === 'scheduled' ? 'bg-violet-50 text-violet-600' : v.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>{v.status}</span>
              <button onClick={async () => { if (confirm('Delete visit?')) { await api.deleteNextVisit(v._id); onRefresh() } }} className="text-slate-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
