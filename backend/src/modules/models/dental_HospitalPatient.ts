import { Schema, model, models } from 'mongoose'

const PatientSchema = new Schema({
  mrn: { type: String, index: true },
  fullName: { type: String, index: true },
  fatherName: { type: String },
  guardianRel: { type: String },
  phone: { type: String },
  phoneNormalized: { type: String, index: true },
  cnic: { type: String },
  cnicNormalized: { type: String, index: true },
  gender: { type: String },
  age: { type: String },
  address: { type: String },
  createdAtIso: { type: String },
  portal: { type: String },
}, { timestamps: true })

PatientSchema.index({ mrn: 1 })
PatientSchema.index({ phoneNormalized: 1 })
PatientSchema.index({ cnicNormalized: 1 })

export type PatientDoc = {
  _id: string
  mrn?: string
  fullName?: string
  fatherName?: string
  guardianRel?: string
  phone?: string
  phoneNormalized?: string
  cnic?: string
  cnicNormalized?: string
  gender?: string
  age?: string
  address?: string
  createdAtIso?: string
  portal?: string
}

export const Patient = models.Hospital_Patient || model('Hospital_Patient', PatientSchema)

// Alias for backward compatibility with code that used LabPatient from the deleted lab module
export { Patient as LabPatient }
