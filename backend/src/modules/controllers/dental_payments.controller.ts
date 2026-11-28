import { Request, Response } from 'express'
import { DeptPayment } from '../models/dental_Payment'
import { DeptTreatment } from '../models/dental_Treatment'
import { DeptPatient } from '../models/dental_Patient'

export async function list(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { patientId, treatmentId } = req.query
    const query: any = { department: dept }
    if (patientId) query.patientId = patientId
    if (treatmentId) query.treatmentId = treatmentId
    const items = await DeptPayment.find(query).sort({ date: -1, createdAt: -1 }).lean()
    res.json({ items })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'List failed' })
  }
}

export async function create(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { patientId, treatmentId, amount, method, date, receivedBy, notes } = req.body
    if (!patientId || !amount || !date) return res.status(400).json({ error: 'patientId, amount, date are required' })

    const patient: any = await DeptPatient.findById(patientId).lean()
    const doc = await DeptPayment.create({
      patientId,
      department: dept,
      treatmentId: treatmentId || undefined,
      mrn: patient?.mrn || '',
      patientName: patient?.fullName || '',
      amount: Number(amount),
      method: method || 'cash',
      date,
      receivedBy: receivedBy || '',
      notes: notes || '',
    })

    if (treatmentId) {
      const treatment = await DeptTreatment.findById(treatmentId)
      if (treatment) {
        treatment.paidAmount = Number(treatment.paidAmount) + Number(amount)
        treatment.remainingAmount = Number(treatment.totalAmount) - Number(treatment.paidAmount)
        if (treatment.remainingAmount <= 0 && treatment.status === 'active') {
          treatment.status = 'completed'
        }
        await treatment.save()
      }
    }

    res.status(201).json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Create failed' })
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const payment: any = await DeptPayment.findById(req.params.id).lean()
    if (!payment) return res.status(404).json({ error: 'Payment not found' })

    if (payment.treatmentId) {
      const treatment = await DeptTreatment.findById(payment.treatmentId)
      if (treatment) {
        treatment.paidAmount = Math.max(0, Number(treatment.paidAmount) - Number(payment.amount))
        treatment.remainingAmount = Number(treatment.totalAmount) - Number(treatment.paidAmount)
        if (treatment.remainingAmount > 0 && treatment.status === 'completed') {
          treatment.status = 'active'
        }
        await treatment.save()
      }
    }

    await DeptPayment.findByIdAndDelete(req.params.id)
    res.json({ ok: true })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Delete failed' })
  }
}
