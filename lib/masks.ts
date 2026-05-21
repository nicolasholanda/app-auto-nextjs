export function maskTelefone(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11)
  if (d.length === 0) return ''
  if (d.length <= 2) return `(${d}`
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export function maskCNPJ(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 14)
  if (d.length === 0) return ''
  if (d.length <= 2) return d
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`
  if (d.length <= 12) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`
}

export function maskCPFCNPJ(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 14)
  if (d.length === 0) return ''
  if (d.length <= 11) {
    if (d.length <= 3) return d
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`
  }
  return maskCNPJ(d)
}

export function validateTelefone(value: string): string | null {
  const d = value.replace(/\D/g, '')
  if (!d) return null
  if (d.length !== 10 && d.length !== 11) return 'Telefone inválido'
  return null
}

export function validateCNPJ(value: string): string | null {
  const d = value.replace(/\D/g, '')
  if (!d) return null
  if (d.length !== 14) return 'CNPJ inválido'
  return null
}

export function validateCPFCNPJ(value: string): string | null {
  const d = value.replace(/\D/g, '')
  if (!d) return null
  if (d.length !== 11 && d.length !== 14) return 'CPF ou CNPJ inválido'
  return null
}

export function initTelefone(raw: string | null | undefined): string {
  if (!raw) return ''
  const d = raw.replace(/\D/g, '')
  if (d.length === 10 || d.length === 11) return maskTelefone(d)
  return raw
}

export function initCNPJ(raw: string | null | undefined): string {
  if (!raw) return ''
  const d = raw.replace(/\D/g, '')
  if (d.length === 14) return maskCNPJ(d)
  return raw
}

export function initCPFCNPJ(raw: string | null | undefined): string {
  if (!raw) return ''
  const d = raw.replace(/\D/g, '')
  if (d.length === 11 || d.length === 14) return maskCPFCNPJ(d)
  return raw
}

export function stripMask(value: string): string {
  return value.replace(/\D/g, '')
}
