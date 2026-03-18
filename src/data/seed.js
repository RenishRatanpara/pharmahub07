export const SEED_MEDICINES = [
  { id: 'm1', name: 'Amoxicillin 500mg', category: 'Antibiotic', price: 12.50, stock: 340, manufacturer: 'PharmaCorp', expiryDate: '2026-08-15' },
  { id: 'm2', name: 'Ibuprofen 400mg', category: 'Painkiller', price: 6.75, stock: 520, manufacturer: 'MedLife', expiryDate: '2027-01-20' },
  { id: 'm3', name: 'Metformin 850mg', category: 'Antidiabetic', price: 9.30, stock: 180, manufacturer: 'HealthGen', expiryDate: '2026-11-10' },
  { id: 'm4', name: 'Omeprazole 20mg', category: 'Antacid', price: 8.00, stock: 290, manufacturer: 'GastroMed', expiryDate: '2026-06-30' },
  { id: 'm5', name: 'Cetirizine 10mg', category: 'Antihistamine', price: 4.50, stock: 610, manufacturer: 'AllergyCare', expiryDate: '2027-03-25' },
  { id: 'm6', name: 'Paracetamol 650mg', category: 'Painkiller', price: 3.20, stock: 800, manufacturer: 'PharmaCorp', expiryDate: '2027-05-12' },
  { id: 'm7', name: 'Azithromycin 250mg', category: 'Antibiotic', price: 18.00, stock: 150, manufacturer: 'MedLife', expiryDate: '2026-09-01' },
  { id: 'm8', name: 'Losartan 50mg', category: 'Antihypertensive', price: 11.25, stock: 200, manufacturer: 'CardioPharm', expiryDate: '2027-02-14' },
  { id: 'm9', name: 'Atorvastatin 20mg', category: 'Statin', price: 14.80, stock: 260, manufacturer: 'CardioPharm', expiryDate: '2027-04-18' },
  { id: 'm10', name: 'Salbutamol Inhaler', category: 'Bronchodilator', price: 22.50, stock: 95, manufacturer: 'RespiraCare', expiryDate: '2026-12-05' },
]

export const SEED_SELLERS = [
  { id: 's1', name: 'MedSupply India Pvt. Ltd.', phone: '+91 98765 43210', email: 'orders@medsupply.in', address: '45 Pharma Lane, Andheri East, Mumbai, MH' },
  { id: 's2', name: 'Global Pharma Distributors', phone: '+91 87654 32109', email: 'sales@globalpharma.in', address: '12 Trade Blvd, Naroda, Ahmedabad, GJ' },
  { id: 's3', name: 'HealthFirst Wholesale', phone: '+91 76543 21098', email: 'info@healthfirst.in', address: '88 Wellness Dr, Sector 18, Noida, UP' },
  { id: 's4', name: 'PharmaNet Solutions', phone: '+91 96543 21078', email: 'contact@pharmanet.in', address: '320 Med Park, Banjara Hills, Hyderabad, TS' },
]

export const SEED_CLIENTS = [
  { id: 'c1', name: 'City Hospital', phone: '+91 99887 76655', email: 'pharmacy@cityhospital.in', address: '200 Health Ave, Koramangala, Bengaluru, KA' },
  { id: 'c2', name: 'Green Valley Clinic', phone: '+91 88776 65544', email: 'orders@greenvalley.in', address: '15 Oak St, Satellite, Ahmedabad, GJ' },
  { id: 'c3', name: 'Sunrise Pharmacy', phone: '+91 77665 54433', email: 'buy@sunrisepharm.in', address: '77 Main Rd, Laxmi Nagar, Delhi' },
  { id: 'c4', name: 'Metro Care Center', phone: '+91 93322 11099', email: 'procurement@metrocare.in', address: '410 Central Ave, Salt Lake, Kolkata, WB' },
]

