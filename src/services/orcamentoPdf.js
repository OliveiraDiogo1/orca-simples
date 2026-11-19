import { formatCurrencyPlain, formatDate } from '../utils/format'
import { VAT_RATE, calcGross, calcItemSubtotal, calcVat, formatNumber, isTotalMode, sanitizeFileName, validUntil } from '../utils/orcamento'

const MARGIN = 20
const LOGO_MAX_WIDTH = 60
const LOGO_MAX_HEIGHT = 30
const DARK = [30, 58, 95]
const TEXT = [15, 23, 42]
const MUTED = [100, 116, 139]

const loadImage = (url) => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'Anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

const setText = (doc, { size, style = 'normal', color = TEXT }) => {
  doc.setFontSize(size)
  doc.setFont('helvetica', style)
  doc.setTextColor(...color)
}

const companyLabel = (profile) => profile?.company_name || profile?.full_name || 'EMPRESA'

const drawLogo = async (doc, profile, y) => {
  if (profile?.logo_url) {
    try {
      const img = await loadImage(profile.logo_url)
      const scale = Math.min(LOGO_MAX_WIDTH / img.width, LOGO_MAX_HEIGHT / img.height)
      const width = img.width * scale
      const height = img.height * scale
      doc.addImage(img, 'PNG', MARGIN, y, width, height)
      return { width, height }
    } catch (err) {
      console.warn('Não foi possível carregar o logótipo para o PDF:', err)
    }
  }

  const boxWidth = 70
  const boxHeight = 24
  doc.setFillColor(...DARK)
  doc.rect(MARGIN, y, boxWidth, boxHeight, 'F')
  setText(doc, { size: 11, style: 'bold', color: [255, 255, 255] })
  doc.text(doc.splitTextToSize(companyLabel(profile), boxWidth - 10), MARGIN + 5, y + boxHeight / 2, { baseline: 'middle' })
  return { width: boxWidth, height: boxHeight }
}

const drawCompanyInfo = (doc, profile, x, y) => {
  let cursor = y + 5

  setText(doc, { size: 13, style: 'bold' })
  doc.text(companyLabel(profile), x, cursor)
  cursor += 6

  setText(doc, { size: 9, color: MUTED })

  if (profile?.nif) {
    doc.text(`NIF ${profile.nif}`, x, cursor)
    cursor += 4.5
  }

  if (profile?.address) {
    doc.splitTextToSize(profile.address, doc.internal.pageSize.width - x - 70).forEach((line) => {
      doc.text(line, x, cursor)
      cursor += 4.5
    })
  }
}

const drawDocumentMeta = (doc, orcamento, y) => {
  const right = doc.internal.pageSize.width - MARGIN

  setText(doc, { size: 16, style: 'bold', color: DARK })
  doc.text('ORÇAMENTO', right, y + 4, { align: 'right' })

  setText(doc, { size: 10, color: MUTED })
  doc.text(formatNumber(orcamento), right, y + 10, { align: 'right' })
  doc.text(`Emitido a ${formatDate(orcamento.date, 'long')}`, right, y + 16, { align: 'right' })
  doc.text(`Válido até ${formatDate(validUntil(orcamento), 'long')}`, right, y + 21, { align: 'right' })
}

const drawParty = (doc, title, lines, x, y) => {
  let cursor = y

  setText(doc, { size: 9, color: MUTED })
  doc.text(title, x, cursor)
  cursor += 5

  lines.filter(Boolean).forEach((line, index) => {
    setText(doc, { size: index === 0 ? 11 : 9, style: index === 0 ? 'bold' : 'normal' })
    doc.text(line, x, cursor)
    cursor += index === 0 ? 5.5 : 4.5
  })

  return cursor
}

const ensureSpace = (doc, y, needed) => {
  if (y + needed > doc.internal.pageSize.height - 28) {
    doc.addPage()
    return MARGIN
  }

  return y
}

const drawBulletItems = (doc, items, startY) => {
  const width = doc.internal.pageSize.width - MARGIN * 2 - 10
  let y = startY

  items.forEach((item, index) => {
    setText(doc, { size: 9.5 })
    const lines = doc.splitTextToSize(`• ${item.description}`, width)
    y = ensureSpace(doc, y, lines.length * 4.6 + 8)
    doc.text(lines, MARGIN + 2, y)
    y += lines.length * 4.6 + 4

    if (index < items.length - 1) {
      doc.setDrawColor(228, 231, 235)
      doc.setLineWidth(0.3)
      doc.line(MARGIN, y - 2, doc.internal.pageSize.width - MARGIN, y - 2)
      y += 2
    }
  })

  return y
}

