import { useState } from 'react'
import { Lock, Shield } from 'lucide-react'

type Props = {
  open: boolean
  onCancel: () => void
  onConfirm: () => void
  api?: any
  title?: string
}

export default function AdminAuthDialog({ open, onCancel, onConfirm }: Props) {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')

  if (!open) return null

  const handleConfirm = () => {
    if (!key.trim()) {
      setError('Please enter the secret key')
      return
    }
    setError('')
    try { localStorage.setItem('pharmacy.secretKey', key.trim()) } catch {}
    setKey('')
    onConfirm()
  }

  const handleCancel = () => {
    setKey('')
    setError('')
    onCancel()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-[var(--color-surface)] p-6 shadow-2xl ring-1 ring-[var(--color-border)] dark:bg-[var(--color-surface-muted)] dark:ring-[var(--color-border-subtle)]">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
            <Shield className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-black text-[var(--color-text-primary)] tracking-tight">Authorization Required</h3>
        </div>
        <p className="text-sm text-[var(--color-text-body)] mb-4">This action requires the secret key. Enter the key configured in Settings to continue.</p>
        <div className="space-y-3">
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-disabled)]" />
            <input
              type="password"
              value={key}
              onChange={e => setKey(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleConfirm()}
              placeholder="Secret key"
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pl-9 pr-3 text-sm font-bold text-[var(--color-text-primary)] outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all dark:border-[var(--color-border-subtle)] dark:bg-[var(--color-surface)]"
            />
          </div>
          {error && <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">{error}</div>}
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button type="button" onClick={handleCancel} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-black uppercase tracking-widest text-[var(--color-text-body)] hover:bg-[var(--color-surface-muted)] transition-all dark:border-[var(--color-border-subtle)]">Cancel</button>
          <button type="button" onClick={handleConfirm} className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-black uppercase tracking-widest text-white shadow-lg hover:bg-amber-600 transition-all">Confirm</button>
        </div>
      </div>
    </div>
  )
}