export const SEED_INVOICES = [
  {
    id: 'inv1', type: 'purchase', entityId: 's1', entityName: 'MedSupply Co.', date: '2026-01-10', status: 'paid',
    items: [
      { medicineId: 'm1', name: 'Amoxicillin 500mg', qty: 100, price: 10.00, total: 1000 },
      { medicineId: 'm2', name: 'Ibuprofen 400mg', qty: 200, price: 5.50, total: 1100 },
    ],
    subtotal: 2100, tax: 168, discount: 50, grandTotal: 2218,
  },
  {
    id: 'inv2', type: 'sale', entityId: 'c1', entityName: 'City Hospital', date: '2026-01-15', status: 'paid',
    items: [
      { medicineId: 'm1', name: 'Amoxicillin 500mg', qty: 50, price: 12.50, total: 625 },
      { medicineId: 'm3', name: 'Metformin 850mg', qty: 80, price: 9.30, total: 744 },
    ],
    subtotal: 1369, tax: 109.52, discount: 30, grandTotal: 1448.52,
  },
  {
    id: 'inv3', type: 'sale', entityId: 'c2', entityName: 'Green Valley Clinic', date: '2026-02-05', status: 'pending',
    items: [
      { medicineId: 'm5', name: 'Cetirizine 10mg', qty: 150, price: 4.50, total: 675 },
      { medicineId: 'm9', name: 'Atorvastatin 20mg', qty: 50, price: 14.80, total: 740 },
    ],
    subtotal: 1415, tax: 113.2, discount: 0, grandTotal: 1528.2,
  },
  {
    id: 'inv4', type: 'purchase', entityId: 's2', entityName: 'Global Pharma Dist.', date: '2026-01-28', status: 'paid',
    items: [
      { medicineId: 'm6', name: 'Paracetamol 650mg', qty: 500, price: 2.00, total: 1000 },
      { medicineId: 'm7', name: 'Azithromycin 250mg', qty: 100, price: 14.00, total: 1400 },
    ],
    subtotal: 2400, tax: 192, discount: 100, grandTotal: 2492,
  },
  {
    id: 'inv5', type: 'sale', entityId: 'c3', entityName: 'Sunrise Pharmacy', date: '2026-02-20', status: 'paid',
    items: [
      { medicineId: 'm4', name: 'Omeprazole 20mg', qty: 60, price: 8.00, total: 480 },
      { medicineId: 'm8', name: 'Losartan 50mg', qty: 40, price: 11.25, total: 450 },
      { medicineId: 'm6', name: 'Paracetamol 650mg', qty: 100, price: 3.20, total: 320 },
    ],
    subtotal: 1250, tax: 100, discount: 25, grandTotal: 1325,
  },
  {
    id: 'inv6', type: 'purchase', entityId: 's3', entityName: 'HealthFirst Wholesale', date: '2026-02-12', status: 'paid',
    items: [
      { medicineId: 'm10', name: 'Salbutamol Inhaler', qty: 60, price: 18.00, total: 1080 },
      { medicineId: 'm9', name: 'Atorvastatin 20mg', qty: 150, price: 11.00, total: 1650 },
    ],
    subtotal: 2730, tax: 218.4, discount: 80, grandTotal: 2868.4,
  },
  {
    id: 'inv7', type: 'sale', entityId: 'c4', entityName: 'Metro Care Center', date: '2026-03-01', status: 'pending',
    items: [
      { medicineId: 'm1', name: 'Amoxicillin 500mg', qty: 200, price: 12.50, total: 2500 },
      { medicineId: 'm10', name: 'Salbutamol Inhaler', qty: 30, price: 22.50, total: 675 },
    ],
    subtotal: 3175, tax: 254, discount: 100, grandTotal: 3329,
  },
  {
    id: 'inv8', type: 'sale', entityId: 'c1', entityName: 'City Hospital', date: '2026-03-05', status: 'paid',
    items: [
      { medicineId: 'm7', name: 'Azithromycin 250mg', qty: 75, price: 18.00, total: 1350 },
      { medicineId: 'm2', name: 'Ibuprofen 400mg', qty: 300, price: 6.75, total: 2025 },
    ],
    subtotal: 3375, tax: 270, discount: 50, grandTotal: 3595,
  },
]
