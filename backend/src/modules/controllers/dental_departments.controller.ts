import { Request, Response } from 'express'
import { DeptDepartment } from '../models/dental_Department'

export async function list(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { search: q } = req.query
    const query: any = { department: dept }
    if (q) query.name = { $regex: String(q), $options: 'i' }
    const items = await DeptDepartment.find(query).sort({ createdAt: -1 }).lean()
    res.json({ items })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'List failed' })
  }
}

export async function create(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { name, description, headDoctor, phone, email, location, active } = req.body
    if (!name) return res.status(400).json({ error: 'name is required' })
    const existing = await DeptDepartment.findOne({ name: { $regex: `^${name}$`, $options: 'i' }, department: dept }).lean()
    if (existing) return res.status(409).json({ error: 'Department already exists' })
    const doc = await DeptDepartment.create({
      name, description: description || '', headDoctor: headDoctor || '', phone: phone || '',
      email: email || '', location: location || '', active: active !== false,
      department: dept, createdAtIso: new Date().toISOString(),
    })
    res.status(201).json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Create failed' })
  }
}

export async function update(req: Request, res: Response) {
  try {
    const allowed = ['name', 'description', 'headDoctor', 'phone', 'email', 'location', 'active']
    const update: any = {}
    for (const f of allowed) { if (req.body[f] !== undefined) update[f] = req.body[f] }
    const doc = await DeptDepartment.findByIdAndUpdate(req.params.id, { $set: update }, { new: true })
    if (!doc) return res.status(404).json({ error: 'Department not found' })
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Update failed' })
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const doc = await DeptDepartment.findByIdAndDelete(req.params.id)
    if (!doc) return res.status(404).json({ error: 'Department not found' })
    res.json({ ok: true })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Delete failed' })
  }
}
