import { useState, useMemo } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { Plus, Search, Pencil, Trash2, Check, Users, Phone, Mail, MapPin } from 'lucide-react'
import useStore from '../store/useStore'
import PageHeader from '../components/PageHeader'
import Badge from '../components/Badge'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

const EMPTY_FORM = { name: '', phone: '', email: '', address: '' }

const validationSchema = Yup.object({
  name: Yup.string().required('Name is required'),
  phone: Yup.string().required('Phone is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  address: Yup.string().required('Address is required'),
})

export default function EntityPage({ type }) {
  const store = useStore()
  const isSeller = type === 'seller'
  const entities = isSeller ? store.sellers : store.clients
  const addEntity = isSeller ? store.addSeller : store.addClient
  const updateEntity = isSeller ? store.updateSeller : store.updateClient
  const deleteEntity = isSeller ? store.deleteSeller : store.deleteClient

  const label = isSeller ? 'Seller' : 'Client'
  const labelPlural = isSeller ? 'Sellers' : 'Clients'
  const color = isSeller ? '#6366f1' : '#0d9488'

  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [current, setCurrent] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return entities.filter(
      (e) => e.name.toLowerCase().includes(q) || (e.email || '').toLowerCase().includes(q)
    )
  }, [entities, search])

  const formik = useFormik({
    initialValues: EMPTY_FORM,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      if (modal === 'add') await addEntity(values)
      else await updateEntity({ ...values, id: current.id })
      setModal(null)
    },
  })

  const openAdd = () => { formik.resetForm({ values: EMPTY_FORM }); setModal('add') }
  const openEdit = (e) => { formik.resetForm({ values: { ...e } }); setCurrent(e); setModal('edit') }

  const handleDelete = async () => {
    await deleteEntity(deleteId)
    setDeleteId(null)
  }

  const inputClass = (field) =>
    `w-full px-3.5 py-2.5 rounded-xl border ${formik.touched[field] && formik.errors[field] ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50'} text-sm`

  return (
    <div className="p-7 animate-fade">
      <PageHeader title={labelPlural} subtitle={`Manage your ${labelPlural.toLowerCase()}`} />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            placeholder={`Search ${labelPlural.toLowerCase()}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white transition-colors"
          />
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all cursor-pointer"
        >
          <Plus size={16} /> Add {label}
        </button>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100">
          <EmptyState icon={Users} title={`No ${labelPlural.toLowerCase()} found`} subtitle={`Add your first ${label.toLowerCase()}`} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((e) => (
            <div
              key={e.id}
              className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-base shrink-0"
                    style={{ background: color + '14', color }}
                  >
                    {e.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-[15px] text-slate-800">{e.name}</div>
                    <Badge color={color}>{label}</Badge>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(e)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-teal-100 text-teal-600 transition-colors cursor-pointer"><Pencil size={15} /></button>
                  <button onClick={() => setDeleteId(e.id)} className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors cursor-pointer"><Trash2 size={15} /></button>
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-500">
                <div className="flex items-center gap-2"><Phone size={14} className="text-slate-400 shrink-0" /> {e.phone}</div>
                <div className="flex items-center gap-2"><Mail size={14} className="text-slate-400 shrink-0" /> {e.email}</div>
                <div className="flex items-start gap-2"><MapPin size={14} className="text-slate-400 shrink-0 mt-0.5" /> {e.address}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal title={`${modal === 'add' ? 'Add New' : 'Edit'} ${label}`} onClose={() => setModal(null)}>
          <form onSubmit={formik.handleSubmit}>
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Name <span className="text-red-500">*</span></label>
                <input className={inputClass('name')} name="name" value={formik.values.name} onChange={formik.handleChange} onBlur={formik.handleBlur} placeholder={`${label} name`} />
                {formik.touched.name && formik.errors.name && <p className="text-red-500 text-xs mt-1">{formik.errors.name}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Phone <span className="text-red-500">*</span></label>
                  <input className={inputClass('phone')} name="phone" value={formik.values.phone} onChange={formik.handleChange} onBlur={formik.handleBlur} placeholder="+91 98765 43210" />
                  {formik.touched.phone && formik.errors.phone && <p className="text-red-500 text-xs mt-1">{formik.errors.phone}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Email <span className="text-red-500">*</span></label>
                  <input type="email" className={inputClass('email')} name="email" value={formik.values.email} onChange={formik.handleChange} onBlur={formik.handleBlur} placeholder="email@example.com" />
                  {formik.touched.email && formik.errors.email && <p className="text-red-500 text-xs mt-1">{formik.errors.email}</p>}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Address <span className="text-red-500">*</span></label>
                <input className={inputClass('address')} name="address" value={formik.values.address} onChange={formik.handleChange} onBlur={formik.handleBlur} placeholder="Full address" />
                {formik.touched.address && formik.errors.address && <p className="text-red-500 text-xs mt-1">{formik.errors.address}</p>}
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-slate-100">
              <button type="button" onClick={() => setModal(null)} className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-semibold text-sm hover:bg-slate-200 transition-colors cursor-pointer">Cancel</button>
              <button type="submit" className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50">
                <Check size={16} /> {modal === 'add' ? `Add ${label}` : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteId && <ConfirmDialog message={`This ${label.toLowerCase()} will be permanently removed.`} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />}
    </div>
  )
}
