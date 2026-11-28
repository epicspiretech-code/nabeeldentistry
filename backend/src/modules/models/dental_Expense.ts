import { Schema, model, models } from 'mongoose'

const ExpenseSchema = new Schema({
  title: { type: String, required: true },
  category: { type: String, enum: ['salary', 'rent', 'utilities', 'supplies', 'equipment', 'maintenance', 'marketing', 'miscellaneous', ''], default: '' },
  amount: { type: Number, required: true },
  date: { type: String, required: true },
  paymentMethod: { type: String, enum: ['cash', 'card', 'transfer', 'other', ''], default: '' },
  paidTo: { type: String, default: '' },
  receivedBy: { type: String, default: '' },
  notes: { type: String, default: '' },
  department: { type: String, enum: ['dental', 'gynecology', 'aesthetic'], required: true, index: true },
  createdAtIso: { type: String },
}, { timestamps: true })

ExpenseSchema.index({ department: 1, date: -1 })
ExpenseSchema.index({ department: 1, category: 1 })

export const DeptExpense = models.Dept_Expense || model('Dept_Expense', ExpenseSchema)
