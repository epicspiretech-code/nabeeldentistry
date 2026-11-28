import { Router, Request, Response } from 'express'
import { auth } from '../../common/middleware/auth'
import { adminGuard } from '../../common/middleware/admin_guard'
import * as Users from '../controllers/dental_users.controller'
import * as SidebarPerms from '../controllers/dental_sidebarPermission.controller'
import * as Settings from '../controllers/dental_settings.controller'
import * as Audit from '../controllers/dental_audit.controller'
import * as Notifications from '../controllers/dental_notifications.controller'
import * as Patients from '../controllers/dental_hospital_patients.controller'
import * as Admin from '../controllers/dental_admin.controller'
import { HospitalShift } from '../models/dental_Shift'

const r = Router()

// Shifts (inline CRUD - needed for user shift assignment)
r.get('/shifts', auth, async (_req: Request, res: Response) => {
  try {
    const items = await HospitalShift.find().sort({ name: 1 }).lean()
    res.json({ items })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Failed to list shifts' })
  }
})
r.post('/shifts', auth, adminGuard, async (req: Request, res: Response) => {
  try {
    const { name, start, end } = req.body || {}
    if (!name || !start || !end) return res.status(400).json({ error: 'name, start, end required' })
    const doc = await HospitalShift.create({ name, start, end })
    res.status(201).json(doc)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Failed to create shift' })
  }
})
r.put('/shifts/:id', auth, adminGuard, async (req: Request, res: Response) => {
  try {
    const { name, start, end } = req.body || {}
    const patch: any = {}
    if (name) patch.name = name
    if (start) patch.start = start
    if (end) patch.end = end
    const updated = await HospitalShift.findByIdAndUpdate(req.params.id, { $set: patch }, { new: true })
    if (!updated) return res.status(404).json({ error: 'Shift not found' })
    res.json(updated)
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Failed to update shift' })
  }
})
r.delete('/shifts/:id', auth, adminGuard, async (req: Request, res: Response) => {
  try {
    const deleted = await HospitalShift.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ error: 'Shift not found' })
    res.json({ ok: true })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Failed to delete shift' })
  }
})

// Users (App Users)
r.get('/users', auth, Users.list)
r.post('/users', auth, adminGuard, Users.create)
r.put('/users/:id', auth, adminGuard, Users.update)
r.delete('/users/:id', auth, adminGuard, Users.remove)
r.post('/users/login', Users.login)
r.post('/users/logout', Users.logout)

// Sidebar Roles & Permissions
r.get('/sidebar-roles', auth, SidebarPerms.listRoles)
r.post('/sidebar-roles', auth, adminGuard, SidebarPerms.createRole)
r.delete('/sidebar-roles/:role', auth, adminGuard, SidebarPerms.deleteRole)
r.get('/sidebar-permissions', auth, SidebarPerms.getPermissions)
r.put('/sidebar-permissions/:role', auth, adminGuard, SidebarPerms.updatePermissions)
r.post('/sidebar-permissions/:role/reset', auth, adminGuard, SidebarPerms.resetToDefaults)

// Settings
r.get('/settings', Settings.get)
r.put('/settings', auth, Settings.update)

// Audit Logs
r.get('/audit-logs', auth, Audit.list)
r.post('/audit-logs', auth, Audit.create)

// Patients (lookup + management)
r.get('/patients', auth, Patients.list)
r.get('/patients/search', auth, Patients.search)
r.get('/patients/mrn/:mrn', auth, Patients.getByMrn)
r.put('/patients/:id', auth, Patients.update)
r.delete('/patients/:id', auth, Patients.remove)

// Notifications
r.get('/notifications', auth, Notifications.list)
r.patch('/notifications/:id', auth, Notifications.update)
r.get('/notifications/stream', auth, Notifications.stream)

// Admin: Backup / Restore / Purge (admin-only)
r.get('/admin/export-all', auth, adminGuard, Admin.exportAll)
r.post('/admin/restore-all', auth, adminGuard, Admin.restoreAll)
r.delete('/admin/purge-all', auth, adminGuard, Admin.purgeAll)

export default r
