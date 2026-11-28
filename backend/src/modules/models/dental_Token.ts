import { Schema, model, models } from 'mongoose'

const TokenSchema = new Schema({
  date: { type: String, required: true },
  tokenNo: { type: Number, required: true },
  department: { type: String, enum: ['dental', 'gynecology', 'aesthetic'], required: true, index: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'Dept_Patient', index: true },
  mrn: { type: String, index: true },
  patientName: { type: String, default: '' },
  patientPhone: { type: String, default: '' },
  doctorId: { type: Schema.Types.ObjectId, ref: 'Dept_Doctor' },
  doctorName: { type: String, default: '' },
  type: { type: String, enum: ['walk-in', 'appointment'], default: 'walk-in' },
  status: { type: String, enum: ['waiting', 'in-progress', 'completed', 'cancelled'], default: 'waiting' },
  reason: { type: String, default: '' },
  notes: { type: String, default: '' },
}, { timestamps: true })

TokenSchema.index({ department: 1, date: 1, tokenNo: 1 })

export const DeptToken = models.Dept_Token || model('Dept_Token', TokenSchema)
