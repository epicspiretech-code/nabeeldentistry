import { useEffect, useMemo, useRef, useState } from 'react'
import { Database } from 'lucide-react'
import { logAudit } from '../utils/hospital_audit'
import { adminApi } from '../utils/api'
import ConfirmDialog from '../components/ui/ConfirmDialog'

const LAST_BACKUP_KEY = 'hospital_last_backup'
const AUTO_SETTINGS_KEY = 'hospital_backup_settings'

type AutoSettings = {
  enabled: boolean
  minutes: number
  folderPath: string
}

export default function Hospital_Backup() {
  const [lastBackup, setLastBackup] = useState<string | null>(localStorage.getItem(LAST_BACKUP_KEY))
  const [settings, setSettings] = useState<AutoSettings>(() => {
    try {
      const raw = localStorage.getItem(AUTO_SETTINGS_KEY)
      return raw ? JSON.parse(raw) : { enabled: false, minutes: 60, folderPath: '' }
    } catch {
      return { enabled: false, minutes: 60, folderPath: '' }
    }
  })
  const [banner, setBanner] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [confirmPurgeOpen, setConfirmPurgeOpen] = useState(false)

  const nextBackup = useMemo(() => {
    if (!settings.enabled || !lastBackup) return 'Not scheduled'
    const last = new Date(lastBackup)
    if (Number.isNaN(last.getTime())) return 'Not scheduled'
    const next = new Date(last.getTime() + settings.minutes * 60 * 1000)
    return next.toLocaleString()
  }, [settings.enabled, settings.minutes, lastBackup])

  // Auto backup timer (page-scope)
  useEffect(() => {
    if (!settings.enabled) return
    const id = setInterval(() => doBackup(true), Math.max(1, settings.minutes) * 60 * 1000)
    return () => clearInterval(id)
  }, [settings.enabled, settings.minutes])

  const showBanner = (msg: string) => {
    setBanner(msg)
    setTimeout(() => setBanner(''), 4000)
  }

  const doBackup = async (isAuto = false) => {
    try {
      const payload = await adminApi.exportAll() as any
      const ts = String(payload?._meta?.ts || new Date().toISOString())
      const stamp = ts.replace(/[:T]/g, '-').slice(0, 19)
      const dbName = String(payload?._meta?.db || 'hospital_dev')
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `backup-${dbName}-${stamp}.json`
      a.click()
      URL.revokeObjectURL(a.href)

      localStorage.setItem(LAST_BACKUP_KEY, ts)
      setLastBackup(ts)
      const docs = Number(payload?._meta?.totalDocuments || 0)
      if (!isAuto) showBanner(`Backup created (${docs} records)`)
      logAudit('user_edit', isAuto ? 'auto backup created' : 'backup created')
    } catch (e:any) {
      showBanner(`Backup failed: ${e?.message || 'Unknown error'}`)
    }
  }

  const triggerRestore = () => fileInputRef.current?.click()

  const onRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (!data || typeof data !== 'object' || !data.collections) {
        showBanner('Invalid backup file: missing collections')
        return
      }
      const res: any = await adminApi.restoreAll(data)
      const count = Object.keys(res?.restored || {}).length
      showBanner(`Backup restored (${count} collections)`)
      logAudit('user_edit', 'backup restored (DB)')
      setTimeout(() => { try { window.location.reload() } catch {} }, 900)
    } catch (err:any) {
      showBanner(`Restore failed: ${err?.message || 'Invalid backup file'}`)
    } finally {
      e.target.value = ''
    }
  }

  const deleteAll = async () => {
    setConfirmPurgeOpen(true)
  }
  const confirmDeleteAll = async () => {
    setConfirmPurgeOpen(false)
    try {
      const res: any = await adminApi.purgeAll()
      const deleted = Object.values(res?.purged || {}).reduce((s: number, n: any) => s + Number(n || 0), 0)
      setLastBackup(null)
      showBanner(`All data cleared (${deleted} records)`)
      logAudit('user_delete', 'purge all data (DB)')
      setTimeout(() => { try { window.location.reload() } catch {} }, 900)
    } catch(e:any){
      showBanner(`Delete failed: ${e?.message || 'Unknown error'}`)
    }
  }

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault()
    localStorage.setItem(AUTO_SETTINGS_KEY, JSON.stringify(settings))
    showBanner('Settings saved')
  }

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6 pb-10 space-y-4 sm:space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-b-3xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-700 px-6 py-8 shadow-2xl">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md ring-1 ring-white/30">
            <Database className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight text-white sm:text-2xl">Backup & Security</h2>
            <p className="text-xs font-medium text-blue-100 opacity-90 sm:text-sm">Manage application data and backups</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button onClick={() => doBackup(false)} className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:opacity-90">Backup Now</button>
          <button onClick={triggerRestore} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Restore from Backup</button>
          <button onClick={deleteAll} className="rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700">Delete All Data</button>
          <input ref={fileInputRef} onChange={onRestoreFile} type="file" accept="application/json" className="hidden" />
        </div>

        <div className="mt-2 text-xs text-slate-600">
          Last Backup: <span className="font-medium">{lastBackup ? new Date(lastBackup).toLocaleString() : 'Never'}</span>
          <span className="mx-2">•</span>
          Next Backup: <span className="font-medium">{nextBackup}</span>
        </div>

        <form onSubmit={saveSettings} className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 text-sm font-semibold text-slate-700">Auto Backup</div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={settings.enabled} onChange={e=>setSettings(s=>({ ...s, enabled: e.target.checked }))} />
                Enable Auto Backup
              </label>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Interval (minutes)</label>
              <input value={settings.minutes} onChange={e=>setSettings(s=>({ ...s, minutes: Number(e.target.value)||0 }))} className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Backup Folder Path</label>
              <input value={settings.folderPath} onChange={e=>setSettings(s=>({ ...s, folderPath: e.target.value }))} placeholder="e.g. C:\\HospitalBackups" className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              <p className="mt-1 text-xs text-slate-500">Note: Browsers download to your default folder; this is for reference only.</p>
            </div>
          </div>

          <div className="mt-4">
            <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Save Settings</button>
            {banner && <span className="ml-3 text-sm text-emerald-600">{banner}</span>}
          </div>
        </form>
      </div>
      <ConfirmDialog
        open={confirmPurgeOpen}
        title="Confirm Delete All"
        message="Delete ALL data from the database (ALL modules)?"
        confirmText="Delete All"
        onCancel={()=>setConfirmPurgeOpen(false)}
        onConfirm={confirmDeleteAll}
      />
    </div>
  )
}
