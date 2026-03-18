export default function StatCard({ label, value, icon: Icon, color = '#0d9488' }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: color + '14', color }}
      >
        <Icon size={22} />
      </div>
      <div>
        <div className="text-xs text-slate-400 font-medium">{label}</div>
        <div className="text-xl font-extrabold text-slate-800 mt-0.5">{value}</div>
      </div>
    </div>
  )
}
