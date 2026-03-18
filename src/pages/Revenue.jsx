import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'
import { TrendingUp, DollarSign, Package, AlertTriangle, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import useStore from '../store/useStore'
import { fmt, fmtDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Badge from '../components/Badge'

const COLORS = ['#0d9488', '#10b981', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4']

export default function Revenue() {
  const { invoices, medicines } = useStore()

  const totalSales = invoices.filter((i) => i.type === 'sale').reduce((s, i) => s + i.grandTotal, 0)
  const totalPurchases = invoices.filter((i) => i.type === 'purchase').reduce((s, i) => s + i.grandTotal, 0)
  const revenue = totalSales - totalPurchases
  const pendingAmount = invoices.filter((i) => i.status === 'pending').reduce((s, i) => s + i.grandTotal, 0)
  const margin = totalSales > 0 ? ((revenue / totalSales) * 100).toFixed(1) : 0

  // Monthly data for bar chart
  const monthlyData = useMemo(() => {
    const map = {}
    invoices.forEach((inv) => {
      const m = inv.date.slice(0, 7)
      if (!map[m]) map[m] = { month: m, Sales: 0, Purchases: 0 }
      if (inv.type === 'sale') map[m].Sales += inv.grandTotal
      else map[m].Purchases += inv.grandTotal
    })
    return Object.values(map)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((d) => ({
        ...d,
        name: new Date(d.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      }))
  }, [invoices])

  // Top medicines for pie
  const topMeds = useMemo(() => {
    const map = {}
    invoices.filter((i) => i.type === 'sale').forEach((inv) => {
      inv.items.forEach((it) => {
        if (!map[it.name]) map[it.name] = { name: it.name, value: 0, qty: 0 }
        map[it.name].value += it.total || 0
        map[it.name].qty += parseFloat(it.qty) || 0
      })
    })
    return Object.values(map).sort((a, b) => b.value - a.value).slice(0, 6)
  }, [invoices])

  // Category breakdown
  const categoryData = useMemo(() => {
    const map = {}
    invoices.filter((i) => i.type === 'sale').forEach((inv) => {
      inv.items.forEach((it) => {
        const med = medicines.find((m) => m.id === it.medicineId)
        const cat = med?.category || 'Other'
        if (!map[cat]) map[cat] = { name: cat, value: 0 }
        map[cat].value += it.total || 0
      })
    })
    return Object.values(map).sort((a, b) => b.value - a.value)
  }, [invoices, medicines])

  const kpis = [
    { label: 'Net Revenue', value: fmt(revenue), sub: `${margin}% margin`, color: revenue >= 0 ? '#10b981' : '#ef4444', icon: TrendingUp },
    { label: 'Total Sales', value: fmt(totalSales), sub: `${invoices.filter((i) => i.type === 'sale').length} invoices`, color: '#10b981', icon: DollarSign },
    { label: 'Total Purchases', value: fmt(totalPurchases), sub: `${invoices.filter((i) => i.type === 'purchase').length} invoices`, color: '#f59e0b', icon: Package },
    { label: 'Pending Amount', value: fmt(pendingAmount), sub: `${invoices.filter((i) => i.status === 'pending').length} unpaid`, color: '#ef4444', icon: AlertTriangle },
  ]

  return (
    <div className="p-7 animate-fade">
      <PageHeader title="Revenue Report" subtitle="Financial overview and analytics" />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {kpis.map((k) => (
          <div key={k.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <div className="flex justify-between items-start mb-3">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{k.label}</span>
              <k.icon size={18} style={{ color: k.color, opacity: 0.6 }} />
            </div>
            <div className="text-2xl font-extrabold" style={{ color: k.color }}>{k.value}</div>
            <div className="text-xs text-slate-400 mt-1.5">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-7">
        {/* Monthly Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-base font-bold text-slate-800 mb-5">Monthly Sales vs Purchases</h3>
          {monthlyData.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-sm">No data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(v) => fmt(v)} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: 13 }}
                  formatter={(v) => [fmt(v)]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Sales" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Purchases" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category Pie */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-base font-bold text-slate-800 mb-5">Sales by Category</h3>
          {categoryData.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-sm">No data available</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={categoryData} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
                    formatter={(v) => [fmt(v)]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {categoryData.map((c, i) => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-slate-600 font-medium">{c.name}</span>
                    </div>
                    <span className="font-bold text-slate-700">{fmt(c.value)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Row: Top Medicines & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Selling Medicines */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-base font-bold text-slate-800 mb-5">Top Selling Medicines</h3>
          {topMeds.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">No sales data yet</div>
          ) : (
            <div className="space-y-4">
              {topMeds.map((m, i) => {
                const maxRev = topMeds[0]?.value || 1
                return (
                  <div key={m.name}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-semibold text-slate-700">
                        <span className="text-slate-400 mr-1.5">#{i + 1}</span>{m.name}
                      </span>
                      <span className="font-bold text-teal-700">{fmt(m.value)}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(m.value / maxRev) * 100}%`,
                          background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i + 1) % COLORS.length]})`,
                        }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">{m.qty} units sold</div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-base font-bold text-slate-800 mb-5">Recent Transactions</h3>
          {invoices.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">No transactions yet</div>
          ) : (
            <div className="space-y-0">
              {[...invoices]
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 8)
                .map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold ${
                        inv.type === 'sale' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                      }`}>
                        {inv.type === 'sale' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-700">{inv.entityName}</div>
                        <div className="text-xs text-slate-400">{fmtDate(inv.date)} · {inv.items.length} items</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-bold ${inv.type === 'sale' ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {inv.type === 'sale' ? '+' : '-'}{fmt(inv.grandTotal)}
                      </div>
                      <Badge color={inv.status === 'paid' ? '#10b981' : '#ef4444'}>{inv.status}</Badge>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
