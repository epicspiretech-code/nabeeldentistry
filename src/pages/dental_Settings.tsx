import { useEffect, useState } from 'react'
import { Cog } from 'lucide-react'
import { logAudit } from '../utils/hospital_audit'
import { hospitalApi } from '../utils/api'

type Settings = {
  name: string
  phone: string
  address: string
  email?: string
  website?: string
  logoDataUrl?: string
  slipFooter?: string
  mrnFormat?: string
  requireSlots?: boolean
}

export default function Hospital_Settings() {
  const [settings, setSettings] = useState<Settings>({
    name: 'Dental Management System',
    phone: '+92-320-4090604',
    address: 'Dental Clinic Address, City, Country',
    email: '',
    website: '',
    logoDataUrl: undefined,
    slipFooter: 'Powered by Dental MIS',
    mrnFormat: '',
  })
  const [savedBanner, setSavedBanner] = useState<string>('')

  useEffect(() => {
    let cancelled = false
    async function load(){
      try {
        const s = await hospitalApi.getSettings() as any
        if (!cancelled && s) setSettings(prev => ({ ...prev, ...s }))
      } catch {}
    }
    load()
    return () => { cancelled = true }
  }, [])

  const update = (k: keyof Settings, v: string) => setSettings(s => ({ ...s, [k]: v }))
  const updateBool = (k: keyof Settings, v: boolean) => setSettings(s => ({ ...s, [k]: v }))

  const onUploadLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setSettings(s => ({ ...s, logoDataUrl: String(reader.result || '') }))
    reader.readAsDataURL(file)
  }

  const onRemoveLogo = () => setSettings(s => ({ ...s, logoDataUrl: '' }))

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await hospitalApi.updateSettings(settings)
      setSavedBanner('Settings saved successfully')
      logAudit('user_edit', 'settings saved')
      setTimeout(() => setSavedBanner(''), 2000)
    } catch (err: any) {
      setSavedBanner(err?.message || 'Failed to save')
      setTimeout(() => setSavedBanner(''), 2500)
    }
  }

  const mrnPreview = (() => {
    const fmt = String(settings.mrnFormat || '').trim()
    const now = new Date()
    const YYYY = String(now.getFullYear())
    const YY = YYYY.slice(-2)
    const MM = String(now.getMonth() + 1).padStart(2, '0')
    const DD = String(now.getDate()).padStart(2, '0')
    const pad = (n: number, w: number) => String(n).padStart(w, '0')
    const seq = 12345
    if (!fmt) return `MR-${seq}`
    let s = fmt
    s = s.replace(/\{HOSP\}/gi, '')
    s = s.replace(/\{YEAR\}|\{YYYY\}/gi, YYYY)
    s = s.replace(/\{YY\}/g, YY)
    s = s.replace(/\{MONTH\}|\{MM\}/gi, MM)
    s = s.replace(/\{DD\}/g, DD)
    s = s.replace(/\{SERIAL6\}/gi, pad(seq, 6))
    s = s.replace(/\{SERIAL4\}/gi, pad(seq, 4))
    s = s.replace(/\{SERIAL3\}/gi, pad(seq, 3))
    s = s.replace(/\{SERIAL2\}/gi, pad(seq, 2))
    s = s.replace(/\{SERIAL\}/gi, String(seq))
    return s
  })()

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6 pb-10 space-y-4 sm:space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-b-3xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-700 px-6 py-8 shadow-2xl">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md ring-1 ring-white/30">
            <Cog className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight text-white sm:text-2xl">Hospital Settings</h2>
            <p className="text-xs font-medium text-blue-100 opacity-90 sm:text-sm">Manage hospital information, security, and data</p>
          </div>
        </div>
      </div>

      <form onSubmit={onSave} className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-4 py-3">
            <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
              <span>🏥</span>
              <span>Hospital Information</span>
            </div>
          </div>

          <div className="grid gap-4 p-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Hospital Name</label>
              <input value={settings.name} onChange={e=>update('name', e.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Hospital Phone</label>
              <input value={settings.phone} onChange={e=>update('phone', e.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">Hospital Address</label>
              <input value={settings.address} onChange={e=>update('address', e.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <input value={settings.email || ''} onChange={e=>update('email', e.target.value)} placeholder="info@hospital.com" className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Website</label>
              <input value={settings.website || ''} onChange={e=>update('website', e.target.value)} placeholder="www.hospital.com" className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">Token Slip Footer</label>
              <input value={settings.slipFooter || ''} onChange={e=>update('slipFooter', e.target.value)} placeholder="e.g., Powered by Hospital MIS" className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              <p className="mt-1 text-xs text-slate-500">Shown at the bottom of printed token slips.</p>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">MR Number Format</label>
              <input
                value={settings.mrnFormat || ''}
                onChange={e=>update('mrnFormat', e.target.value)}
                placeholder="e.g., {HOSP}-{YYYY}{MM}-{SERIAL6}"
                className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
              <div className="mt-1 text-xs text-slate-500">
                Tokens: {`{YYYY}`}/{`{YY}`}, {`{MM}`}/{`{DD}`}, {`{SERIAL}`}, {`{SERIAL2}`}/{`{SERIAL3}`}/{`{SERIAL4}`}/{`{SERIAL6}`}.
                Counter keeps growing automatically.
              </div>
              <div className="mt-1 text-xs text-slate-600">Preview: <span className="font-mono">{mrnPreview}</span></div>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">Hospital Logo</label>
              <div className="flex items-center gap-3">
                <label className="inline-flex cursor-pointer items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-600">
                  <input type="file" accept="image/*" onChange={onUploadLogo} className="hidden" />
                  Upload Logo
                </label>
                {settings.logoDataUrl && (
                  <>
                    <img src={settings.logoDataUrl} alt="Logo" className="h-10 w-10 rounded-full border border-slate-200 object-cover" />
                    <button type="button" onClick={onRemoveLogo} className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">Remove</button>
                  </>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Appointment Settings */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-4 py-3">
            <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
              <span>📅</span>
              <span>Appointment Settings</span>
            </div>
          </div>
          <div className="p-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={!!settings.requireSlots}
                onChange={e => updateBool('requireSlots', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <div className="text-sm font-medium text-slate-700">Require slot selection for appointments</div>
                <div className="text-xs text-slate-500">When enabled, appointments must be booked against a doctor schedule with specific time slots. When disabled, appointments can be booked without schedules (sequential token mode).</div>
              </div>
            </label>
          </div>

          <div className="border-t border-slate-200 px-4 py-3">
            <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Save Information</button>
            {savedBanner && <span className="ml-3 text-sm text-emerald-600">{savedBanner}</span>}
          </div>
        </div>
      </form>
    </div>
  )
}
