import { NextFunction, Request, Response } from 'express'
import { HospitalSettings as Settings } from '../../modules/models/dental_Settings'

export async function keyAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const role = String((req as any).user?.role || '').toLowerCase()
    if (role === 'admin' || role === 'superadmin') {
      return next()
    }
    const s: any = await Settings.findOne().lean()
    const storedKey = String(s?.secretKey || '').trim()
    if (!storedKey) {
      return res.status(403).json({ message: 'No secret key configured. Set one in Settings.' })
    }
    const providedKey = String(req.headers['x-secret-key'] || '').trim()
    if (!providedKey || providedKey !== storedKey) {
      return res.status(403).json({ message: 'Invalid secret key' })
    }
    next()
  } catch {
    return res.status(500).json({ message: 'Key authentication failed' })
  }
}
