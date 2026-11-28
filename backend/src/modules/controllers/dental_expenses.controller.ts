import { Request, Response } from 'express'
import { DeptExpense } from '../models/dental_Expense'

export async function list(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { category, date, startDate, endDate, page = '1', limit = '50' } = req.query
    const query: any = { department: dept }
    if (category) query.category = String(category)
    if (date) query.date = String(date)
    if (startDate || endDate) {
      query.date = {}
      if (startDate) (query.date as any).$gte = String(startDate)
      if (endDate) (query.date as any).$lte = String(endDate)
    }
    const pageNum = Math.max(1, parseInt(String(page)) || 1)
    const limitNum = Math.min(200, parseInt(String(limit)) || 50)
    const skip = (pageNum - 1) * limitNum
    const [items, total] = await Promise.all([
      DeptExpense.find(query).skip(skip).limit(limitNum).sort({ date: -1, createdAt: -1 }).lean(),
      DeptExpense.countDocuments(query),
    ])
    const totalAmount = items.reduce((s: number, i: any) => s + Number(i.amount || 0), 0)
    res.json({ items, total, page: pageNum, limit: limitNum, totalAmount })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'List failed' })
  }
}

export async function create(req: Request, res: Response) {
  try {
    const dept = req.params.dept
    const { title, category, amount, date, paymentMethod, paidTo, receivedBy, notes } = req.body
    if (!title) return res.status(400).json({ error: 'title is required' })
    if (!amount) return res.status(400).json({ error: 'amount is required' })
    if (!date) return res.status(400).json({ error: 'date is required' })
    const doc = await DeptExpense.create({
      title, category: category || '', amount: Number(amount), date,
      paymentMethod: paymentMethod || '', paidTo: paidTo || '', receivedBy: receivedBy || '',
      notes: notes || '', department: dept, createdAtIso: new Date().toISOString(),
    })
    res.status(201).json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Create failed' })
  }
}

export async function update(req: Request, res: Response) {
  try {
    const allowed = ['title', 'category', 'amount', 'date', 'paymentMethod', 'paidTo', 'receivedBy', 'notes']
    const update: any = {}
    for (const f of allowed) { if (req.body[f] !== undefined) update[f] = req.body[f] }
    if (update.amount !== undefined) update.amount = Number(update.amount)
    const doc = await DeptExpense.findByIdAndUpdate(req.params.id, { $set: update }, { new: true })
    if (!doc) return res.status(404).json({ error: 'Expense not found' })
    res.json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Update failed' })
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const doc = await DeptExpense.findByIdAndDelete(req.params.id)
    if (!doc) return res.status(404).json({ error: 'Expense not found' })
    res.json({ ok: true })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Delete failed' })
  }
}
