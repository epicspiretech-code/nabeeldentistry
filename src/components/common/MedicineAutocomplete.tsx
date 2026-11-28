import { useEffect, useRef, useState } from 'react'
import { hospitalApi } from '../../utils/api'

interface Props {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
  onBlurValue?: (v: string) => void
}

export default function MedicineAutocomplete({
  value,
  onChange,
  placeholder = 'Search medicine...',
  className = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10',
  onBlurValue,
}: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [active, setActive] = useState(0)
  const [loading, setLoading] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current) return
      if (!wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
        onBlurValue?.(value)
      }
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [value, onBlurValue])

  useEffect(() => {
    if (open && listRef.current) {
      const activeEl = listRef.current.children[active] as HTMLElement
      if (activeEl) activeEl.scrollIntoView({ block: 'nearest' })
    }
  }, [active, open])

  const fetchSuggestions = (q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const res: any = await hospitalApi.searchMedicineNames({ q, limit: 50 })
        setSuggestions(res?.names || [])
        setActive(0)
      } catch {
        setSuggestions([])
      } finally {
        setLoading(false)
      }
    }, 250)
  }

  const handleFocus = () => {
    setOpen(true)
    setQuery(value || '')
    fetchSuggestions(value || '')
  }

  const handleChange = (v: string) => {
    setQuery(v)
    onChange(v)
    setOpen(true)
    fetchSuggestions(v)
  }

  const choose = (s: string) => {
    onChange(s)
    setQuery(s)
    setOpen(false)
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((a) => Math.min(suggestions.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter' && open && suggestions[active]) {
      e.preventDefault()
      choose(suggestions[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative" ref={wrapRef}>
      <input
        ref={inputRef}
        value={open ? query : (value || '')}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={handleFocus}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className={className}
        autoComplete="off"
      />
      {open && (
        <div
          ref={listRef}
          className="absolute z-30 mt-1 max-h-56 w-full overflow-auto rounded-md border border-slate-200 bg-white shadow-lg ring-1 ring-black/5"
        >
          {loading ? (
            <div className="px-3 py-2 text-sm text-slate-400">Loading...</div>
          ) : suggestions.length === 0 ? (
            <div className="px-3 py-2 text-sm text-slate-400">No results found</div>
          ) : (
            suggestions.map((s, i) => (
              <div
                key={`${s}-${i}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(s)}
                className={`cursor-pointer px-3 py-2 text-sm ${
                  i === active
                    ? 'bg-blue-50 font-medium text-blue-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {s}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
