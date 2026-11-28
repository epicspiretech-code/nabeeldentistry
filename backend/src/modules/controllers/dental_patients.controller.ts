import { Request, Response } from 'express'
import { DeptPatient } from '../models/dental_Patient'
import { nextGlobalMrn } from '../../common/mrn'
import mongoose from 'mongoose'

function normalizePhone(phone: string): string {
  return String(phone || '').replace(/\D/g, '')
}

async function findMrnAcrossDepartments(phoneNorm: string, fullName: string): Promise<string> {
  if (!phoneNorm) return ''
  const nameRegex = { $regex: `^${fullName}$`, $options: 'i' }
  const doc: any = await DeptPatient.findOne({ phoneNormalized: phoneNorm, fullName: nameRegex }).select('mrn').lean()
  return doc?.mrn || ''
}

export async function search(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { phone, name, mrn } = req.query
    const query: any = { department: dept }
    if (phone) query.phoneNormalized = normalizePhone(String(phone))
    if (name) query.fullName = { $regex: String(name), $options: 'i' }
    if (mrn) query.mrn = { $regex: String(mrn), $options: 'i' }
    const items = await DeptPatient.find(query).limit(50).sort({ createdAt: -1 }).lean()
    res.json({ items })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Search failed' })
  }
}

export async function list(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { search: q, page = '1', limit = '20' } = req.query
    const pageNum = Math.max(1, parseInt(String(page)) || 1)
    const limitNum = Math.min(100, parseInt(String(limit)) || 20)
    const skip = (pageNum - 1) * limitNum
    const query: any = { department: dept }
    if (q) {
      query.$or = [
        { fullName: { $regex: String(q), $options: 'i' } },
        { phone: { $regex: String(q), $options: 'i' } },
        { mrn: { $regex: String(q), $options: 'i' } },
      ]
    }
    const [items, total] = await Promise.all([
      DeptPatient.find(query).skip(skip).limit(limitNum).sort({ createdAt: -1 }).lean(),
      DeptPatient.countDocuments(query),
    ])
    res.json({ items, total, page: pageNum, limit: limitNum })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'List failed' })
  }
}

export async function getById(req: Request, res: Response) {
  try {
    const doc = await DeptPatient.findById(req.params.id).lean()
    if (!doc) return res.status(404).json({ error: 'Patient not found' })
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Failed' })
  }
}

export async function getByMrn(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const doc = await DeptPatient.findOne({ mrn: req.params.mrn, department: dept }).lean()
    if (!doc) return res.status(404).json({ error: 'Patient not found' })
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Failed' })
  }
}

export async function create(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { fullName, phone, cnic, gender, age, guardian, guardianName, address, medicalHistory, allergies } = req.body
    if (!fullName) return res.status(400).json({ error: 'fullName is required' })

    const phoneNorm = normalizePhone(phone || '')

    if (phoneNorm) {
      const existing = await DeptPatient.findOne({ phoneNormalized: phoneNorm, fullName: { $regex: `^${fullName}$`, $options: 'i' }, department: dept }).lean()
      if (existing) return res.status(409).json({ error: 'Patient already exists', patient: existing })
    }

    let mrn = ''
    if (phoneNorm) {
      mrn = await findMrnAcrossDepartments(phoneNorm, fullName)
    }
    if (!mrn) {
      mrn = await nextGlobalMrn()
    }

    const doc = await DeptPatient.create({
      mrn,
      fullName,
      phone: phone || '',
      phoneNormalized: phoneNorm,
      cnic: cnic || '',
      cnicNormalized: cnic ? cnic.replace(/\D/g, '') : '',
      gender: gender || '',
      age: age || '',
      guardian: guardian || '',
      guardianName: guardianName || '',
      address: address || '',
      medicalHistory: medicalHistory || '',
      allergies: allergies || '',
      department: dept,
      createdAtIso: new Date().toISOString(),
    })
    res.status(201).json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Create failed' })
  }
}

export async function update(req: Request, res: Response) {
  try {
    const update: any = {}
    const allowed = ['fullName', 'phone', 'cnic', 'gender', 'age', 'guardian', 'guardianName', 'address', 'medicalHistory', 'allergies']
    for (const f of allowed) {
      if (req.body[f] !== undefined) update[f] = req.body[f]
    }
    if (update.phone !== undefined) update.phoneNormalized = normalizePhone(update.phone)
    if (update.cnic !== undefined) update.cnicNormalized = String(update.cnic || '').replace(/\D/g, '')
    const doc = await DeptPatient.findByIdAndUpdate(req.params.id, { $set: update }, { new: true })
    if (!doc) return res.status(404).json({ error: 'Patient not found' })
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Update failed' })
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const doc = await DeptPatient.findByIdAndDelete(req.params.id)
    if (!doc) return res.status(404).json({ error: 'Patient not found' })
    res.json({ ok: true })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Delete failed' })
  }
}
