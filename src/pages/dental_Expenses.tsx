import { useEffect, useState } from 'react'
import { Wallet, Plus, Edit, Trash2 } from 'lucide-react'
import type { DeptConfig } from './dental_types'
import { dentalApi } from '../utils/api'

export function DeptExpenses({ api, deptName, basePath: _basePath, accent }: DeptConfig) {
  const [expenses, setExpenses] = useState<any[]>([])
  const [totalAmount, setTotalAmount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [categoryFilter, setCategoryFilter] = useState('')
  const [form, setForm] = useState({ title: '', category: '', amount: '', date: new Date().toISOString().slice(0, 10), paymentMethod: '', paidTo: '', receivedBy: '', notes: '' })

  const refresh = async () => {
    setLoading(true)
    try {
      const params: any = {}
      if (categoryFilter) params.category = categoryFilter
      const res = await api.listExpenses(params)
      setExpenses(res?.items || [])
      setTotalAmount(res?.totalAmount || 0)
    } catch { setExpenses([]); setTotalAmount(0) }
    finally { setLoading(false) }
  }

  useEffect(() => { refresh() }, [categoryFilter])

  const save = async () => {
    if (!form.title.trim()) return alert('Title is required')
    if (!form.amount) return alert('Amount is required')
    if (!form.date) return alert('Date is required')
    try {
      const data = { ...form, amount: Number(form.amount) }
      if (editing) { await api.updateExpense(editing._id, data) } else { await api.createExpense(data) }
      setForm({ title: '', category: '', amount: '', date: new Date().toISOString().slice(0, 10), paymentMethod: '', paidTo: '', receivedBy: '', notes: '' })
      setEditing(null)
      setShowForm(false)
      refresh()
    } catch (e: any) { alert(e?.message || 'Failed') }
  }

  const editExpense = (e: any) => {
    setEditing(e)
    setForm({ title: e.title || '', category: e.category || '', amount: String(e.amount || ''), date: e.date || '', paymentMethod: e.paymentMethod || '', paidTo: e.paidTo || '', receivedBy: e.receivedBy || '', notes: e.notes || '' })
    setShowForm(true)
  }

  const remove = async (id: string) => {
    if (!confirm('Delete this expense?')) return
    try { await api.deleteExpense(id); refresh() } catch {}
  }

  const categories = ['salary', 'rent', 'utilities', 'supplies', 'equipment', 'maintenance', 'marketing', 'miscellaneous']

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${accent}-600 shadow-lg shadow-${accent}-600/30`}>
            <Wallet className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{deptName} Expenses</h1>
            <p className="text-sm text-slate-500">Track and manage department expenses</p>
          </div>
        </div>
        <button onClick={() => { setEditing(null); setForm({ title: '', category: '', amount: '', date: new Date().toISOString().slice(0, 10), paymentMethod: '', paidTo: '', receivedBy: '', notes: '' }); setShowForm(!showForm) }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700 shadow-lg shadow-${accent}-600/30`}>
          <Plus className="h-4 w-4" /> Add Expense
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          <div className="text-xs text-slate-400 font-semibold uppercase">Total Expenses</div>
          <div className="text-2xl font-bold text-slate-800 mt-1">Rs. {totalAmount.toLocaleString()}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
          <div className="text-xs text-slate-400 font-semibold uppercase mb-1.5">Filter by Category</div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
            className={`w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
            <option value="">All categories</option>
            {categories.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>
      </div>

      {showForm && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <h2 className="font-bold text-slate-800">{editing ? 'Edit Expense' : 'Add Expense'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Title *</label>
              <input type="text" value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Amount (Rs.) *</label>
              <input type="number" value={form.amount} onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date *</label>
              <input type="date" value={form.date} onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label>
              <select value={form.category} onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
                <option value="">Select category</option>
                {categories.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Payment Method</label>
              <select value={form.paymentMethod} onChange={(e) => setForm(f => ({ ...f, paymentMethod: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`}>
                <option value="">Select method</option>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="transfer">Transfer</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Paid To</label>
              <input type="text" value={form.paidTo} onChange={(e) => setForm(f => ({ ...f, paidTo: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Received By</label>
              <input type="text" value={form.receivedBy} onChange={(e) => setForm(f => ({ ...f, receivedBy: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Notes</label>
              <input type="text" value={form.notes} onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-${accent}-500`} />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={save} className={`px-5 py-2.5 rounded-xl bg-${accent}-600 text-white text-sm font-semibold hover:bg-${accent}-700`}>{editing ? 'Update' : 'Save'}</button>
            <button onClick={() => { setShowForm(false); setEditing(null) }} className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200">Cancel</button>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="divide-y divide-slate-50">
          {loading ? (
            <div className="px-5 py-8 text-center text-slate-400 text-sm">Loading...</div>
          ) : expenses.length === 0 ? (
            <div className="px-5 py-8 text-center text-slate-400 text-sm">No expenses found</div>
          ) : (
            expenses.map((e: any) => (
              <div key={e._id} className="flex items-center gap-4 px-5 py-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${accent}-50 text-${accent}-600`}>
                  <Wallet className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-800 truncate">{e.title}</div>
                  <div className="text-xs text-slate-400">
                    {e.date} {e.category ? `• ${e.category}` : ''} {e.paidTo ? `• Paid to: ${e.paidTo}` : ''} {e.paymentMethod ? `• ${e.paymentMethod}` : ''}
                  </div>
                </div>
                <div className="font-bold text-slate-800 text-sm">Rs. {Number(e.amount).toLocaleString()}</div>
                <button onClick={() => editExpense(e)} className="text-slate-300 hover:text-slate-600"><Edit className="h-4 w-4" /></button>
                <button onClick={() => remove(e._id)} className="text-slate-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default function Dental_Expenses() {
  return <DeptExpenses api={dentalApi} deptName="Dental" basePath="/hospital/dental" accent="blue" />
}
