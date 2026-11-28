import { Request, Response } from 'express'
import { DeptMedicalRecord } from '../models/dental_MedicalRecord'
import { DeptPatient } from '../models/dental_Patient'

export async function list(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { patientId } = req.query
    const query: any = { department: dept }
    if (patientId) query.patientId = patientId
    const items = await DeptMedicalRecord.find(query).sort({ date: -1, createdAt: -1 }).lean()
    res.json({ items })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'List failed' })
  }
}

export async function create(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { patientId, doctorId, doctorName, date, diagnosis, notes, prescription, images, treatmentId } = req.body
    if (!patientId || !date) return res.status(400).json({ error: 'patientId and date are required' })

    const patient: any = await DeptPatient.findById(patientId).lean()
    const doc = await DeptMedicalRecord.create({
      patientId,
      department: dept,
      mrn: patient?.mrn || '',
      doctorId: doctorId || undefined,
      doctorName: doctorName || '',
      date,
      diagnosis: diagnosis || '',
      notes: notes || '',
      prescription: prescription || '',
      images: images || [],
      treatmentId: treatmentId || undefined,
    })
    res.status(201).json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Create failed' })
  }
}

export async function update(req: Request, res: Response) {
  try {
    const allowed = ['doctorId', 'doctorName', 'date', 'diagnosis', 'notes', 'prescription', 'images', 'treatmentId']
    const update: any = {}
    for (const f of allowed) { if (req.body[f] !== undefined) update[f] = req.body[f] }
    const doc = await DeptMedicalRecord.findByIdAndUpdate(req.params.id, { $set: update }, { new: true })
    if (!doc) return res.status(404).json({ error: 'Record not found' })
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Update failed' })
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const doc = await DeptMedicalRecord.findByIdAndDelete(req.params.id)
    if (!doc) return res.status(404).json({ error: 'Record not found' })
    res.json({ ok: true })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Delete failed' })
  }
}
