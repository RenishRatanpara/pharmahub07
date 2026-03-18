import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Pill,
  Users,
  UserCheck,
  FileText,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react'
import Swal from 'sweetalert2'
import useStore from '../store/useStore'

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/medicines', label: 'Medicines', icon: Pill },
  { path: '/sellers', label: 'Sellers', icon: Users },
  { path: '/clients', label: 'Clients', icon: UserCheck },
  { path: '/invoices', label: 'Invoices', icon: FileText },
  { path: '/revenue', label: 'Revenue', icon: BarChart3 },
]

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const user = useStore((s) => s.user)
  const logout = useStore((s) => s.logout)

  const handleLogout = () => {
    Swal.fire({
      title: 'Logout',
      text: 'Are you sure you want to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#0d9488',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, logout',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (result.isConfirmed) {
        logout()
        navigate('/login', { replace: true })
      }
    })
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className="bg-white border-r border-slate-200 flex flex-col shrink-0 transition-all duration-300"
        style={{ width: collapsed ? 68 : 240 }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-5">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
            <img src="/favicon.svg" alt="PharmaHub" className="w-10 h-10" />
          </div>
          {!collapsed && (
            <span className="font-extrabold text-[17px] text-teal-800 tracking-tight whitespace-nowrap">
              PharmaHub
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap overflow-hidden
                ${isActive
                  ? 'bg-teal-600/10 text-teal-700 font-bold'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`
              }
            >
              <Icon size={20} className="shrink-0" />
              {!collapsed && label}
            </NavLink>
          ))}
        </nav>

        {/* User Info & Actions */}
        <div className="p-2 border-t border-slate-100 space-y-1">
          {/* User Profile */}
          {user && (
            <div className={`flex items-center gap-3 px-3.5 py-2.5 ${collapsed ? 'justify-center' : ''}`}>
              <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-700 truncate">{user.name}</div>
                  <div className="text-xs text-slate-400 truncate">{user.role}</div>
                </div>
              )}
            </div>
          )}

          {/* Collapse Toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 text-slate-500 text-sm font-medium hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!collapsed && 'Collapse'}
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-red-500 text-sm font-medium hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut size={16} className="shrink-0" />
            {!collapsed && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-50">
        <Outlet />
      </main>
    </div>
  )
}
