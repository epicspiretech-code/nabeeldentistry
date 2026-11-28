import { Router } from 'express'
import { auth } from '../../common/middleware/auth'
import * as Patients from '../controllers/dental_patients.controller'
import * as Doctors from '../controllers/dental_doctors.controller'
import * as Tokens from '../controllers/dental_tokens.controller'
import * as Appointments from '../controllers/dental_appointments.controller'
import * as Treatments from '../controllers/dental_treatments.controller'
import * as Payments from '../controllers/dental_payments.controller'
import * as MedicalRecords from '../controllers/dental_medicalRecords.controller'
import * as NextVisits from '../controllers/dental_nextVisits.controller'
import * as Departments from '../controllers/dental_departments.controller'
import * as Expenses from '../controllers/dental_expenses.controller'

export function createDeptRouter(): Router {
  // mergeParams preserves :dept from the parent mount (/:dept)
  const r = Router({ mergeParams: true })

  // Patients
  r.get('/patients', auth, Patients.list)
  r.get('/patients/search', auth, Patients.search)
  r.get('/patients/:id', auth, Patients.getById)
  r.get('/patients/mrn/:mrn', auth, Patients.getByMrn)
  r.post('/patients', auth, Patients.create)
  r.put('/patients/:id', auth, Patients.update)
  r.delete('/patients/:id', auth, Patients.remove)

  // Doctors
  r.get('/doctors', auth, Doctors.list)
  r.post('/doctors', auth, Doctors.create)
  r.put('/doctors/:id', auth, Doctors.update)
  r.delete('/doctors/:id', auth, Doctors.remove)

  // Tokens
  r.get('/tokens', auth, Tokens.list)
  r.post('/tokens', auth, Tokens.create)
  r.patch('/tokens/:id/status', auth, Tokens.updateStatus)
  r.delete('/tokens/:id', auth, Tokens.remove)

  // Appointments
  r.get('/appointments', auth, Appointments.list)
  r.post('/appointments', auth, Appointments.create)
  r.put('/appointments/:id', auth, Appointments.update)
  r.delete('/appointments/:id', auth, Appointments.remove)

  // Treatments
  r.get('/treatments', auth, Treatments.list)
  r.get('/treatments/:id', auth, Treatments.getById)
  r.post('/treatments', auth, Treatments.create)
  r.put('/treatments/:id', auth, Treatments.update)
  r.patch('/treatments/:id/procedure-status', auth, Treatments.updateProcedureStatus)
  r.delete('/treatments/:id', auth, Treatments.remove)

  // Payments
  r.get('/payments', auth, Payments.list)
  r.post('/payments', auth, Payments.create)
  r.delete('/payments/:id', auth, Payments.remove)

  // Medical Records
  r.get('/medical-records', auth, MedicalRecords.list)
  r.post('/medical-records', auth, MedicalRecords.create)
  r.put('/medical-records/:id', auth, MedicalRecords.update)
  r.delete('/medical-records/:id', auth, MedicalRecords.remove)

  // Next Visits
  r.get('/next-visits', auth, NextVisits.list)
  r.post('/next-visits', auth, NextVisits.create)
  r.put('/next-visits/:id', auth, NextVisits.update)
  r.delete('/next-visits/:id', auth, NextVisits.remove)

  // Departments
  r.get('/departments', auth, Departments.list)
  r.post('/departments', auth, Departments.create)
  r.put('/departments/:id', auth, Departments.update)
  r.delete('/departments/:id', auth, Departments.remove)

  // Expenses
  r.get('/expenses', auth, Expenses.list)
  r.post('/expenses', auth, Expenses.create)
  r.put('/expenses/:id', auth, Expenses.update)
  r.delete('/expenses/:id', auth, Expenses.remove)

  return r
}
