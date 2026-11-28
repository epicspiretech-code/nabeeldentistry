import { Schema, model, models } from 'mongoose'

const AppointmentSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'Dept_Patient', required: true, index: true },
  department: { type: String, enum: ['dental', 'gynecology', 'aesthetic'], required: true, index: true },
  mrn: { type: String, index: true },
  patientName: { type: String, default: '' },
  patientPhone: { type: String, default: '' },
  doctorId: { type: Schema.Types.ObjectId, ref: 'Dept_Doctor', index: true },
  doctorName: { type: String, default: '' },
  date: { type: String, required: true },
  time: { type: String, default: '' },
  reason: { type: String, default: '' },
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled', 'no-show'], default: 'scheduled' },
  tokenId: { type: Schema.Types.ObjectId, ref: 'Dept_Token' },
}, { timestamps: true })

AppointmentSchema.index({ department: 1, date: 1, doctorId: 1 })

export const DeptAppointment = models.Dept_Appointment || model('Dept_Appointment', AppointmentSchema)
