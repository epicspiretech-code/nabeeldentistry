import { Request, Response } from 'express'
import { HospitalSidebarPermission } from '../models/dental_SidebarPermission'
import { sidebarPermissionCreateSchema, sidebarPermissionUpdateSchema, sidebarPermissionQuerySchema } from '../validators/dental_sidebarPermission'

type DefaultItem = { path: string; label: string; visible: boolean; order: number; section: string; sectionOrder: number }

// Default sidebar items for Dental module
const defaultSidebarItems: DefaultItem[] = [
  { path: '/hospital', label: 'Dashboard', section: 'DASHBOARD', sectionOrder: 1, order: 1, visible: true },

  // DENTAL
  { path: '/hospital/dental/tokens', label: 'Token Generator', section: 'DENTAL', sectionOrder: 2, order: 1, visible: true },
  { path: '/hospital/dental/token-history', label: 'Token History', section: 'DENTAL', sectionOrder: 2, order: 2, visible: true },
  { path: '/hospital/dental/appointments', label: 'Appointments', section: 'DENTAL', sectionOrder: 2, order: 3, visible: true },
  { path: '/hospital/dental/patients', label: 'Patients', section: 'DENTAL', sectionOrder: 2, order: 4, visible: true },
  { path: '/hospital/dental/doctors', label: 'Doctors', section: 'DENTAL', sectionOrder: 2, order: 5, visible: true },
  { path: '/hospital/dental/departments', label: 'Departments', section: 'DENTAL', sectionOrder: 2, order: 6, visible: true },
  { path: '/hospital/dental/expenses', label: 'Expenses', section: 'DENTAL', sectionOrder: 2, order: 7, visible: true },

  // GYNECOLOGY
  { path: '/hospital/gynecology/tokens', label: 'Token Generator', section: 'GYNECOLOGY', sectionOrder: 3, order: 1, visible: true },
  { path: '/hospital/gynecology/token-history', label: 'Token History', section: 'GYNECOLOGY', sectionOrder: 3, order: 2, visible: true },
  { path: '/hospital/gynecology/appointments', label: 'Appointments', section: 'GYNECOLOGY', sectionOrder: 3, order: 3, visible: true },
  { path: '/hospital/gynecology/patients', label: 'Patients', section: 'GYNECOLOGY', sectionOrder: 3, order: 4, visible: true },
  { path: '/hospital/gynecology/doctors', label: 'Doctors', section: 'GYNECOLOGY', sectionOrder: 3, order: 5, visible: true },
  { path: '/hospital/gynecology/departments', label: 'Departments', section: 'GYNECOLOGY', sectionOrder: 3, order: 6, visible: true },
  { path: '/hospital/gynecology/expenses', label: 'Expenses', section: 'GYNECOLOGY', sectionOrder: 3, order: 7, visible: true },

  // ADMIN
  { path: '/hospital/user-management', label: 'Users', section: 'ADMIN', sectionOrder: 9, order: 1, visible: true },
  { path: '/hospital/sidebar-permissions', label: 'Sidebar Permissions', section: 'ADMIN', sectionOrder: 9, order: 2, visible: true },
  { path: '/hospital/audit', label: 'Audit Log', section: 'ADMIN', sectionOrder: 9, order: 3, visible: true },
  { path: '/hospital/backup', label: 'Backup', section: 'ADMIN', sectionOrder: 9, order: 4, visible: true },
  { path: '/hospital/settings', label: 'Settings', section: 'ADMIN', sectionOrder: 9, order: 5, visible: true },
]

const defaultVisibility: Record<string, DefaultItem[]> = {
  admin: defaultSidebarItems.map(item => ({ ...item, visible: true })),
  staff: defaultSidebarItems.map(item => ({
    ...item,
    visible: [
      '/hospital/user-management','/hospital/sidebar-permissions',
    ].includes(item.path) ? false : true,
  })),
}

