import { Schema, model, models } from 'mongoose'

const ProcedureSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
  completedDate: { type: String },
  notes: { type: String, default: '' },
}, { _id: true })

const TreatmentSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'Dept_Patient', required: true, index: true },
  department: { type: String, enum: ['dental', 'gynecology', 'aesthetic'], required: true, index: true },
  mrn: { type: String, index: true },
  patientName: { type: String, default: '' },
  doctorId: { type: Schema.Types.ObjectId, ref: 'Dept_Doctor' },
  doctorName: { type: String, default: '' },
  packageName: { type: String, default: '' },
  totalAmount: { type: Number, default: 0 },
  paidAmount: { type: Number, default: 0 },
  remainingAmount: { type: Number, default: 0 },
  procedures: [ProcedureSchema],
  status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  notes: { type: String, default: '' },
}, { timestamps: true })

export const DeptTreatment = models.Dept_Treatment || model('Dept_Treatment', TreatmentSchema)
