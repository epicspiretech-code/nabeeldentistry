import { Request, Response } from 'express'
import { DeptToken } from '../models/dental_Token'
import { DeptPatient } from '../models/dental_Patient'
import { HospitalCounter } from '../models/dental_Counter'
import { nextGlobalMrn } from '../../common/mrn'

function normalizePhone(phone: string): string {
  return String(phone || '').replace(/\D/g, '')
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

export async function list(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { date, status, doctorId } = req.query
    const query: any = { department: dept }
    if (date) query.date = String(date)
    if (status) query.status = String(status)
    if (doctorId) query.doctorId = doctorId
    const items = await DeptToken.find(query).sort({ date: -1, tokenNo: 1 }).lean()
    res.json({ items })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'List failed' })
  }
}

export async function create(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { patientId, patientName, patientPhone, doctorId, doctorName, type, reason, notes, guardian, guardianName, cnic, gender, age, address } = req.body
    const date = req.body.date || todayStr()

    const counterKey = `${dept}_token_${date}`
    const counter = await HospitalCounter.findByIdAndUpdate(
      counterKey,
      { $inc: { seq: 1 } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
    const tokenNo = Number(counter?.seq || 1)

    let mrn = ''
    let finalPatientName = patientName || ''
    let finalPatientPhone = patientPhone || ''

    if (patientId) {
      const patient: any = await DeptPatient.findById(patientId).lean()
      if (patient) {
        mrn = patient.mrn || ''
        finalPatientName = patient.fullName || finalPatientName
        finalPatientPhone = patient.phone || finalPatientPhone
      }
    } else if (patientPhone && patientName) {
      const phoneNorm = normalizePhone(patientPhone)
      const existing: any = await DeptPatient.findOne({ phoneNormalized: phoneNorm, fullName: { $regex: `^${patientName}$`, $options: 'i' }, department: dept }).lean()
      if (existing) {
        mrn = existing.mrn || ''
        finalPatientName = existing.fullName || finalPatientName
      } else {
        mrn = await nextGlobalMrn()
        await DeptPatient.create({
          mrn,
          fullName: patientName,
          phone: patientPhone,
          phoneNormalized: phoneNorm,
          cnic: cnic || '',
          cnicNormalized: cnic ? cnic.replace(/\D/g, '') : '',
          gender: gender || '',
          age: age || '',
          guardian: guardian || '',
          guardianName: guardianName || '',
          address: address || '',
          department: dept,
          createdAtIso: new Date().toISOString(),
        })
      }
    }

    const doc = await DeptToken.create({
      date,
      tokenNo,
      department: dept,
      patientId: patientId || undefined,
      mrn: mrn || undefined,
      patientName: finalPatientName,
      patientPhone: finalPatientPhone,
      doctorId: doctorId || undefined,
      doctorName: doctorName || '',
      type: type || 'walk-in',
      status: 'waiting',
      reason: reason || '',
      notes: notes || '',
    })
    res.status(201).json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Create failed' })
  }
}

export async function updateStatus(req: Request, res: Response) {
  try {
    const { status } = req.body
    if (!['waiting', 'in-progress', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' })
    }
    const doc = await DeptToken.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true })
    if (!doc) return res.status(404).json({ error: 'Token not found' })
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Update failed' })
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const doc = await DeptToken.findByIdAndDelete(req.params.id)
    if (!doc) return res.status(404).json({ error: 'Token not found' })
    res.json({ ok: true })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Delete failed' })
  }
}
