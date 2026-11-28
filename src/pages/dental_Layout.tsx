import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Dental_Sidebar from '../components/dental_Sidebar'
import Dental_Header from '../components/dental_Header'

export default function Dental_Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('hospital.sidebar_collapsed') === '1'
  })
  const [theme, setTheme] = useState<'light'|'dark'>(()=>{
    try { return (localStorage.getItem('hospital.theme') as 'light'|'dark') || 'light' } catch { return 'light' }
  })
  useEffect(()=>{ try { localStorage.setItem('hospital.theme', theme) } catch {} }, [theme])

  useEffect(()=>{
    const html = document.documentElement
    const hadDark = (() => {
      try { return html.classList.contains('dark') } catch { return false }
    })()
    const forceRemove = () => {
      try {
        if (html.classList.contains('dark')) html.classList.remove('dark')
      } catch {}
    }
    forceRemove()

    let obs: MutationObserver | null = null
    try {
      obs = new MutationObserver(() => forceRemove())
      obs.observe(html, { attributes: true, attributeFilter: ['class'] })
    } catch {}

    return () => {
      try {
        if (obs) obs.disconnect()
        html.classList.toggle('dark', hadDark)
      } catch {}
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('hospital.sidebar_collapsed', sidebarCollapsed ? '1' : '0')
    } catch (_) {}
  }, [sidebarCollapsed])

  const shell = theme === 'dark' ? 'h-dvh bg-slate-900 text-slate-100' : 'h-dvh text-slate-900'
  return (
    <div className={theme === 'dark' ? 'hospital-scope dark' : 'hospital-scope'}>
      <div className={`${shell} flex overflow-hidden`}>
        <Dental_Sidebar collapsed={sidebarCollapsed} />
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="shrink-0 z-20 w-full md:border-b" style={{ background: 'linear-gradient(to right, #3b82f6, #2563eb, #4338ca)', borderColor: 'rgba(255,255,255,0.18)' }}>
            <div className="flex h-14">
              <Dental_Header
                variant="navy"
                onToggleSidebar={() => setSidebarCollapsed(v => !v)}
                collapsed={sidebarCollapsed}
                onToggleTheme={() => setTheme(t=>t==='dark'?'light':'dark')}
                theme={theme}
              />
            </div>
          </div>
          <main className="flex-1 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
