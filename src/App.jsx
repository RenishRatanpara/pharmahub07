import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import useStore from './store/useStore'
import Layout from './layouts/Layout'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'
import Medicines from './pages/Medicines'
import EntityPage from './pages/EntityPage'
import Invoices from './pages/Invoices'
import Revenue from './pages/Revenue'

export default function App() {
  const loading = useStore((s) => s.loading)
  const isAuthenticated = useStore((s) => s.isAuthenticated)
  const init = useStore((s) => s.init)

  useEffect(() => {
    init()
  }, [init])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-teal-600 rounded-full animate-spin mx-auto mb-4" />
          <div className="text-slate-500 font-semibold">Loading PharmaHub...</div>
        </div>
      </div>
    )
  }

  return (
    <>
    <Toaster position="top-right" richColors closeButton />
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/medicines" element={<Medicines />} />
        <Route path="/sellers" element={<EntityPage type="seller" />} />
        <Route path="/clients" element={<EntityPage type="client" />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/revenue" element={<Revenue />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  )
}
