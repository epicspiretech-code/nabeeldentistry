import { Request, Response } from 'express'
import { DeptAppointment } from '../models/dental_Appointment'

export async function list(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { date, doctorId, patientId, status } = req.query
    const query: any = { department: dept }
    if (date) query.date = String(date)
    if (doctorId) query.doctorId = doctorId
    if (patientId) query.patientId = patientId
    if (status) query.status = String(status)
    const items = await DeptAppointment.find(query).sort({ date: 1, time: 1 }).lean()
    res.json({ items })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'List failed' })
  }
}

export async function create(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { patientId, patientName, patientPhone, mrn, doctorId, doctorName, date, time, reason } = req.body
    if (!patientId || !date) return res.status(400).json({ error: 'patientId and date are required' })
    const doc = await DeptAppointment.create({
      patientId, department: dept, patientName: patientName || '', patientPhone: patientPhone || '', mrn: mrn || '',
      doctorId: doctorId || undefined, doctorName: doctorName || '',
      date, time: time || '', reason: reason || '', status: 'scheduled',
    })
    res.status(201).json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Create failed' })
  }
}

export async function update(req: Request, res: Response) {
  try {
    const allowed = ['doctorId', 'doctorName', 'date', 'time', 'reason', 'status']
    const update: any = {}
    for (const f of allowed) { if (req.body[f] !== undefined) update[f] = req.body[f] }
    const doc = await DeptAppointment.findByIdAndUpdate(req.params.id, { $set: update }, { new: true })
    if (!doc) return res.status(404).json({ error: 'Appointment not found' })
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Update failed' })
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const doc = await DeptAppointment.findByIdAndDelete(req.params.id)
    if (!doc) return res.status(404).json({ error: 'Appointment not found' })
    res.json({ ok: true })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Delete failed' })
  }
}
