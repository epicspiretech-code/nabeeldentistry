import { Schema, model, models } from 'mongoose'

const NextVisitSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'Dept_Patient', required: true, index: true },
  department: { type: String, enum: ['dental', 'gynecology', 'aesthetic'], required: true, index: true },
  mrn: { type: String, index: true },
  patientName: { type: String, default: '' },
  patientPhone: { type: String, default: '' },
  doctorId: { type: Schema.Types.ObjectId, ref: 'Dept_Doctor' },
  doctorName: { type: String, default: '' },
  date: { type: String, required: true },
  time: { type: String, default: '' },
  reason: { type: String, default: '' },
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
}, { timestamps: true })

NextVisitSchema.index({ department: 1, date: 1, status: 1 })

export const DeptNextVisit = models.Dept_NextVisit || model('Dept_NextVisit', NextVisitSchema)
