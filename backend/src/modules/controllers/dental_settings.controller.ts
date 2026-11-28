import { Request, Response } from 'express'
import { HospitalSettings } from '../models/dental_Settings'
import { settingsUpdateSchema } from '../validators/dental_settings'
import { HospitalAuditLog } from '../models/dental_AuditLog'

export async function get(_req: Request, res: Response) {
  let s = await HospitalSettings.findOne().lean()
  if (!s) s = (await HospitalSettings.create({})).toObject()
  res.json(s)
}

export async function update(req: Request, res: Response) {
  const data = settingsUpdateSchema.parse(req.body)
  
  // Handle logo removal: if logoDataUrl is explicitly undefined/null/empty, unset it
  const updateOp: any = { $set: data }
  if (data.logoDataUrl === undefined || data.logoDataUrl === null || data.logoDataUrl === '') {
    delete data.logoDataUrl
    updateOp.$unset = { logoDataUrl: '' }
  }
  
  const s = await HospitalSettings.findOneAndUpdate({}, updateOp, { new: true, upsert: true })
  try {
    const actor = (req as any).user?.name || (req as any).user?.username || (req as any).user?.email || 'system'
    await HospitalAuditLog.create({
      actor,
      action: 'settings_update',
      label: 'SETTINGS_UPDATE',
      method: req.method,
      path: req.originalUrl,
      at: new Date().toISOString(),
      detail: 'Settings updated',
    })
  } catch {}
  res.json(s)
}
