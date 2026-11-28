import { NavLink, useNavigate } from 'react-router-dom'
import { hospitalApi } from '../utils/api'
import { useEffect, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { 
  LayoutDashboard, 
  Users, 
  LogOut, 
  UserCog, 
  Settings, 
  ScrollText, 
  Database, 
  ChevronDown,
  ChevronRight,
  Ticket,
  Calendar,
  Stethoscope,
  HeartPulse,
  History,
  Building,
  Wallet,
} from 'lucide-react'

type NavItem = { to: string; label: string; end?: boolean; icon: LucideIcon; color?: string }

const dashboardItem: NavItem = { to: '/hospital', label: 'Dashboard', icon: LayoutDashboard, end: true, color: '#3b82f6' }

type Section = {
  label: string
  icon: LucideIcon
  items: NavItem[]
}

const dentalSection: Section = {
  label: 'DENTAL',
  icon: Stethoscope,
  items: [
    { to: '/hospital/dental/tokens', label: 'Token Generator', icon: Ticket, color: '#3b82f6' },
    { to: '/hospital/dental/token-history', label: 'Token History', icon: History, color: '#0ea5e9' },
    { to: '/hospital/dental/appointments', label: 'Appointments', icon: Calendar, color: '#8b5cf6' },
    { to: '/hospital/dental/patients', label: 'Patients', icon: Users, color: '#10b981' },
    { to: '/hospital/dental/doctors', label: 'Doctors', icon: Stethoscope, color: '#f59e0b' },
    { to: '/hospital/dental/departments', label: 'Departments', icon: Building, color: '#6366f1' },
    { to: '/hospital/dental/expenses', label: 'Expenses', icon: Wallet, color: '#ef4444' },
  ],
}

const adminSection: Section = {
  label: 'ADMIN',
  icon: Settings,
  items: [
    { to: '/hospital/user-management', label: 'Users', icon: UserCog, color: '#6366f1' },
    { to: '/hospital/sidebar-permissions', label: 'Sidebar Permissions', icon: Settings, color: '#64748b' },
    { to: '/hospital/audit', label: 'Audit Log', icon: ScrollText, color: '#f59e0b' },
    { to: '/hospital/backup', label: 'Backup', icon: Database, color: '#3b82f6' },
    { to: '/hospital/settings', label: 'Settings', icon: Settings, color: '#94a3b8' },
  ],
}

const gynecologySection: Section = {
  label: 'GYNECOLOGY',
  icon: HeartPulse,
  items: [
    { to: '/hospital/gynecology/tokens', label: 'Token Generator', icon: Ticket, color: '#f43f5e' },
    { to: '/hospital/gynecology/token-history', label: 'Token History', icon: History, color: '#fb7185' },
    { to: '/hospital/gynecology/appointments', label: 'Appointments', icon: Calendar, color: '#8b5cf6' },
    { to: '/hospital/gynecology/patients', label: 'Patients', icon: Users, color: '#10b981' },
    { to: '/hospital/gynecology/doctors', label: 'Doctors', icon: HeartPulse, color: '#f59e0b' },
    { to: '/hospital/gynecology/departments', label: 'Departments', icon: Building, color: '#6366f1' },
    { to: '/hospital/gynecology/expenses', label: 'Expenses', icon: Wallet, color: '#ef4444' },
  ],
}

export const allSections: Section[] = [
  dentalSection,
  gynecologySection,
  adminSection,
]

export const sectionMap = new Map<string, string>()
allSections.forEach(s => s.items.forEach(i => sectionMap.set(i.to, s.label)))

// Flat array of all nav items for permissions management
export const hospitalSidebarNav: NavItem[] = [
  dashboardItem,
  ...allSections.flatMap(s => s.items),
]

export default function Hospital_Sidebar({ collapsed = false }: { collapsed?: boolean }) {
  const navigate = useNavigate()
  const [role, setRole] = useState<string>('admin')
  const [permMap, setPermMap] = useState<Map<string, any>>(new Map())
  const [brandName, setBrandName] = useState('Dental Portal')
  const [userName, setUserName] = useState('User')
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set())
  const width = collapsed ? 'md:w-16' : 'md:w-[264px]'

  const toggleSection = (label: string) => {
    setCollapsedSections(prev => {
      const next = new Set(prev)
      if (next.has(label)) next.delete(label)
      else next.add(label)
      return next
    })
  }

  useEffect(() => {
    let mounted = true
    hospitalApi.getSettings().then((s: any) => {
      if (mounted && s?.name) setBrandName(s.name)
    }).catch(() => {})
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    try {
      const raw = localStorage.getItem('hospital.session') || localStorage.getItem('user')
      if (raw) {
        const u = JSON.parse(raw)
        setUserName(u?.username || u?.name || u?.email || 'User')
      }
    } catch {}
  }, [])

  useEffect(()=>{
    try {
      const raw = localStorage.getItem('hospital.session') || localStorage.getItem('user')
      if (raw){
        const u = JSON.parse(raw)
        if (u?.role) setRole(String(u.role).toLowerCase())
      }
    } catch {}
  }, [])

  useEffect(()=>{
    let mounted = true
    ;(async()=>{
      try {
        const res: any = await hospitalApi.listSidebarPermissions(role)
        const doc = Array.isArray(res) ? res[0] : res
        const map = new Map<string, any>()
        const perms = (doc?.permissions || []) as Array<{ path: string; visible?: boolean; order?: number }>
        for (const p of perms) map.set(p.path, p)
        if (mounted) setPermMap(map)
      } catch { if (mounted) setPermMap(new Map()) }
    })()
    return ()=>{ mounted = false }
  }, [role])

  const canShow = (path: string) => {
    if (path === '/hospital/sidebar-permissions' && String(role||'').toLowerCase() !== 'admin') return false
    const perm = permMap.get(path)
    return perm ? perm.visible !== false : true
  }

  const byOrder = (a: NavItem, b: NavItem) => {
    const oa = permMap.get(a.to)?.order ?? Number.MAX_SAFE_INTEGER
    const ob = permMap.get(b.to)?.order ?? Number.MAX_SAFE_INTEGER
    if (oa !== ob) return oa - ob
    return 0
  }

  const sectionOrderFallback: Record<string, number> = {}
  allSections.forEach((s, i) => { sectionOrderFallback[s.label] = i + 1 })

  const getSectionOrder = (sectionLabel: string) => {
    const section = allSections.find(s => s.label === sectionLabel)
    if (!section) return Number.MAX_SAFE_INTEGER
    for (const item of section.items) {
      const perm = permMap.get(item.to)
      if (perm?.sectionOrder !== undefined) return perm.sectionOrder
    }
    return sectionOrderFallback[sectionLabel] ?? Number.MAX_SAFE_INTEGER
  }

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon
    return (
      <NavLink
        key={item.to}
        to={item.to}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) => {
          const base = collapsed
            ? 'rounded-lg p-2 text-sm font-medium flex items-center justify-center transition-all'
            : 'rounded-lg px-3 py-2 text-sm font-medium flex items-center gap-2 transition-all'
          const active = isActive
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30'
            : 'text-slate-400 hover:bg-white/5 hover:text-white'
          return `${base} ${active}`
        }}
        end={item.end}
      >
        {({ isActive }) => {
          const iconColor = isActive ? undefined : (item.color || '#94a3b8')
          const iconCls = collapsed ? (isActive ? 'h-5 w-5 text-white' : 'h-5 w-5') : (isActive ? 'h-4 w-4 text-white' : 'h-4 w-4')
          return (
            <>
              <Icon className={iconCls} style={iconColor ? { color: iconColor } : undefined} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </>
          )
        }}
      </NavLink>
    )
  }

  const renderSection = (section: Section) => {
    const visibleItems = section.items.filter(i => canShow(i.to)).sort(byOrder)
    if (visibleItems.length === 0) return null

    const isCollapsed = collapsedSections.has(section.label)
    const SectionIcon = section.icon

    if (collapsed) {
      return (
        <div key={section.label} className="space-y-1">
          {visibleItems.map(renderNavItem)}
        </div>
      )
    }

    return (
      <div key={section.label}>
        <button
          onClick={() => toggleSection(section.label)}
          className="flex w-full items-center gap-2 px-3 py-2 text-sm font-bold uppercase tracking-wider text-sky-400 hover:text-sky-300 transition-colors"
        >
          <SectionIcon className="h-3.5 w-3.5 text-sky-400" />
          <span className="flex-1 text-left">{section.label}</span>
          {isCollapsed ? (
            <ChevronRight className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          )}
        </button>
        {!isCollapsed && (
          <div className="space-y-0.5 px-1.5 pb-1.5">
            {visibleItems.map(renderNavItem)}
          </div>
        )}
      </div>
    )
  }

  return (
    <aside
      className={`hidden md:flex ${width} md:flex-none md:shrink-0 h-dvh md:flex-col md:border-r border-slate-800 bg-[#0f172a] shadow-xl`}
    >
      {/* Brand */}
      <div className={`flex items-center gap-3 px-4 py-4 border-b border-slate-800 flex-shrink-0 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-600/30">
          <span className="text-white text-sm font-bold leading-none">
            {(brandName?.[0] || 'H').toUpperCase()}
          </span>
        </div>
        {!collapsed && (
          <div>
            <div className="text-xs font-bold text-white leading-tight tracking-wide truncate max-w-[130px]">{brandName}</div>
            <div className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">Dental Portal</div>
          </div>
        )}
      </div>

      <nav className={`flex-1 overflow-y-auto overflow-x-hidden ${collapsed ? 'p-2' : 'p-3'} space-y-4`}>
        {/* Dashboard at top */}
        {canShow(dashboardItem.to) && renderNavItem(dashboardItem)}

        {/* All sections */}
        {[...allSections].sort((a, b) => getSectionOrder(a.label) - getSectionOrder(b.label)).map(renderSection)}
      </nav>

      {/* Footer */}
      <div className={`flex-shrink-0 border-t border-slate-800 ${collapsed ? 'p-2' : 'p-3'}`}>
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={async () => {
                try {
                  const raw = localStorage.getItem('hospital.session')
                  const u = raw ? JSON.parse(raw) : null
                  await hospitalApi.logoutHospitalUser(u?.username||'')
                } catch {}
                try { localStorage.removeItem('hospital.session') } catch {}
                try { localStorage.removeItem('hospital.token') } catch {}
                try { localStorage.removeItem('lab.token') } catch {}
                try { localStorage.removeItem('token') } catch {}
                navigate('/hospital/login')
              }}
              title="Logout"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-400 hover:bg-rose-500/20 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs font-semibold text-white">
                {(userName?.[0] || 'U').toUpperCase()}
              </div>
              <span className="text-xs text-slate-300 truncate max-w-[80px]">{userName}</span>
            </div>
            <button
              onClick={async () => {
                try {
                  const raw = localStorage.getItem('hospital.session')
                  const u = raw ? JSON.parse(raw) : null
                  await hospitalApi.logoutHospitalUser(u?.username||'')
                } catch {}
                try { localStorage.removeItem('hospital.session') } catch {}
                try { localStorage.removeItem('hospital.token') } catch {}
                try { localStorage.removeItem('lab.token') } catch {}
                try { localStorage.removeItem('token') } catch {}
                navigate('/hospital/login')
              }}
              className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-500/20 hover:text-rose-300 transition"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
