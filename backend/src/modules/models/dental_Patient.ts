import { Schema, model, models } from 'mongoose'

const PatientSchema = new Schema({
  mrn: { type: String, index: true },
  fullName: { type: String, required: true, index: true },
  phone: { type: String, index: true },
  phoneNormalized: { type: String, index: true },
  cnic: { type: String },
  cnicNormalized: { type: String, index: true },
  gender: { type: String, enum: ['male', 'female', 'other', ''], default: '' },
  age: { type: String, default: '' },
  guardian: { type: String, enum: ['father', 'mother', 'husband', 'brother', 'sister', 'other', ''], default: '' },
  guardianName: { type: String, default: '' },
  address: { type: String, default: '' },
  medicalHistory: { type: String, default: '' },
  allergies: { type: String, default: '' },
  department: { type: String, enum: ['dental', 'gynecology', 'aesthetic'], required: true, index: true },
  createdAtIso: { type: String },
}, { timestamps: true })

PatientSchema.index({ phoneNormalized: 1, fullName: 1, department: 1 })
PatientSchema.index({ department: 1, createdAt: -1 })

export const DeptPatient = models.Dept_Patient || model('Dept_Patient', PatientSchema)
