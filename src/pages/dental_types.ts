export type DeptApi = {
  listTokens: (p?: any) => Promise<any>
  listPatients: (p?: any) => Promise<any>
  listAppointments: (p?: any) => Promise<any>
  listDoctors: () => Promise<any>
  searchPatients: (p?: any) => Promise<any>
  createToken: (d: any) => Promise<any>
  updateTokenStatus: (id: string, status: string) => Promise<any>
  deleteToken: (id: string) => Promise<any>
  createPatient: (d: any) => Promise<any>
  createDoctor: (d: any) => Promise<any>
  updateDoctor: (id: string, d: any) => Promise<any>
  deleteDoctor: (id: string) => Promise<any>
  createAppointment: (d: any) => Promise<any>
  updateAppointment: (id: string, d: any) => Promise<any>
  deleteAppointment: (id: string) => Promise<any>
  listDepartments: (p?: any) => Promise<any>
  createDepartment: (d: any) => Promise<any>
  updateDepartment: (id: string, d: any) => Promise<any>
  deleteDepartment: (id: string) => Promise<any>
  listExpenses: (p?: any) => Promise<any>
  createExpense: (d: any) => Promise<any>
  updateExpense: (id: string, d: any) => Promise<any>
  deleteExpense: (id: string) => Promise<any>
}

export type DeptConfig = {
  api: DeptApi
  deptName: string
  basePath: string
  accent: string
}
