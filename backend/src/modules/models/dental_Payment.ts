import { Schema, model, models } from 'mongoose'

const PaymentSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'Dept_Patient', required: true, index: true },
  department: { type: String, enum: ['dental', 'gynecology', 'aesthetic'], required: true, index: true },
  treatmentId: { type: Schema.Types.ObjectId, ref: 'Dept_Treatment', index: true },
  mrn: { type: String, index: true },
  patientName: { type: String, default: '' },
  amount: { type: Number, required: true },
  method: { type: String, enum: ['cash', 'card', 'transfer', 'other'], default: 'cash' },
  date: { type: String, required: true },
  receivedBy: { type: String, default: '' },
  notes: { type: String, default: '' },
}, { timestamps: true })

export const DeptPayment = models.Dept_Payment || model('Dept_Payment', PaymentSchema)
