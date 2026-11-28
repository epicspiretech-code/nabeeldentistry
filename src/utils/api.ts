import { api, withQuery, cachedApi } from '../api'

// Re-export core API utilities
export { api, cachedApi, withQuery }

// Admin API - Backup / Restore / Purge
export const adminApi = {
  exportAll: () => api('/hospital/admin/export-all'),
  restoreAll: (data: any) => api('/hospital/admin/restore-all', { method: 'POST', body: JSON.stringify(data) }),
  purgeAll: () => api('/hospital/admin/purge-all', { method: 'DELETE' }),
}

// Hospital API - core infrastructure endpoints (settings, users, sidebar permissions, audit logs, patients)
export const hospitalApi = {
  // Settings
  getSettings: () => api('/hospital/settings'),
  updateSettings: (data: any) => api('/hospital/settings', { method: 'PUT', body: JSON.stringify(data) }),

  // Users
  listHospitalUsers: () => api('/hospital/users'),
  createHospitalUser: (data: { username: string; role: string; fullName?: string; phone?: string; email?: string; password?: string; active?: boolean }) =>
    api('/hospital/users', { method: 'POST', body: JSON.stringify(data) }),
  updateHospitalUser: (id: string, data: { username?: string; role?: string; fullName?: string; phone?: string; email?: string; password?: string; active?: boolean }) =>
    api(`/hospital/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteHospitalUser: (id: string) => api(`/hospital/users/${id}`, { method: 'DELETE' }),
  loginHospitalUser: (username: string, password?: string) =>
    api('/hospital/users/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  logoutHospitalUser: (username?: string) =>
    api('/hospital/users/logout', { method: 'POST', body: JSON.stringify({ username }) }),

  // Sidebar Roles & Permissions
  listSidebarRoles: () => api('/hospital/sidebar-roles'),
  createSidebarRole: (role: string, permissions?: Array<{ path: string; label: string; visible?: boolean; order?: number }>) =>
    api('/hospital/sidebar-roles', { method: 'POST', body: JSON.stringify({ role, permissions }) }),
  deleteSidebarRole: (role: string) => api(`/hospital/sidebar-roles/${encodeURIComponent(role)}`, { method: 'DELETE' }),
  listSidebarPermissions: (role?: string) =>
    role ? api(`/hospital/sidebar-permissions?role=${encodeURIComponent(role)}`) : api('/hospital/sidebar-permissions'),
  updateSidebarPermissions: (role: string, data: { permissions: Array<{ path: string; label: string; visible: boolean; order: number }> }) =>
    api(`/hospital/sidebar-permissions/${encodeURIComponent(role)}`, { method: 'PUT', body: JSON.stringify(data) }),
  resetSidebarPermissions: (role: string) =>
    api(`/hospital/sidebar-permissions/${encodeURIComponent(role)}/reset`, { method: 'POST' }),

  // Audit Logs
  listHospitalAuditLogs: (params?: { search?: string; action?: string; from?: string; to?: string; page?: number; limit?: number }) =>
    api(withQuery('/hospital/audit-logs', params)),
  createHospitalAuditLog: (data: { actor?: string; action: string; label?: string; method?: string; path?: string; at: string; detail?: string }) =>
    api('/hospital/audit-logs', { method: 'POST', body: JSON.stringify(data) }),

  // Patients (search + management)
  searchPatientsByPhone: (phone: string) => api(`/hospital/patients/search?phone=${encodeURIComponent(phone || '')}`),
  searchPatients: (params?: { mrn?: string; name?: string; fatherName?: string; phone?: string; limit?: number }) =>
    api(withQuery('/hospital/patients/search', params)),
  listPatients: (params?: { search?: string; page?: number; limit?: number }) =>
    api(withQuery('/hospital/patients', params || {})),
  getPatientByMrn: (mrn: string) => api(`/hospital/patients/mrn/${encodeURIComponent(mrn)}`),
  updatePatient: (id: string, data: any) => api(`/hospital/patients/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePatient: (id: string) => api(`/hospital/patients/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Shifts (for user shift assignment)
  listShifts: () => api('/hospital/shifts'),
}

// Department API factory — one function that creates API for any department
function createDeptApi(dept: string) {
  const base = `/${dept}`
  return {
    // Patients
    listPatients: (params?: { search?: string; page?: number; limit?: number }) =>
      api(withQuery(`${base}/patients`, params || {})),
    searchPatients: (params?: { phone?: string; name?: string; mrn?: string }) =>
      api(withQuery(`${base}/patients/search`, params)),
    getPatient: (id: string) => api(`${base}/patients/${encodeURIComponent(id)}`),
    getPatientByMrn: (mrn: string) => api(`${base}/patients/mrn/${encodeURIComponent(mrn)}`),
    createPatient: (data: { fullName: string; phone?: string; cnic?: string; gender?: string; age?: string; address?: string; medicalHistory?: string; allergies?: string }) =>
      api(`${base}/patients`, { method: 'POST', body: JSON.stringify(data) }),
    updatePatient: (id: string, data: any) => api(`${base}/patients/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
    deletePatient: (id: string) => api(`${base}/patients/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    // Doctors
    listDoctors: () => api(`${base}/doctors`),
    createDoctor: (data: { name: string; specialization?: string; phone?: string; email?: string; active?: boolean }) =>
      api(`${base}/doctors`, { method: 'POST', body: JSON.stringify(data) }),
    updateDoctor: (id: string, data: any) => api(`${base}/doctors/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteDoctor: (id: string) => api(`${base}/doctors/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    // Tokens
    listTokens: (params?: { date?: string; status?: string; doctorId?: string }) =>
      api(withQuery(`${base}/tokens`, params || {})),
    createToken: (data: { patientId?: string; patientName?: string; patientPhone?: string; doctorId?: string; doctorName?: string; type?: string; reason?: string; notes?: string; date?: string }) =>
      api(`${base}/tokens`, { method: 'POST', body: JSON.stringify(data) }),
    updateTokenStatus: (id: string, status: string) =>
      api(`${base}/tokens/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    deleteToken: (id: string) => api(`${base}/tokens/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    // Appointments
    listAppointments: (params?: { date?: string; doctorId?: string; patientId?: string; status?: string }) =>
      api(withQuery(`${base}/appointments`, params || {})),
    createAppointment: (data: { patientId: string; patientName?: string; patientPhone?: string; mrn?: string; doctorId?: string; doctorName?: string; date: string; time?: string; reason?: string }) =>
      api(`${base}/appointments`, { method: 'POST', body: JSON.stringify(data) }),
    updateAppointment: (id: string, data: any) => api(`${base}/appointments/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteAppointment: (id: string) => api(`${base}/appointments/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    // Treatments
    listTreatments: (params?: { patientId?: string; status?: string }) =>
      api(withQuery(`${base}/treatments`, params || {})),
    getTreatment: (id: string) => api(`${base}/treatments/${encodeURIComponent(id)}`),
    createTreatment: (data: { patientId: string; doctorId?: string; doctorName?: string; packageName?: string; procedures?: Array<{ name: string; price: number }>; notes?: string }) =>
      api(`${base}/treatments`, { method: 'POST', body: JSON.stringify(data) }),
    updateTreatment: (id: string, data: any) => api(`${base}/treatments/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
    updateProcedureStatus: (treatmentId: string, data: { procedureId: string; status: string; completedDate?: string; notes?: string }) =>
      api(`${base}/treatments/${encodeURIComponent(treatmentId)}/procedure-status`, { method: 'PATCH', body: JSON.stringify(data) }),
    deleteTreatment: (id: string) => api(`${base}/treatments/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    // Payments
    listPayments: (params?: { patientId?: string; treatmentId?: string }) =>
      api(withQuery(`${base}/payments`, params || {})),
    createPayment: (data: { patientId: string; treatmentId?: string; amount: number; method?: string; date: string; receivedBy?: string; notes?: string }) =>
      api(`${base}/payments`, { method: 'POST', body: JSON.stringify(data) }),
    deletePayment: (id: string) => api(`${base}/payments/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    // Medical Records
    listMedicalRecords: (patientId?: string) =>
      api(withQuery(`${base}/medical-records`, patientId ? { patientId } : {})),
    createMedicalRecord: (data: { patientId: string; doctorId?: string; doctorName?: string; date: string; diagnosis?: string; notes?: string; prescription?: string; images?: Array<{ type: string; dataUrl: string; caption?: string; date?: string }>; treatmentId?: string }) =>
      api(`${base}/medical-records`, { method: 'POST', body: JSON.stringify(data) }),
    updateMedicalRecord: (id: string, data: any) => api(`${base}/medical-records/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteMedicalRecord: (id: string) => api(`${base}/medical-records/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    // Next Visits
    listNextVisits: (params?: { patientId?: string; date?: string; status?: string }) =>
      api(withQuery(`${base}/next-visits`, params || {})),
    createNextVisit: (data: { patientId: string; doctorId?: string; doctorName?: string; date: string; time?: string; reason?: string }) =>
      api(`${base}/next-visits`, { method: 'POST', body: JSON.stringify(data) }),
    updateNextVisit: (id: string, data: any) => api(`${base}/next-visits/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteNextVisit: (id: string) => api(`${base}/next-visits/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    // Departments
    listDepartments: (params?: { search?: string }) =>
      api(withQuery(`${base}/departments`, params || {})),
    createDepartment: (data: { name: string; description?: string; headDoctor?: string; phone?: string; email?: string; location?: string; active?: boolean }) =>
      api(`${base}/departments`, { method: 'POST', body: JSON.stringify(data) }),
    updateDepartment: (id: string, data: any) => api(`${base}/departments/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteDepartment: (id: string) => api(`${base}/departments/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    // Expenses
    listExpenses: (params?: { category?: string; date?: string; startDate?: string; endDate?: string; page?: number; limit?: number }) =>
      api(withQuery(`${base}/expenses`, params || {})),
    createExpense: (data: { title: string; category?: string; amount: number; date: string; paymentMethod?: string; paidTo?: string; receivedBy?: string; notes?: string }) =>
      api(`${base}/expenses`, { method: 'POST', body: JSON.stringify(data) }),
    updateExpense: (id: string, data: any) => api(`${base}/expenses/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteExpense: (id: string) => api(`${base}/expenses/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  }
}

export const dentalApi = createDeptApi('dental')
export const gynecologyApi = createDeptApi('gynecology')