const drawItemsTable = (doc, autoTable, items, startY) => {
  autoTable(doc, {
    startY,
    head: [['Descrição', 'Qtd.', 'Preço unit.', 'Total']],
    body: items.map((item) => [
      item.description,
      String(item.quantity ?? 0).replace('.', ','),
      formatCurrencyPlain(item.unit_price),
      formatCurrencyPlain(calcItemSubtotal(item))
    ]),
    theme: 'plain',
    headStyles: { textColor: MUTED, fontStyle: 'normal', fontSize: 9, halign: 'left', lineWidth: { bottom: 0.4 }, lineColor: TEXT },
    bodyStyles: { fontSize: 9.5, textColor: TEXT, lineWidth: { bottom: 0.2 }, lineColor: [228, 231, 235] },
    columnStyles: {
      0: { cellWidth: 'auto', halign: 'left' },
      1: { cellWidth: 24, halign: 'right' },
      2: { cellWidth: 34, halign: 'right' },
      3: { cellWidth: 34, halign: 'right', fontStyle: 'bold' }
    },
    styles: { cellPadding: { top: 3.5, bottom: 3.5, left: 1, right: 1 } },
    margin: { left: MARGIN, right: MARGIN }
  })

  return (doc.lastAutoTable?.finalY || startY) + 8
}

const drawTotals = (doc, total, startY) => {
  const pageWidth = doc.internal.pageSize.width
  const labelX = pageWidth - MARGIN - 70
  const rightX = pageWidth - MARGIN
  let y = ensureSpace(doc, startY + 4, 34)

  setText(doc, { size: 10, color: MUTED })
  doc.text('Subtotal', labelX, y)
  doc.text(formatCurrencyPlain(total), rightX, y, { align: 'right' })
  y += 6
  doc.text(`IVA (${Math.round(VAT_RATE * 100)}%)`, labelX, y)
  doc.text(formatCurrencyPlain(calcVat(total)), rightX, y, { align: 'right' })
  y += 4

  doc.setDrawColor(...TEXT)
  doc.setLineWidth(0.4)
  doc.line(labelX, y, rightX, y)
  y += 7

  setText(doc, { size: 13, style: 'bold' })
  doc.text('Total', labelX, y)
  doc.text(formatCurrencyPlain(calcGross(total)), rightX, y, { align: 'right' })

  return y + 12
}

const drawNotes = (doc, notes, startY) => {
  let y = ensureSpace(doc, startY, 14)

  setText(doc, { size: 9, color: MUTED })
  doc.text('Observações', MARGIN, y)
  y += 5

  setText(doc, { size: 9.5 })
  doc.splitTextToSize(notes, doc.internal.pageSize.width - MARGIN * 2).forEach((line) => {
    y = ensureSpace(doc, y, 6)
    doc.text(line, MARGIN, y)
    y += 4.8
  })

  return y
}

const drawFooters = (doc, orcamento, profile) => {
  const { width, height } = doc.internal.pageSize
  let text = `Orçamento válido por ${orcamento.validity} dias a partir da data de emissão. Valores em euros.`

  if (profile?.company_name) {
    text += ` | ${profile.company_name}`
  }

  for (let page = 1; page <= doc.getNumberOfPages(); page += 1) {
    doc.setPage(page)
    setText(doc, { size: 7.5, color: [148, 163, 184] })
    doc.text(text, width / 2, height - 14, { align: 'center' })
  }
}

export const generateOrcamentoPdf = async ({ orcamento, profile, client }) => {
  const [{ default: JsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable')
  ])

  const doc = new JsPDF()
  const pageWidth = doc.internal.pageSize.width
  const items = orcamento.items || []

  const logo = await drawLogo(doc, profile, MARGIN)
  drawCompanyInfo(doc, profile, MARGIN + logo.width + 10, MARGIN)
  drawDocumentMeta(doc, orcamento, MARGIN)

  let y = MARGIN + Math.max(logo.height, 24) + 12

  doc.setDrawColor(...DARK)
  doc.setLineWidth(0.6)
  doc.line(MARGIN, y - 4, pageWidth - MARGIN, y - 4)
  y += 6

  const fromEnd = drawParty(doc, 'De', [profile?.full_name || companyLabel(profile), profile?.email, profile?.phone], MARGIN, y)
  const toEnd = drawParty(
    doc,
    'Para',
    [
      orcamento.client_name,
      client?.nif ? `NIF ${client.nif}` : '',
      orcamento.client_email,
      orcamento.client_phone,
      orcamento.client_address,
      [orcamento.client_postal_code, orcamento.client_locality].filter(Boolean).join(' ')
    ],
    pageWidth / 2 + 10,
    y
  )

  y = Math.max(fromEnd, toEnd) + 8

  if (isTotalMode(items, orcamento.total)) {
    setText(doc, { size: 9, color: MUTED })
    doc.text('Descrição', MARGIN, y)
    doc.setDrawColor(...TEXT)
    doc.setLineWidth(0.4)
    doc.line(MARGIN, y + 2, pageWidth - MARGIN, y + 2)
    y = drawBulletItems(doc, items, y + 9)
  } else {
    y = drawItemsTable(doc, autoTable, items, y)
  }

  y = drawTotals(doc, Number(orcamento.total || 0), y)

  if (orcamento.notes) {
    drawNotes(doc, orcamento.notes, y)
  }

  drawFooters(doc, orcamento, profile)

  doc.save(`Orcamento_${sanitizeFileName(orcamento.client_name || 'Cliente')}_${sanitizeFileName(formatNumber(orcamento))}.pdf`)
}
