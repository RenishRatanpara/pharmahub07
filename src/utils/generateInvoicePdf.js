import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const TEAL = [13, 148, 136]
const DARK = [30, 41, 59]
const GRAY = [100, 116, 139]
const LIGHT_BG = [248, 250, 252]

export default function generateInvoicePdf(inv) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 20
  const contentWidth = pageWidth - margin * 2
  let y = 20

  // ── Header bar ──
  doc.setFillColor(...TEAL)
  doc.rect(0, 0, pageWidth, 44, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('INVOICE', margin, 28)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`#${inv.id.slice(0, 8).toUpperCase()}`, pageWidth - margin, 20, { align: 'right' })
  doc.text(`Date: ${formatDate(inv.date)}`, pageWidth - margin, 28, { align: 'right' })
  doc.text(`Status: ${inv.status.toUpperCase()}`, pageWidth - margin, 36, { align: 'right' })

  y = 58

  // ── Company Info (left) ──
  doc.setTextColor(...DARK)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('PharmaHub Admin', margin, y)
  y += 6
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...GRAY)
  doc.text('Pharmacy Management System', margin, y)
  y += 4
  doc.text('contact@pharmahub.com', margin, y)

  // ── Bill To (right) ──
  const rightX = pageWidth - margin
  let ry = 58
  doc.setTextColor(...DARK)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text(inv.type === 'purchase' ? 'SELLER' : 'BILL TO', rightX, ry, { align: 'right' })
  ry += 6
  doc.setFontSize(11)
  doc.text(inv.entityName, rightX, ry, { align: 'right' })
  ry += 6
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...GRAY)
  const typeLabel = inv.type === 'purchase' ? 'Purchase Order' : 'Sales Invoice'
  doc.text(typeLabel, rightX, ry, { align: 'right' })

  y = 86

  // ── Divider ──
  doc.setDrawColor(226, 232, 240)
  doc.setLineWidth(0.5)
  doc.line(margin, y, pageWidth - margin, y)
  y += 8

  // ── Items Table ──
  const tableBody = inv.items.map((it, i) => [
    i + 1,
    it.name || 'Unknown',
    it.qty,
    formatCurrency(it.price),
    formatCurrency(it.total),
  ])

  autoTable(doc, {
    startY: y,
    head: [['#', 'Medicine', 'Qty', 'Unit Price', 'Total']],
    body: tableBody,
    margin: { left: margin, right: margin },
    theme: 'plain',
    headStyles: {
      fillColor: LIGHT_BG,
      textColor: GRAY,
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: { top: 5, bottom: 5, left: 6, right: 6 },
    },
    bodyStyles: {
      textColor: DARK,
      fontSize: 9,
      cellPadding: { top: 4, bottom: 4, left: 6, right: 6 },
    },
    columnStyles: {
      0: { cellWidth: 14, halign: 'center' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 22, halign: 'center' },
      3: { cellWidth: 32, halign: 'right' },
      4: { cellWidth: 32, halign: 'right', fontStyle: 'bold' },
    },
    alternateRowStyles: {
      fillColor: [252, 252, 253],
    },
  })

  y = doc.lastAutoTable.finalY
  doc.setDrawColor(226, 232, 240)
  doc.setLineWidth(0.3)
  doc.line(margin, y, pageWidth - margin, y)
  y += 12

  // ── Totals Section ──
  const totalsX = pageWidth - margin - 80
  const valX = pageWidth - margin

  // Background box for totals
  doc.setFillColor(...LIGHT_BG)
  doc.roundedRect(totalsX - 10, y - 4, 90, 52, 3, 3, 'F')

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...GRAY)
  doc.text('Subtotal', totalsX, y + 4)
  doc.text(formatCurrency(inv.subtotal), valX, y + 4, { align: 'right' })

  doc.text('Tax (8%)', totalsX, y + 14)
  doc.text(formatCurrency(inv.tax), valX, y + 14, { align: 'right' })

  doc.text('Discount', totalsX, y + 24)
  doc.text(`-${formatCurrency(inv.discount)}`, valX, y + 24, { align: 'right' })

  // Grand total line
  doc.setDrawColor(...TEAL)
  doc.setLineWidth(0.8)
  doc.line(totalsX - 4, y + 30, valX, y + 30)

  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...TEAL)
  doc.text('Grand Total', totalsX, y + 42)
  doc.text(formatCurrency(inv.grandTotal), valX, y + 42, { align: 'right' })

  y = y + 62

  // ── Payment Status Badge ──
  if (inv.status === 'paid') {
    doc.setFillColor(209, 250, 229)
    doc.roundedRect(margin, y, 50, 14, 3, 3, 'F')
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(5, 150, 105)
    doc.text('PAID', margin + 25, y + 9, { align: 'center' })
  } else {
    doc.setFillColor(254, 243, 199)
    doc.roundedRect(margin, y, 50, 14, 3, 3, 'F')
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(217, 119, 6)
    doc.text('PENDING', margin + 25, y + 9, { align: 'center' })
  }

  // ── Footer ──
  const footerY = doc.internal.pageSize.getHeight() - 20
  doc.setDrawColor(226, 232, 240)
  doc.setLineWidth(0.3)
  doc.line(margin, footerY - 6, pageWidth - margin, footerY - 6)

  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...GRAY)
  doc.text('Thank you for your business!', pageWidth / 2, footerY, { align: 'center' })
  doc.text('Generated by PharmaHub Admin', pageWidth / 2, footerY + 5, { align: 'center' })

  // ── Save ──
  doc.save(`Invoice-${inv.id.slice(0, 8).toUpperCase()}.pdf`)
}

function formatCurrency(n) {
  const formatted = Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return 'Rs. ' + formatted
}

function formatDate(d) {
  if (!d) return ''
  const dt = new Date(d)
  const dd = String(dt.getDate()).padStart(2, '0')
  const mm = String(dt.getMonth() + 1).padStart(2, '0')
  const yyyy = dt.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}
