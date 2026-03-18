import { Trash2, AlertTriangle } from 'lucide-react'
import Modal from './Modal'

export default function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <Modal onClose={onCancel} maxWidth={420}>
      <div className="text-center">
        <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={28} className="text-red-500" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">Are you sure?</h3>
        <p className="text-slate-500 text-sm mb-6">{message || 'This action cannot be undone.'}</p>
        <div className="flex justify-center gap-3">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-semibold text-sm hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-br from-red-500 to-red-600 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-2"
          >
            <Trash2 size={15} /> Delete
          </button>
        </div>
      </div>
    </Modal>
  )
}
