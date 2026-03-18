export default function Badge({ children, color = '#0d9488' }) {
  return (
    <span
      className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide"
      style={{ background: color + '18', color }}
    >
      {children}
    </span>
  )
}
