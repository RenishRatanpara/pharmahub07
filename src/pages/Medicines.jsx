import { useState, useMemo } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import {
  Plus, Search, Eye, Pencil, Trash2, Check, Pill, Package, AlertTriangle, IndianRupee, Clock, XCircle,
} from 'lucide-react'
import useStore from '../store/useStore'
import { fmt, fmtDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import Badge from '../components/Badge'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

const EMPTY_FORM = { name: '', category: '', price: '', stock: '', manufacturer: '', expiryDate: '' }

const validationSchema = Yup.object({
  name: Yup.string().required('Medicine name is required'),
  category: Yup.string().required('Category is required'),
  manufacturer: Yup.string().required('Manufacturer is required'),
  price: Yup.number().typeError('Must be a number').positive('Must be positive').required('Price is required'),
  stock: Yup.number().typeError('Must be a number').integer('Must be a whole number').min(0, 'Cannot be negative').required('Stock is required'),
  expiryDate: Yup.string().required('Expiry date is required'),
})

export default function Medicines() {
  const { medicines, addMedicine, updateMedicine, deleteMedicine } = useStore()
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null) // 'add' | 'edit' | 'view'
  const [current, setCurrent] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  const today = new Date().toISOString().slice(0, 10)
  const isExpired = (m) => m.expiryDate && new Date(m.expiryDate) < new Date(today)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    const list = medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q)
    )
    return list.sort((a, b) => {
      const priorityOf = (m) => (m.stock === 0 ? 0 : isExpired(m) ? 1 : 2)
      return priorityOf(a) - priorityOf(b)
    })
  }, [medicines, search])

  const categories = [...new Set(medicines.map((m) => m.category))]
  const outOfStock = medicines.filter((m) => m.stock === 0).length
  const lowStock = medicines.filter((m) => m.stock > 0 && m.stock < 200).length
  const totalValue = medicines.reduce((s, m) => s + m.price * m.stock, 0)
  const expiredCount = medicines.filter(isExpired).length

  const formik = useFormik({
    initialValues: EMPTY_FORM,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      const data = {
        ...values,
        price: parseFloat(values.price) || 0,
        stock: parseInt(values.stock) || 0,
      }
      if (modal === 'add') {
        await addMedicine(data)
      } else {
        await updateMedicine({ ...data, id: current.id })
      }
      setModal(null)
    },
  })

  const openAdd = () => { formik.resetForm({ values: EMPTY_FORM }); setModal('add') }
  const openEdit = (m) => { formik.resetForm({ values: { ...m, price: String(m.price), stock: String(m.stock) } }); setCurrent(m); setModal('edit') }
  const openView = (m) => { setCurrent(m); setModal('view') }

  const handleDelete = async () => {
    await deleteMedicine(deleteId)
    setDeleteId(null)
  }

  const inputClass = (field) =>
    `w-full px-3.5 py-2.5 rounded-xl border ${formik.touched[field] && formik.errors[field] ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50'} text-sm`

  return (
    <div className="p-7 animate-fade">
      <PageHeader title="Medicines" subtitle="Manage your pharmacy inventory" />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-7">
        <StatCard label="Total Medicines" value={medicines.length} icon={Pill} color="#0d9488" />
        <StatCard label="Categories" value={categories.length} icon={Package} color="#6366f1" />
        <StatCard label="Out of Stock" value={outOfStock} icon={XCircle} color="#ef4444" />
        <StatCard label="Low Stock" value={lowStock} icon={AlertTriangle} color="#f59e0b" />
        <StatCard label="Expired" value={expiredCount} icon={Clock} color="#dc2626" />
        <StatCard label="Inventory Value" value={fmt(totalValue)} icon={IndianRupee} color="#10b981" />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            placeholder="Search medicines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white transition-colors"
          />
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all cursor-pointer"
        >
          <Plus size={16} /> Add Medicine
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                {['Name', 'Category', 'Price', 'Stock', 'Manufacturer', 'Expiry', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState icon={Pill} title="No medicines found" subtitle="Add your first medicine or adjust your search" />
                  </td>
                </tr>
              ) : filtered.map((m) => (
                    <tr key={m.id} className={`border-b transition-colors ${m.stock === 0 ? 'bg-red-50/60 border-red-100 hover:bg-red-50' : isExpired(m) ? 'bg-red-50/40 border-red-100 hover:bg-red-50' : 'border-slate-50 hover:bg-teal-50/30'}`}>
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {m.name}
                        {m.stock === 0 && <span className="ml-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-600"><XCircle size={10} />Out of Stock</span>}
                        {isExpired(m) && <span className="ml-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-600"><AlertTriangle size={10} />Expired</span>}
                      </td>
                      <td className="px-4 py-3"><Badge color="#6366f1">{m.category}</Badge></td>
                      <td className="px-4 py-3 font-semibold text-teal-700">{fmt(m.price)}</td>
                      <td className="px-4 py-3">
                        <span className={`font-bold ${m.stock === 0 ? 'text-red-500' : m.stock < 200 ? 'text-amber-500' : 'text-emerald-600'}`}>{m.stock === 0 ? 'Out of Stock' : m.stock}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{m.manufacturer}</td>
                      <td className={`px-4 py-3 whitespace-nowrap font-medium ${isExpired(m) ? 'text-red-500' : 'text-slate-500'}`}>{fmtDate(m.expiryDate)}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => openView(m)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 text-indigo-500 transition-colors cursor-pointer"><Eye size={15} /></button>
                          <button onClick={() => openEdit(m)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-teal-100 text-teal-600 transition-colors cursor-pointer"><Pencil size={15} /></button>
                          <button onClick={() => setDeleteId(m.id)} className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors cursor-pointer"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add New Medicine' : 'Edit Medicine'} onClose={() => setModal(null)}>
          <form onSubmit={formik.handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1">Medicine Name <span className="text-red-500">*</span></label>
                <input className={inputClass('name')} name="name" value={formik.values.name} onChange={formik.handleChange} onBlur={formik.handleBlur} placeholder="e.g. Amoxicillin 500mg" />
                {formik.touched.name && formik.errors.name && <p className="text-red-500 text-xs mt-1">{formik.errors.name}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Category <span className="text-red-500">*</span></label>
                <input className={inputClass('category')} name="category" value={formik.values.category} onChange={formik.handleChange} onBlur={formik.handleBlur} placeholder="e.g. Antibiotic" />
                {formik.touched.category && formik.errors.category && <p className="text-red-500 text-xs mt-1">{formik.errors.category}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Manufacturer <span className="text-red-500">*</span></label>
                <input className={inputClass('manufacturer')} name="manufacturer" value={formik.values.manufacturer} onChange={formik.handleChange} onBlur={formik.handleBlur} placeholder="e.g. PharmaCorp" />
                {formik.touched.manufacturer && formik.errors.manufacturer && <p className="text-red-500 text-xs mt-1">{formik.errors.manufacturer}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Price (₹) <span className="text-red-500">*</span></label>
                <input type="number" step="0.01" className={inputClass('price')} name="price" value={formik.values.price} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                {formik.touched.price && formik.errors.price && <p className="text-red-500 text-xs mt-1">{formik.errors.price}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Stock Qty <span className="text-red-500">*</span></label>
                <input type="number" className={inputClass('stock')} name="stock" value={formik.values.stock} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                {formik.touched.stock && formik.errors.stock && <p className="text-red-500 text-xs mt-1">{formik.errors.stock}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Expiry Date <span className="text-red-500">*</span></label>
                <input type="date" className={inputClass('expiryDate')} name="expiryDate" value={formik.values.expiryDate} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                {formik.touched.expiryDate && formik.errors.expiryDate && <p className="text-red-500 text-xs mt-1">{formik.errors.expiryDate}</p>}
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-slate-100">
              <button type="button" onClick={() => setModal(null)} className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-semibold text-sm hover:bg-slate-200 transition-colors cursor-pointer">Cancel</button>
              <button type="submit" className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50">
                <Check size={16} /> {modal === 'add' ? 'Add Medicine' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* View Modal */}
      {modal === 'view' && current && (
        <Modal title="Medicine Details" onClose={() => setModal(null)}>
          <div className="bg-slate-50 rounded-xl p-5 space-y-0">
            {[
              ['Name', current.name],
              ['Category', current.category],
              ['Price', fmt(current.price)],
              ['Stock', current.stock],
              ['Manufacturer', current.manufacturer],
              ['Expiry Date', fmtDate(current.expiryDate)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-3 border-b border-slate-200 last:border-0">
                <span className="text-sm text-slate-500 font-medium">{k}</span>
                <span className="text-sm text-slate-800 font-semibold">{v}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* Delete Confirm */}
      {deleteId && <ConfirmDialog message="This medicine will be permanently removed." onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />}
    </div>
  )
}
