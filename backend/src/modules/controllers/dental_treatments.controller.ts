import { Request, Response } from 'express'
import { DeptTreatment } from '../models/dental_Treatment'
import { DeptPatient } from '../models/dental_Patient'

export async function list(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { patientId, status } = req.query
    const query: any = { department: dept }
    if (patientId) query.patientId = patientId
    if (status) query.status = String(status)
    const items = await DeptTreatment.find(query).sort({ createdAt: -1 }).lean()
    res.json({ items })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'List failed' })
  }
}

export async function getById(req: Request, res: Response) {
  try {
    const doc = await DeptTreatment.findById(req.params.id).lean()
    if (!doc) return res.status(404).json({ error: 'Treatment not found' })
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Failed' })
  }
}

export async function create(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { patientId, doctorId, doctorName, packageName, procedures, notes } = req.body
    if (!patientId) return res.status(400).json({ error: 'patientId is required' })

    const patient: any = await DeptPatient.findById(patientId).lean()
    const totalAmount = (procedures || []).reduce((sum: number, p: any) => sum + Number(p.price || 0), 0)

    const doc = await DeptTreatment.create({
      patientId,
      department: dept,
      mrn: patient?.mrn || '',
      patientName: patient?.fullName || '',
      doctorId: doctorId || undefined,
      doctorName: doctorName || '',
      packageName: packageName || '',
      totalAmount,
      paidAmount: 0,
      remainingAmount: totalAmount,
      procedures: procedures || [],
      status: 'active',
      notes: notes || '',
    })
    res.status(201).json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Create failed' })
  }
}

export async function update(req: Request, res: Response) {
  try {
    const { packageName, doctorId, doctorName, procedures, notes, status } = req.body
    const update: any = {}
    if (packageName !== undefined) update.packageName = packageName
    if (doctorId !== undefined) update.doctorId = doctorId
    if (doctorName !== undefined) update.doctorName = doctorName
    if (notes !== undefined) update.notes = notes
    if (status !== undefined) update.status = status
    if (procedures !== undefined) {
      update.procedures = procedures
      update.totalAmount = procedures.reduce((sum: number, p: any) => sum + Number(p.price || 0), 0)
      const doc: any = await DeptTreatment.findById(req.params.id).lean()
      update.remainingAmount = update.totalAmount - (doc?.paidAmount || 0)
    }
    const doc = await DeptTreatment.findByIdAndUpdate(req.params.id, { $set: update }, { new: true })
    if (!doc) return res.status(404).json({ error: 'Treatment not found' })
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Update failed' })
  }
}

export async function updateProcedureStatus(req: Request, res: Response) {
  try {
    const { procedureId, status, completedDate, notes } = req.body
    const doc = await DeptTreatment.findById(req.params.id)
    if (!doc) return res.status(404).json({ error: 'Treatment not found' })
    const proc = doc.procedures.find((p: any) => String(p._id) === String(procedureId))
    if (!proc) return res.status(404).json({ error: 'Procedure not found' })
    proc.status = status
    if (completedDate) proc.completedDate = completedDate
    if (notes !== undefined) proc.notes = notes
    await doc.save()
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Update failed' })
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const doc = await DeptTreatment.findByIdAndDelete(req.params.id)
    if (!doc) return res.status(404).json({ error: 'Treatment not found' })
    res.json({ ok: true })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Delete failed' })
  }
}
