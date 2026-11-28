import { Schema, model, models } from 'mongoose'

const DoctorSchema = new Schema({
  name: { type: String, required: true, index: true },
  specialization: { type: String, default: '' },
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
  active: { type: Boolean, default: true },
  department: { type: String, enum: ['dental', 'gynecology', 'aesthetic'], required: true, index: true },
}, { timestamps: true })

export const DeptDoctor = models.Dept_Doctor || model('Dept_Doctor', DoctorSchema)
