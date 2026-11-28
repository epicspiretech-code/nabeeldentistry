import { Request, Response } from 'express'
import { DeptDoctor } from '../models/dental_Doctor'

export async function list(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const items = await DeptDoctor.find({ department: dept }).sort({ name: 1 }).lean()
    res.json({ items })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'List failed' })
  }
}

export async function create(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { name, specialization, phone, email, active } = req.body
    if (!name) return res.status(400).json({ error: 'name is required' })
    const doc = await DeptDoctor.create({ name, specialization, phone, email, active: active !== false, department: dept })
    res.status(201).json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Create failed' })
  }
}

export async function update(req: Request, res: Response) {
  try {
    const allowed = ['name', 'specialization', 'phone', 'email', 'active']
    const update: any = {}
    for (const f of allowed) { if (req.body[f] !== undefined) update[f] = req.body[f] }
    const doc = await DeptDoctor.findByIdAndUpdate(req.params.id, { $set: update }, { new: true })
    if (!doc) return res.status(404).json({ error: 'Doctor not found' })
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Update failed' })
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const doc = await DeptDoctor.findByIdAndDelete(req.params.id)
    if (!doc) return res.status(404).json({ error: 'Doctor not found' })
    res.json({ ok: true })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Delete failed' })
  }
}
