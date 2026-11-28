import { useState } from 'react'
import { useUser } from '../contexts/UserContext'

export function useAdminAuth() {
  const { user } = useUser()
  const [authOpen, setAuthOpen] = useState(false)
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null)

  const role = String(user?.role || '').toLowerCase()
  const isAdmin = role === 'admin' || role === 'superadmin'
  const hasKey = (() => {
    try { return !!localStorage.getItem('pharmacy.secretKey') } catch { return false }
  })()

  const requestAuth = (action: () => void) => {
    if (isAdmin || hasKey) {
      action()
      return
    }
    setPendingAction(() => action)
    setAuthOpen(true)
  }

  const handleAuthConfirm = () => {
    setAuthOpen(false)
    pendingAction?.()
    setPendingAction(null)
  }

  const handleAuthCancel = () => {
    setAuthOpen(false)
    setPendingAction(null)
  }

  return {
    authOpen,
    setAuthOpen,
    pendingAction,
    setPendingAction,
    requestAuth,
    handleAuthConfirm,
    handleAuthCancel,
    isAdmin: isAdmin || hasKey,
  }
}
