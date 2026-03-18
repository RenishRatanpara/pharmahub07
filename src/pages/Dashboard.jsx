import { useNavigate } from 'react-router-dom'
import { Pill, Users, UserCheck, FileText, AlertTriangle, Clock, XCircle } from 'lucide-react'
import useStore from '../store/useStore'
import { fmt, fmtDate } from '../utils/helpers'

export default function Dashboard() {
  const { medicines, sellers, clients, invoices } = useStore()
  const navigate = useNavigate()

  const totalSales = invoices
    .filter((i) => i.type === 'sale')
    .reduce((s, i) => s + i.grandTotal, 0)
  const totalPurchases = invoices
    .filter((i) => i.type === 'purchase')
    .reduce((s, i) => s + i.grandTotal, 0)
  const outOfStock = medicines.filter((m) => m.stock === 0)
  const lowStock = medicines.filter((m) => m.stock > 0 && m.stock < 200)
  const today = new Date().toISOString().slice(0, 10)
  const expiredMeds = medicines.filter((m) => m.expiryDate && new Date(m.expiryDate) < new Date(today))

  const cards = [
    { label: 'Medicines', value: medicines.length, icon: Pill, color: '#0d9488', path: '/medicines' },
    { label: 'Sellers', value: sellers.length, icon: Users, color: '#6366f1', path: '/sellers' },
    { label: 'Clients', value: clients.length, icon: UserCheck, color: '#f59e0b', path: '/clients' },
    { label: 'Invoices', value: invoices.length, icon: FileText, color: '#10b981', path: '/invoices' },
  ]

  return (
    <div className="p-7 animate-fade">
      <div className="mb-7">
        <h1 className="text-2xl font-extrabold text-slate-800">Welcome back 👋</h1>
        <p className="text-slate-400 text-sm mt-1">Here's your pharmacy at a glance</p>
      </div>

      {/* Quick Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {cards.map((c) => (
          <div
            key={c.label}
            onClick={() => navigate(c.path)}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
              style={{ background: c.color + '14', color: c.color }}
            >
              <c.icon size={24} />
            </div>
            <div className="text-3xl font-extrabold text-slate-800">{c.value}</div>
            <div className="text-sm text-slate-400 font-medium mt-1">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Revenue Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-7">
        <div className="bg-gradient-to-br from-teal-600 to-teal-700 rounded-2xl p-7 text-white">
          <div className="text-sm opacity-80 font-medium">Total Sales Revenue</div>
          <div className="text-4xl font-extrabold mt-2">{fmt(totalSales)}</div>
          <div className="text-sm opacity-60 mt-2">
            {invoices.filter((i) => i.type === 'sale').length} completed sales
          </div>
        </div>
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl p-7 text-white">
          <div className="text-sm opacity-80 font-medium">Total Purchases</div>
          <div className="text-4xl font-extrabold mt-2">{fmt(totalPurchases)}</div>
          <div className="text-sm opacity-60 mt-2">
            {invoices.filter((i) => i.type === 'purchase').length} purchase orders
          </div>
        </div>
      </div>

      {/* Out of Stock Alert */}
      {outOfStock.length > 0 && (
        <div className="bg-red-50 rounded-2xl p-5 border border-red-200 mb-4">
          <div className="flex items-center gap-2 mb-3 text-red-600 font-bold text-sm">
            <XCircle size={18} /> Out of Stock ({outOfStock.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {outOfStock.map((m) => (
              <span
                key={m.id}
                className="bg-white px-3.5 py-1.5 rounded-lg text-sm font-medium text-red-800 border border-red-200"
              >
                {m.name} — <strong>0</strong> left
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Expired Medicines Alert */}
      {expiredMeds.length > 0 && (
        <div className="bg-red-50 rounded-2xl p-5 border border-red-200 mb-4">
          <div className="flex items-center gap-2 mb-3 text-red-600 font-bold text-sm">
            <Clock size={18} /> Expired Medicines ({expiredMeds.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {expiredMeds.map((m) => (
              <span
                key={m.id}
                className="bg-white px-3.5 py-1.5 rounded-lg text-sm font-medium text-red-800 border border-red-200"
              >
                {m.name} — expired {fmtDate(m.expiryDate)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200">
          <div className="flex items-center gap-2 mb-3 text-amber-600 font-bold text-sm">
            <AlertTriangle size={18} /> Low Stock Alert ({lowStock.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStock.map((m) => (
              <span
                key={m.id}
                className="bg-white px-3.5 py-1.5 rounded-lg text-sm font-medium text-amber-800 border border-amber-200"
              >
                {m.name} — <strong>{m.stock}</strong> left
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
