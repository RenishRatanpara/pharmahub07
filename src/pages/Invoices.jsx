import { useState, useMemo } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { Plus, Eye, Trash2, Check, X, FileText, Download, AlertTriangle } from 'lucide-react'
import Swal from 'sweetalert2'
import useStore from '../store/useStore'
import { fmt, fmtDate } from '../utils/helpers'
import PageHeader from '../components/PageHeader'
import Badge from '../components/Badge'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import generateInvoicePdf from '../utils/generateInvoicePdf'

const validationSchema = Yup.object({
  type: Yup.string().required('Type is required'),
  entityId: Yup.string().required('Please select a seller/client'),
  date: Yup.string().required('Date is required'),
  items: Yup.array().min(1, 'At least one item is required'),
  discount: Yup.number().typeError('Must be a number').min(0, 'Cannot be negative'),
})

export default function Invoices() {
  const { invoices, medicines, sellers, clients, addInvoice, updateInvoice, deleteInvoice } = useStore()
  const [filter, setFilter] = useState('all')
  const [modal, setModal] = useState(null) // 'create' | 'view'
  const [viewInv, setViewInv] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  const filtered = useMemo(() => {
    if (filter === 'all') return invoices
    return invoices.filter((i) => i.type === filter)
  }, [invoices, filter])

  const formik = useFormik({
    initialValues: { type: 'sale', entityId: '', date: '', items: [], discount: 0 },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      const ents = values.type === 'purchase' ? sellers : clients
      const entity = ents.find((e) => e.id === values.entityId)
      const items = values.items.map((it) => ({ ...it, total: (parseFloat(it.qty) || 0) * (parseFloat(it.price) || 0) }))
      const subtotal = items.reduce((s, it) => s + (it.total || 0), 0)
      const tax = subtotal * 0.08
      const discount = parseFloat(values.discount) || 0
      await addInvoice({
        type: values.type,
        entityId: values.entityId,
        entityName: entity?.name || 'Unknown',
        date: values.date,
        status: 'pending',
        items,
        subtotal,
        tax,
        discount,
        grandTotal: subtotal + tax - discount,
      })
      setModal(null)
    },
  })

  const entities = formik.values.type === 'purchase' ? sellers : clients

  const addItem = () => formik.setFieldValue('items', [...formik.values.items, { medicineId: '', qty: 1, price: 0, name: '', total: 0 }])
  const removeItem = (i) => formik.setFieldValue('items', formik.values.items.filter((_, idx) => idx !== i))

  const updateItem = (i, field, val) => {
    const items = [...formik.values.items]
    items[i] = { ...items[i], [field]: val }
    if (field === 'medicineId') {
      const med = medicines.find((m) => m.id === val)
      if (med) { items[i].price = med.price; items[i].name = med.name; items[i].expiryDate = med.expiryDate; items[i].stock = med.stock }
    }
    items[i].total = (parseFloat(items[i].qty) || 0) * (parseFloat(items[i].price) || 0)
    formik.setFieldValue('items', items)
  }

  const isExpired = (expiryDate) => {
    if (!expiryDate) return false
    const invoiceDate = formik.values.date || new Date().toISOString().slice(0, 10)
    return new Date(expiryDate) < new Date(invoiceDate)
  }

  const hasExpiredItems = formik.values.items.some((it) => isExpired(it.expiryDate))

  const isOverStock = (it) => formik.values.type === 'sale' && it.medicineId && it.stock != null && (parseInt(it.qty) || 0) > it.stock
  const hasOverStockItems = formik.values.items.some(isOverStock)

  const calcTotals = () => {
    const subtotal = formik.values.items.reduce((s, it) => s + (it.total || 0), 0)
    const tax = subtotal * 0.08
    const discount = parseFloat(formik.values.discount) || 0
    return { subtotal, tax, discount, grandTotal: subtotal + tax - discount }
  }

  const openCreate = () => {
    formik.resetForm({ values: { type: 'sale', entityId: '', date: new Date().toISOString().slice(0, 10), items: [], discount: 0 } })
    setModal('create')
  }

  const toggleStatus = async (inv) => {
    const newStatus = inv.status === 'paid' ? 'pending' : 'paid'
    const result = await Swal.fire({
      title: 'Change Invoice Status?',
      text: `Mark this invoice as "${newStatus}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: newStatus === 'paid' ? '#10b981' : '#f59e0b',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: newStatus === 'paid' ? 'Yes, mark as Paid' : 'Yes, mark as Pending',
    })
    if (result.isConfirmed) {
      await updateInvoice({ ...inv, status: newStatus })
      Swal.fire({ title: 'Updated!', text: `Invoice marked as ${newStatus}.`, icon: 'success', timer: 1500, showConfirmButton: false })
    }
  }

  const handleDelete = async () => {
    await deleteInvoice(deleteId)
    setDeleteId(null)
  }

  const totals = modal === 'create' ? calcTotals() : {}
  const stats = [
    { label: 'Total', value: invoices.length, color: '#6366f1' },
    { label: 'Purchases', value: invoices.filter((i) => i.type === 'purchase').length, color: '#f59e0b' },
    { label: 'Sales', value: invoices.filter((i) => i.type === 'sale').length, color: '#10b981' },
    { label: 'Pending', value: invoices.filter((i) => i.status === 'pending').length, color: '#ef4444' },
  ]

  const selectClass = (field) =>
    `w-full px-3 py-2.5 rounded-xl border ${formik.touched[field] && formik.errors[field] ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50'} text-sm`

  return (
    <div className="p-7 animate-fade">
      <PageHeader title="Invoices" subtitle="Manage purchase and sale invoices" />

      {/* Mini Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-7">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <div className="text-xs text-slate-400 font-medium">{s.label}</div>
            <div className="text-2xl font-extrabold mt-1" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="flex rounded-xl overflow-hidden border border-slate-200">
          {['all', 'purchase', 'sale'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-sm font-semibold capitalize transition-colors cursor-pointer border-none ${
                filter === f ? 'bg-teal-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'
              }`}
            >
              {f === 'all' ? 'All' : f === 'purchase' ? 'Purchases' : 'Sales'}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all cursor-pointer"
        >
          <Plus size={16} /> Create Invoice
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                {['Invoice #', 'Type', 'Entity', 'Date', 'Items', 'Total', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8}><EmptyState icon={FileText} title="No invoices found" subtitle="Create your first invoice" /></td></tr>
              ) : (
                filtered.map((inv) => (
                  <tr key={inv.id} className="border-b border-slate-50 hover:bg-teal-50/30 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-800 font-mono text-xs">#{inv.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-4 py-3"><Badge color={inv.type === 'purchase' ? '#f59e0b' : '#10b981'}>{inv.type}</Badge></td>
                    <td className="px-4 py-3 font-medium text-slate-700">{inv.entityName}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{fmtDate(inv.date)}</td>
                    <td className="px-4 py-3 text-slate-500">{inv.items.length}</td>
                    <td className="px-4 py-3 font-bold text-teal-700">{fmt(inv.grandTotal)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleStatus(inv)}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border-none cursor-pointer ${
                          inv.status === 'paid'
                            ? 'bg-emerald-100 text-emerald-600'
                            : 'bg-amber-100 text-amber-600'
                        }`}
                      >
                        {inv.status}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => { setViewInv(inv); setModal('view') }} className="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 text-indigo-500 transition-colors cursor-pointer"><Eye size={15} /></button>
                        <button onClick={() => generateInvoicePdf(inv)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-teal-100 text-teal-600 transition-colors cursor-pointer" title="Download PDF"><Download size={15} /></button>
                        <button onClick={() => setDeleteId(inv.id)} className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors cursor-pointer"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Invoice Modal */}
      {modal === 'create' && (
        <Modal title="Create Invoice" onClose={() => setModal(null)} maxWidth={680}>
          <form onSubmit={formik.handleSubmit}>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Type <span className="text-red-500">*</span></label>
                <select className={selectClass('type')} name="type" value={formik.values.type} onChange={(e) => { formik.setFieldValue('type', e.target.value); formik.setFieldValue('entityId', '') }} onBlur={formik.handleBlur}>
                  <option value="sale">Sale (Client)</option>
                  <option value="purchase">Purchase (Seller)</option>
                </select>
                {formik.touched.type && formik.errors.type && <p className="text-red-500 text-xs mt-1">{formik.errors.type}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">{formik.values.type === 'purchase' ? 'Seller' : 'Client'} <span className="text-red-500">*</span></label>
                <select className={selectClass('entityId')} name="entityId" value={formik.values.entityId} onChange={formik.handleChange} onBlur={formik.handleBlur}>
                  <option value="">Select...</option>
                  {entities.map((ent) => <option key={ent.id} value={ent.id}>{ent.name}</option>)}
                </select>
                {formik.touched.entityId && formik.errors.entityId && <p className="text-red-500 text-xs mt-1">{formik.errors.entityId}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Date <span className="text-red-500">*</span></label>
                <input type="date" className={selectClass('date')} name="date" value={formik.values.date} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                {formik.touched.date && formik.errors.date && <p className="text-red-500 text-xs mt-1">{formik.errors.date}</p>}
              </div>
            </div>

            {/* Line Items */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-3">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Invoice Items <span className="text-red-500">*</span></label>
                <button type="button" onClick={addItem} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-br from-teal-600 to-teal-700 text-white text-xs font-semibold cursor-pointer">
                  <Plus size={13} /> Add Item
                </button>
              </div>
              {formik.values.items.length === 0 && (
                <div className={`text-center py-8 rounded-xl text-sm ${formik.touched.items && formik.errors.items ? 'bg-red-50 text-red-400 border border-red-300' : 'bg-slate-50 text-slate-400'}`}>
                  No items added yet
                  {formik.touched.items && formik.errors.items && <p className="text-red-500 text-xs mt-1">{formik.errors.items}</p>}
                </div>
              )}
              {formik.values.items.map((it, i) => (
                <div key={i} className="mb-2">
                  <div className="grid gap-2" style={{ gridTemplateColumns: '2fr 80px 90px 80px 32px' }}>
                    <select className={`px-2.5 py-2 rounded-lg border text-xs ${isExpired(it.expiryDate) ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50'}`} value={it.medicineId} onChange={(e) => updateItem(i, 'medicineId', e.target.value)}>
                      <option value="">Select medicine...</option>
                      {medicines.map((m) => {
                        const expired = isExpired(m.expiryDate)
                        return <option key={m.id} value={m.id}>{m.name} (Exp: {fmtDate(m.expiryDate)}){expired ? ' ⚠ EXPIRED' : ''}</option>
                      })}
                    </select>
                    <input type="number" min={1} placeholder="Qty" className={`px-2.5 py-2 rounded-lg border text-xs ${isOverStock(it) ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50'}`} value={it.qty} onChange={(e) => updateItem(i, 'qty', e.target.value)} />
                    <input type="number" step="0.01" placeholder="Price" className="px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs" value={it.price} onChange={(e) => updateItem(i, 'price', e.target.value)} />
                    <div className="flex items-center text-xs font-bold text-teal-700">{fmt(it.total || 0)}</div>
                    <button type="button" onClick={() => removeItem(i)} className="p-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors cursor-pointer self-center"><X size={14} /></button>
                  </div>
                  {isExpired(it.expiryDate) && (
                    <div className="flex items-center gap-1.5 mt-1 ml-1 text-red-500 text-xs font-medium">
                      <AlertTriangle size={12} /> This medicine expired on {fmtDate(it.expiryDate)}. Cannot be invoiced.
                    </div>
                  )}
                  {isOverStock(it) && (
                    <div className="flex items-center gap-1.5 mt-1 ml-1 text-red-500 text-xs font-medium">
                      <AlertTriangle size={12} /> Qty exceeds available stock ({it.stock}). Reduce quantity.
                    </div>
                  )}
                </div>
              ))}
            </div>

            {formik.values.items.length > 0 && (
              <div className="bg-slate-50 rounded-xl p-4 mb-4">
                <div className="mb-3">
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Discount (₹)</label>
                  <input type="number" step="0.01" className="w-32 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm" name="discount" value={formik.values.discount} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                  {formik.touched.discount && formik.errors.discount && <p className="text-red-500 text-xs mt-1">{formik.errors.discount}</p>}
                </div>
                <div className="space-y-1.5 text-sm text-slate-500">
                  <div className="flex justify-between"><span>Subtotal</span><span>{fmt(totals.subtotal)}</span></div>
                  <div className="flex justify-between"><span>Tax (8%)</span><span>{fmt(totals.tax)}</span></div>
                  <div className="flex justify-between"><span>Discount</span><span>-{fmt(totals.discount)}</span></div>
                </div>
                <div className="flex justify-between text-lg font-extrabold text-teal-700 pt-3 mt-3 border-t-2 border-slate-200">
                  <span>Grand Total</span><span>{fmt(totals.grandTotal)}</span>
                </div>
              </div>
            )}

            {hasExpiredItems && (
              <div className="flex items-center gap-2 mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm font-medium">
                <AlertTriangle size={16} /> Remove expired medicines before creating the invoice.
              </div>
            )}
            {hasOverStockItems && (
              <div className="flex items-center gap-2 mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm font-medium">
                <AlertTriangle size={16} /> Quantity exceeds available stock for one or more items.
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => setModal(null)} className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-semibold text-sm hover:bg-slate-200 transition-colors cursor-pointer">Cancel</button>
              <button type="submit" disabled={hasExpiredItems || hasOverStockItems} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                <Check size={16} /> Create Invoice
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* View Invoice Modal */}
      {modal === 'view' && viewInv && (
        <Modal title={`Invoice #${viewInv.id.slice(0, 8).toUpperCase()}`} onClose={() => setModal(null)} maxWidth={600}>
          <div className="flex gap-2 mb-5">
            <Badge color={viewInv.type === 'purchase' ? '#f59e0b' : '#10b981'}>{viewInv.type}</Badge>
            <Badge color={viewInv.status === 'paid' ? '#10b981' : '#ef4444'}>{viewInv.status}</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="bg-slate-50 rounded-xl p-4">
              <div className="text-[10px] text-slate-400 font-semibold uppercase mb-1">{viewInv.type === 'purchase' ? 'Seller' : 'Client'}</div>
              <div className="text-sm font-bold text-slate-800">{viewInv.entityName}</div>
            </div>
            <div className="bg-slate-50 rounded-xl p-4">
              <div className="text-[10px] text-slate-400 font-semibold uppercase mb-1">Date</div>
              <div className="text-sm font-bold text-slate-800">{fmtDate(viewInv.date)}</div>
            </div>
          </div>

          <table className="w-full text-sm mb-4">
            <thead>
              <tr className="bg-slate-50">
                {['Medicine', 'Qty', 'Price', 'Total'].map((h) => (
                  <th key={h} className="text-left px-3 py-2.5 font-semibold text-slate-500 text-xs uppercase border-b border-slate-200">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {viewInv.items.map((it, i) => (
                <tr key={i} className="border-b border-slate-50">
                  <td className="px-3 py-2.5 font-medium">{it.name}</td>
                  <td className="px-3 py-2.5">{it.qty}</td>
                  <td className="px-3 py-2.5">{fmt(it.price)}</td>
                  <td className="px-3 py-2.5 font-bold text-teal-700">{fmt(it.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="bg-slate-50 rounded-xl p-4">
            <div className="space-y-1.5 text-sm text-slate-500">
              <div className="flex justify-between"><span>Subtotal</span><span>{fmt(viewInv.subtotal)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{fmt(viewInv.tax)}</span></div>
              <div className="flex justify-between"><span>Discount</span><span>-{fmt(viewInv.discount)}</span></div>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-teal-700 pt-3 mt-3 border-t-2 border-slate-200">
              <span>Grand Total</span><span>{fmt(viewInv.grandTotal)}</span>
            </div>
          </div>

          <div className="flex justify-end mt-5 pt-4 border-t border-slate-100">
            <button
              onClick={() => generateInvoicePdf(viewInv)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <Download size={16} /> Download PDF
            </button>
          </div>
        </Modal>
      )}

      {deleteId && <ConfirmDialog message="This invoice will be permanently removed." onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />}
    </div>
  )
}
