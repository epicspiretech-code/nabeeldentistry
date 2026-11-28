import { Schema, model, models } from 'mongoose'

const DepartmentSchema = new Schema({
  name: { type: String, required: true, index: true },
  description: { type: String, default: '' },
  headDoctor: { type: String, default: '' },
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
  location: { type: String, default: '' },
  active: { type: Boolean, default: true },
  department: { type: String, enum: ['dental', 'gynecology', 'aesthetic'], required: true, index: true },
  createdAtIso: { type: String },
}, { timestamps: true })

DepartmentSchema.index({ department: 1, name: 1 }, { unique: true })

export const DeptDepartment = models.Dept_Department || model('Dept_Department', DepartmentSchema)
