import { Request, Response } from 'express'
import { LabPatient } from '../models/dental_HospitalPatient'

function normalizePhone(p?: string){
  if (!p) return ''
  const digits = String(p).replace(/\D/g, '')
  // normalize to last 10 or 11 digits commonly used
  if (digits.length > 11) return digits.slice(-11)
  return digits
}

export async function search(req: Request, res: Response){
  const q = req.query as any
  const mrn = String(q.mrn || '').trim()
  const name = String(q.name || '').trim()
  const fatherName = String(q.fatherName || '').trim()
  const phone = normalizePhone(String(q.phone || ''))
  const limit = Math.max(1, Math.min(50, parseInt(String(q.limit || '10')) || 10))

  const criteria: any[] = []
  if (mrn) criteria.push({ mrn: { $regex: new RegExp(mrn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') } })
  if (name) criteria.push({ fullName: { $regex: new RegExp(name, 'i') } })
  if (fatherName) criteria.push({ fatherName: { $regex: new RegExp(fatherName, 'i') } })
  if (phone) criteria.push({ phoneNormalized: { $regex: new RegExp('^' + phone) } })

  const filter = criteria.length ? { $and: criteria } : {}
  const pats = await LabPatient.find(filter).limit(limit).lean()
  res.json({ patients: pats })
}

export async function getByMrn(req: Request, res: Response){
  const mrn = String(req.params.mrn || '').trim()
  if (!mrn) return res.status(400).json({ error: 'MRN is required' })
  const patient = await LabPatient.findOne({ mrn }).lean()
  if (!patient) return res.status(404).json({ error: 'Patient not found' })
  res.json({ patient })
}

export async function update(req: Request, res: Response){
  const id = String(req.params.id || '').trim()
  if (!id) return res.status(400).json({ error: 'Patient ID is required' })
  const data = req.body || {}
  const allowed: any = {}
  for (const f of ['fullName', 'fatherName', 'phone', 'cnic', 'gender', 'age', 'address', 'mrn']) {
    if (data[f] !== undefined) allowed[f] = data[f]
  }
  if (allowed.phone) allowed.phoneNormalized = normalizePhone(allowed.phone)
  if (allowed.cnic) allowed.cnicNormalized = String(allowed.cnic).replace(/\D/g, '')
  const updated = await LabPatient.findByIdAndUpdate(id, { $set: allowed }, { new: true }).lean()
  if (!updated) return res.status(404).json({ error: 'Patient not found' })
  res.json({ patient: updated })
}

export async function list(req: Request, res: Response){
  const q = req.query as any
  const search = String(q.search || '').trim()
  const page = Math.max(1, parseInt(String(q.page || '1')) || 1)
  const limit = Math.max(1, Math.min(200, parseInt(String(q.limit || '20')) || 20))

  const filter: any = {}
  if (search) {
    filter.$or = [
      { mrn: { $regex: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') } },
      { fullName: { $regex: new RegExp(search, 'i') } },
      { phoneNormalized: { $regex: new RegExp(normalizePhone(search)) } },
      { cnicNormalized: { $regex: new RegExp(String(search).replace(/\D/g, '')) } },
    ]
  }

  const total = await LabPatient.countDocuments(filter)
  const items = await LabPatient.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean()

  res.json({ items, total, totalPages: Math.ceil(total / limit) })
}

export async function remove(req: Request, res: Response){
  const id = String(req.params.id || '').trim()
  if (!id) return res.status(400).json({ error: 'Patient ID is required' })
  const deleted = await LabPatient.findByIdAndDelete(id)
  if (!deleted) return res.status(404).json({ error: 'Patient not found' })
  res.json({ ok: true })
}
