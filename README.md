# 💊 PharmaHub — Pharmacy Management Admin

A modern, full-featured pharmacy management dashboard built with React, Vite, Tailwind CSS 4, Zustand, and IndexedDB.

## Tech Stack

- **React 18** — UI framework
- **Vite 6** — Build tool & dev server
- **Tailwind CSS 4** — Utility-first CSS (v4 with `@tailwindcss/vite` plugin)
- **Zustand 5** — Lightweight state management
- **React Router DOM 6** — Client-side routing
- **Recharts** — Charts & data visualization
- **idb** — Promise-based IndexedDB wrapper
- **Lucide React** — Icon library

## Modules

### Module 1: Medicines
- Full CRUD operations (Create, Read, Update, Delete)
- Table view with search & filter
- Detail view modal
- Stock alert indicators
- Stat cards (total, categories, low stock, inventory value)

### Module 2: Sellers & Clients
- Separate pages for sellers and clients
- Card-based UI with contact information
- Add, edit, delete with modal forms
- Search functionality

### Module 3: Invoices
- Create purchase invoices (from sellers) and sale invoices (to clients)
- Dynamic line items with medicine selection
- Auto-calculated subtotal, tax (8%), and discount
- Invoice status toggle (paid/pending)
- Detailed invoice preview modal
- Filter by type (all/purchases/sales)

### Module 4: Revenue Report
- KPI cards (net revenue, total sales, purchases, pending)
- Monthly sales vs purchases bar chart
- Sales by category donut chart
- Top selling medicines ranking
- Recent transactions feed

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Data Persistence

All data is stored in the browser's **IndexedDB** database. On first load, sample seed data is automatically populated. Data persists across page refreshes and browser sessions — no backend required.

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── Badge.jsx
│   ├── ConfirmDialog.jsx
│   ├── EmptyState.jsx
│   ├── Modal.jsx
│   ├── PageHeader.jsx
│   └── StatCard.jsx
├── data/
│   └── seed.js       # Sample seed data
├── db/
│   └── index.js      # IndexedDB helpers (idb)
├── layouts/
│   └── Layout.jsx    # Sidebar + main layout
├── pages/
│   ├── Dashboard.jsx
│   ├── EntityPage.jsx # Reusable for Sellers & Clients
│   ├── Invoices.jsx
│   ├── Medicines.jsx
│   └── Revenue.jsx
├── store/
│   └── useStore.js   # Zustand store
├── utils/
│   └── helpers.js    # Utility functions
├── App.jsx           # Route definitions
├── index.css         # Tailwind 4 entry + custom styles
└── main.jsx          # App entry point
```