function normRole(role: string){ return String(role||'').trim().toLowerCase() }
const defaultAllVisible = defaultSidebarItems.map(item => ({ ...item, visible: false }))
function getDefaultForRole(role: string){
  const r = normRole(role)
  const preset = (defaultVisibility as any)[r]
  return Array.isArray(preset) ? preset : defaultAllVisible
}

export async function listRoles(_req: Request, res: Response){
  const docs = await HospitalSidebarPermission.find({}, { role: 1 }).sort({ role: 1 }).lean()
  const items = (docs||[]).map(d=>d.role).filter(r=> normRole(r) !== 'superadmin')
  res.json({ items })
}

export async function createRole(req: Request, res: Response){
  const parsed = sidebarPermissionCreateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Validation failed', issues: parsed.error.issues })
  const role = normRole(parsed.data.role)
  if (!role) return res.status(400).json({ message: 'Role is required' })
  if (role === 'superadmin') return res.status(403).json({ message: 'Reserved role' })
  const actor = (req as any).user?.name || (req as any).user?.username || (req as any).user?.email || 'system'
  const existing = await HospitalSidebarPermission.findOne({ role }).lean()
  if (existing) return res.status(400).json({ message: 'Role already exists' })
  const created = await HospitalSidebarPermission.create({ role, permissions: parsed.data.permissions?.length ? parsed.data.permissions : getDefaultForRole(role), updatedBy: actor })
  res.status(201).json(created)
}

export async function deleteRole(req: Request, res: Response){
  const role = normRole(req.params.role)
  if (!role) return res.status(400).json({ message: 'Role is required' })
  if (['admin','staff','superadmin'].includes(role)) return res.status(400).json({ message: 'Default roles cannot be deleted' })
  await HospitalSidebarPermission.deleteOne({ role })
  res.json({ ok: true })
}

export async function getPermissions(req: Request, res: Response){
  const parsed = sidebarPermissionQuerySchema.safeParse(req.query)
  const { role } = parsed.success ? (parsed.data as any) : {}
  const filter: any = {}
  if (role){
    const r = normRole(role)
    if (r === 'superadmin') return res.status(403).json({ message: 'Reserved role cannot be queried' })
    filter.role = r
  }
  const rows = await HospitalSidebarPermission.find(filter).lean()
  if (rows.length === 0 && !role){
    const defaults = await createDefaultPermissions()
    return res.json(defaults)
  }
  if (rows.length === 0 && role){
    const roleDefault = getDefaultForRole(role)
    const doc = await HospitalSidebarPermission.create({ role: normRole(role), permissions: roleDefault, updatedBy: (req as any).user?.name || 'system' })
    return res.json([doc])
  }
  res.json(rows)
}

export async function updatePermissions(req: Request, res: Response){
  const { role } = req.params
  const data = sidebarPermissionUpdateSchema.parse(req.body)
  const actor = (req as any).user?.name || (req as any).user?.username || (req as any).user?.email || 'system'
  if (normRole(role) === 'superadmin') return res.status(403).json({ message: 'Reserved role cannot be modified' })
  const updated = await HospitalSidebarPermission.findOneAndUpdate({ role: normRole(role) }, { permissions: data.permissions, updatedBy: actor }, { new: true, upsert: true })
  res.json(updated)
}

export async function resetToDefaults(req: Request, res: Response){
  const { role } = req.params
  const actor = (req as any).user?.name || (req as any).user?.username || (req as any).user?.email || 'system'
  const roleDefault = getDefaultForRole(role)
  const reset = await HospitalSidebarPermission.findOneAndUpdate({ role: normRole(role) }, { permissions: roleDefault, updatedBy: actor }, { new: true, upsert: true })
  res.json(reset)
}

export async function createDefaultPermissions(){
  const roles = ['admin','staff']
  const docs: any[] = []
  for (const r of roles){
    const ex = await HospitalSidebarPermission.findOne({ role: r }).lean()
    if (!ex){ docs.push(await HospitalSidebarPermission.create({ role: r, permissions: getDefaultForRole(r), updatedBy: 'system' })) }
  }
  if (docs.length === 0) return await HospitalSidebarPermission.find({}).lean()
  return docs
}
