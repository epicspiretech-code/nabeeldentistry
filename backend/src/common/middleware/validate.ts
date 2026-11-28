/**
 * Request Validation Middleware
 *
 * Wraps Zod schemas so validation happens at the route level instead of
 * inside each controller. On success, req.body is replaced with the parsed
 * (and potentially transformed) data.
 *
 * Usage:
 *   r.post('/ipd/admissions', validate(createIPDAdmissionSchema), IPD.admit)
 */

import { NextFunction, Request, Response } from 'express'
import { ZodSchema } from 'zod'

export function validate(schema: ZodSchema, source: 'body' | 'query' | 'params' = 'body') {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      const first = result.error.issues[0]
      return res.status(400).json({
        error: first?.message || 'Validation failed',
        field: first?.path?.join('.'),
      })
    }
    ;(req as any)[source] = result.data
    next()
  }
}
