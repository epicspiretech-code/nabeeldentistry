import { useEffect, useState, type ReactNode } from 'react'
import { useLocation, Navigate } from 'react-router-dom'
import { pharmacyApi } from '../utils/api'
import { useUser } from '../contexts/UserContext'


type Props = {
  pageName: string
  children: ReactNode
}

export default function PageAccessGuard({ children }: Props) {
  const { user } = useUser()
  const location = useLocation()
  const [allowed, setAllowed] = useState<boolean | null>(null)

  const currentPath = `/pharmacy${location.pathname.replace(/^\/pharmacy/, '')}`
  const normalizedPath = currentPath.replace(/\/[^/]+$/, m => {
    const segments = ['/add-invoice', '/edit-invoice', '/edit-purchase', '/purchase-orders/create', '/suppliers']
    const base = currentPath.replace(m, '')
    return segments.includes(base) ? base : m
  })

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const role = String(user?.role || '').trim().toLowerCase()
      const isAdmin = role === 'admin'
      if (isAdmin) { if (mounted) setAllowed(true); return }

      try {
        const res: any = await pharmacyApi.listSidebarPermissions(role)
        const doc = Array.isArray(res) ? res[0] : res
        const perms = (doc?.permissions || []) as Array<{ path: string; visible?: boolean }>
        const match = perms.find(p => p.path === normalizedPath)
        if (mounted) setAllowed(match ? match.visible !== false : true)
      } catch {
        if (mounted) setAllowed(false)
      }
    })()
    return () => { mounted = false }
  }, [user?.role, normalizedPath])

  if (allowed === null) return null
  if (!allowed) return <Navigate to="/pharmacy/no-access" replace />
  return <>{children}</>
}
