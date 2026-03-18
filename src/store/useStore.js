import { create } from 'zustand'
import { dbGetAll, dbPut, dbDelete, dbBulkPut } from '../db'
import {
  SEED_MEDICINES,
  SEED_SELLERS,
  SEED_CLIENTS,
  SEED_INVOICES,
} from '../data/seed'

// Static admin credentials — add/remove users here
const ADMIN_USERS = [
  { username: 'admin', password: 'admin123', name: 'Admin', role: 'Super Admin' },
  { username: 'pharmacist', password: 'pharma123', name: 'Dr. Smith', role: 'Pharmacist' },
  { username: 'manager', password: 'manager123', name: 'John Doe', role: 'Manager' },
]

const useStore = create((set, get) => ({
  // Auth State
  isAuthenticated: !!localStorage.getItem('pharma_auth'),
  user: JSON.parse(localStorage.getItem('pharma_auth') || 'null'),

  validateCredentials: (username, password) => {
    const found = ADMIN_USERS.find(
      (u) => u.username === username && u.password === password
    )
    if (found) {
      return { success: true, user: { username: found.username, name: found.name, role: found.role } }
    }
    return { success: false, error: 'Invalid username or password' }
  },

  login: (user) => {
    localStorage.setItem('pharma_auth', JSON.stringify(user))
    set({ isAuthenticated: true, user })
  },

  logout: () => {
    localStorage.removeItem('pharma_auth')
    set({ isAuthenticated: false, user: null })
  },

  // State
  medicines: [],
  sellers: [],
  clients: [],
  invoices: [],
  loading: true,

  // Initialize — load from IndexedDB, seed if empty
  init: async () => {
    try {
      let [medicines, sellers, clients, invoices] = await Promise.all([
        dbGetAll('medicines'),
        dbGetAll('sellers'),
        dbGetAll('clients'),
        dbGetAll('invoices'),
      ])

      if (medicines.length === 0) {
        await dbBulkPut('medicines', SEED_MEDICINES)
        medicines = SEED_MEDICINES
      }
      if (sellers.length === 0) {
        await dbBulkPut('sellers', SEED_SELLERS)
        sellers = SEED_SELLERS
      }
      if (clients.length === 0) {
        await dbBulkPut('clients', SEED_CLIENTS)
        clients = SEED_CLIENTS
      }
      if (invoices.length === 0) {
        await dbBulkPut('invoices', SEED_INVOICES)
        invoices = SEED_INVOICES
      }

      set({ medicines, sellers, clients, invoices, loading: false })
    } catch (err) {
      console.error('Failed to initialize store:', err)
      set({ loading: false })
    }
  },

  // ─── Medicines ────────────────────────────
  addMedicine: async (medicine) => {
    const item = { ...medicine, id: uid() }
    await dbPut('medicines', item)
    set({ medicines: [...get().medicines, item] })
    return item
  },
  updateMedicine: async (medicine) => {
    await dbPut('medicines', medicine)
    set({ medicines: get().medicines.map((m) => (m.id === medicine.id ? medicine : m)) })
  },
  deleteMedicine: async (id) => {
    await dbDelete('medicines', id)
    set({ medicines: get().medicines.filter((m) => m.id !== id) })
  },

  // ─── Sellers ──────────────────────────────
  addSeller: async (seller) => {
    const item = { ...seller, id: uid() }
    await dbPut('sellers', item)
    set({ sellers: [...get().sellers, item] })
    return item
  },
  updateSeller: async (seller) => {
    await dbPut('sellers', seller)
    set({ sellers: get().sellers.map((s) => (s.id === seller.id ? seller : s)) })
  },
  deleteSeller: async (id) => {
    await dbDelete('sellers', id)
    set({ sellers: get().sellers.filter((s) => s.id !== id) })
  },

  // ─── Clients ──────────────────────────────
  addClient: async (client) => {
    const item = { ...client, id: uid() }
    await dbPut('clients', item)
    set({ clients: [...get().clients, item] })
    return item
  },
  updateClient: async (client) => {
    await dbPut('clients', client)
    set({ clients: get().clients.map((c) => (c.id === client.id ? client : c)) })
  },
  deleteClient: async (id) => {
    await dbDelete('clients', id)
    set({ clients: get().clients.filter((c) => c.id !== id) })
  },

  // ─── Invoices ─────────────────────────────
  addInvoice: async (invoice) => {
    const item = { ...invoice, id: uid() }
    await dbPut('invoices', item)
    set({ invoices: [...get().invoices, item] })
    return item
  },
  updateInvoice: async (invoice) => {
    await dbPut('invoices', invoice)
    set({ invoices: get().invoices.map((i) => (i.id === invoice.id ? invoice : i)) })
  },
  deleteInvoice: async (id) => {
    await dbDelete('invoices', id)
    set({ invoices: get().invoices.filter((i) => i.id !== id) })
  },
}))

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

export default useStore
