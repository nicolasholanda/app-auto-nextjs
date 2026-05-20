// Types para AutoPro

export interface OficinaConfig {
  id: string
  user_id: string
  nome_oficina: string
  cnpj: string | null
  telefone: string | null
  endereco: string | null
  logo_url: string | null
  created_at: string
  updated_at: string
}

export interface Cliente {
  id: string
  user_id: string
  nome: string
  cpf_cnpj: string | null
  telefone: string | null
  email: string | null
  endereco: string | null
  observacoes: string | null
  created_at: string
  updated_at: string
}

export interface Veiculo {
  id: string
  user_id: string
  cliente_id: string
  placa: string
  marca: string
  modelo: string
  ano: string | null
  cor: string | null
  chassi: string | null
  km_atual: number | null
  observacoes: string | null
  created_at: string
  updated_at: string
  cliente?: Cliente
}

export type OrcamentoStatus = 'pendente' | 'aprovado' | 'rejeitado' | 'concluido'
export type DescontoTipo = 'percentual' | 'valor'
export type ItemTipo = 'peca' | 'servico'

export interface Orcamento {
  id: string
  user_id: string
  numero: number
  cliente_id: string
  veiculo_id: string
  status: OrcamentoStatus
  desconto_tipo: DescontoTipo
  desconto_valor: number
  observacoes: string | null
  validade_dias: number
  created_at: string
  updated_at: string
  cliente?: Cliente
  veiculo?: Veiculo
  itens?: OrcamentoItem[]
}

export interface OrcamentoItem {
  id: string
  orcamento_id: string
  tipo: ItemTipo
  descricao: string
  quantidade: number
  valor_unitario: number
  created_at: string
}

// Helpers
export function calcularTotalItens(itens: OrcamentoItem[]): number {
  return itens.reduce((total, item) => total + item.quantidade * item.valor_unitario, 0)
}

export function calcularDesconto(
  total: number,
  tipo: DescontoTipo,
  valor: number
): number {
  if (tipo === 'percentual') {
    return total * (valor / 100)
  }
  return valor
}

export function calcularTotalOrcamento(orcamento: Orcamento): number {
  const totalItens = calcularTotalItens(orcamento.itens || [])
  const desconto = calcularDesconto(totalItens, orcamento.desconto_tipo, orcamento.desconto_valor)
  return Math.max(0, totalItens - desconto)
}

export function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor)
}

export function formatarData(data: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(data))
}

export function formatarPlaca(placa: string): string {
  // Formato antigo: ABC-1234 ou novo: ABC1D23
  const cleaned = placa.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (cleaned.length === 7) {
    // Formato novo Mercosul (ABC1D23)
    if (/^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(cleaned)) {
      return cleaned
    }
    // Formato antigo (ABC1234)
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`
  }
  return placa.toUpperCase()
}

export const STATUS_CONFIG = {
  pendente: {
    label: 'Pendente',
    className: 'bg-status-pending text-status-pending-foreground',
  },
  aprovado: {
    label: 'Aprovado',
    className: 'bg-status-approved text-status-approved-foreground',
  },
  rejeitado: {
    label: 'Rejeitado',
    className: 'bg-status-rejected text-status-rejected-foreground',
  },
  concluido: {
    label: 'Concluído',
    className: 'bg-status-completed text-status-completed-foreground',
  },
} as const
