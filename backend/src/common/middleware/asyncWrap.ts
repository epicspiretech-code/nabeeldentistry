/**
 * Auto-wrap async route handlers so rejected promises are forwarded to Express error middleware.
 *
 * In Express 4, async route handlers that throw or reject do NOT get caught by the
 * error-handling middleware — the promise rejection becomes an unhandledRejection
 * and the client request hangs until timeout.
 *
 * This module patches Router.prototype methods to automatically wrap any async
 * function (AsyncFunction) passed as a route handler with a catch → next(err) wrapper.
 *
 * Import this file once at app startup (before routes are registered) to protect
 * every route in the application.
 */

import { Router, type RequestHandler } from 'express'

function wrap(fn: any): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

const METHODS = ['get', 'post', 'put', 'patch', 'delete', 'use'] as const

for (const method of METHODS) {
  const original = Router.prototype[method] as any
  Router.prototype[method] = function (this: any, ...args: any[]) {
    const wrappedArgs = args.map((arg: any) => {
      if (typeof arg === 'function' && arg.constructor?.name === 'AsyncFunction') {
        return wrap(arg)
      }
      return arg
    })
    return original.apply(this, wrappedArgs)
  }
}
