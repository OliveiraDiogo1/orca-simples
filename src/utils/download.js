export const downloadTextFile = (fileName, content, type = 'text/csv;charset=utf-8') => {
  const url = URL.createObjectURL(new Blob([`﻿${content}`], { type }))
  const link = Object.assign(document.createElement('a'), { href: url, download: fileName })
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

const escapeCell = (value) => {
  const text = String(value ?? '')
  return /[;"\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export const toCsv = (header, rows) => {
  return [header, ...rows].map((row) => row.map(escapeCell).join(';')).join('\n')
}
