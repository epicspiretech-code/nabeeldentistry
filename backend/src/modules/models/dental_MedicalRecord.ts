import { Schema, model, models } from 'mongoose'

const ImageSchema = new Schema({
  type: { type: String, enum: ['before', 'after', 'other'], default: 'other' },
  dataUrl: { type: String, required: true },
  caption: { type: String, default: '' },
  date: { type: String },
}, { _id: true })

const MedicalRecordSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'Dept_Patient', required: true, index: true },
  department: { type: String, enum: ['dental', 'gynecology', 'aesthetic'], required: true, index: true },
  mrn: { type: String, index: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'Dept_Doctor' },
  doctorName: { type: String, default: '' },
  date: { type: String, required: true },
  diagnosis: { type: String, default: '' },
  notes: { type: String, default: '' },
  prescription: { type: String, default: '' },
  images: [ImageSchema],
  treatmentId: { type: Schema.Types.ObjectId, ref: 'Dept_Treatment' },
}, { timestamps: true })

export const DeptMedicalRecord = models.Dept_MedicalRecord || model('Dept_MedicalRecord', MedicalRecordSchema)
