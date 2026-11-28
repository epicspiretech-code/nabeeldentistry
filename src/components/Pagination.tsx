import { useState, useEffect } from 'react'

type Props = {
  page: number
  setPage: (page: number) => void
  limit: number
  setLimit: (limit: number) => void
  total: number
}

export default function Pagination({ page, setPage, limit, setLimit, total }: Props) {
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const [inputPage, setInputPage] = useState(String(page))

  useEffect(() => {
    setInputPage(String(page))
  }, [page])

  const go = () => {
    let p = parseInt(inputPage, 10)
    if (isNaN(p)) {
      setInputPage(String(page))
      return
    }
    p = Math.max(1, Math.min(p, totalPages))
    setPage(p)
    setInputPage(String(p))
  }

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--color-surface)] px-4 py-3 text-sm shadow-sm">
      <div className="flex items-center gap-3">
        <span className="text-[var(--color-text-muted)]">
          Page {page} of {totalPages} • {total} total
        </span>
        <label className="text-[var(--color-text-muted)]">Show:</label>
        <select
          value={limit}
          onChange={(e) => {
            const newLimit = Number(e.target.value)
            setLimit(newLimit)
            setPage(1)
          }}
          className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-sm text-[var(--color-text-primary)]"
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
          <option value={150}>150</option>
          <option value={500}>500</option>
        </select>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="rounded-md border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3 py-1.5 text-sm font-medium text-[var(--color-text-body)] hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          ← Prev
        </button>
        <button
          type="button"
          onClick={() => setPage(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="rounded-md border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3 py-1.5 text-sm font-medium text-[var(--color-text-body)] hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next →
        </button>
        <input
          type="number"
          min={1}
          max={totalPages}
          value={inputPage}
          onChange={(e) => setInputPage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && go()}
          className="w-14 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1.5 text-center text-sm text-[var(--color-text-primary)]"
        />
        <button
          type="button"
          onClick={go}
          className="rounded-md bg-[var(--color-primary)] px-4 py-1.5 text-sm font-medium text-white hover:bg-[var(--color-primary-dark)]"
        >
          Go
        </button>
      </div>
    </div>
  )
}
