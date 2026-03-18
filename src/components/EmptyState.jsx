export default function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <div className="text-center py-16 px-5">
      <div className="mb-3 opacity-40 flex justify-center">
        <Icon size={44} className="text-slate-400" />
      </div>
      <div className="text-base font-semibold text-slate-500">{title}</div>
      {subtitle && <div className="text-sm text-slate-400 mt-1">{subtitle}</div>}
    </div>
  )
}
