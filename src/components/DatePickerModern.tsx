import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, ArrowRight, X } from 'lucide-react'

/* ── helpers ── */
function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function fromISO(s: string): Date | null {
  if (!s) return null
  const [y, m, d] = s.split('-').map(n => parseInt(n || '0', 10))
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}
function fmtDisplay(s: string): string {
  const d = fromISO(s)
  if (!d) return ''
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
function startOfWeek(d: Date): Date {
  const x = new Date(d); x.setDate(x.getDate() - x.getDay()); x.setHours(0, 0, 0, 0); return x
}
function addDays(d: Date, n: number): Date {
  const x = new Date(d); x.setDate(x.getDate() + n); return x
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/* ── Calendar grid ── */
function CalendarGrid({ selected, onPick, month, setMonth }: { selected: string; onPick: (v: string) => void; month: Date; setMonth: (d: Date) => void }) {
  const year = month.getFullYear()
  const mo = month.getMonth()
  const firstDay = new Date(year, mo, 1)
  const startOffset = firstDay.getDay()
  const daysInMonth = new Date(year, mo + 1, 0).getDate()
  const todayISO = toISO(new Date())

  const cells: (Date | null)[] = []
  for (let i = 0; i < startOffset; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, mo, d))
  while (cells.length % 7 !== 0) cells.push(null)

  return (
    <div className="select-none">
      {/* Month/Year header with chevrons */}
      <div className="mb-3 flex items-center justify-between">
        <button type="button" onClick={() => setMonth(new Date(year, mo - 1, 1))} className="grid h-8 w-8 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text-primary)] transition-all">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-bold text-[var(--color-text-primary)]">{MONTHS[mo]} {year}</span>
        <button type="button" onClick={() => setMonth(new Date(year, mo + 1, 1))} className="grid h-8 w-8 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text-primary)] transition-all">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Day-of-week header */}
      <div className="mb-1 grid grid-cols-7 gap-0.5">
        {DOW.map(d => (
          <div key={d} className="text-center text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">{d}</div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((d, i) => {
          if (!d) return <div key={i} />
          const iso = toISO(d)
          const isSelected = iso === selected
          const isToday = iso === todayISO
          return (
            <button key={i} type="button" onClick={() => onPick(iso)}
              className={`grid h-8 w-8 place-items-center rounded-full text-xs transition-all
                ${isSelected
                  ? 'bg-blue-600 font-bold text-white shadow-sm'
                  : isToday
                    ? 'font-bold text-blue-600 hover:bg-blue-50'
                    : 'text-[var(--color-text-body)] hover:bg-[var(--color-surface-muted)]'
                }`}>
              {d.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ── Quick-select chips ── */
type ChipKey = 'today' | 'tomorrow' | 'thisWeek' | 'nextWeek' | ''
function chipToRange(chip: ChipKey): { from: string; to: string } | null {
  const now = new Date()
  if (chip === 'today') return { from: toISO(now), to: toISO(now) }
  if (chip === 'tomorrow') { const t = addDays(now, 1); return { from: toISO(t), to: toISO(t) } }
  if (chip === 'thisWeek') { const s = startOfWeek(now); return { from: toISO(s), to: toISO(addDays(s, 6)) } }
  if (chip === 'nextWeek') { const s = addDays(startOfWeek(now), 7); return { from: toISO(s), to: toISO(addDays(s, 6)) } }
  return null
}
function detectChip(from: string, to: string): ChipKey {
  for (const c of ['today', 'tomorrow', 'thisWeek', 'nextWeek'] as ChipKey[]) {
    const r = chipToRange(c)
    if (r && r.from === from && r.to === to) return c
  }
  return ''
}

const CHIPS: { key: ChipKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'tomorrow', label: 'Tomorrow' },
  { key: 'thisWeek', label: 'This week' },
  { key: 'nextWeek', label: 'Next week' },
]

/* ── Single date picker ── */
interface DatePickerModernProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  showChips?: boolean
  align?: 'left' | 'right'
}

export default function DatePickerModern({ value, onChange, placeholder = 'Select date', showChips = false, align = 'left' }: DatePickerModernProps) {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(() => fromISO(value) || new Date())
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => { if (value) { const d = fromISO(value); if (d) setMonth(d) } }, [value])

  const activeChip: ChipKey = showChips ? detectChip(value, value) : ''

  return (
    <div className="relative w-full" ref={ref}>
      {/* Input trigger */}
      <button type="button" onClick={() => setOpen(o => !o)}
        className="flex w-full items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm transition-all hover:border-[var(--color-border-strong)] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10">
        <CalendarIcon className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
        <span className={value ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)]'}>
          {value ? fmtDisplay(value) : placeholder}
        </span>
        {value && (
          <span onClick={(e) => { e.stopPropagation(); onChange('') }} className="ml-auto grid h-5 w-5 place-items-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text-primary)]">
            <X className="h-3.5 w-3.5" />
          </span>
        )}
      </button>

      {/* Quick-select chips */}
      {showChips && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CHIPS.map(c => (
            <button key={c.key} type="button"
              onClick={() => { const r = chipToRange(c.key); if (r) { onChange(r.from); setOpen(false) } }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-all
                ${activeChip === c.key
                  ? 'bg-blue-600 text-white'
                  : 'border border-[var(--color-border)] text-[var(--color-text-body)] hover:bg-[var(--color-surface-muted)]'
                }`}>
              {c.label}
            </button>
          ))}
        </div>
      )}

      {/* Calendar popover */}
      {open && (
        <div className={`absolute z-[100] mt-1 w-64 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-xl ${align === 'right' ? 'right-0' : 'left-0'}`}>
          <CalendarGrid selected={value} onPick={(v) => { onChange(v); setOpen(false) }} month={month} setMonth={setMonth} />
        </div>
      )}
    </div>
  )
}

/* ── Range picker ── */
interface DateRangePickerProps {
  from: string
  to: string
  onFromChange: (v: string) => void
  onToChange: (v: string) => void
  showChips?: boolean
}

DatePickerModern.Range = function DateRangePicker({ from, to, onFromChange, onToChange, showChips = true }: DateRangePickerProps) {
  const [openFrom, setOpenFrom] = useState(false)
  const [openTo, setOpenTo] = useState(false)
  const [monthFrom, setMonthFrom] = useState(() => fromISO(from) || new Date())
  const [monthTo, setMonthTo] = useState(() => fromISO(to) || new Date())
  const refFrom = useRef<HTMLDivElement>(null)
  const refTo = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (refFrom.current && !refFrom.current.contains(e.target as Node)) setOpenFrom(false)
      if (refTo.current && !refTo.current.contains(e.target as Node)) setOpenTo(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => { if (from) { const d = fromISO(from); if (d) setMonthFrom(d) } }, [from])
  useEffect(() => { if (to) { const d = fromISO(to); if (d) setMonthTo(d) } }, [to])

  const activeChip: ChipKey = showChips ? detectChip(from, to) : ''

  return (
    <div className="w-full">
      <div className="flex items-end gap-2">
        {/* Start date */}
        <div className="relative flex-1" ref={refFrom}>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Start date</label>
          <button type="button" onClick={() => { setOpenFrom(o => !o); setOpenTo(false) }}
            className="flex w-full items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm transition-all hover:border-[var(--color-border-strong)] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10">
            <CalendarIcon className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
            <span className={from ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)]'}>
              {from ? fmtDisplay(from) : 'Start date'}
            </span>
          </button>
          {openFrom && (
            <div className="absolute z-[100] mt-1 w-64 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-xl">
              <CalendarGrid selected={from} onPick={(v) => { onFromChange(v); setOpenFrom(false) }} month={monthFrom} setMonth={setMonthFrom} />
            </div>
          )}
        </div>

        {/* Arrow connector */}
        <ArrowRight className="mb-2.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />

        {/* End date */}
        <div className="relative flex-1" ref={refTo}>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">End date</label>
          <button type="button" onClick={() => { setOpenTo(o => !o); setOpenFrom(false) }}
            className="flex w-full items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm transition-all hover:border-[var(--color-border-strong)] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10">
            <CalendarIcon className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
            <span className={to ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)]'}>
              {to ? fmtDisplay(to) : 'End date'}
            </span>
          </button>
          {openTo && (
            <div className="absolute z-[100] mt-1 w-64 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-xl">
              <CalendarGrid selected={to} onPick={(v) => { onToChange(v); setOpenTo(false) }} month={monthTo} setMonth={setMonthTo} />
            </div>
          )}
        </div>

      </div>

      {/* Quick-select chips */}
      {showChips && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CHIPS.map(c => (
            <button key={c.key} type="button"
              onClick={() => { const r = chipToRange(c.key); if (r) { onFromChange(r.from); onToChange(r.to) } }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-all
                ${activeChip === c.key
                  ? 'bg-blue-600 text-white'
                  : 'border border-[var(--color-border)] text-[var(--color-text-body)] hover:bg-[var(--color-surface-muted)]'
                }`}>
              {c.label}
            </button>
          ))}
        </div>
      )}

    </div>
  )
}
