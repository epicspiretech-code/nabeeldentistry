/**
 * Shared Controller Utilities
 *
 * Common helper functions used across hospital controllers to reduce
 * code duplication. Import from here instead of redefining in each file.
 */

import { Response } from 'express'
import { Types } from 'mongoose'
import { ApiError } from '../errors/ApiError'

/**
 * Standard error handler for controller catch blocks.
 * Handles ZodError, ApiError/thrown {status, error} objects, and generic errors.
 */
export function handleError(res: Response, e: any) {
  if (e?.name === 'ZodError') {
    return res.status(400).json({ error: e.errors?.[0]?.message || 'Invalid payload' })
  }
  if (e?.status) {
    return res.status(e.status).json({ error: e.error || e.message || 'Error' })
  }
  return res.status(500).json({ error: 'Internal Server Error' })
}

/**
 * Clamp a value to a non-negative rounded money amount.
 */
export function clampMoney(n: any): number {
  const x = Number(n || 0)
  if (!isFinite(x)) return 0
  return Math.max(0, Math.round(x * 100) / 100)
}

/**
 * Safely convert a string ID to ObjectId, returning undefined if invalid.
 */
export function toOid(id?: any): Types.ObjectId | undefined {
  try {
    if (!id) return undefined
    const s = String(id)
    return Types.ObjectId.isValid(s) ? new Types.ObjectId(s) : undefined
  } catch {
    return undefined
  }
}

/**
 * Parse a numeric query parameter with a default fallback.
 */
export function parseNum(val: any, fallback = 0): number {
  const n = Number(val)
  return isFinite(n) ? n : fallback
}

/**
 * Parse a pagination limit (clamped to 1..1000).
 */
export function parseLimit(val: any, fallback = 100, max = 1000): number {
  const n = parseNum(val, fallback)
  return Math.min(Math.max(1, n), max)
}

/**
 * Parse a pagination page number (1-based, clamped to >=1).
 */
export function parsePage(val: any, fallback = 1): number {
  return Math.max(1, parseNum(val, fallback))
}

/**
 * Build a pagination object from query params.
 */
export function pagination(req: { query: any }, defaults?: { limit?: number; max?: number }) {
  const limit = parseLimit(req.query?.limit, defaults?.limit ?? 100, defaults?.max ?? 1000)
  const page = parsePage(req.query?.page)
  const skip = (page - 1) * limit
  return { limit, page, skip }
}

/**
 * Throw a 404 if the document is not found.
 */
export function notFound(doc: any, message = 'Not found'): void {
  if (!doc) throw new ApiError(404, message)
}

/**
 * Extract the authenticated user from the request, throwing if missing.
 */
export function requireUser(req: any) {
  const user = req?.user
  if (!user?.id && !user?._id) throw new ApiError(401, 'Authentication required')
  return { id: String(user.id || user._id), username: String(user.username || ''), role: String(user.role || '') }
}
