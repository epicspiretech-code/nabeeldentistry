import { NextFunction, Request, Response } from 'express'

export function adminOnly(req: Request, res: Response, next: NextFunction) {
  const role = (req as any).user?.role
  if (role !== 'admin' && role !== 'superadmin') {
    return res.status(403).json({ message: 'Only admins can perform this action' })
  }
  next()
}
